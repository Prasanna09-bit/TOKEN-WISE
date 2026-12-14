import { computeSha256 } from "../security/guards.js";
import { z } from "zod";
import { QualityStrategy } from "../quality/engine.js";
import { MetricValueSchema } from "../schemas/provenance.js";

const id = z.string().regex(/^[a-zA-Z0-9_.:-]{1,128}$/);
const count = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const duration = z.number().finite().nonnegative();
export const Features = z.object({
  schema_version: z.literal("strategy.features.v1"),
  task_kind: z.enum(["json_field", "source_line"]),
  budget_band: z.enum(["tight", "standard"]),
}).strict();
type Features = z.infer<typeof Features>;

export const EvaluationRecord = z.object({
  schema_version: z.literal("strategy.evaluation.v1"), attempt_id: id, task_id: id, project: id,
  origin: z.enum(["deterministic_fixture", "synthetic", "actual_model", "imported"]),
  provider: id.nullable(), model: id.nullable(), agent_version: id.nullable(),
  implementation: z.literal("quality-executor-v1"), strategy: QualityStrategy,
  policy_version: z.literal("strategy.policy.v1"), features: Features,
  execution: z.object({ budget_bytes: count, recovery_bytes: count, max_attempts: z.number().int().min(1).max(3),
    timeout_ms: z.number().int().min(1).max(15000) }).strict(),
  outcome: z.enum(["passed", "failed", "inconclusive", "unavailable"]),
  independently_validated: z.boolean(), delivered_bytes: count,
  recovery_actions: z.array(z.object({ action: z.literal("recover_omitted"), applied: z.boolean() }).strict()).max(2),
  validation_ms: duration, recovery_ms: duration, elapsed_ms: duration,
  usage: MetricValueSchema.nullable(), cost: MetricValueSchema.nullable(),
}).strict().superRefine((row, ctx) => {
  if ((row.origin === "actual_model" && (!row.provider || !row.model || !row.agent_version)) ||
      (row.usage && row.usage.unit !== "tokens") || (row.cost && row.cost.unit !== "usd") ||
      (row.origin === "actual_model" && [row.usage, row.cost].some(metric => metric?.origin === "synthetic_fixture"))) {
    ctx.addIssue({ code: "custom", message: "Incompatible identity or metric provenance" });
  }
});
export type EvaluationRecord = z.infer<typeof EvaluationRecord>;
export type Strategy = z.infer<typeof QualityStrategy>;
export const Policy = z.object({
  schema_version: z.literal("strategy.policy.v1"),
  mode: z.enum(["observe", "fixed", "adaptive_advisory"]).default("observe"),
  fixed: QualityStrategy.default("lexical"),
  minimum_samples: z.number().int().min(4).max(100).default(4),
  minimum_lower_bound: z.number().min(0.5).max(0.99).default(0.5),
}).strict();

export const strategyCapabilities = QualityStrategy.options.map(strategy => ({
  strategy, version: "quality-executor-v1", contract: "quality.contract.v1",
  requirements: ["authorized project", "deterministic read-only selector"],
  budget_unit: "bytes", max_budget_bytes: 65536, recovery: strategy === "compact_recovery" ? "bounded manifest" : null,
  limitation: strategy === "full" ? "whole context must fit" : "task evidence may be incomplete",
}));

export function taskFeatures(task: { selector: { kind: Features["task_kind"] }; budget_bytes: number }): Features {
  return Features.parse({ schema_version: "strategy.features.v1", task_kind: task.selector.kind,
    budget_band: task.budget_bytes < 300 ? "tight" : "standard" });
}

export class EvidenceHistory {
  private readonly records = new Map<string, EvaluationRecord>();
  append(raw: unknown) {
    const record = EvaluationRecord.parse(raw);
    const key = JSON.stringify([record.origin, record.project, record.attempt_id]);
    const existing = this.records.get(key);
    if (existing) {
      if (JSON.stringify(existing) !== JSON.stringify(record)) throw new Error("Conflicting outcome identity");
      return false;
    }
    if (this.records.size >= 512) throw new Error("Evidence history capacity reached");
    this.records.set(key, record);
    return true;
  }
  snapshot(): EvaluationRecord[] { return structuredClone([...this.records.values()]); }
}

function lowerWilson(passed: number, n: number) {
  if (!n) return null;
  const z = 1.96;
  const p = passed / n;
  return (p + z*z/(2*n) - z*Math.sqrt((p*(1-p) + z*z/(4*n))/n))/(1 + z*z/n);
}

export function selectStrategy(raw: z.input<typeof Policy>, features: Features, records: readonly EvaluationRecord[],
  project: string, eligible: readonly Strategy[], authorized: boolean) {
  const policy = Policy.parse(raw);
  if (!authorized) return { selected: null, recommendation: null, reason: "Project authorization denied", profiles: [] };
  const fallback = eligible.includes(policy.fixed) ? policy.fixed : null;
  const profiles = eligible.map(strategy => {
    const comparable = records.filter(row => row.origin === "deterministic_fixture" && row.project === project &&
      row.strategy === strategy && row.features.task_kind === features.task_kind &&
      row.features.budget_band === features.budget_band);
    const usable = comparable.filter(row => row.independently_validated && ["passed", "failed"].includes(row.outcome));
    const n = usable.length;
    const passed = usable.filter(row => row.outcome === "passed").length;
    return { strategy, n, passed, failed: n-passed, excluded: comparable.length-n, lower_bound: lowerWilson(passed,n),
      bytes_per_verified_success: passed ? usable.reduce((sum,row) => sum + row.delivered_bytes,0)/passed : null };
  });
  const baseline = profiles.find(profile => profile.strategy === fallback);
  const qualified = profiles.filter(profile => profile.strategy !== "compact_recovery" &&
    profile.n >= policy.minimum_samples && (profile.lower_bound ?? 0) >= policy.minimum_lower_bound &&
    profile.bytes_per_verified_success !== null &&
    (!baseline || (baseline.n >= policy.minimum_samples && profile.passed/profile.n >= baseline.passed/baseline.n)));
  qualified.sort((a,b) => a.bytes_per_verified_success! - b.bytes_per_verified_success! ||
    Number(b.strategy === fallback) - Number(a.strategy === fallback) || a.strategy.localeCompare(b.strategy));
  const recommendation = policy.mode === "adaptive_advisory" ? qualified[0]?.strategy ?? null : null;
  return { selected: fallback, recommendation, profiles, reason: recommendation
    ? "Advisory only: strategy cleared the sample and quality gates"
    : fallback ? "Configured reference retained; no qualified advisory change" : "No configured strategy is currently eligible" };
}


const snapshotSchema = z.object({
  schema_version: z.literal("strategy.snapshot.v1"),
  project: id,
  policy: Policy,
  records: z.array(EvaluationRecord).max(512),
  checksum: z.string().regex(/^[a-f0-9]{64}$/),
}).strict();

export function freezePolicy(project: string, rawPolicy: z.input<typeof Policy>, history: EvidenceHistory) {
  const records = history.snapshot().filter(row => row.project === project && row.origin === "deterministic_fixture");
  const body = { schema_version: "strategy.snapshot.v1" as const, project: id.parse(project), policy: Policy.parse(rawPolicy), records };
  return snapshotSchema.parse({ ...body, checksum: computeSha256(JSON.stringify(body)) });
}

export function restorePolicy(raw: unknown, project: string, authorized: boolean) {
  if (!authorized) throw new Error("Policy restoration authorization denied");
  const { checksum, ...body } = snapshotSchema.parse(raw);
  if (computeSha256(JSON.stringify(body)) !== checksum) throw new Error("Policy snapshot checksum mismatch");
  if (body.project !== project || body.records.some(row => row.project !== project || row.origin !== "deterministic_fixture")) {
    throw new Error("Policy snapshot scope mismatch");
  }
  const history = new EvidenceHistory();
  for (const row of body.records) if (!history.append(row)) throw new Error("Duplicate snapshot outcome");
  return { policy: body.policy, records: history.snapshot() };
}
