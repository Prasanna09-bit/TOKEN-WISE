import assert from "node:assert/strict";
import { test } from "node:test";
import { qualify } from "../src/runtime/qualification.js";

test("qualification measures equivalent authorized reads and validates fallback and filtering", async () => {
  const result = await qualify(4, 4);
  assert.equal(result.report.length, 24);
  assert.equal(result.model_usage, null);
  assert.equal(result.origin, "real_local");
  assert.ok(result.filtering.input_bytes > result.filtering.output_bytes);
  assert.equal(result.unsupported_bypass, "passed");
  assert.ok(result.report.every(row => row.verified_reads === 4 && row.correctness === "passed"));
  assert.ok(result.report.every(row => row.elapsed_ms.min >= 0 && Number.isFinite(row.net_median_ms)));
  assert.ok(result.report.filter(row => row.mode === "direct").every(row =>
    row.reuse === 0 && row.net_median_ms === 0 && row.policy_cache_ms === null));
  const fallback = result.report.find(row => row.mode === "conservative" && row.workload === "failed_strategy");
  assert.equal(fallback?.fallback, 4);
  assert.equal(fallback?.fallback_ms?.n, 4);
  assert.equal(result.report.find(row => row.mode === "balanced" && row.workload === "modified_read")?.reuse, 0);
});
