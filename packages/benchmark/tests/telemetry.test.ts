import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadTrace, reconstruct, TelemetryEvent } from "../src/telemetry/trace.js";
import { profile } from "../src/telemetry/profile.js";
import { cleanupIsolatedWorkspace, createIsolatedWorkspace } from "../src/security/guards.js";

const repo = fileURLToPath(new URL("../../../../", import.meta.url));
const sample = path.join(repo, "benchmarks/telemetry/example.jsonl");

test("profiler reconciles unordered trace, duplicate events and inclusive token subtotals", () => {
  const events = loadTrace(sample);
  const [session] = reconstruct([...events.toReversed(), events[0]!]);
  const report = profile(session!);
  assert.equal(session!.events.length, 5);
  assert.equal(report.total_tokens.value, 130);
  assert.equal(report.total_tokens.provenance, "inferred");
  assert.equal(report.cached_tokens.value, 40);
  assert.equal(report.reasoning_tokens.value, 12);
  assert.equal(report.elapsed_ms.value, 3000);
  assert.equal(report.cost_usd.value, null);
  assert.equal(report.task_outcome, "unknown");
  assert.equal(report.findings[0]?.type, "context_pressure");
  assert.equal(report.origin, "synthetic_fixture");
});

test("final summaries supersede incremental reports and incomplete requests make totals unavailable", () => {
  const events = loadTrace(sample);
  const summary = events.find(event => event.type === "usage")!;
  const interim = TelemetryEvent.parse({ ...summary, event_id: "interim", payload: {
    mode: "incremental", usage: { input_tokens: 20 },
  } });
  assert.equal(profile(reconstruct([...events, interim])[0]!).total_tokens.value, 130);
  const incomplete = TelemetryEvent.parse({ ...events[0], event_id: "incomplete", type: "model_started", request_id: "r2" });
  const report = profile(reconstruct([...events, incomplete])[0]!);
  assert.equal(report.total_tokens.value, null);
  assert.deepEqual(report.incomplete_requests, ["r2"]);
  assert.equal(report.complete, false);
});

test("schema rejects raw payloads, invalid counts and conflicting duplicates", () => {
  const [first] = loadTrace(sample);
  assert.throws(() => TelemetryEvent.parse({ ...first, payload: { prompt: "private" } }));
  assert.throws(() => TelemetryEvent.parse({ ...first, payload: { tokens: -1 } }));
  assert.throws(() => reconstruct([first!, { ...first!, timestamp: "2026-01-02T00:00:00Z" }]), /Conflicting/);
});

test("CLI inspects, persists, round-trips and deletes a local trace", () => {
  const tmp = createIsolatedWorkspace();
  try {
    const cli = (...args: string[]) => execFileSync(process.execPath, [path.join(repo, "tools/tokenwise.mjs"), ...args], { cwd: tmp, encoding: "utf8" });
    assert.equal(JSON.parse(cli("inspect", sample, "--format", "json"))[0].total_tokens.value, 130);
    assert.match(cli("telemetry", "import", sample), /Imported 1/);
    assert.match(cli("telemetry", "import", sample), /Imported 1/);
    assert.equal(JSON.parse(cli("telemetry", "sessions"))[0].events, 5);
    const exported = path.join(tmp, "export.json");
    fs.writeFileSync(exported, cli("telemetry", "export", "example"));
    assert.deepEqual(reconstruct(loadTrace(exported)), reconstruct(loadTrace(sample)));
    assert.equal(JSON.parse(cli("stats"))[0].total_tokens.value, 130);
    assert.match(cli("telemetry", "delete", "example"), /Deleted/);
    assert.deepEqual(JSON.parse(cli("telemetry", "sessions")), []);
  } finally {
    cleanupIsolatedWorkspace(tmp);
  }
});

test("canonical inspect reports malformed JSON and physical JSONL lines without exposing input", () => {
  const tmp = createIsolatedWorkspace();
  try {
    const validLine = fs.readFileSync(sample, "utf8").split(/\r?\n/)[0]!;
    for (const [extension, input, diagnostic] of [
      ["json", "SYNTHETIC_PRIVATE_FRAGMENT", "Invalid canonical JSON"],
      ["jsonl", `${validLine}\r\n \r\nSYNTHETIC_PRIVATE_FRAGMENT`, "Invalid canonical JSONL at line 3"],
    ] as const) {
      const file = path.join(tmp, `invalid.${extension}`);
      fs.writeFileSync(file, input);
      const result = spawnSync(process.execPath, [path.join(repo, "tools/tokenwise.mjs"), "inspect", file, "--format", "json"],
        { cwd: tmp, encoding: "utf8" });
      assert.ifError(result.error);
      assert.equal(result.status, 1);
      assert.equal(result.stdout, "");
      assert.equal(result.stderr.trim(), `Telemetry error: ${diagnostic}`);
    }
    const json = path.join(tmp, "valid.json");
    fs.writeFileSync(json, JSON.stringify(loadTrace(sample)));
    assert.deepEqual(loadTrace(json), loadTrace(sample));
  } finally {
    cleanupIsolatedWorkspace(tmp);
  }
});
