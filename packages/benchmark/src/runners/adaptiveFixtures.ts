import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { z } from "zod";
import { TaskContract, TaskOutput } from "../quality/contracts.js";
import { assessQuality, QualityStrategy } from "../quality/engine.js";
import { EvidenceHistory, EvaluationRecord, freezePolicy, restorePolicy, selectStrategy, strategyCapabilities, taskFeatures } from "../learning/policy.js";
import { cleanupIsolatedWorkspace, computeSha256, createIsolatedWorkspace, readJsonFileSafely, resolveSafeSubpath } from "../security/guards.js";

const corpusSchema = z.object({
  schema_version: z.literal("quality.adaptive_fixture.v1"),
  projects: z.array(z.object({
    id: z.string().regex(/^[a-z][a-z0-9-]{0,39}$/), files: z.record(z.string().max(16000)),
    cases: z.array(z.object({
      split: z.enum(["development", "held_out"]), task: TaskContract, expected: TaskOutput.optional(),
    }).strict()).min(1).max(12),
  }).strict()).min(1).max(4),
}).strict();

export function runAdaptiveFixtures(repoRoot: string) {
  const corpus = corpusSchema.parse(readJsonFileSafely(repoRoot, "benchmarks/context/quality-adaptive.json", 256 * 1024));
  const fingerprint = computeSha256(JSON.stringify(corpus));
  const history = new EvidenceHistory();
  const policy = { schema_version: "strategy.policy.v1", mode: "adaptive_advisory", fixed: "lexical" } as const;
  const rows: Array<{ task_id: string; split: "development" | "held_out"; outcomes: EvaluationRecord[];
    advisory: ReturnType<typeof selectStrategy> | null; selection_ms: number | null }> = [];
  const seen = new Set<string>();
  for (const project of corpus.projects) {
    const root = createIsolatedWorkspace();
    try {
      if (Object.keys(project.files).length > 24) throw new Error("Fixture file limit exceeded");
      for (const [file, content] of Object.entries(project.files)) {
        const target = resolveSafeSubpath(root, file);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, content, { flag: "wx" });
      }
      const run = (fixture: typeof project.cases[number], strategy: typeof QualityStrategy.options[number]) => {
        const task = fixture.task;
        const result = assessQuality(root, task, strategy, fixture.expected);
        const candidate = result.attempts.at(-1)?.validation.status;
        const outcome = fixture.expected === undefined ? "unavailable" : result.success ? "passed" : candidate === "unavailable" ? "unavailable"
          : candidate === "failed" || result.outcome === "budget_conflict" ? "failed" : "inconclusive";
        return EvaluationRecord.parse({
          schema_version: "strategy.evaluation.v1", attempt_id: task.id + "-" + strategy, task_id: task.id,
          project: project.id, origin: "deterministic_fixture", provider: null, model: null, agent_version: null,
          implementation: "quality-executor-v1", strategy, policy_version: "strategy.policy.v1", features: taskFeatures(task),
          execution: { budget_bytes: task.budget_bytes, recovery_bytes: task.recovery_bytes, max_attempts: task.max_attempts,
            timeout_ms: task.timeout_ms },
          outcome, independently_validated: candidate === "passed" || candidate === "failed",
          delivered_bytes: result.total_delivered_bytes,
          recovery_actions: result.recovery.map(entry => ({ action: entry.action, applied: entry.status === "applied" })),
          validation_ms: result.attempts.reduce((sum, row) => sum + row.validation.duration_ms, 0),
          recovery_ms: result.recovery.reduce((sum, row) => sum + row.duration_ms, 0),
          elapsed_ms: result.duration_ms, usage: null, cost: null,
        });
      };
      const development = project.cases.filter(row => row.split === "development");
      for (const fixture of development) {
        if (seen.has(fixture.task.id)) throw new Error("Duplicate quality task ID");
        seen.add(fixture.task.id);
        const outcomes = QualityStrategy.options.map(strategy => run(fixture, strategy));
        for (const outcome of outcomes) history.append(outcome);
        rows.push({ task_id: fixture.task.id, split: fixture.split, outcomes, advisory: null, selection_ms: null });
      }
      const frozen = restorePolicy(freezePolicy(project.id, policy, history), project.id, true);
      for (const fixture of project.cases.filter(row => row.split === "held_out")) {
        if (seen.has(fixture.task.id)) throw new Error("Duplicate quality task ID");
        seen.add(fixture.task.id);
        const started = performance.now();
        const advisory = selectStrategy(frozen.policy, taskFeatures(fixture.task), frozen.records, project.id, QualityStrategy.options, true);
        const selection_ms = performance.now() - started;
        const outcomes = QualityStrategy.options.map(strategy => run(fixture, strategy));
        rows.push({ task_id: fixture.task.id, split: fixture.split, outcomes, advisory, selection_ms });
      }
    } finally { cleanupIsolatedWorkspace(root); }
  }
  const summaries = ["development", "held_out"].map(split => {
    const subset = rows.filter(row => row.split === split);
    const strategies = [...QualityStrategy.options, "conservative_default", ...(split === "held_out" ? ["adaptive_advisory"] : [])];
    return { split, tasks: subset.length, strategies: strategies.map(strategy => {
      const selected = subset.flatMap(row => {
        const key = strategy === "adaptive_advisory" ? row.advisory?.recommendation ?? "lexical"
          : strategy === "conservative_default" ? "lexical" : strategy;
        return row.outcomes.filter(outcome => outcome.strategy === key);
      });
      const passed = selected.filter(row => row.outcome === "passed").length;
      const bytes = selected.reduce((sum,row) => sum + row.delivered_bytes, 0);
      return { strategy, attempted: selected.length, passed,
        failed: selected.filter(row => row.outcome === "failed").length,
        inconclusive: selected.filter(row => row.outcome === "inconclusive").length,
        unavailable: selected.filter(row => row.outcome === "unavailable").length,
        total_bytes: bytes, bytes_per_verified_success: passed ? bytes/passed : null,
        recoveries: selected.reduce((sum,row) => sum + row.recovery_actions.filter(action => action.applied).length,0),
        selected_strategies: Object.fromEntries(QualityStrategy.options.map(choice => [choice, selected.filter(row => row.strategy === choice).length])),
      };
    }) };
  });
  return { schema_version: "strategy.benchmark.v1", fingerprint, origin: "deterministic_fixture",
    policy, capabilities: strategyCapabilities, frozen_development_records: history.snapshot().length,
    model_usage: null, actual_cost: null, rows, summaries };
}
