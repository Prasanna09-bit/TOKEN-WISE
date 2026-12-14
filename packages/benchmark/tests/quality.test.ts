import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { assessQuality } from "../src/quality/engine.js";
import { TaskContract, verifyOutput } from "../src/quality/contracts.js";
import { cleanupIsolatedWorkspace, createIsolatedWorkspace } from "../src/security/guards.js";
import { runQualityFixtures } from "../src/runners/qualityFixtures.js";

test("deterministic benchmark validates outcomes and accounts for recovery separately", () => {
  const report = runQualityFixtures();
  assert.equal(report.benchmark.runs.length, 30);
  const task = report.tasks.find(item => item.id === "tight-recovery")!;
  const recovered = task.outcomes.find(row => row.strategy === "compact_recovery")!;
  assert.equal(task.outcomes.find(row => row.strategy === "compact")?.success, false);
  assert.equal(recovered.success, true);
  assert.equal(recovered.attempts.length, 2);
  assert.equal(recovered.total_delivered_bytes, recovered.attempts.reduce((sum,row) => sum + row.delivered_bytes, 0));
  assert.ok(recovered.recovered_bytes > 0);
  assert.equal(recovered.model_usage, null);
  assert.equal(report.tasks.find(item => item.id === "exhausted")?.outcomes.at(-1)?.outcome, "retry_limit");
});

test("validation distinguishes bad shape, incorrect value and unavailable oracle", () => {
  assert.equal(verifyOutput(".", { value: 7 }, { value: 9 }).failure, "incorrect_value");
  assert.equal(verifyOutput(".", { answer: 9 }, { value: 9 }).failure, "invalid_structure");
  assert.equal(verifyOutput(".", { value: 7 }, undefined).status, "unavailable");
  assert.equal(verifyOutput(".", null, { value: 9 }, true).failure, "ambiguous_context");
  assert.throws(() => TaskContract.parse({ schema_version: "quality.contract.v1" }));
});

test("read-only recovery stops on budget exhaustion and authorization revocation", () => {
  const root = createIsolatedWorkspace();
  try {
    fs.writeFileSync(path.join(root, "fixture.json"), '{"limit":5}');
    const task = { schema_version: "quality.contract.v1", id: "restricted", query: "limit",
      selector: { kind: "json_field", key: "limit" }, budget_bytes: 155, max_attempts: 2 };
    assert.equal(assessQuality(root, task, "compact_recovery", { value: 5 }).outcome, "recovery_budget");
    let checks = 0;
    assert.throws(() => assessQuality(root, { ...task, recovery_bytes: 500 }, "compact_recovery",
      { value: 5 }, () => ++checks < 4), /authorization revoked/);
  } finally { cleanupIsolatedWorkspace(root); }
});
