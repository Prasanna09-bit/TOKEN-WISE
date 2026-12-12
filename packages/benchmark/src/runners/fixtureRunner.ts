import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { z } from "zod";
import { LoadedTask, loadTaskRegistry, selectTasksFromRegistry } from "../registry/taskRegistry.js";
import {
  BenchmarkExperiment,
  BenchmarkExperimentSchema,
  BenchmarkRun,
  BenchmarkRunSchema,
  ExperimentGroup,
  RunStatusSchema,
} from "../schemas/benchmark.js";
import { createMetricValue, unavailableMetric } from "../schemas/provenance.js";
import { CanonicalUsage } from "../schemas/usage.js";
import {
  cleanupIsolatedWorkspace,
  computeSha256,
  copyDirectorySafely,
  hashDirectorySafely,
  createIsolatedWorkspace,
  readJsonFileSafely,
  redactSensitiveText,
  resolveSafeSubpath,
} from "../security/guards.js";
import { ModelPricingEntry, normalizeUsageEvents } from "../usage/normalizer.js";
import { measureProfileOverhead } from "../usage/overhead.js";
import { evaluateQualityValidators } from "../validators/qualityValidators.js";

export class UnsupportedExecutionModeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsupportedExecutionModeError";
  }
}

export const FixtureScenarioSchema = z.object({
  schema_version: z.literal("benchmark.fixture_scenario.v1"),
  scenario_id: z.string().min(1),
  outcome: RunStatusSchema.default("success"),
  simulated_duration_ms: z.number().nonnegative().default(10),
  output_text: z.string().default(""),
  exit_code: z.number().int().nonnegative().default(0),
  file_edits: z
    .array(
      z.object({
        path: z.string().min(1),
        content: z.string(),
      }).strict()
    )
    .default([]),
  usage_events: z
    .array(
      z.object({
        event_id: z.string().optional(),
        provider: z.string().min(1),
        mode: z.enum(["incremental", "cumulative"]).optional(),
        model_id: z.string().nullable().optional(),
        latency_ms: z.number().nonnegative().nullable().optional(),
        provider_cost_usd: z.number().nonnegative().nullable().optional(),
        tool_related_tokens: z.number().nonnegative().nullable().optional(),
        payload: z.unknown().refine((v) => v !== undefined, "payload is required"),
      })
    )
    .nullable(),
  included_in_provider_input: z.boolean().default(true),
  model_id: z.string().nullable().default("synthetic-fixture-model"),
  agent_id: z.string().nullable().default("synthetic-fixture-agent"),
  agent_version: z.string().nullable().default("0.0.0-fixture"),
  tool_calls: z.number().int().nonnegative().nullable().default(0),
  retries: z.number().int().nonnegative().nullable().default(0),
  satisfied_criteria_ids: z.array(z.string()).default([]),
  errors: z.array(z.string()).default([]),
  warnings: z.array(z.string()).default([]),
}).strict();

export type FixtureScenario = z.infer<typeof FixtureScenarioSchema>;

export interface RunExperimentOptions {
  repoRoot: string;
  experiment: BenchmarkExperiment;
  taskIdsOverride?: string[];
  pricingTable?: ReadonlyMap<string, ModelPricingEntry>;
  repoRevision?: string;
}

export interface ExperimentExecutionResult {
  experiment: BenchmarkExperiment;
  configFingerprint: string;
  tasks: LoadedTask[];
  runs: BenchmarkRun[];
}

function resolveScenarioRelPath(loadedTask: LoadedTask, group: ExperimentGroup): string {
  const scenarioName = group.scenario_override ?? group.group_id;
  const candidate = path.join(loadedTask.task.fixture_ref, "scenarios", `${scenarioName}.json`);
  return candidate;
}

function stableConfigFingerprint(experiment: BenchmarkExperiment, taskIds: string[]): string {
  const canonical = JSON.stringify({
    schema_version: experiment.schema_version,
    experiment_id: experiment.experiment_id,
    execution_mode: experiment.execution_mode,
    task_ids: taskIds,
    groups: experiment.groups,
    repetitions: experiment.repetitions,
    seed: experiment.seed ?? null,
    timeout_ms: experiment.timeout_ms,
    cache_condition: experiment.cache_condition,
    environment_constraints: experiment.environment_constraints,
    usage_collection: experiment.usage_collection,
    quality_scoring: experiment.quality_scoring,
  });
  return computeSha256(canonical).slice(0, 16);
}

/**
 * Execute a benchmark experiment strictly in offline_fixture mode.
 * Rejects live_model execution and unimplemented runtime/competitor adapters.
 */
export async function runOfflineExperiment(
  options: RunExperimentOptions
): Promise<ExperimentExecutionResult> {
  const experiment = BenchmarkExperimentSchema.parse(options.experiment);

  if (experiment.execution_mode !== "offline_fixture") {
    throw new UnsupportedExecutionModeError(
      `Execution mode '${experiment.execution_mode}' is not implemented or authorized in Phase 1. ` +
        `Only 'offline_fixture' is supported; live model execution requires explicit Phase 2+ provider adapters, authorization, and spending limits.`
    );
  }

  if (experiment.usage_collection !== "fixture_replay" || experiment.environment_constraints.allow_paid_api || experiment.environment_constraints.max_usd_total !== 0) {
    throw new UnsupportedExecutionModeError(
      "Offline experiments require fixture_replay, disabled paid APIs and a zero spending limit."
    );
  }

  for (const grp of experiment.groups) {
    if (grp.kind === "tokenwise_runtime" || grp.kind === "competitor" || grp.adapter !== null || grp.profile === "runtime" || grp.profile === "competitor") {
      throw new UnsupportedExecutionModeError(
        `Group '${grp.group_id}' (${grp.kind}) uses an execution adapter unavailable in Phase 1.`
      );
    }
  }

  const registry = loadTaskRegistry(options.repoRoot);
  const selectedTasks = selectTasksFromRegistry(
    registry,
    options.taskIdsOverride && options.taskIdsOverride.length > 0
      ? options.taskIdsOverride
      : experiment.task_ids
  );

  const configFingerprint = stableConfigFingerprint(
    experiment,
    selectedTasks.map((t) => t.task.task_id)
  );
  const repoRevision = options.repoRevision ?? "local-workspace";
  const runs: BenchmarkRun[] = [];

  for (const loadedTask of selectedTasks) {
    for (const group of experiment.groups) {
      for (let rep = 1; rep <= experiment.repetitions; rep++) {
        const run = await executeSingleFixtureRun({
          repoRoot: options.repoRoot,
          experiment,
          loadedTask,
          group,
          repetitionIndex: rep,
          configFingerprint,
          repoRevision,
          ...(options.pricingTable !== undefined ? { pricingTable: options.pricingTable } : {}),
        });
        runs.push(run);
      }
    }
  }

  return {
    experiment,
    configFingerprint,
    tasks: selectedTasks,
    runs,
  };
}

async function executeSingleFixtureRun(params: {
  repoRoot: string;
  experiment: BenchmarkExperiment;
  loadedTask: LoadedTask;
  group: ExperimentGroup;
  repetitionIndex: number;
  configFingerprint: string;
  repoRevision: string;
  pricingTable?: ReadonlyMap<string, ModelPricingEntry>;
}): Promise<BenchmarkRun> {
  const {
    repoRoot,
    experiment,
    loadedTask,
    group,
    repetitionIndex,
    configFingerprint,
    repoRevision,
    pricingTable,
  } = params;
  const { task } = loadedTask;
  const runId = `${experiment.experiment_id}__${task.task_id}__${group.group_id}__r${repetitionIndex}`;
  const startedAt = new Date().toISOString();

  const scenarioRelPath = resolveScenarioRelPath(loadedTask, group);
  const rawScenario = readJsonFileSafely(repoRoot, scenarioRelPath, task.execution_constraints.max_fixture_bytes);
  const scenario = FixtureScenarioSchema.parse(rawScenario);

  if (Buffer.byteLength(scenario.output_text, "utf8") > task.execution_constraints.max_output_bytes) {
    throw new Error(
      `Scenario output exceeds max_output_bytes (${task.execution_constraints.max_output_bytes}) for ${runId}`
    );
  }

  const overhead = await measureProfileOverhead({
    repoRoot,
    profile: group.profile,
    compact: group.profile === "coding" || group.profile === "core",
    includedInProviderInput: scenario.included_in_provider_input,
    origin: "synthetic_fixture",
  });

  const warnings: string[] = [
    "Synthetic offline fixture run; does not measure real model or agent behavior.",
    ...scenario.warnings,
  ];
  const errors: string[] = [...scenario.errors];

  let workspaceDir = "";
  let status = scenario.outcome;
  let usage: CanonicalUsage | null = null;

  try {
    workspaceDir = createIsolatedWorkspace();
    copyDirectorySafely(loadedTask.fixtureDir, workspaceDir, task.execution_constraints.max_fixture_bytes);

    const copiedHash = hashDirectorySafely(workspaceDir, task.execution_constraints.max_fixture_bytes).hash;
    if (copiedHash !== loadedTask.fixtureHash) throw new Error("Fixture changed after registry validation");

    // Apply synthetic file edits safely inside the isolated workspace only.
    for (const edit of scenario.file_edits) {
      const destFile = resolveSafeSubpath(workspaceDir, edit.path);
      fs.mkdirSync(path.dirname(destFile), { recursive: true });
      fs.writeFileSync(destFile, edit.content, "utf8");
    }

    const effectiveTimeout = Math.min(task.execution_constraints.timeout_ms, experiment.timeout_ms);
    if (scenario.simulated_duration_ms > effectiveTimeout && status === "success") {
      status = "timeout";
      errors.push(`Simulated execution exceeded timeout (${scenario.simulated_duration_ms}ms > ${effectiveTimeout}ms)`);
    }

    if (scenario.usage_events && scenario.usage_events.length > 0) {
      try {
        usage = normalizeUsageEvents(
          scenario.usage_events.map((ev) => ({
            ...ev,
            origin: "synthetic_fixture" as const,
          })),
          pricingTable ? { pricingTable } : {}
        );
        warnings.push(...usage.warnings);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        warnings.push(`Usage normalization failed: ${msg}`);
        if (status === "success") {
          status = "failed";
        }
        errors.push(`Usage normalization error: ${msg}`);
      }
    } else {
      warnings.push("Usage events missing/unavailable for this fixture scenario.");
    }

    const qualityEval =
      status === "timeout" || status === "skipped" || status === "blocked" || status === "cancelled"
        ? {
            status: "ERROR" as const,
            critical_passed: false,
            score: 0,
            validators: [],
          }
        : evaluateQualityValidators(task.validators, {
            workspaceDir,
            outputText: scenario.output_text,
            exitCode: scenario.exit_code,
            satisfiedCriteriaIds: scenario.satisfied_criteria_ids,
            maxOutputBytes: task.execution_constraints.max_output_bytes,
          });

    if (status === "success" && (!qualityEval.critical_passed || scenario.exit_code !== 0)) {
      status = "failed";
      warnings.push("Fixture run exited cleanly but failed one or more critical quality validators.");
    }

    const endedAt = new Date().toISOString();
    const functionalDigest = computeSha256(
      JSON.stringify({
        task_id: task.task_id,
        task_revision: task.revision,
        fixture_hash: loadedTask.fixtureHash,
        group_id: group.group_id,
        status,
        quality_status: qualityEval.status,
        quality_score: qualityEval.score,
        validators: qualityEval.validators.map((v) => ({
          id: v.validator_id,
          passed: v.passed,
          score: v.score,
        })),
        usage_totals: usage
          ? {
              input: usage.input_tokens.value,
              output: usage.output_tokens.value,
              total: usage.total_tokens.value,
            }
          : null,
      })
    ).slice(0, 16);

    return BenchmarkRunSchema.parse({
      schema_version: "benchmark.run.v1",
      run_id: runId,
      experiment_id: experiment.experiment_id,
      task_id: task.task_id,
      task_revision: task.revision,
      repetition_index: repetitionIndex,
      execution_mode: experiment.execution_mode,
      data_origin: "synthetic_fixture",
      group_id: group.group_id,
      optimization_profile: group.profile,
      model_id: scenario.model_id,
      agent_id: scenario.agent_id,
      agent_version: scenario.agent_version,
      repo_revision: repoRevision,
      environment: {
        os: `${os.platform()} ${os.release()}`,
        arch: os.arch(),
        node_version: process.version,
      },
      config_fingerprint: configFingerprint,
      started_at: startedAt,
      ended_at: endedAt,
      status,
      usage,
      instruction_overhead: overhead,
      latency_ms: createMetricValue({
        value: scenario.simulated_duration_ms,
        unit: "ms",
        provenance: "measured",
        source: "synthetic_fixture",
        origin: "synthetic_fixture",
      }),
      quality: { ...qualityEval, validators: qualityEval.validators.map(validator => ({
        ...validator, evidence: redactSensitiveText(validator.evidence),
        failure_reason: validator.failure_reason === null ? null : redactSensitiveText(validator.failure_reason),
      })) },
      tool_calls:
        scenario.tool_calls !== null
          ? createMetricValue({
              value: scenario.tool_calls,
              unit: "count",
              provenance: "measured",
              source: "synthetic_fixture",
              origin: "synthetic_fixture",
            })
          : unavailableMetric("count", "synthetic_fixture"),
      retries:
        scenario.retries !== null
          ? createMetricValue({
              value: scenario.retries,
              unit: "count",
              provenance: "measured",
              source: "synthetic_fixture",
              origin: "synthetic_fixture",
            })
          : unavailableMetric("count", "synthetic_fixture"),
      errors: errors.map(redactSensitiveText),
      warnings: warnings.map(redactSensitiveText),
      artifact_refs: [scenarioRelPath.replace(/\\/g, "/")],
      reproducibility: {
        fixture_hash: loadedTask.fixtureHash,
        config_fingerprint: configFingerprint,
        functional_digest: functionalDigest,
      },
    });
  } finally {
    if (workspaceDir) {
      cleanupIsolatedWorkspace(workspaceDir);
    }
  }
}
