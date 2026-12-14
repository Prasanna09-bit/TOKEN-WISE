import fs from "node:fs";
import path from "node:path";
import { cleanupIsolatedWorkspace, computeSha256, createIsolatedWorkspace } from "../security/guards.js";
import { assessQuality, QualityStrategy } from "../quality/engine.js";
import { sharedOfflineReport } from "../reporters/offlineEvaluation.js";

const source = {
  "settings.json": '{"timeoutMs":1500,"diagnostics":false}',
  "access.ts": 'export function check(s) {\n  if (!s.active) throw Error("inactive");\n  return s;\n}\n',
  "guide.md": "# Notes\n\nUse the backup worker only during queue maintenance.\n\nRecovery never retries cancelled jobs.\n",
};
const contract = { schema_version: "quality.contract.v1", budget_bytes: 600,
  recovery_bytes: 640, max_attempts: 2, timeout_ms: 10000 } as const;
const definitions = [
  { task: { ...contract, id: "configuration", query: "timeoutMs", selector: { kind: "json_field", key: "timeoutMs" } }, expected: { value: 1500 } },
  { task: { ...contract, id: "authorization", query: "check active", selector: { kind: "source_line", prefix: "if (!s.active)" } }, expected: { value: 'if (!s.active) throw Error("inactive");' } },
  { task: { ...contract, id: "documentation", query: "cancelled jobs", selector: { kind: "source_line", prefix: "Recovery never" } }, expected: { value: "Recovery never retries cancelled jobs." } },
  { task: { ...contract, id: "tight-recovery", query: "check active", budget_bytes: 160, selector: { kind: "source_line", prefix: "if (!s.active)" } }, expected: { value: 'if (!s.active) throw Error("inactive");' } },
  { task: { ...contract, id: "exhausted", query: "check active", budget_bytes: 160, max_attempts: 1, selector: { kind: "source_line", prefix: "if (!s.active)" } }, expected: { value: 'if (!s.active) throw Error("inactive");' } },
  { task: { ...contract, id: "missing-approval", query: "timeoutMs", selector: { kind: "json_field", key: "timeoutMs" } }, expected: undefined },
];

export function runQualityFixtures() {
  const root = createIsolatedWorkspace();
  try {
    for (const [name, contents] of Object.entries(source)) fs.writeFileSync(path.join(root, name), contents);
    const fingerprint = computeSha256(JSON.stringify([source, definitions]));
    const experiment_id = "quality-deterministic-" + fingerprint.slice(0, 12);
    const strategies = QualityStrategy.options;
    const tasks = definitions.map(({ task, expected }) => ({ id: task.id, outcomes: strategies.map(strategy =>
      assessQuality(root, task, strategy, expected)) }));
    const report = sharedOfflineReport(experiment_id, fingerprint, "Quality and bounded recovery",
      strategies.flatMap(strategy => tasks.map(task => {
        const outcome = task.outcomes.find(row => row.strategy === strategy)!;
        return { task_id: task.id, group_id: strategy, run_id: [experiment_id,task.id,strategy].join("-"),
          duration_ms: outcome.duration_ms, validation_ms: outcome.attempts.reduce((sum, attempt) => sum + attempt.validation.duration_ms, 0), passed: outcome.success, ...(outcome.outcome === "unavailable" || outcome.outcome === "inconclusive" ? { status: "skipped" as const } : {}), score: Number(outcome.success), evidence: outcome.outcome };
      })), "node tools/tokenwise.mjs benchmark quality --json", "deterministic output");
    return { experiment_id, model_usage: null, billing: null, tasks,
      aggregates: strategies.map(strategy => {
        const outcomes = tasks.map(task => task.outcomes.find(row => row.strategy === strategy)!);
        return { strategy, attempted: outcomes.length, successful: outcomes.filter(row => row.success).length,
          initial_successful: outcomes.filter(row => row.attempts[0]?.validation.status === "passed").length,
          total_delivered_bytes: outcomes.reduce((sum, row) => sum + row.total_delivered_bytes, 0),
          recovered_bytes: outcomes.reduce((sum, row) => sum + row.recovered_bytes, 0),
          recovery_actions: outcomes.reduce((sum, row) => sum + row.recovery.length, 0),
          regressions_vs_full: tasks.filter(task => task.outcomes[0]?.success &&
            !task.outcomes.find(row => row.strategy === strategy)?.success).map(task => task.id),
        };
      }), benchmark: report };
  } finally { cleanupIsolatedWorkspace(root); }
}
