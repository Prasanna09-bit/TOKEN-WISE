import { estimateCost, InclusivePricing } from "../runtime/pricing.js";
import { z } from "zod";
import { normalizeUsageEvents } from "../usage/normalizer.js";
import { Event, TelemetrySession } from "./trace.js";

const metric = z.object({
  value: z.number().finite().nonnegative().nullable(),
  provenance: z.enum(["measured", "estimated", "inferred", "unavailable"]),
  evidence: z.array(z.string()),
}).strict();
const finding = z.object({
  schema_version: z.literal("profiler.finding.v1"),
  type: z.enum(["repeated_read", "large_response", "retry", "failure", "context_pressure", "instruction_overhead"]),
  evidence: z.array(z.string()).min(1), explanation: z.string(),
}).strict();
export const ProfilePricing = z.object({
  tariff: InclusivePricing, billing: z.enum(["api", "api_equivalent"]),
}).strict();
const costAssessment = z.object({
  kind: z.enum(["provider_reported", "estimated_api", "hypothetical_api_equivalent", "unavailable"]),
  trillionths_usd: z.string().regex(/^\d+$/).nullable(),
  reported_usd: z.number().finite().nonnegative().nullable(),
}).strict();
export const ProfilerReport = z.object({
  schema_version: z.literal("profiler.report.v1"), session_id: z.string(), origin: z.string(),
  agents: z.array(z.string()), models: z.array(z.string()),
  observed_turns: metric.optional(), incomplete_turns: z.array(z.string()).optional(),
  task_outcome: z.enum(["success", "failed", "cancelled", "unknown"]),
  complete: z.boolean(), incomplete_requests: z.array(z.string()),
  model_requests: metric, elapsed_ms: metric, input_tokens: metric, output_tokens: metric,
  total_tokens: metric, cached_tokens: metric, reasoning_tokens: metric, cost_usd: metric,
  cost_assessment: costAssessment.optional(),
  tool_calls: metric, failures: metric, retries: metric, overhead_tokens: metric,
  context: z.array(z.object({ event_id: z.string(), timestamp: z.string(), tokens: z.number(), limit: z.number().nullable() })),
  findings: z.array(finding), limitations: z.array(z.string()),
}).strict();

type Metric = z.infer<typeof metric>;
type Finding = z.infer<typeof finding>;
function measure(value: number | null, events: Event[], provenance: Metric["provenance"] = "inferred"): Metric {
  return { value, provenance: value === null ? "unavailable" : provenance, evidence: events.map(event => event.event_id) };
}

export function profile(session: z.infer<typeof TelemetrySession>, pricing?: z.input<typeof ProfilePricing>) {
  const events = session.events;
  const byType = (type: Event["type"]) => events.filter(event => event.type === type);
  const usage = byType("usage");
  const native = events.every(event => event.adapter === "codex-exec-jsonl-v1");
  const starts = byType(native ? "turn_started" : "model_started");
  const completions = byType(native ? "turn_completed" : "model_completed");
  const requestIds = [...new Set([...starts, ...completions, ...usage].flatMap(event => event.request_id ? [event.request_id] : []))];
  const missing = requestIds.filter(id => !completions.some(event => event.request_id === id));
  const reports = requestIds.map(id => {
    const samples = usage.filter(event => event.request_id === id);
    const final = samples.filter(event => event.payload.mode === "final");
    if (final.length > 1) throw new Error("Multiple final usage reports for one request");
    const selected = final.length ? final : samples;
    if (!selected.length) return null;
    const normalized = normalizeUsageEvents(selected.map(event => ({
      event_id: event.event_id, provider: "generic",
      origin: session.origin === "synthetic_fixture" ? "synthetic_fixture" : "imported_log",
      mode: event.payload.mode === "cumulative" ? "cumulative" : "incremental",
      payload: event.payload.usage,
      ...(event.payload.cost_usd === undefined ? {} : { provider_cost_usd: event.payload.cost_usd }),
    })));
    return { normalized, selected };
  });
  const sum = (key: "input_tokens" | "output_tokens" | "total_tokens" | "cached_read_tokens" | "reasoning_tokens" | "provider_cost_usd") => {
    const available = reports.flatMap(row => row ? [row] : []);
    if (!reports.length || available.length !== reports.length || available.some(row => row.normalized[key].value === null)) {
      return measure(null, []);
    }
    const evidence = available.flatMap(row => row.selected);
    const provenance = evidence.some(event => event.provenance === "estimated") ? "estimated" :
      available.length === 1 && evidence.length === 1 && evidence[0]!.provenance === "measured"
        ? available[0]!.normalized[key].provenance : "inferred";
    return measure(available.reduce((acc, row) => acc + row.normalized[key].value!, 0), evidence, provenance);
  };
  const configured = pricing === undefined ? undefined : ProfilePricing.parse(pricing);
  const reportedCost = sum("provider_cost_usd");
  const cost = { kind: "unavailable", trillionths_usd: null, reported_usd: null } as z.infer<typeof costAssessment>;
  if (reportedCost.value !== null) {
    cost.kind = "provider_reported";
    cost.reported_usd = reportedCost.value;
  } else if (configured && reports.length && reports.every(row => row !== null) &&
      !missing.length && !usage.some(event => event.payload.cost_usd !== undefined)) {
    let total = 0n;
    let complete = true;
    for (const row of reports) {
      if (!row) break;
      const date = row.selected[0]?.timestamp?.slice(0, 10);
      const tariff = configured.tariff;
      if (!date || row.selected.some(event => event.provider !== tariff.provider ||
        event.model !== tariff.model || event.timestamp?.slice(0, 10) !== date)) {
        complete = false;
        break;
      }
      const estimate = estimateCost({
        provider: tariff.provider, model: tariff.model, date,
        input: row.normalized.input_tokens.value, output: row.normalized.output_tokens.value,
        cached: row.normalized.cached_read_tokens.value,
      }, tariff);
      if (estimate.value === null) {
        complete = false;
        break;
      }
      total += BigInt(estimate.value);
    }
    if (complete) {
      cost.kind = native || configured.billing === "api_equivalent" ? "hypothetical_api_equivalent" : "estimated_api";
      cost.trillionths_usd = total.toString();
    }
  }
  const findings: Finding[] = [];
  const add = (type: Finding["type"], evidence: Event[], explanation: string) => {
    findings.push({ schema_version: "profiler.finding.v1", type, evidence: evidence.map(event => event.event_id), explanation });
  };
  const reads = new Map<string, Event>();
  for (const event of events) {
    const data = event.payload;
    if (event.type.startsWith("tool_") && data.operation === "write") reads.clear();
    if (event.type === "tool_completed" && data.operation === "read" && data.fingerprint) {
      const prior = reads.get(data.fingerprint);
      if (prior) add("repeated_read", [prior, event], "Same read fingerprint with no observed intervening write. Revalidation may be intentional.");
      reads.set(data.fingerprint, event);
    }
    if (event.type === "tool_completed" && (data.bytes ?? 0) >= 16_384) add("large_response", [event], "Tool response exceeded 16 KiB. Relevance is unknown.");
    if (event.type === "retry") add("retry", [event], "Trace records a retry. Necessity depends on the failure.");
    if (event.type === "tool_failed" || event.type === "error") add("failure", [event], "Failure observed. Avoidability is unknown.");
    if (event.type === "context" && data.limit && data.tokens! / data.limit >= 0.8) add("context_pressure", [event], "Observed context at or above 80% of supplied limit.");
    if (event.type === "overhead" && data.tokens !== undefined) add("instruction_overhead", [event], "Explicit overhead marker. It is excluded from savings calculations.");
  }
  const start = byType("session_started")[0];
  const end = byType("session_ended").at(-1);
  const elapsed = start?.timestamp && end?.timestamp ? Date.parse(end.timestamp) - Date.parse(start.timestamp) : -1;
  const toolStarts = byType("tool_started");
  const observedTools = new Map<string, Event>();
  if (native) {
    for (const event of events) {
      if (event.parent_id && ["tool_started", "tool_completed", "tool_failed"].includes(event.type)) {
        if (!observedTools.has(event.parent_id)) observedTools.set(event.parent_id, event);
      } else if (event.type === "tool_started") {
        // Older normalized Codex records have starts but no correlation identifiers.
        observedTools.set(event.event_id, event);
      }
    }
  }
  const tools = native ? [...observedTools.values()] : toolStarts;
  const failure = [...byType("tool_failed"), ...byType("error")];
  const retries = byType("retry");
  const overhead = byType("overhead").filter(e => e.payload.phase === "instructions" && e.payload.tokens !== undefined);
  return ProfilerReport.parse({
    schema_version: "profiler.report.v1", session_id: session.session_id, origin: session.origin,
    agents: [...new Set(events.flatMap(event => event.agent ? [event.agent] : []))],
    models: [...new Set(events.flatMap(event => event.model ? [event.model] : []))],
    task_outcome: byType("outcome").at(-1)?.payload.outcome ?? "unknown",
    complete: elapsed >= 0 && !missing.length, incomplete_requests: native ? [] : missing,
    ...(native ? { observed_turns: measure(starts.length || null, starts), incomplete_turns: missing } : {}),
    model_requests: native ? measure(null, []) : measure(requestIds.length || null, [...starts, ...completions, ...usage]),
    elapsed_ms: measure(elapsed >= 0 ? elapsed : null, start && end ? [start, end] : []),
    input_tokens: sum("input_tokens"), output_tokens: sum("output_tokens"), total_tokens: sum("total_tokens"),
    cached_tokens: sum("cached_read_tokens"), reasoning_tokens: sum("reasoning_tokens"), cost_usd: reportedCost, cost_assessment: cost,
    tool_calls: measure(tools.length || null, tools), failures: measure(failure.length || null, failure),
    retries: measure(retries.length || null, retries),
    overhead_tokens: overhead.length === 1 ? measure(overhead[0]!.payload.tokens!, overhead, overhead[0]!.provenance) : measure(null, overhead),
    context: byType("context").map(event => ({ event_id: event.event_id, timestamp: event.timestamp!, tokens: event.payload.tokens!, limit: event.payload.limit ?? null })),
    findings, limitations: [...(native ? [
      "Codex exec JSONL reports turn summaries. Thread completion, timestamps and individual model requests are unavailable.",
      "Codex tool_calls is an inferred lower bound from observed command and MCP lifecycles, including terminal-only events when correlation is available. The exact total is unavailable.",
    ] : []), "Partial traces may omit requests. Context and tool sizes are separate from provider usage.",
      "Findings are evidence for review. No quantitative savings are attributed."],
  });
}

export function renderProfile(report: z.infer<typeof ProfilerReport>): string {
  return [
    `# Session ${report.session_id}`, "", `Data origin: **${report.origin}**`,
    `Task outcome: ${report.task_outcome}`, `Total tokens: ${report.total_tokens.value ?? "unavailable"} (${report.total_tokens.provenance})`,
    `Elapsed milliseconds: ${report.elapsed_ms.value ?? "unavailable"}`, "",
    "## Findings", ...report.findings.map(item => `- ${item.explanation} [${item.evidence.join(", ")}]`), "",
    "## Limitations", ...report.limitations.map(item => `- ${item}`),
  ].join("\n");
}
