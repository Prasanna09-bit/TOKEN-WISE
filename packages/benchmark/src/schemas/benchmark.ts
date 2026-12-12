import { z } from "zod";
import { DataOriginSchema, MetricValueSchema } from "./provenance.js";
import { CanonicalUsageSchema } from "./usage.js";

export const ComplexityLevelSchema = z.enum(["simple", "moderate", "complex", "deep"]);
export const RiskLevelSchema = z.enum(["low", "medium", "high", "critical"]);
export const ExecutionModeSchema = z.enum(["offline_fixture", "live_model"]);
export const RunStatusSchema = z.enum(["success", "failed", "timeout", "skipped", "blocked", "cancelled"]);
export const QualityStatusSchema = z.enum(["PASS", "PARTIAL", "FAIL", "ERROR"]);
export const ValidatorCriticalitySchema = z.enum(["critical", "advisory"]);

export const AcceptanceCriterionSchema = z.object({
  id: z.string().min(1),
  description: z.string().min(1),
  critical: z.boolean().default(true),
});

export const ValidatorConfigSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().min(1),
    type: z.literal("exact_output"),
    criticality: ValidatorCriticalitySchema.default("critical"),
    expected: z.string(),
    trim: z.boolean().default(true),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("normalized_text"),
    criticality: ValidatorCriticalitySchema.default("critical"),
    required_substrings: z.array(z.string().min(1)).min(1),
    case_sensitive: z.boolean().default(false),
    max_words: z.number().int().positive().optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("forbidden_patterns"),
    criticality: ValidatorCriticalitySchema.default("critical"),
    patterns: z.array(z.string().min(1)).min(1),
    case_sensitive: z.boolean().default(false),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("json_fields"),
    criticality: ValidatorCriticalitySchema.default("critical"),
    required_fields: z.array(z.string().min(1)).min(1),
    expected_values: z.record(z.unknown()).optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("file_check"),
    criticality: ValidatorCriticalitySchema.default("critical"),
    path: z.string().min(1),
    must_exist: z.boolean().default(true),
    exact_content: z.string().optional(),
    contains: z.array(z.string()).default([]),
    not_contains: z.array(z.string()).default([]),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("exit_code"),
    criticality: ValidatorCriticalitySchema.default("critical"),
    expected_code: z.number().int().nonnegative(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("acceptance_criteria"),
    criticality: ValidatorCriticalitySchema.default("critical"),
    required_ids: z.array(z.string().min(1)).min(1),
  }),
]);

export type ValidatorConfig = z.infer<typeof ValidatorConfigSchema>;

export const BenchmarkTaskSchema = z.object({
  schema_version: z.literal("benchmark.task.v1"),
  task_id: z.string().regex(/^task-[a-z0-9-]+$/),
  name: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  complexity: ComplexityLevelSchema,
  risk_level: RiskLevelSchema,
  instructions: z.string().min(1),
  fixture_ref: z.string().min(1),
  expected_outcomes: z.array(z.string().min(1)).min(1),
  acceptance_criteria: z.array(AcceptanceCriterionSchema).min(1),
  validators: z.array(ValidatorConfigSchema).min(1),
  execution_constraints: z.object({
    timeout_ms: z.number().int().positive().max(120_000),
    max_output_bytes: z.number().int().positive(),
    max_fixture_bytes: z.number().int().positive(),
    allow_network: z.literal(false),
  }),
  supported_modes: z.array(ExecutionModeSchema).min(1),
  revision: z.string().min(1),
  control_task: z.boolean().default(false),
});

export type BenchmarkTask = z.infer<typeof BenchmarkTaskSchema>;

export const OptimizationProfileSchema = z.enum([
  "none",
  "lite",
  "core",
  "coding",
  "research",
  "mcp",
  "delegation",
  "full",
  "runtime",
  "competitor",
]);
export type OptimizationProfile = z.infer<typeof OptimizationProfileSchema>;

export const ExperimentGroupSchema = z.object({
  group_id: z.string().regex(/^[a-z0-9][a-z0-9_-]*$/),
  label: z.string().min(1),
  kind: z.enum(["baseline", "tokenwise_lite", "tokenwise_full", "tokenwise_runtime", "competitor"]),
  profile: OptimizationProfileSchema,
  adapter: z.string().nullable().default(null),
  scenario_override: z.string().regex(/^[a-z0-9][a-z0-9_-]*$/).optional(),
});
export type ExperimentGroup = z.infer<typeof ExperimentGroupSchema>;

export const BenchmarkExperimentSchema = z.object({
  schema_version: z.literal("benchmark.experiment.v1"),
  experiment_id: z.string().regex(/^[a-z0-9][a-z0-9-_]*$/),
  name: z.string().min(1),
  description: z.string().min(1),
  task_ids: z.union([z.literal("*"), z.array(z.string().min(1)).min(1)]),
  execution_mode: ExecutionModeSchema.default("offline_fixture"),
  groups: z.array(ExperimentGroupSchema).min(1),
  repetitions: z.number().int().min(1).max(50).default(1),
  seed: z.number().int().optional(),
  timeout_ms: z.number().int().positive().max(120_000).default(15_000),
  environment_constraints: z.object({
    allow_network: z.literal(false),
    allow_paid_api: z.boolean().default(false),
    max_usd_total: z.number().nonnegative().default(0),
  }),
  usage_collection: z.enum(["fixture_replay", "provider_api"]),
  quality_scoring: z.enum(["deterministic_validators"]),
  cache_condition: z.enum(["cold", "warm", "mixed", "not_applicable"]).default("not_applicable"),
  output_dir: z.string().min(1).default("benchmarks/results"),
}).strict().superRefine((experiment, context) => {
  const groupIds = experiment.groups.map(group => group.group_id);
  if (new Set(groupIds).size !== groupIds.length) {
    context.addIssue({ code: "custom", path: ["groups"], message: "Duplicate group IDs" });
  }
  const tasks = experiment.task_ids;
  if (tasks !== "*" && new Set(tasks).size !== tasks.length) {
    context.addIssue({ code: "custom", path: ["task_ids"], message: "Duplicate task IDs" });
  }
});
export type BenchmarkExperiment = z.infer<typeof BenchmarkExperimentSchema>;

export const ValidatorResultSchema = z.object({
  validator_id: z.string().min(1),
  type: z.string().min(1),
  passed: z.boolean(),
  score: z.number().min(0).max(1),
  criticality: ValidatorCriticalitySchema,
  evidence: z.string(),
  failure_reason: z.string().nullable(),
  duration_ms: z.number().nonnegative(),
});
export type ValidatorResult = z.infer<typeof ValidatorResultSchema>;

export const InstructionOverheadSchema = z.object({
  profile: OptimizationProfileSchema,
  profile_hash: z.string().nullable(),
  estimated_instruction_tokens: MetricValueSchema,
  included_in_provider_input: z.boolean(),
  measurement_method: z.string().min(1),
});
export type InstructionOverhead = z.infer<typeof InstructionOverheadSchema>;

export const BenchmarkRunSchema = z.object({
  schema_version: z.literal("benchmark.run.v1"),
  run_id: z.string().min(1),
  experiment_id: z.string().min(1),
  task_id: z.string().min(1),
  task_revision: z.string().min(1),
  repetition_index: z.number().int().positive(),
  execution_mode: ExecutionModeSchema,
  data_origin: DataOriginSchema,
  group_id: z.string().min(1),
  optimization_profile: OptimizationProfileSchema,
  model_id: z.string().nullable(),
  agent_id: z.string().nullable(),
  agent_version: z.string().nullable(),
  repo_revision: z.string().min(1),
  environment: z.object({
    os: z.string().min(1),
    arch: z.string().min(1),
    node_version: z.string().min(1),
  }),
  config_fingerprint: z.string().min(1),
  started_at: z.string().datetime(),
  ended_at: z.string().datetime(),
  status: RunStatusSchema,
  usage: CanonicalUsageSchema.nullable(),
  instruction_overhead: InstructionOverheadSchema,
  latency_ms: MetricValueSchema,
  quality: z.object({
    status: QualityStatusSchema,
    critical_passed: z.boolean(),
    score: z.number().min(0).max(1),
    validators: z.array(ValidatorResultSchema),
  }),
  tool_calls: MetricValueSchema,
  retries: MetricValueSchema,
  errors: z.array(z.string()),
  warnings: z.array(z.string()),
  artifact_refs: z.array(z.string()),
  reproducibility: z.object({
    fixture_hash: z.string().min(1),
    config_fingerprint: z.string().min(1),
    functional_digest: z.string().min(1),
  }),
}).strict().superRefine((run, context) => {
  if (Date.parse(run.ended_at) < Date.parse(run.started_at) ||
      run.reproducibility.config_fingerprint !== run.config_fingerprint ||
      (run.status === "success" && !run.quality.critical_passed)) {
    context.addIssue({ code: "custom", message: "Contradictory run metadata" });
  }
});
export type BenchmarkRun = z.infer<typeof BenchmarkRunSchema>;

export const NumericSummarySchema = z.object({
  sample_count: z.number().int().nonnegative(),
  missing_count: z.number().int().nonnegative(),
  mean: z.number().finite().nullable(),
  median: z.number().finite().nullable(),
  min: z.number().finite().nullable(),
  max: z.number().finite().nullable(),
  stddev: z.number().finite().nullable(),
  p90: z.number().finite().nullable(),
  provenance_summary: z.string(),
});
export type NumericSummary = z.infer<typeof NumericSummarySchema>;

export const GroupSummarySchema = z.object({
  group_id: z.string().min(1),
  label: z.string().min(1),
  total_runs: z.number().int().nonnegative(),
  status_counts: z.object({
    success: z.number().int().nonnegative(),
    failed: z.number().int().nonnegative(),
    timeout: z.number().int().nonnegative(),
    skipped: z.number().int().nonnegative(),
    blocked: z.number().int().nonnegative(),
    cancelled: z.number().int().nonnegative(),
  }),
  quality_pass_count: z.number().int().nonnegative(),
  task_success_rate: z.number().min(0).max(1).nullable(),
  input_tokens: NumericSummarySchema,
  output_tokens: NumericSummarySchema,
  total_tokens: NumericSummarySchema,
  instruction_overhead_tokens: NumericSummarySchema,
  latency_ms: NumericSummarySchema,
  tool_calls: NumericSummarySchema,
  total_cost_usd: z.number().finite().nonnegative().nullable(),
  cost_per_successful_task_usd: z.number().finite().nonnegative().nullable(),
});
export type GroupSummary = z.infer<typeof GroupSummarySchema>;

export const DeltaComparisonSchema = z.object({
  baseline_value: z.number().finite().nullable(),
  target_value: z.number().finite().nullable(),
  absolute_delta: z.number().finite().nullable(),
  percent_delta: z.number().finite().nullable(),
  status: z.enum(["computed", "undefined_zero_baseline", "unavailable"]),
});

export const GroupComparisonSchema = z.object({
  baseline_group_id: z.string().min(1),
  target_group_id: z.string().min(1),
  paired_task_count: z.number().int().nonnegative(),
  total_tokens_delta: DeltaComparisonSchema,
  input_tokens_delta: DeltaComparisonSchema,
  output_tokens_delta: DeltaComparisonSchema,
  tool_calls_delta: DeltaComparisonSchema,
  cost_per_success_delta: DeltaComparisonSchema,
  success_rate_delta_pp: z.number().finite().nullable(),
  net_overhead_break_even: z.object({
    net_token_savings: z.number().finite().nullable(),
    verdict: z.enum(["net_savings", "overhead_exceeds_savings", "break_even", "unavailable"]),
    notes: z.string(),
  }),
  paired_tasks: z.array(
    z.object({
      task_id: z.string().min(1),
      baseline_total_tokens: z.number().finite().nullable(),
      target_total_tokens: z.number().finite().nullable(),
      token_delta: DeltaComparisonSchema,
      baseline_quality: QualityStatusSchema.nullable(),
      target_quality: QualityStatusSchema.nullable(),
    })
  ),
});
export type GroupComparison = z.infer<typeof GroupComparisonSchema>;

export const BenchmarkReportSchema = z.object({
  schema_version: z.literal("benchmark.report.v1"),
  report_id: z.string().min(1),
  generated_at: z.string().min(1),
  experiment_id: z.string().min(1),
  experiment_name: z.string().min(1),
  execution_mode: ExecutionModeSchema,
  data_origin: DataOriginSchema,
  notice: z.string().min(1),
  dataset_revisions: z.array(
    z.object({
      task_id: z.string().min(1),
      revision: z.string().min(1),
      fixture_hash: z.string().min(1),
    })
  ),
  config_fingerprint: z.string().min(1),
  environment: z.object({
    os: z.string().min(1),
    arch: z.string().min(1),
    node_version: z.string().min(1),
    repo_revision: z.string().min(1),
  }),
  groups: z.array(ExperimentGroupSchema),
  runs: z.array(BenchmarkRunSchema),
  group_summaries: z.array(GroupSummarySchema),
  comparisons: z.array(GroupComparisonSchema),
  missing_data: z.array(z.string()),
  warnings: z.array(z.string()),
  reproduction_commands: z.array(z.string()),
  limitations: z.array(z.string()),
}).strict().superRefine((report, context) => {
  const runIds = report.runs.map(run => run.run_id);
  if (new Set(runIds).size !== runIds.length || report.runs.some(run =>
    run.experiment_id !== report.experiment_id || run.config_fingerprint !== report.config_fingerprint ||
    run.execution_mode !== report.execution_mode || run.data_origin !== report.data_origin)) {
    context.addIssue({ code: "custom", path: ["runs"], message: "Duplicate or inconsistent report runs" });
  }
});
export type BenchmarkReport = z.infer<typeof BenchmarkReportSchema>;
