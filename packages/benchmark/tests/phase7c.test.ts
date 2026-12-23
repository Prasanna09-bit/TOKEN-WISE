import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("Phase 7C research adapter qualification controls", (context) => {
  const suite = fileURLToPath(new URL("../../../../docs/research/phase-7/phase7c.test.mjs", import.meta.url));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, ["--test", "--test-reporter=tap", suite], {
    encoding: "utf8",
    env,
    timeout: 30_000,
    windowsHide: true,
  });
  for (const line of result.stdout?.trim().split(/\r?\n/) ?? []) context.diagnostic(line);
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^# tests 9$/m);
});
