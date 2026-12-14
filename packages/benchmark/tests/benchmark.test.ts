import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadTaskRegistry } from "../src/registry/taskRegistry.js";
import { buildBenchmarkReport } from "../src/reporters/reportGenerator.js";
import { FixtureScenarioSchema, runOfflineExperiment } from "../src/runners/fixtureRunner.js";
import { BenchmarkExperimentSchema, BenchmarkReportSchema, BenchmarkRunSchema, BenchmarkTaskSchema } from "../src/schemas/benchmark.js";
import { cleanupIsolatedWorkspace, createIsolatedWorkspace, readJsonFileSafely, resolveSafeSubpath } from "../src/security/guards.js";
import { normalizeUsageEvents, UsageEventInput } from "../src/usage/normalizer.js";
import { evaluateQualityValidators } from "../src/validators/qualityValidators.js";

const repo = fileURLToPath(new URL("../../../../", import.meta.url));
const experiment = BenchmarkExperimentSchema.parse(readJsonFileSafely(repo, "benchmarks/experiments/offline-baseline-vs-lite-and-full.json"));
const registry = loadTaskRegistry(repo);
const event: UsageEventInput = {
  event_id: "trace-1", provider: "openai_chat", origin: "synthetic_fixture",
  payload: { usage: { prompt_tokens: 20, completion_tokens: 10, total_tokens: 30,
    prompt_tokens_details: { cached_tokens: 5 }, completion_tokens_details: { reasoning_tokens: 3 } } },
};

test("schemas reject invalid tasks, duplicate groups and executable scenario fields", () => {
  assert.equal(registry.size, 7);
  assert.throws(() => BenchmarkTaskSchema.parse({ ...registry.get("task-001")!.task, revision: "" }));
  assert.throws(() => BenchmarkExperimentSchema.parse({ ...experiment, groups: [experiment.groups[0], experiment.groups[0]] }));
  assert.throws(() => FixtureScenarioSchema.parse({ schema_version: "benchmark.fixture_scenario.v1", scenario_id: "bad", usage_events: null, command: "test" }));
});

test("usage does not double-count cached or reasoning tokens or duplicated events", () => {
  const usage = normalizeUsageEvents([event, event]);
  assert.equal(usage.total_tokens.value, 30);
  assert.equal(usage.cached_read_tokens.value, 5);
  assert.equal(usage.reasoning_tokens.value, 3);
  assert.equal(usage.deduplicated_event_count, 1);
  assert.throws(() => normalizeUsageEvents([event, { ...event, provider_cost_usd: 0.01 }]), /Conflicting usage event identity/);
  assert.equal(usage.origin, "synthetic_fixture");
  assert.equal(usage.provider_cost_usd.value, null);
});

test("usage rejects invalid and unknown formats and picks the final cumulative sample", () => {
  assert.throws(() => normalizeUsageEvents([{ ...event, provider: "unknown" }]), /unsupported/i);
  assert.throws(() => normalizeUsageEvents([{ ...event, payload: { usage: { prompt_tokens: -1 } } }]));
  const usage = normalizeUsageEvents([{ ...event, mode: "cumulative" }, { ...event, mode: "cumulative", event_id: "trace-2" }]);
  assert.equal(usage.request_count.value, 1);
  assert.equal(usage.total_tokens.value, 30);
});

test("critical validation rejects malformed, incomplete and mismatched output", () => {
  const task = registry.get("task-003")!.task;
  for (const outputText of ["{", "{}", '{"middleware":"wrong","public_routes":[]}']) {
    const result = evaluateQualityValidators(task.validators, {
      workspaceDir: repo, outputText, exitCode: 0, satisfiedCriteriaIds: [], maxOutputBytes: 2000,
    });
    assert.equal(result.status, "FAIL");
  }
});

test("path escape, oversized inputs, and unowned cleanup are rejected", () => {
  const tmp = createIsolatedWorkspace();
  try {
    assert.throws(() => resolveSafeSubpath(tmp, "../outside"));
    assert.throws(() => resolveSafeSubpath(tmp, "file:stream"));
    assert.throws(() => cleanupIsolatedWorkspace(path.join(tmp, "tokenwise-bench-foreign")));
    fs.writeFileSync(path.join(tmp, "large.json"), "{}");
    assert.throws(() => readJsonFileSafely(tmp, "large.json", 1), /size limit/);
  } finally {
    cleanupIsolatedWorkspace(tmp);
  }
  assert.equal(fs.existsSync(tmp), false);
});

test("full replay is reproducible, schema-valid and leaves original fixtures intact", async () => {
  const run = () => runOfflineExperiment({ repoRoot: repo, experiment });
  const first = await run();
  const second = await run();
  assert.equal(first.runs.length, 42);
  assert.ok(first.runs.every(item => item.status === "success"));
  assert.deepEqual(first.runs.map(item => item.reproducibility), second.runs.map(item => item.reproducibility));
  const report = BenchmarkReportSchema.parse(buildBenchmarkReport(first, []));
  assert.ok(report.group_summaries.every(group => group.total_tokens.missing_count === 12));
  assert.ok(report.comparisons.every(comparison => comparison.paired_task_count === 7));
  assert.throws(() => BenchmarkRunSchema.parse({ ...first.runs[0], started_at: "yesterday" }));
  assert.throws(() => BenchmarkReportSchema.parse({ ...report, runs: [report.runs[0], report.runs[0]] }));
  assert.equal(loadTaskRegistry(repo).get("task-002")!.fixtureHash, registry.get("task-002")!.fixtureHash);
});

test("live and unimplemented adapters are rejected", async () => {
  await assert.rejects(runOfflineExperiment({ repoRoot: repo, experiment: { ...experiment, execution_mode: "live_model" } }), /not implemented/i);
  await assert.rejects(runOfflineExperiment({ repoRoot: repo, experiment: {
    ...experiment, groups: [{ ...experiment.groups[0]!, kind: "competitor" }],
  } }), /unavailable/i);
});

test("lightweight CLI entry point lists tasks, validates configuration and rejects invalid flags", () => {
  const cli = (...args: string[]) => execFileSync(process.execPath, ["tools/tokenwise.mjs", "benchmark", ...args], { cwd: repo, encoding: "utf8" });
  assert.match(cli("--help"), /Usage/);
  assert.equal(JSON.parse(cli("list", "--json")).tasks.length, 7);
  assert.equal(JSON.parse(cli("validate", "--json")).valid, true);
  const invalid = spawnSync(process.execPath, ["tools/tokenwise.mjs", "benchmark", "run", "--task"], { cwd: repo, encoding: "utf8" });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Invalid option/);
});

test("fixture faults are observable and cost per success is undefined for zero successes", async () => {
  const tmp = createIsolatedWorkspace();
  try {
    const task = registry.get("task-001")!.task;
    fs.mkdirSync(path.join(tmp, "benchmarks/tasks"), { recursive: true });
    fs.mkdirSync(path.join(tmp, task.fixture_ref, "scenarios"), { recursive: true });
    fs.writeFileSync(path.join(tmp, "benchmarks/tasks/task-001.json"), JSON.stringify(task));
    const file = path.join(tmp, task.fixture_ref, "scenarios/reference.json");
    const cases = [
      { fields: { outcome: "failed" }, expected: "failed" },
      { fields: { simulated_duration_ms: 20000 }, expected: "timeout" },
      { fields: { output_text: "incomplete", outcome: "success" }, expected: "failed" },
      { fields: { usage_events: [{ ...event, provider: "unsupported" }] }, expected: "failed" },
      { fields: { usage_events: [{ ...event, payload: { usage: { prompt_tokens: -1 } } }] }, expected: "failed" },
    ];
    for (const { fields, expected } of cases) {
      fs.writeFileSync(file, JSON.stringify({
        schema_version: "benchmark.fixture_scenario.v1", scenario_id: "fault",
        output_text: "value and identity", usage_events: null,
        satisfied_criteria_ids: ["AC-EQ", "AC-IS", "AC-EX"], ...fields,
      }));
      const result = await runOfflineExperiment({
        repoRoot: tmp, experiment: { ...experiment, groups: [experiment.groups[0]!], repetitions: 1 },
      });
      assert.equal(result.runs[0]!.status, expected);
      assert.equal(buildBenchmarkReport(result, []).group_summaries[0]!.cost_per_successful_task_usd, null);
    }
  } finally {
    cleanupIsolatedWorkspace(tmp);
  }
});

test("provider splits and inferred totals preserve accounting", () => {
  const anthropic = normalizeUsageEvents([{ ...event, provider: "anthropic", payload: {
    input_tokens: 12, cache_creation_input_tokens: 3, cache_read_input_tokens: 5, output_tokens: 4,
  } }]);
  assert.equal(anthropic.input_tokens.value, 20);
  assert.equal(anthropic.total_tokens.value, 24);
  assert.equal(anthropic.total_tokens.provenance, "inferred");
  const gemini = normalizeUsageEvents([{ ...event, provider: "gemini", payload: {
    promptTokenCount: 20, cachedContentTokenCount: 8, candidatesTokenCount: 4, thoughtsTokenCount: 3,
    toolUsePromptTokenCount: 2, totalTokenCount: 29,
  } }]);
  assert.equal(gemini.total_tokens.value, 29);
  assert.equal(gemini.output_tokens.value, 7);
  assert.throws(() => normalizeUsageEvents([{ ...event, payload: {
    prompt_tokens: 10, completion_tokens: 5, total_tokens: 3,
  } }]), /contradictory/i);
});

test("comparison accounts for overhead once, failed cost, and zero baselines", async () => {
  const { compareGroups, summarizeGroupRuns } = await import("../src/statistics/aggregator.js");
  const result = await runOfflineExperiment({ repoRoot: repo, experiment: { ...experiment, repetitions: 1 }, taskIdsOverride: ["task-001"] });
  const [base, lite] = result.runs;
  const [baseGroup, liteGroup] = experiment.groups;
  assert.ok(base && lite && baseGroup && liteGroup && base.usage && lite.usage);
  const setTotal = (run: typeof base, tokens: number, cost: number) => {
    assert.ok(run.usage);
    return { ...run, usage: { ...run.usage,
      total_tokens: { ...run.usage.total_tokens, value: tokens },
      provider_cost_usd: { ...run.usage.provider_cost_usd, value: cost, provenance: "measured" as const },
    } };
  };
  const baseline = setTotal(base, 100, 1);
  const failed = { ...setTotal(base, 120, 2), status: "failed" as const, repetition_index: 2 };
  const summary = summarizeGroupRuns(baseGroup, [baseline, failed]);
  assert.equal(summary.total_tokens.mean, 110);
  assert.equal(summary.total_tokens.median, 110);
  assert.equal(summary.total_tokens.stddev, 14.1421);
  assert.equal(summary.task_success_rate, 0.5);
  assert.equal(summary.cost_per_successful_task_usd, 3);
  assert.equal(summarizeGroupRuns(baseGroup, []).task_success_rate, null);
  const comparison = (tokens: number, overhead: number, baseTokens = 100) => {
    const b = setTotal(base, baseTokens, 1);
    const candidate = setTotal(lite, tokens, 2);
    const t = { ...candidate, instruction_overhead: { ...candidate.instruction_overhead,
      included_in_provider_input: false,
      estimated_instruction_tokens: { ...candidate.instruction_overhead.estimated_instruction_tokens, value: overhead },
    } };
    return compareGroups(summarizeGroupRuns(baseGroup, [b]), summarizeGroupRuns(liteGroup, [t]), [b, t]);
  };
  assert.equal(comparison(80, 10).net_overhead_break_even.verdict, "net_savings");
  assert.equal(comparison(80, 20).net_overhead_break_even.verdict, "break_even");
  assert.equal(comparison(80, 30).net_overhead_break_even.verdict, "overhead_exceeds_savings");
  assert.equal(comparison(80, 10).cost_per_success_delta.absolute_delta, 1);
  assert.equal(comparison(0, 0, 0).total_tokens_delta.status, "undefined_zero_baseline");
});
