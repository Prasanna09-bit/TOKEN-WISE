import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { cleanupIsolatedWorkspace, createIsolatedWorkspace } from "../src/security/guards.js";
import { ControlledRuntime } from "../src/runtime/controlled.js";

const request = { schema_version: "runtime.controlled.v1", operation: "read_text",
  resource: "sample.txt", benefit_tokens: 3, overhead_tokens: 1 } as const;
const config = { schema_version: "policy.config.v1", mode: "conservative" } as const;

test("controlled reads verify current content and authorization even on cache hits", async () => {
  const root = createIsolatedWorkspace();
  const file = path.join(root, request.resource);
  let allowed = true;
  try {
    const runtime = new ControlledRuntime(root, (_op, name) => allowed && name === request.resource, config);
    await fs.writeFile(file, "first");
    assert.equal((await runtime.execute(request)).outcome, "executed");
    const reads = await Promise.all([runtime.execute(request), runtime.execute(request)]);
    assert.ok(reads.every(result => result.outcome === "reused"));
    await fs.writeFile(file, "second");
    const changed = await runtime.execute(request);
    assert.equal(changed.output[0]?.text, "second");
    assert.equal(changed.outcome, "executed");
    allowed = false;
    await assert.rejects(runtime.execute(request), /denied/);
    allowed = true;
    await fs.unlink(file);
    await assert.rejects(runtime.execute(request), /ENOENT/);
    await assert.rejects(runtime.execute({ ...request, resource: "../outside" }), /denied/);
    await assert.rejects(runtime.execute(request, AbortSignal.abort()), /abort/i);
  } finally {
    cleanupIsolatedWorkspace(root);
  }
});

test("strategy failure restores original records without executing twice", async () => {
  const root = createIsolatedWorkspace();
  let calls = 0;
  try {
    await fs.writeFile(path.join(root, request.resource), "original");
    const runtime = new ControlledRuntime(root, () => true, config, async (_request, read) => {
      calls++;
      return [{ severity: "error", text: await read() }];
    }, () => []);
    await runtime.execute(request);
    const restored = await runtime.execute(request);
    assert.equal(restored.outcome, "restored");
    assert.deepEqual(restored.output, [{ severity: "error", text: "original" }]);
    assert.equal(calls, 2);
    assert.equal(runtime.explain(restored.decision_id)[0]?.outcome, "restored");
  } finally {
    cleanupIsolatedWorkspace(root);
  }
});

test("observed repeated read failures produce a runtime warning", async () => {
  const root = createIsolatedWorkspace();
  try {
    const runtime = new ControlledRuntime(root, () => true, { ...config, retry_threshold: 2 });
    await assert.rejects(runtime.execute(request));
    await assert.rejects(runtime.execute(request));
    await fs.writeFile(path.join(root, request.resource), "{}");
    assert.equal((await runtime.execute(request)).decision.retry_warning, true);
    assert.equal((await runtime.execute(request)).decision.retry_warning, false);
  } finally {
    cleanupIsolatedWorkspace(root);
  }
});

test("configured inclusive tariffs preserve exact arithmetic and missing usage", async () => {
  const { estimateCost } = await import("../src/runtime/pricing.js");
  const price = {
    schema_version: "runtime.pricing.v1", provider: "fixture", model: "fixture",
    effective_date: "2026-01-01", source: "https://example.com/pricing", currency: "USD",
    semantics: "cached_subset_of_input", input_per_million: "0.000001",
    cached_per_million: "0.1", output_per_million: "2",
  } as const;
  const usage = { provider: "fixture", model: "fixture", date: "2026-01-02", input: 2, output: 1, cached: 1 };
  assert.equal(estimateCost(usage, price).value, "2100001");
  assert.equal(estimateCost({ ...usage, cached: null }, price).value, null);
  assert.throws(() => estimateCost({ ...usage, cached: 3 }, price), /exceeds/);
});
