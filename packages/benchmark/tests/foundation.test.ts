import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { ControlledRuntime } from "../src/runtime/controlled.js";
import { cleanupIsolatedWorkspace, createIsolatedWorkspace } from "../src/security/guards.js";

const config = { schema_version: "policy.config.v1", mode: "conservative", cache_entries: 2 } as const;
const request = (resource: string) => ({
  schema_version: "runtime.controlled.v1", operation: "read_text", resource,
  benefit_tokens: 2, overhead_tokens: 1, timeout_ms: 10000,
} as const);

test("overlapping reads at 2, 8 and 32 preserve identities, results and accounting", { timeout: 30000 }, async () => {
  const root = createIsolatedWorkspace();
  try {
    for (const name of ["a", "b", "c"]) await fs.writeFile(path.join(root, name), name);
    const runtime = new ControlledRuntime(root, (_, name) => ["a", "b", "c"].includes(name), config);
    for (const name of ["a", "b"]) await runtime.execute(request(name));
    const operations = [];
    for (const size of [2, 8, 32]) {
      const batch = await Promise.all(Array.from({ length: size }, async (_, index) => {
        const name = index % 2 ? "a" : "b";
        const result = await runtime.execute(request(name));
        assert.equal(result.outcome, "reused");
        assert.equal(result.output[0]?.text, name);
        return result;
      }));
      operations.push(...batch);
    }
    const ids = new Set(operations.map(row => row.operation_id));
    assert.equal(ids.size, 42);
    const historyIds = new Set(operations.flatMap(row => runtime.explain(row.decision_id).map(entry => entry.operation_id)));
    assert.ok([...ids].every(id => historyIds.has(id)));
    await fs.writeFile(path.join(root, "a"), "updated");
    const changed = await Promise.all([runtime.execute(request("a")), runtime.execute(request("a"))]);
    assert.ok(changed.every(row => row.output[0]?.text === "updated"));
    await runtime.execute(request("c"));
    assert.equal((await runtime.execute(request("a"))).outcome, "reused");
    assert.equal((await runtime.execute(request("b"))).outcome, "executed");
    assert.equal(runtime.budgetStatus().tool_operations, 49);
    assert.equal(runtime.budgetStatus().failed_operations, 0);
    assert.equal(runtime.budgetStatus().reported_tokens, null);
  } finally { cleanupIsolatedWorkspace(root); }
});

test("capacity, revoked authorization and cancellation reject without returning a result", { timeout: 15000 }, async () => {
  const root = createIsolatedWorkspace();
  let allowed = true;
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const controller = new AbortController();
  const executions: Promise<unknown>[] = [];
  try {
    await fs.writeFile(path.join(root, "a"), "fixture");
    const runtime = new ControlledRuntime(root, () => allowed, config, async () => {
      await gate;
      return [{ severity: "data", text: "fixture" }];
    });
    for (let i = 0; i < 32; i++) executions.push(runtime.execute(request("a"), i === 0 ? controller.signal : undefined));
    const settled = Promise.allSettled(executions);
    await assert.rejects(runtime.execute(request("a")), /concurrency limit/);
    allowed = false;
    controller.abort();
    release();
    const results = await settled;
    assert.equal(results.length, 32);
    assert.ok(results.every(row => row.status === "rejected"));
    assert.match(String((results[0] as PromiseRejectedResult).reason), /abort/i);
    assert.match(String((results[1] as PromiseRejectedResult).reason), /denied/i);
    assert.equal(runtime.budgetStatus().tool_operations, 32);
    assert.equal(runtime.budgetStatus().failed_operations, 32);
    allowed = true;
    assert.equal((await runtime.execute(request("a"))).output[0]?.text, "fixture");
  } finally {
    release();
    await Promise.allSettled(executions);
    cleanupIsolatedWorkspace(root);
  }
});

test("controlled resource validation preserves project boundaries and rejects invalid file data", async () => {
  const left = createIsolatedWorkspace();
  const right = createIsolatedWorkspace();
  try {
    const runtime = new ControlledRuntime(left, () => true, config);
    const other = new ControlledRuntime(right, () => true, config);
    await fs.writeFile(path.join(left, "a"), "left");
    await fs.writeFile(path.join(right, "a"), "right");
    await runtime.execute(request("a"));
    assert.equal((await other.execute(request("a"))).output[0]?.text, "right");
    await assert.rejects(runtime.execute(request(path.join(right, "a"))));
    await assert.rejects(runtime.execute(request("../a")));
    await fs.rename(path.join(left, "a"), path.join(left, "old"));
    await fs.writeFile(path.join(left, "a"), "new");
    assert.equal((await runtime.execute(request("a"))).output[0]?.text, "new");
    await fs.writeFile(path.join(left, "a"), Buffer.alloc(4097));
    await assert.rejects(runtime.execute(request("a")), /4096/);
    await fs.writeFile(path.join(left, "a"), Buffer.from([0xff]));
    await assert.rejects(runtime.execute(request("a")), /UTF-8/i);
    await fs.writeFile(path.join(left, "a"), "{");
    await assert.rejects(runtime.execute({ ...request("a"), operation: "read_json" }), SyntaxError);
    await fs.mkdir(path.join(left, "directory"));
    await assert.rejects(runtime.execute(request("directory")), /regular file/);
  } finally {
    cleanupIsolatedWorkspace(left);
    cleanupIsolatedWorkspace(right);
  }
});

test("cooperative timeout rejects late executor results and releases capacity", async () => {
  const root = createIsolatedWorkspace();
  try {
    await fs.writeFile(path.join(root, "a"), "fixture");
    const keepAlive = setInterval(() => {}, 1000);
    try {
      const runtime = new ControlledRuntime(root, () => true, config, async (req, _read, signal) => {
        if (req.timeout_ms === 5 && !signal.aborted) {
          await new Promise<void>(resolve => signal.addEventListener("abort", () => resolve(), { once: true }));
        }
        return [{ severity: "data", text: "fixture" }];
      });
      await assert.rejects(runtime.execute({ ...request("a"), timeout_ms: 5 }), /timeout|timed out/i);
      assert.equal(runtime.budgetStatus().failed_operations, 1);
      assert.equal((await runtime.execute(request("a"))).output[0]?.text, "fixture");
    } finally { clearInterval(keepAlive); }
  } finally { cleanupIsolatedWorkspace(root); }
});
