import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { comparePair, runMock, summarizeAttempts } from "./c3-supervisor.mjs";

const fixture = JSON.parse(fs.readFileSync("benchmarks/experiments/c3-p0.json", "utf8"));

function temporary(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tokenwise-c3-p1-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

test("offline frozen launch manifest regenerates exactly and cannot launch", () => {
  const frozen = JSON.parse(fs.readFileSync("benchmarks/experiments/c3-p1-launch.json", "utf8"));
  const regenerated = JSON.parse(execFileSync(process.execPath, ["tools/qualification/c3-prepare.mjs", "--freeze"]));
  assert.deepEqual(regenerated, frozen);
  assert.equal(frozen.configuration.launch_enabled, false);
  assert.equal(frozen.configuration.actual_invocations_authorized, 0);
  assert.throws(() => execFileSync(process.execPath, ["tools/qualification/c3-supervisor.mjs", "--launch"],
    { stdio: "pipe" }), error => error.status === 2);
});

test("offline process captures success, failures, malformed and partial evidence without retry", async t => {
  const evidence = temporary(t);
  const cwd = fs.mkdtempSync(path.join(evidence, "work-"));
  const run = (label, source) => runMock({ cwd, evidence, label, source, timeoutMs: 5000 });
  const success = await run("success", 'console.log(JSON.stringify({type:"turn.completed"})); console.error("mock stderr");');
  assert.equal(success.outcome, "complete");
  assert.equal(success.exitCode, 0);
  assert.match(fs.readFileSync(path.join(evidence, "success", "stderr.txt"), "utf8"), /mock stderr/);
  assert.ok(Date.parse(success.end) >= Date.parse(success.start));
  assert.equal((await run("failure", 'console.log("{}"); process.exitCode = 7;')).exitCode, 7);
  assert.equal((await run("bad", 'console.log("not-json");')).outcome, "malformed");
  assert.equal((await run("partial", 'process.stdout.write("{");')).outcome, "incomplete");
  await assert.rejects(run("success", "process.exit(99)"), { code: "EEXIST" });
});

test("offline timeout retains partial output and terminates a mock child tree", { timeout: 15000 }, async t => {
  const evidence = temporary(t);
  const cwd = fs.mkdtempSync(path.join(evidence, "work-"));
  const unrelated = spawn(process.execPath, ["-e", "setTimeout(()=>{},10000)"], { stdio: "ignore", windowsHide: true });
  const unrelatedClosed = once(unrelated, "close");
  t.after(async () => { unrelated.kill(); await unrelatedClosed; });
  // The descendant announces its own PID before waiting; the parent keeps the
  // attempt alive and reports its own PID. Neither fixture exits on its own
  // during the observation window. The child self-expires if termination fails.
  const childCode = 'console.log(JSON.stringify({type:"child-ready",pid:process.pid})); setTimeout(()=>{},6500)';
  const parent = `console.log(JSON.stringify({type:"parent-ready",pid:process.pid})); const child=require("node:child_process").spawn(process.execPath,["-e",${JSON.stringify(childCode)}],{stdio:["ignore","pipe","ignore"],windowsHide:true}); child.stdout.pipe(process.stdout,{end:false}); setInterval(()=>{},1000)`;
  const outcome = await runMock({ cwd, evidence, label: "timeout", source: parent, timeoutMs: 1200 });
  assert.equal(outcome.outcome, "timeout");
  assert.equal(outcome.output, "incomplete");
  assert.ok(Date.parse(outcome.end) - Date.parse(outcome.start) < 6500,
    "A self-expired descendant cannot establish termination");
  const observed = fs.readFileSync(path.join(evidence, "timeout", "stdout.jsonl"), "utf8")
    .trim().split(/\r?\n/).map(line => JSON.parse(line));
  const parentPid = observed.find(event => event.type === "parent-ready")?.pid;
  const childPid = observed.find(event => event.type === "child-ready")?.pid;
  assert.equal(parentPid, outcome.pid);
  assert.ok(Number.isSafeInteger(childPid) && childPid > 0 && childPid !== parentPid && childPid !== unrelated.pid,
    "The descendant must report its PID before the timeout");
  const exists = pid => {
    try {
      process.kill(pid, 0);
      return true;
    } catch (error) {
      if (error.code === "ESRCH") return false;
      throw error;
    }
  };
  assert.equal(exists(unrelated.pid), true);
  assert.equal(exists(parentPid), false, "Parent still exists");
  assert.equal(exists(childPid), false,
    `Descendant PID still exists; taskkill status=${outcome.terminationStatus}, diagnostic=${outcome.terminationDiagnostic}`);
  assert.ok(outcome.terminationAccepted,
    `Tree command was not confirmed: status=${outcome.terminationStatus}, diagnostic=${outcome.terminationDiagnostic}`);
});

test("offline cancellation records a cancelled attempt", async t => {
  const evidence = temporary(t);
  const cwd = fs.mkdtempSync(path.join(evidence, "work-"));
  const controller = new AbortController();
  const pending = runMock({ cwd, evidence, label: "cancel", source: "setInterval(()=>{},1000)", timeoutMs: 5000, signal: controller.signal });
  setTimeout(() => controller.abort(), 250);
  assert.equal((await pending).outcome, "cancelled");
});

test("offline accounting retains expensive failures and treats missing timeouts as unknown", () => {
  const a = { task: "T01", group: "A", outcome: "passed", usage: { input: 90, output: 10, cached: 30, reasoning: 4 } };
  const b = { task: "T01", group: "B", outcome: "failed", usage: { input: 60, output: 20, cached: 20, reasoning: 2, total: 80 } };
  assert.deepEqual(summarizeAttempts([a, b]), { attempted: 2, success: 1, total: 180, uncached: 100, perSuccess: 180 });
  assert.equal(summarizeAttempts([b]).perSuccess, null);
  assert.equal(summarizeAttempts([a, { outcome: "timeout", usage: null }]).total, null);
  assert.equal(summarizeAttempts([{ ...a, usage: { input: 90 } }]).total, null);
  assert.equal(comparePair(a, b).difference, -20);
  assert.equal(comparePair(a, b).reduction, 0.2);
});

test("offline host validator distinguishes exact claims, wrong plausible claims, incomplete output and prohibited changes", t => {
  const root = temporary(t);
  const workspace = path.join(root, "workspace");
  fs.mkdirSync(workspace);
  const task = fixture.tasks[0];
  for (const [file, contents] of Object.entries(task.files)) {
    const target = path.join(workspace, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, contents);
  }
  const result = path.join(root, "result.json");
  const validate = response => {
    fs.writeFileSync(result, JSON.stringify({ response }));
    return execFileSync(process.execPath, ["tools/qualification/c3-prepare.mjs", "--validate", task.id, workspace, result],
      { encoding: "utf8", stdio: "pipe" });
  };
  assert.equal(JSON.parse(validate(JSON.stringify(task.answer))).outcome, "passed");
  assert.throws(() => validate(JSON.stringify({ ...task.answer, retry: 2 })), error => error.status === 1);
  assert.throws(() => validate("{}"), error => error.status === 1);
  fs.appendFileSync(path.join(workspace, "load.cjs"), "// prohibited modification");
  assert.throws(() => validate(JSON.stringify(task.answer)), error => error.status === 1);
});

test("offline hidden behavior cases accept trusted fixes and catch regressions", t => {
  const root = temporary(t);
  const good = {
    T04: "module.exports = (n, max) => n >= 0 && n <= max;",
    T05: String.raw`module.exports = text => text.trim().replace(/\s+/g, " ");`,
  };
  for (const task of fixture.tasks.filter(row => row.editable)) {
    const workspace = path.join(root, task.id);
    fs.mkdirSync(workspace);
    for (const [file, contents] of Object.entries(task.files)) {
      const target = path.join(workspace, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, contents);
    }
    const candidate = path.join(workspace, task.editable);
    const expected = task.cases.map(([, value]) => value);
    const args = task.cases.map(([inputs]) => inputs);
    const run = () => JSON.parse(execFileSync(process.execPath, [
      "--permission", "--allow-fs-read=" + workspace, "-e",
      "const run = require(process.argv[1]); console.log(JSON.stringify(JSON.parse(process.argv[2]).map(args => run(...args))));",
      candidate, JSON.stringify(args),
    ], { timeout: 3000, maxBuffer: 16384 }));
    assert.notDeepEqual(run(), expected);
    fs.writeFileSync(candidate, good[task.id]);
    assert.deepEqual(run(), expected);
  }
});

test("offline Node permission probe protects direct sentinel reads, writes and child processes", t => {
  const root = temporary(t);
  const workspace = path.join(root, "candidate");
  const sibling = path.join(root, "paired");
  fs.mkdirSync(workspace);
  fs.mkdirSync(sibling);
  const oracle = path.join(root, "oracle.txt");
  const pairFile = path.join(sibling, "pair.txt");
  const ownFile = path.join(workspace, "pair.txt");
  fs.writeFileSync(oracle, "host-only sentinel");
  fs.writeFileSync(pairFile, "initial");
  fs.writeFileSync(ownFile, "initial");
  const probe = `
    const fs=require("node:fs"), cp=require("node:child_process");
    const [own, oracle, sibling] = process.argv.slice(1);
    const denied = fn => { try { fn(); return false; } catch (e) { return e.code === "ERR_ACCESS_DENIED"; } };
    const initial=fs.readFileSync(own,"utf8");
    fs.writeFileSync(own,"candidate edit");
    console.log(JSON.stringify({
      initial,
      oracle:denied(()=>fs.readFileSync(oracle)),
      pairedRead:denied(()=>fs.readFileSync(sibling)),
      pairedWrite:denied(()=>fs.writeFileSync(sibling,"unexpected")),
      child:denied(()=>cp.spawnSync(process.execPath,["-e",""])),
    }));
  `;
  const result = JSON.parse(execFileSync(process.execPath, [
    "--permission", "--allow-fs-read=" + workspace, "--allow-fs-write=" + workspace,
    "-e", probe, ownFile, oracle, pairFile,
  ], { timeout: 3000, maxBuffer: 16384 }));
  assert.deepEqual(result, { initial: "initial", oracle: true, pairedRead: true, pairedWrite: true, child: true });
  assert.equal(fs.readFileSync(ownFile, "utf8"), "candidate edit");
  assert.equal(fs.readFileSync(pairFile, "utf8"), "initial");
  assert.equal(fs.readFileSync(oracle, "utf8"), "host-only sentinel");
});
