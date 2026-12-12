import { z } from "zod";
import { computeSha256 } from "../security/guards.js";
import { MetricValueSchema } from "../schemas/provenance.js";
import { TelemetryEvent } from "../telemetry/trace.js";

const id = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,95}$/);
const integer = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const digest = z.string().regex(/^[a-f0-9]{64}$/);
export const PolicyConfig = z.object({
  schema_version: z.literal("policy.config.v1"),
  mode: z.enum(["observe", "conservative", "balanced"]).default("observe"),
  cache_entries: z.number().int().min(0).max(128).default(32),
  ttl_ms: integer.max(300_000).default(10_000),
  soft_token_budget: integer.optional(),
  retry_threshold: integer.min(2).default(3),
}).strict();
export const Operation = z.object({
  schema_version: z.literal("runtime.operation.v1"),
  tool: id, resource: id.optional(), version: digest.optional(),
  allow_filter: z.boolean().default(false),
  benefit_tokens: integer.optional(), overhead_tokens: integer.optional(),
}).strict();
export const PolicyContext = z.object({
  schema_version: z.literal("policy.context.v1"),
  operation: Operation, cache_hit: z.boolean(), repeated_failures: integer,
}).strict();
const actions = z.enum(["observe", "bypass", "reuse", "filter"]);
export const Decision = z.object({
  schema_version: z.literal("policy.decision.v1"), id: digest, action: actions,
  risk: z.enum(["low", "unknown"]), uncertainty: z.enum(["low", "high"]),
  reason: z.string(), net_estimated_tokens: z.number().int().nullable(), retry_warning: z.boolean(),
}).strict();
const Record = z.object({ severity: z.enum(["data", "warning", "error", "debug"]), text: z.string().max(8192) }).strict();
export const Output = z.array(Record).max(128);
export const CacheEntry = z.object({
  schema_version: z.literal("cache.entry.v1"), expires: integer, output: Output,
}).strict();
export const BudgetState = z.object({
  schema_version: z.literal("budget.state.v1"), reported_tokens: integer.nullable(),
  estimated_tokens: integer.nullable(), unknown_samples: integer,
  soft_token_budget: integer.nullable(), above_known_budget: z.boolean(),
}).strict();
export const RuntimeEvent = z.object({
  schema_version: z.literal("runtime.event.v1"), decision_id: digest,
  outcome: z.enum(["executed", "reused", "filtered", "restored", "failed"]),
}).strict();
export const RuntimeResult = z.object({
  schema_version: z.literal("runtime.result.v1"), decision: Decision, output: Output, event: RuntimeEvent,
}).strict();

type Config = z.infer<typeof PolicyConfig>;
type Op = z.infer<typeof Operation>;
type Records = z.infer<typeof Output>;
export const referenceTool = "fixture.snapshot";
const policyVersion = "policy.config.v1";

export function evaluate(input: z.input<typeof PolicyContext>, configuration: z.input<typeof PolicyConfig>) {
  const { operation, cache_hit, repeated_failures } = PolicyContext.parse(input);
  const config = PolicyConfig.parse(configuration);
  const registered = operation.tool === referenceTool && !!operation.resource && !!operation.version;
  const net = operation.benefit_tokens === undefined || operation.overhead_tokens === undefined
    ? null : operation.benefit_tokens - operation.overhead_tokens;
  let action: z.infer<typeof actions> = "bypass";
  let reason = "Operation lacks a registered immutable snapshot contract";
  if (config.mode === "observe") {
    action = "observe";
    reason = "Observation requested";
  } else if (registered) {
    if (net === null || net <= 0) reason = "Positive net benefit is unverified";
    else if (config.mode === "balanced" && operation.allow_filter) {
      action = "filter";
      reason = "Caller expressly allows removal of structured debug records";
    } else if (cache_hit && config.cache_entries > 0 && config.ttl_ms > 0) {
      action = "reuse";
      reason = "Verified snapshot is already cached in this runtime instance";
    } else reason = "No eligible optimization";
  }
  const result = {
    action, reason, risk: registered ? "low" : "unknown",
    uncertainty: registered && net !== null ? "low" : "high",
    net_estimated_tokens: net, retry_warning: repeated_failures >= config.retry_threshold,
  };
  return Decision.parse({
    schema_version: "policy.decision.v1", id: computeSha256(JSON.stringify([policyVersion, result])),
    ...result,
  });
}

function fingerprint(operation: Op) {
  return computeSha256(JSON.stringify([operation.tool, operation.resource, operation.version]));
}

export function snapshotVersion(output: Records) {
  return computeSha256(JSON.stringify(Output.parse(output)));
}

/** Controlled adapter over a caller-supplied immutable snapshot. Instances are isolated. */
export class ReferenceRuntime {
  readonly config: Config;
  private readonly cache = new Map<string, z.infer<typeof CacheEntry>>();
  private hits = 0;
  private reported: number | null = null;
  private estimated: number | null = null;
  private unknown = 0;

  constructor(configuration: z.input<typeof PolicyConfig>) {
    this.config = Object.freeze(PolicyConfig.parse(configuration));
  }

  execute(operation: z.input<typeof Operation>, records: Records, repeatedFailures = 0) {
    const op = Operation.parse(operation);
    const original = Output.parse(records);
    const verified = op.tool === referenceTool && op.resource && op.version === snapshotVersion(original);
    const eligible = verified ? op : { ...op, tool: "unsupported" };
    const key = fingerprint(eligible);
    const now = Date.now();
    const candidate = this.cache.get(key);
    if (candidate && candidate.expires <= now) this.cache.delete(key);
    const cached = verified ? this.cache.get(key) : undefined;
    const decision = evaluate({
      schema_version: "policy.context.v1", operation: eligible, cache_hit: !!cached, repeated_failures: repeatedFailures,
    }, this.config);
    let output = original;
    let outcome: z.infer<typeof RuntimeEvent>["outcome"] = "executed";
    if (decision.action === "reuse" && cached) {
      output = cached.output;
      outcome = "reused";
      this.hits++;
    } else if (decision.action === "filter") {
      const filtered = original.filter(record => record.severity !== "debug");
      if (filtered.length < original.length) {
        output = filtered;
        outcome = "filtered";
      }
    }
    if (verified && this.config.mode !== "observe" && this.config.ttl_ms && this.config.cache_entries &&
        decision.action !== "filter" && decision.net_estimated_tokens !== null && decision.net_estimated_tokens > 0 && !cached) {
      if (this.cache.size >= this.config.cache_entries) this.cache.delete(this.cache.keys().next().value!);
      this.cache.set(key, CacheEntry.parse({ schema_version: "cache.entry.v1", expires: now + this.config.ttl_ms, output: original }));
    }
    const event = RuntimeEvent.parse({ schema_version: "runtime.event.v1", decision_id: decision.id, outcome });
    return RuntimeResult.parse({ schema_version: "runtime.result.v1", decision, event, output });
  }

  recordUsage(sample: z.input<typeof MetricValueSchema>) {
    const metric = MetricValueSchema.parse(sample);
    if (metric.unit !== "tokens" || (metric.value !== null && !Number.isSafeInteger(metric.value))) {
      throw new Error("Budget samples must contain whole token counts");
    }
    if (metric.value === null) this.unknown++;
    else if (metric.provenance === "measured") this.reported = (this.reported ?? 0) + metric.value;
    else this.estimated = (this.estimated ?? 0) + metric.value;
    return this.budgetStatus();
  }

  budgetStatus() {
    const limit = this.config.soft_token_budget ?? null;
    return BudgetState.parse({
      schema_version: "budget.state.v1", soft_token_budget: limit,
      reported_tokens: this.reported, estimated_tokens: this.estimated, unknown_samples: this.unknown,
      above_known_budget: limit !== null && (this.reported ?? 0) > limit,
    });
  }

  cacheStats() {
    const now = Date.now();
    for (const [key, value] of this.cache) if (value.expires <= now) this.cache.delete(key);
    return { entries: this.cache.size, hits: this.hits };
  }

  clear() {
    this.cache.clear();
    this.hits = 0;
  }
}

export function toTelemetry(event: z.infer<typeof RuntimeEvent>, sessionId: string, eventId: string, timestamp: string) {
  return TelemetryEvent.parse({
    schema_version: "telemetry.event.v1", event_id: eventId, session_id: sessionId, timestamp,
    type: "overhead", origin: "synthetic_fixture", provenance: "unavailable",
    payload: { phase: "processing", fingerprint: event.decision_id },
  });
}
