import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { importCodex } from "../src/telemetry/codex.js";
import { reconstruct } from "../src/telemetry/trace.js";
import { profile } from "../src/telemetry/profile.js";
import { cleanupIsolatedWorkspace, createIsolatedWorkspace } from "../src/security/guards.js";

const repo = fileURLToPath(new URL("../../../../", import.meta.url));
const fixture = "benchmarks/telemetry/codex-exec.synthetic.jsonl";
const header = { type: "thread.started", thread_id: "00000000-0000-4000-8000-000000000001" };
const start = { type: "turn.started" };
const done = { type: "turn.completed", usage: { input_tokens: 7, output_tokens: 3 } };

test("Codex final turn usage counts inclusive subtotals once and keeps equal distinct turns", () => {
  const input = importCodex(path.join(repo, fixture), "synthetic_fixture");
  assert.equal(input.records, 9);
  assert.equal(input.unsupported, 1);
  assert.equal(input.duplicates, 1);
  const report = profile(reconstruct(input.events)[0]!);
  assert.equal(report.observed_turns?.value, 2);
  assert.equal(report.input_tokens.value, 200);
  assert.equal(report.output_tokens.value, 60);
  assert.equal(report.total_tokens.value, 260);
  assert.equal(report.cached_tokens.value, 90);
  assert.equal(report.reasoning_tokens.value, 24);
  assert.equal(report.model_requests.value, null);
  assert.equal(report.elapsed_ms.value, null);
  assert.equal(report.cost_usd.value, null);
  assert.equal(report.task_outcome, "unknown");
  assert.equal(report.tool_calls.value, 1);
  assert.equal(report.origin, "synthetic_fixture");
  assert.ok(input.events.every(event => event.timestamp === null));
  assert.doesNotMatch(JSON.stringify(input), /SYNTHETIC_PRIVATE|00000000-0000/);
});

test("Codex partial turns and missing summaries preserve unavailable totals", () => {
  const tmp = createIsolatedWorkspace();
  try {
    const file = path.join(tmp, "partial.jsonl");
    fs.writeFileSync(file, [header, start, done, start, { type: "unknown_event" }].map(row => JSON.stringify(row)).join("\n"));
    const check = () => profile(reconstruct(importCodex(file).events)[0]!);
    assert.equal(check().total_tokens.value, null);
    assert.deepEqual(check().incomplete_turns, ["turn-2"]);
    fs.appendFileSync(file, '\n{"type":"turn.completed"}');
    assert.equal(check().total_tokens.value, null);
    assert.deepEqual(check().incomplete_turns, []);
    fs.writeFileSync(file, [header, start, done].map(row => JSON.stringify(row)).join("\n"));
    assert.equal(check().total_tokens.value, 10);
    assert.equal(check().cached_tokens.value, null);
    assert.equal(check().reasoning_tokens.value, null);
  } finally { cleanupIsolatedWorkspace(tmp); }
});

test("Codex counts supported start or terminal evidence once per tool per turn", () => {
  const tmp = createIsolatedWorkspace();
  try {
    const file = path.join(tmp, "tool-lifecycles.jsonl");
    const command = { type: "item.completed", item: {
      id: "PRIVATE_TOOL_ONE", type: "command_execution", status: "completed", exit_code: 0,
    } };
    const mcp = { type: "item.completed", item: {
      id: "PRIVATE_TOOL_TWO", type: "mcp_tool_call", status: "failed",
    } };
    const paired = { type: "item.started", item: { id: "PRIVATE_TOOL_THREE", type: "command_execution" } };
    const terminal = { ...command, item: { ...command.item, id: paired.item.id } };
    const unsupported = { ...command, item: { ...command.item, id: "PRIVATE_OTHER", type: "agent_message" } };
    fs.writeFileSync(file, [header, start, command, command, mcp, paired, terminal, unsupported, done,
      start, command, done].map(row => JSON.stringify(row)).join("\n"));
    const imported = importCodex(file, "synthetic_fixture");
    const report = profile(reconstruct(imported.events)[0]!);
    assert.equal(imported.duplicates, 1);
    assert.equal(imported.unsupported, 1);
    assert.equal(imported.events.filter(event => event.type === "tool_started").length, 1);
    assert.equal(report.tool_calls.value, 4);
    assert.equal(report.tool_calls.provenance, "inferred");
    assert.equal(report.tool_calls.evidence.length, 4);
    assert.equal(report.failures.value, 1);
    assert.equal(report.total_tokens.value, 20);
    assert.equal(report.model_requests.value, null);
    assert.equal(report.complete, false);
    assert.ok(report.limitations.some(message => message.includes("exact total is unavailable")));
    assert.doesNotMatch(JSON.stringify({ imported, report }), /PRIVATE_TOOL|PRIVATE_OTHER/);
    const legacy = imported.events.map(({ parent_id, ...event }) => event);
    assert.equal(profile(reconstruct(legacy)[0]!).tool_calls.value, 1);
  } finally { cleanupIsolatedWorkspace(tmp); }
});

test("Codex import rejects malformed, oversized, conflicting and incompatible records without echoing input", () => {
  const tmp = createIsolatedWorkspace();
  try {
    const file = path.join(tmp, "unsupported.jsonl");
    for (const tail of ['{PRIVATE', '{"type":"turn.started","format_version":"2"}',
      '{"type":"turn.completed","usage":{"input_tokens":1,"cached_input_tokens":2}}',
      '{"type":"turn.completed","usage":{"input_tokens":-1}}']) {
      fs.writeFileSync(file, [JSON.stringify(header), JSON.stringify(start), tail].join("\n"));
      assert.throws(() => importCodex(file), /^Error: Invalid or unsupported Codex exec JSONL record at line 3$/);
    }
    fs.writeFileSync(file, [header, start, done, { ...done, usage: { input_tokens: 1 } }].map(row => JSON.stringify(row)).join("\n"));
    assert.throws(() => importCodex(file), /line 4/);
    fs.writeFileSync(file, Buffer.alloc(4 * 1024 * 1024 + 1));
    assert.throws(() => importCodex(file), /4 MiB/);
  } finally { cleanupIsolatedWorkspace(tmp); }
});

test("Codex CLI emits validated counts without exporting raw source content", () => {
  const result = execFileSync(process.execPath, ["tools/tokenwise.mjs", "inspect", fixture, "--adapter", "codex", "--synthetic", "--format", "json"], { cwd: repo, encoding: "utf8" });
  assert.equal(JSON.parse(result).reports[0].total_tokens.value, 260);
  assert.doesNotMatch(result, /SYNTHETIC_PRIVATE/);
});
