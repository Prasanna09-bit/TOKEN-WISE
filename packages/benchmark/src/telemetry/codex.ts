import { z } from "zod";
import { computeSha256 } from "../security/guards.js";
import { Event, readTraceText, TelemetryEvent, TelemetryImport } from "./trace.js";

const count = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const usageSchema = z.object({
  input_tokens: count.optional(), cached_input_tokens: count.optional(),
  output_tokens: count.optional(), reasoning_output_tokens: count.optional(),
  cache_write_input_tokens: count.optional(),
});
const object = z.object({ type: z.string().min(1).max(128) }).passthrough();
const itemSchema = z.object({
  id: z.string().min(1).max(128), type: z.string().min(1).max(128),
  status: z.string().max(32).optional(), exit_code: z.number().int().nullable().optional(),
});
const format = "codex-exec-jsonl-v1";

export function importCodex(file: string, origin: "real_imported" | "synthetic_fixture" = "real_imported") {
  const lines = readTraceText(file).split(/\r?\n/);
  const events: Event[] = [];
  const seenItems = new Map<string, { correlation: string; lifecycle: Set<string> }>();
  let session: string | undefined;
  let openTurn: string | undefined;
  let turnNumber = 0;
  let lastTerminal: string | undefined;
  let unsupported = 0;
  let duplicates = 0;

  function emit(type: Event["type"], payload: Event["payload"] = {}, requestId?: string, parentId?: string) {
    events.push(TelemetryEvent.parse({
      schema_version: "telemetry.event.v1", event_id: `event-${events.length + 1}`, session_id: session,
      type, timestamp: null, sequence: events.length, agent: "codex", adapter: format, origin,
      provenance: "measured", payload, ...(requestId ? { request_id: requestId } : {}),
      ...(parentId ? { parent_id: parentId } : {}),
    }));
  }

  let records = 0;
  for (const [index, line] of lines.entries()) {
    if (!line.trim()) continue;
    if (++records > 10_000) throw new Error("Codex trace exceeds 10,000 records");
    try {
      const raw = object.parse(JSON.parse(line));
      if (Object.hasOwn(raw, "schema_version") || Object.hasOwn(raw, "format_version")) {
        throw new Error("Unexpected format version");
      }
      if (raw.type === "thread.started") {
        const threadId = z.string().uuid().parse(raw.thread_id);
        const candidate = `codex-${computeSha256(threadId)}`;
        if (session) {
          if (session !== candidate || turnNumber) throw new Error("Unexpected thread boundary");
          duplicates++;
          continue;
        }
        session = candidate;
        emit("session_started");
      } else if (!session) {
        throw new Error("Missing thread.started");
      } else if (raw.type === "turn.started") {
        if (openTurn) throw new Error("Overlapping turn");
        openTurn = `turn-${++turnNumber}`;
        seenItems.clear();
        lastTerminal = undefined;
        emit("turn_started", {}, openTurn);
      } else if (raw.type === "turn.completed" || raw.type === "turn.failed") {
        const usage = raw.type === "turn.completed" && raw.usage !== undefined && raw.usage !== null
          ? usageSchema.parse(raw.usage) : undefined;
        const signature = JSON.stringify([raw.type, usage]);
        if (!openTurn) {
          if (lastTerminal !== signature) throw new Error("Unmatched turn terminal");
          duplicates++;
          continue;
        }
        if (usage) {
          if ((usage.cached_input_tokens ?? 0) > (usage.input_tokens ?? Number.MAX_SAFE_INTEGER) ||
              (usage.reasoning_output_tokens ?? 0) > (usage.output_tokens ?? Number.MAX_SAFE_INTEGER)) {
            throw new Error("Contradictory token counters");
          }
          const { input_tokens, output_tokens, cached_input_tokens, reasoning_output_tokens } = usage;
          emit("usage", { mode: "final", usage: {
            input_tokens, output_tokens, cached_tokens: cached_input_tokens, reasoning_tokens: reasoning_output_tokens,
          } }, openTurn);
        }
        if (raw.type === "turn.failed") emit("error");
        emit("turn_completed", {}, openTurn);
        openTurn = undefined;
        lastTerminal = signature;
      } else if (raw.type === "item.started" || raw.type === "item.completed") {
        const item = itemSchema.parse(raw.item);
        if (!["command_execution", "mcp_tool_call"].includes(item.type) || !openTurn) {
          unsupported++;
          continue;
        }
        let observed = seenItems.get(item.id);
        if (!observed) {
          observed = { correlation: `${openTurn}-tool-${seenItems.size + 1}`, lifecycle: new Set() };
          seenItems.set(item.id, observed);
        }
        if (observed.lifecycle.has(raw.type)) {
          duplicates++;
          continue;
        }
        observed.lifecycle.add(raw.type);
        if (raw.type === "item.started") emit("tool_started", {}, undefined, observed.correlation);
        else if (item.status === "failed" || (typeof item.exit_code === "number" && item.exit_code !== 0)) {
          emit("tool_failed", {}, undefined, observed.correlation);
        } else if (item.status === "completed") emit("tool_completed", {}, undefined, observed.correlation);
        else unsupported++;
      } else if (raw.type === "error") {
        emit("error");
      } else {
        unsupported++;
      }
    } catch {
      throw new Error(`Invalid or unsupported Codex exec JSONL record at line ${index + 1}`);
    }
  }
  return {
    format, records, unsupported, duplicates,
    events: TelemetryImport.parse({ schema_version: "telemetry.import.v1", events }).events,
  };
}
