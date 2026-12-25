import fs from "node:fs";
import { z } from "zod";
import { assertNoPrototypePollution } from "../security/guards.js";
import { SupportedProviderSchema } from "../usage/normalizer.js";

const id = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/);
const count = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const origin = z.enum(["real_imported", "real_local", "synthetic_fixture", "manual"]);
const eventType = z.enum([
  "session_started", "session_ended", "model_started", "model_completed", "usage",
  "tool_started", "tool_completed", "tool_failed", "turn_started", "turn_completed", "context", "retry", "error", "outcome", "overhead",
]);
const tokenFields = z.object({
  input_tokens: count.optional(), output_tokens: count.optional(), total_tokens: count.optional(),
  cached_tokens: count.optional(), reasoning_tokens: count.optional(),
}).strict();
const payload = z.object({
  usage: tokenFields.optional(), mode: z.enum(["incremental", "cumulative", "final"]).optional(),
  bytes: count.optional(), tokens: count.optional(), limit: count.positive().optional(),
  operation: z.enum(["read", "write", "other"]).optional(),
  fingerprint: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  outcome: z.enum(["success", "failed", "cancelled"]).optional(),
  phase: z.enum(["instructions", "processing"]).optional(),
  cost_usd: z.number().finite().nonnegative().optional(),
}).strict();

export const TelemetryEvent = z.object({
  schema_version: z.literal("telemetry.event.v1"), event_id: id, session_id: id,
  type: eventType, timestamp: z.string().datetime().nullable(), sequence: count.optional(),
  agent: id.optional(), agent_version: id.optional(), model: id.optional(),
  provider: SupportedProviderSchema.optional(), request_id: id.optional(), parent_id: id.optional(),
  adapter: z.enum(["canonical", "codex-exec-jsonl-v1"]).default("canonical"),
  origin, provenance: z.enum(["measured", "estimated", "inferred", "unavailable"]),
  payload,
}).strict().superRefine((event, ctx) => {
  const data = event.payload;
  if ((event.timestamp === null && event.adapter === "canonical") ||
      (event.type === "context" && event.timestamp === null) || (event.type === "usage" && (!event.request_id || !data.usage || !data.mode || event.provenance === "unavailable")) ||
      (event.type === "context" && (data.tokens === undefined || (data.limit !== undefined && data.limit < data.tokens))) ||
      (event.type === "outcome" && !data.outcome)) {
    ctx.addIssue({ code: "custom", path: ["payload"], message: "Incomplete or contradictory event payload" });
  }
});
export type Event = z.infer<typeof TelemetryEvent>;
export const TelemetryImport = z.object({
  schema_version: z.literal("telemetry.import.v1"), events: z.array(TelemetryEvent).min(1).max(20_000),
}).strict();
export const TelemetrySession = z.object({
  schema_version: z.literal("telemetry.session.v1"), session_id: id, origin,
  events: z.array(TelemetryEvent).min(1).max(20_000),
}).strict();

export function readTraceText(file: string): string {
  const limit = 4 * 1024 * 1024;
  const info = fs.lstatSync(file);
  if (!info.isFile() || info.isSymbolicLink() || info.size > limit) {
    throw new Error("Trace must be a regular file of at most 4 MiB");
  }
  const fd = fs.openSync(file, "r");
  try {
    const opened = fs.fstatSync(fd);
    if (!opened.isFile() || opened.dev !== info.dev || opened.ino !== info.ino || opened.size > limit) {
      throw new Error("Trace changed while opening");
    }
    const bytes = Buffer.alloc(limit + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const read = fs.readSync(fd, bytes, offset, bytes.length - offset, null);
      if (!read) break;
      offset += read;
    }
    if (offset > limit) throw new Error("Trace exceeds 4 MiB");
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, offset));
  } finally {
    fs.closeSync(fd);
  }
}

function parseCanonicalJson(text: string, line?: number): unknown {
  try {
    return JSON.parse(text);
  } catch {
    // Native parser errors may include fragments of the supplied telemetry.
    throw new Error(line === undefined ? "Invalid canonical JSON" : `Invalid canonical JSONL at line ${line}`);
  }
}

export function loadTrace(file: string): Event[] {
  const input = readTraceText(file);
  const raw = file.toLowerCase().endsWith(".jsonl")
    ? { schema_version: "telemetry.import.v1", events: input.split(/\r?\n/).flatMap((line, index) =>
      line.trim() ? [parseCanonicalJson(line, index + 1)] : []) }
    : parseCanonicalJson(input);
  assertNoPrototypePollution(raw);
  return TelemetryImport.parse(Array.isArray(raw) ? { schema_version: "telemetry.import.v1", events: raw } : raw).events;
}

export function reconstruct(events: Event[]) {
  const sessions = new Map<string, Map<string, Event>>();
  for (const event of events) {
    const members = sessions.get(event.session_id) ?? new Map<string, Event>();
    const prior = members.get(event.event_id);
    if (prior && JSON.stringify(prior) !== JSON.stringify(event)) throw new Error("Conflicting duplicate event");
    members.set(event.event_id, event);
    sessions.set(event.session_id, members);
  }
  return [...sessions].map(([session_id, members]) => {
    const sorted = [...members.values()].sort((a,b) =>
      (a.timestamp === null || b.timestamp === null ? 0 : Date.parse(a.timestamp) - Date.parse(b.timestamp)) ||
      (a.sequence ?? 0) - (b.sequence ?? 0) || a.event_id.localeCompare(b.event_id));
    const dataOrigin = sorted[0]!.origin;
    if (sorted.some(event => event.origin !== dataOrigin)) throw new Error("Mixed data origins in session");
    return TelemetrySession.parse({ schema_version: "telemetry.session.v1", session_id, origin: dataOrigin, events: sorted });
  });
}
