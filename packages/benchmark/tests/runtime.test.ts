import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { ReferenceRuntime, snapshotVersion, toTelemetry } from "../src/runtime/runtime.js";
import { profile } from "../src/telemetry/profile.js";
import { reconstruct } from "../src/telemetry/trace.js";

const records = [{ severity: "debug", text: "debug" }, { severity: "error", text: "retain" }] as const;
const output = [...records];
const op = {
  schema_version: "runtime.operation.v1", tool: "fixture.snapshot", resource: "resource",
  version: snapshotVersion(output), benefit_tokens: 20, overhead_tokens: 10,
} as const;
const config = { schema_version: "policy.config.v1" } as const;

test("observe preserves records and unknown or stale operations bypass", () => {
  const observe = new ReferenceRuntime(config);
  assert.deepEqual(observe.execute(op, output).output, output);
  assert.equal(observe.cacheStats().entries, 0);
  const runtime = new ReferenceRuntime({ ...config, mode: "balanced" });
  assert.equal(runtime.execute({ ...op, tool: "shell" }, output).decision.action, "bypass");
  assert.equal(runtime.execute(op, [{ severity: "error", text: "changed" }]).decision.risk, "unknown");
});

test("cache is isolated, bounded, versioned, and output mutation does not corrupt hits", () => {
  const options = { ...config, mode: "conservative", cache_entries: 1 } as const;
  const runtime = new ReferenceRuntime(options);
  runtime.execute(op, output).output[0]!.text = "mutated";
  assert.deepEqual(runtime.execute(op, output).output, output);
  assert.equal(runtime.cacheStats().hits, 1);
  assert.equal(new ReferenceRuntime(options).execute(op, output).event.outcome, "executed");
  runtime.execute({ ...op, resource: "other" }, output);
  assert.deepEqual(runtime.cacheStats(), { entries: 1, hits: 1 });
  assert.equal(runtime.execute(op, output).event.outcome, "executed");
  runtime.clear();
  assert.deepEqual(runtime.cacheStats(), { entries: 0, hits: 0 });
});

test("balanced filtering is opt-in and positive benefit is required", () => {
  const runtime = new ReferenceRuntime({ ...config, mode: "balanced" });
  const operation = { ...op, allow_filter: true };
  for (const benefit_tokens of [0, 10]) assert.deepEqual(runtime.execute({ ...operation, benefit_tokens }, output).output, output);
  for (let repetition = 0; repetition < 2; repetition++) {
    const result = runtime.execute(operation, output, 3);
    assert.deepEqual(result.output, [output[1]]);
    assert.equal(result.decision.retry_warning, true);
    const telemetry = toTelemetry(result.event, "session", "event", "2026-01-01T00:00:00Z");
    const report = profile(reconstruct([telemetry])[0]!);
    assert.equal(report.total_tokens.value, null);
  }
});

test("budget separates measured, estimated and unknown usage", () => {
  const runtime = new ReferenceRuntime({ ...config, soft_token_budget: 10 });
  assert.equal(runtime.budgetStatus().reported_tokens, null);
  runtime.recordUsage({ value: 30, provenance: "estimated", unit: "tokens", origin: "synthetic_fixture", source: "char_estimate" });
  runtime.recordUsage({ value: null, provenance: "unavailable", unit: "tokens", origin: "synthetic_fixture", source: null });
  assert.equal(runtime.budgetStatus().above_known_budget, false);
  runtime.recordUsage({ value: 11, provenance: "measured", unit: "tokens", origin: "synthetic_fixture", source: "synthetic_fixture" });
  assert.equal(runtime.budgetStatus().above_known_budget, true);
  assert.equal(runtime.budgetStatus().estimated_tokens, 30);
  assert.equal(runtime.budgetStatus().unknown_samples, 1);
});

test("runtime CLI exercises a synthetic experiment with adverse and neutral cases", () => {
  const repo = fileURLToPath(new URL("../../../../", import.meta.url));
  const output = execFileSync(process.execPath, ["tools/tokenwise.mjs", "runtime", "simulate", "benchmarks/runtime/example.json"], { cwd: repo, encoding: "utf8" });
  const result = JSON.parse(output);
  assert.deepEqual(result.runs.map((run: {decision:{net_estimated_tokens:number}}) => run.decision.net_estimated_tokens), [-10, -10, 0, 0, 10, 10, 10, 10]);
  assert.equal(result.cache.hits, 1);
  assert.match(result.notice, /SYNTHETIC/);
});
