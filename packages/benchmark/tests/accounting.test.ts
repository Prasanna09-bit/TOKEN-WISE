import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { AccountingReport, costPerSuccess, runAccountingBenchmark } from "../src/reporters/accounting.js";

test("cost includes failed attempts, preserves exact fractions and leaves incomplete costs unavailable", () => {
  assert.deepEqual(costPerSuccess([
    { successful: true, cost: "1" }, { successful: true, cost: "2" }, { successful: false, cost: "4" },
  ]).per_success, { numerator: "7", denominator: 2 });
  assert.equal(costPerSuccess([{ successful: false, cost: "4" }]).per_success, null);
  assert.equal(costPerSuccess([{ successful: true, cost: null }]).total_trillionths_usd, null);
});

test("controlled accounting correlates real operation measurements and synthetic token pricing independently", async () => {
  const repo = fileURLToPath(new URL("../../../../", import.meta.url));
  const report = await runAccountingBenchmark(repo);
  assert.equal(report.rows.length, 2);
  assert.equal(report.hypothetical_cost_per_success.successes, 2);
  assert.equal(report.hypothetical_cost_per_success.total_trillionths_usd, "306000000");
  const [first, second] = report.rows;
  assert.ok(first && second);
  assert.equal(first.profile.total_tokens.value, 100);
  assert.equal(first.profile.cached_tokens.value, 10);
  assert.equal(first.profile.reasoning_tokens.value, 12);
  assert.equal(first.profile.cost_assessment?.kind, "hypothetical_api_equivalent");
  assert.equal(first.profile.cost_usd.value, null);
  assert.equal(first.runtime_profile.total_tokens.value, null);
  assert.equal(first.runtime_profile.tool_calls.value, 2);
  assert.equal(first.runtime_budget.tool_operations, 2);
  assert.equal(first.runtime_budget.reported_tokens, null);
  assert.notEqual(first.session_id, second.session_id);
  assert.throws(() => AccountingReport.parse({ ...report, rows: [first] }), /Missing benchmark row/);
  assert.throws(() => AccountingReport.parse({ ...report, rows: [first, { ...second, session_id: first.session_id }] }), /conflicting/);
  assert.throws(() => AccountingReport.parse({
    ...report, rows: [first, { ...second, operations: first.operations }],
  }), /Duplicate operation/);
});
