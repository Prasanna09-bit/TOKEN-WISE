import assert from "node:assert/strict";
import { test } from "node:test";
import { EvidenceHistory, EvaluationRecord, selectStrategy, taskFeatures } from "../src/learning/policy.js";

const features = taskFeatures({ selector: { kind: "source_line" }, budget_bytes: 400 });
const policy = { schema_version: "strategy.policy.v1", mode: "adaptive_advisory" } as const;
const base = {
  schema_version: "strategy.evaluation.v1", attempt_id: "attempt", task_id: "task", project: "project",
  origin: "deterministic_fixture", provider: null, model: null, agent_version: null,
  implementation: "quality-executor-v1", strategy: "lexical", policy_version: "strategy.policy.v1", features,
  execution: { budget_bytes: 400, recovery_bytes: 0, max_attempts: 1, timeout_ms: 2000 },
  outcome: "passed", independently_validated: true, delivered_bytes: 50,
  recovery_actions: [], validation_ms: 0.1, recovery_ms: 0, elapsed_ms: 1, usage: null, cost: null,
} as const;

test("history rejects conflicting observations and does not count exact repeats", () => {
  const history = new EvidenceHistory();
  assert.equal(history.append(base), true);
  assert.equal(history.append(base), false);
  assert.throws(() => history.append({ ...base, delivered_bytes: 51 }), /Conflicting/);
  assert.throws(() => EvaluationRecord.parse({ ...base, origin: "actual_model" }), /Incompatible/);
});

test("low sample evidence and actual-model data cannot trigger a fixture recommendation", () => {
  const history = new EvidenceHistory();
  history.append(base);
  history.append({ ...base, attempt_id: "real", origin: "actual_model", provider: "provider", model: "model", agent_version: "1" });
  history.append({ ...base, attempt_id: "unknown", outcome: "unavailable", independently_validated: false });
  const decision = selectStrategy(policy, features, history.snapshot(), "project", ["lexical", "structural"], true);
  assert.equal(decision.selected, "lexical");
  assert.equal(decision.recommendation, null);
  assert.equal(decision.profiles[0]?.n, 1);
  assert.equal(decision.profiles[0]?.excluded, 1);
});

test("qualified advice stays advisory and cannot override current scope or strategy eligibility", () => {
  const history = new EvidenceHistory();
  for (let i = 0; i < 5; i++) {
    history.append({ ...base, attempt_id: "lexical-" + i });
    history.append({ ...base, attempt_id: "structural-" + i, strategy: "structural", delivered_bytes: 40 });
  }
  const snapshot = history.snapshot();
  const advise = selectStrategy(policy, features, snapshot, "project", ["lexical", "structural"], true);
  assert.equal(advise.selected, "lexical");
  assert.equal(advise.recommendation, "structural");
  assert.equal(selectStrategy({ ...policy, mode: "observe" }, features, snapshot, "project", ["lexical", "structural"], true).recommendation, null);
  assert.equal(selectStrategy(policy, features, snapshot, "different-project", ["lexical", "structural"], true).recommendation, null);
  assert.equal(selectStrategy(policy, features, snapshot, "project", ["lexical"], false).selected, null);
  assert.equal(selectStrategy(policy, features, snapshot, "project", ["lexical"], true).recommendation, "lexical");
});

test("policy snapshot independently matches the 5/5 Wilson bound and rollback stays authorized", async () => {
  const { freezePolicy, restorePolicy } = await import("../src/learning/policy.js");
  const history = new EvidenceHistory();
  for (let i = 0; i < 5; i++) history.append({ ...base, attempt_id: "verified-" + i });
  history.append({ ...base, project: "different-project" });
  const frozen = freezePolicy("project", policy, history);
  history.append({ ...base, attempt_id: "new", outcome: "failed" });
  const restored = restorePolicy(frozen, "project", true);
  const original = selectStrategy(policy, features, frozen.records, "project", ["lexical"], true);
  const decision = selectStrategy(restored.policy, features, restored.records, "project", ["lexical"], true);
  assert.deepEqual(decision, original);
  assert.equal(restored.records.length, 5);
  assert.ok(Math.abs(decision.profiles[0]!.lower_bound! - 5 / (5 + 1.96 ** 2)) < 1e-12);
  assert.throws(() => restorePolicy(frozen, "project", false), /authorization/);
  assert.throws(() => restorePolicy(frozen, "different-project", true), /scope/);
  assert.throws(() => restorePolicy({ ...frozen, checksum: "0".repeat(64) }, "project", true), /checksum/);
  assert.throws(() => restorePolicy({ ...frozen, schema_version: "strategy.snapshot.v9" }, "project", true));
  assert.equal(selectStrategy(restored.policy, features, restored.records, "project", ["structural"], true).selected, null);
});
