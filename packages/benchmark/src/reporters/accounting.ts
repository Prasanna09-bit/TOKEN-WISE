import { z } from "zod";
import { computeSha256, readJsonFileSafely } from "../security/guards.js";
import { BenchmarkExperimentSchema, BenchmarkReportSchema } from "../schemas/benchmark.js";
import { buildBenchmarkReport } from "../reporters/reportGenerator.js";
import { runOfflineExperiment } from "../runners/fixtureRunner.js";
import { ControlledRuntime } from "../runtime/controlled.js";
import { profile, ProfilePricing, ProfilerReport } from "../telemetry/profile.js";
import { reconstruct, TelemetryEvent } from "../telemetry/trace.js";

const operationSchema = z.object({
  operation_id: z.string().uuid(),
  decision_id: z.string().regex(/^[a-f0-9]{64}$/),
  elapsed_ms: z.number().finite().nonnegative(),
  outcome: z.enum(["executed", "reused", "restored", "filtered"]),
  prior_failures: z.number().int().nonnegative(),
});
export const AccountingReport = z.object({
  schema_version: z.literal("benchmark.accounting.v1"),
  benchmark: BenchmarkReportSchema,
  rows: z.array(z.object({
    experiment_id: z.string(), run_id: z.string(), session_id: z.string(),
    profiler_report_id: z.string(), runtime_mode: z.literal("observe"),
    status: z.string(), validation: z.string(), runtime_origin: z.literal("real_local"),
    operations: z.array(operationSchema).min(1),
    fallback_count: z.number().int().nonnegative(),
    profile: ProfilerReport,
    runtime_profile: ProfilerReport, runtime_profiler_report_id: z.string(),
    runtime_budget: z.object({ tool_operations: z.number().int().nonnegative(),
      operation_duration_sum_ms: z.number().nonnegative(), failed_operations: z.number().int().nonnegative(),
      reported_tokens: z.number().nullable(), estimated_tokens: z.number().nullable(),
    }),
  }).strict()).min(1),
  hypothetical_cost_per_success: z.object({
    attempts: z.number(), successes: z.number(),
    success_rate: z.number().nullable(), total_trillionths_usd: z.string().nullable(),
    per_success: z.object({ numerator: z.string(), denominator: z.number().positive() }).nullable(),
  }).strict(),
}).strict().superRefine((report, ctx) => {
  const runs = new Map(report.benchmark.runs.map(run => [run.run_id, run]));
  const ids = new Set<string>();
  const seen = new Set<string>();
  for (const row of report.rows) {
    const run = runs.get(row.run_id);
    if (!run || seen.has(row.run_id) || row.experiment_id !== run.experiment_id ||
        row.session_id !== sessionId(run.run_id, report.benchmark.report_id) ||
        row.profile.session_id !== row.session_id || row.profile.origin !== run.data_origin ||
        row.profiler_report_id !== profilerId(row.session_id) ||
        row.runtime_profile.session_id !== row.session_id + "-runtime" ||
        row.runtime_profiler_report_id !== profilerId(row.runtime_profile.session_id) ||
        row.runtime_profile.origin !== "real_local" || row.runtime_budget.tool_operations !== row.operations.length ||
        row.status !== run.status || row.validation !== run.quality.status) {
      ctx.addIssue({ code: "custom", message: "Missing or conflicting benchmark correlation" });
    }
    seen.add(row.run_id);
    for (const op of row.operations) {
      if (ids.has(op.operation_id)) ctx.addIssue({ code: "custom", message: "Duplicate operation correlation" });
      ids.add(op.operation_id);
    }
  }
  if (seen.size !== runs.size) ctx.addIssue({ code: "custom", message: "Missing benchmark row" });
});

const sessionId = (run: string, report: string) => `session-${computeSha256(JSON.stringify([report, run]))}`;
const profilerId = (session: string) => `profile-${computeSha256(session)}`;

export function costPerSuccess(attempts: Array<{ successful: boolean; cost: string | null }>) {
  const successes = attempts.filter(row => row.successful).length;
  const total = attempts.length && attempts.every(row => row.cost !== null)
    ? attempts.reduce((sum, row) => sum + BigInt(row.cost!), 0n).toString() : null;
  return {
    attempts: attempts.length, successes, success_rate: attempts.length ? successes / attempts.length : null,
    total_trillionths_usd: total, per_success: successes && total !== null
      ? { numerator: total, denominator: successes } : null,
  };
}

export async function runAccountingBenchmark(root: string) {
  const raw = readJsonFileSafely(root, "benchmarks/experiments/offline-baseline-vs-lite-and-full.json");
  const existing = BenchmarkExperimentSchema.parse(raw);
  const experiment = BenchmarkExperimentSchema.parse({
    ...existing, experiment_id: "controlled-accounting", task_ids: ["task-001"],
    groups: [{ ...existing.groups[0], scenario_override: "accounting" }],
  });
  const source = "benchmarks/fixtures/task-001/scenarios/accounting.json";
  const pricing = ProfilePricing.parse(readJsonFileSafely(root, "benchmarks/runtime/pricing.synthetic.json"));
  const execution = await runOfflineExperiment({ repoRoot: root, experiment });
  const benchmark = buildBenchmarkReport(execution);
  const rows = [];
  for (const run of execution.runs) {
    const runtime = new ControlledRuntime(root, (_operation, resource) => resource === source,
      { schema_version: "policy.config.v1", mode: "observe" });
    const operations = [];
    const runtimeEvents = [];
    const session_id = sessionId(run.run_id, benchmark.report_id);
    for (const operation of ["read_text", "read_json"] as const) {
      const started_at = new Date().toISOString();
      const observation = await runtime.execute({ schema_version: "runtime.controlled.v1", operation, resource: source });
      const base = { schema_version: "telemetry.event.v1", session_id: session_id + "-runtime",
        origin: "real_local", provenance: "measured", payload: {} };
      runtimeEvents.push(TelemetryEvent.parse({ ...base, timestamp: started_at,
        event_id: observation.operation_id + "-started", type: "tool_started" }));
      runtimeEvents.push(TelemetryEvent.parse({ ...base, timestamp: new Date().toISOString(),
        event_id: observation.operation_id + "-completed", type: "tool_completed" }));
      operations.push(operationSchema.parse({
        operation_id: observation.operation_id, decision_id: observation.decision_id,
        elapsed_ms: observation.elapsed_ms, outcome: observation.outcome, prior_failures: observation.prior_failures,
      }));
    }
    const events = [];
    if (run.usage) {
      const base = {
        schema_version: "telemetry.event.v1", session_id, timestamp: run.started_at,
        origin: run.data_origin, provenance: "measured", request_id: "fixture-request",
      };
      const metrics = run.usage;
      events.push(TelemetryEvent.parse({ ...base, event_id: "fixture-usage", type: "usage",
        provider: metrics.provider, model: run.model_id, payload: { mode: "final", usage: {
          input_tokens: metrics.input_tokens.value ?? undefined, output_tokens: metrics.output_tokens.value ?? undefined,
          cached_tokens: metrics.cached_read_tokens.value ?? undefined, reasoning_tokens: metrics.reasoning_tokens.value ?? undefined,
          total_tokens: metrics.total_tokens.provenance === "inferred" ? undefined : metrics.total_tokens.value ?? undefined,
        } },
      }));
      events.push(TelemetryEvent.parse({ ...base, event_id: "fixture-completion", type: "model_completed", payload: {} }));
    } else {
      events.push(TelemetryEvent.parse({
        schema_version: "telemetry.event.v1", session_id, event_id: "fixture-start", timestamp: run.started_at,
        type: "session_started", origin: run.data_origin, provenance: "measured", payload: {},
      }));
    }
    const report = profile(reconstruct(events)[0]!, pricing);
    const runtimeProfile = profile(reconstruct(runtimeEvents)[0]!);
    rows.push({
      experiment_id: run.experiment_id, run_id: run.run_id, session_id, profiler_report_id: profilerId(session_id),
      runtime_mode: "observe", status: run.status, validation: run.quality.status,
      runtime_origin: "real_local", operations, fallback_count: operations.filter(op => op.outcome === "restored").length,
      profile: report, runtime_profile: runtimeProfile, runtime_profiler_report_id: profilerId(runtimeProfile.session_id),
      runtime_budget: runtime.budgetStatus(),
    });
  }
  return AccountingReport.parse({
    schema_version: "benchmark.accounting.v1", benchmark, rows,
    hypothetical_cost_per_success: costPerSuccess(rows.map(row => ({
      successful: row.status === "success" && benchmark.runs.find(run => run.run_id === row.run_id)!.quality.critical_passed,
      cost: row.profile.cost_assessment?.kind === "hypothetical_api_equivalent" ? row.profile.cost_assessment.trillionths_usd : null,
    }))),
  });
}
