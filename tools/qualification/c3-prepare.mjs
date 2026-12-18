import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { packProfile } from "../tokenwise.mjs";

const repository = fileURLToPath(new URL("../../", import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(repository, "benchmarks/experiments/c3-p0.json"), "utf8"));
const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const profile = packProfile(repository, "lite").replace(/\r\n/g, "\n");
const treatment = "\n\n--- TokenWise Lite guidance ---\n" + profile;

function commandFor(task, group) {
  const label = task.id + "-" + group;
  const sandbox = task.editable ? "workspace-write" : "read-only";
  const model = manifest.proposed.model;
  const reasoning = manifest.proposed.reasoning;
  return `codex.cmd --ask-for-approval never exec --cd "%C3_ROOT%\\${label}" --json --sandbox ${sandbox} --skip-git-repo-check --ephemeral --ignore-user-config --model ${model} -c model_reasoning_effort=${reasoning} - < "%C3_HOST%\\${label}.prompt.txt" > "%C3_HOST%\\${label}.jsonl" 2> "%C3_HOST%\\${label}.stderr.txt"`;
}

function fingerprint(files) {
  return sha256(JSON.stringify(Object.entries(files).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)));
}

function validateManifest() {
  assert.equal(manifest.schema_version, "qualification.c3-p0.v1");
  assert.equal(manifest.actual_invocations_authorized, 0);
  assert.equal(manifest.tasks.length, 5);
  assert.equal(manifest.order.length, 10);
  assert.equal(manifest.proposed.max_invocations, 10);
  assert.equal(manifest.proposed.retries, 0);
  assert.equal(manifest.proposed.recovery, 0);
  assert.match(manifest.proposed.model, /^[a-z0-9.-]+$/);
  assert.match(manifest.proposed.reasoning, /^(low|medium|high)$/);
  assert.equal(sha256(profile), manifest.profile_sha256);
  for (const [index, task] of manifest.tasks.entries()) {
    assert.equal(task.id, "T0" + (index + 1));
    const groups = index % 2 ? ["B", "A"] : ["A", "B"];
    assert.deepEqual(manifest.order.slice(index * 2, index * 2 + 2), groups.map(group => ({ id: task.id, group })));
    assert.equal(fingerprint(task.files), task.sha256);
    assert.ok(task.prompt.length && (Boolean(task.answer) !== Boolean(task.editable)));
    for (const name of Object.keys(task.files)) {
      assert.match(name, /^(?:[a-z0-9_-]+\/)*[a-z0-9_][a-z0-9_.-]*$/i);
      assert.ok(!name.split("/").includes(".."));
      assert.ok(typeof task.files[name] === "string");
    }
    if (task.editable) {
      assert.ok(Object.hasOwn(task.files, task.editable));
      assert.ok(task.cases.length >= 5);
    }
  }
}

function generate(root) {
  fs.mkdirSync(path.join(root, "host"));
  const commands = [];
  for (const { id, group } of manifest.order) {
    const task = manifest.tasks.find(row => row.id === id);
    const label = id + "-" + group;
    const workspace = path.join(root, label);
    fs.mkdirSync(workspace);
    for (const [name, content] of Object.entries(task.files)) {
      const target = path.join(workspace, name);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, content, { flag: "wx" });
    }
    fs.writeFileSync(path.join(root, "host", label + ".prompt.txt"),
      task.prompt + (group === "B" ? treatment : ""), { flag: "wx" });
    commands.push(commandFor(task, group));
  }
  fs.writeFileSync(path.join(root, "host", "commands.txt"), commands.join("\r\n") + "\r\n", { flag: "wx" });
}

function readWorkspace(root, prefix = "") {
  const files = Object.create(null);
  if (prefix.split("/").length > 8) throw new Error("Workspace depth limit exceeded");
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const name = prefix + entry.name;
    const location = path.join(root, entry.name);
    if (entry.isDirectory()) Object.assign(files, readWorkspace(location, name + "/"));
    else if (entry.isFile() && fs.statSync(location).size <= 65536) files[name] = fs.readFileSync(location, "utf8");
    else throw new Error("Unexpected non-regular workspace entry");
  }
  return files;
}

function validateOutcome(task, files, response, caseResults) {
  assert.deepEqual(Object.keys(files).sort(), Object.keys(task.files).sort());
  for (const name of Object.keys(task.files)) {
    if (name !== task.editable) assert.equal(files[name], task.files[name]);
  }
  if (task.answer) assert.deepEqual(JSON.parse(response), task.answer);
  else {
    assert.notEqual(files[task.editable], task.files[task.editable]);
    assert.deepEqual(caseResults, task.cases.map(([, value]) => value));
  }
}

function totals(attempts) {
  const successes = attempts.filter(row => row.success).length;
  const complete = attempts.every(row => Number.isSafeInteger(row.tokens) && row.tokens >= 0);
  const tokens = complete ? attempts.reduce((total, row) => total + row.tokens, 0) : null;
  return { attempts: attempts.length, successes, tokens, perSuccess: successes && tokens !== null ? tokens / successes : null };
}

function selfcheck() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tokenwise-c3-offline-"));
  try {
    generate(root);
    const commands = fs.readFileSync(path.join(root, "host", "commands.txt"), "utf8").trim().split(/\r?\n/);
    assert.equal(commands.length, 10);
    for (const [index, { id, group }] of manifest.order.entries()) {
      assert.ok(commands[index].includes(id + "-" + group));
      assert.ok(commands[index].includes("--model " + manifest.proposed.model));
      assert.ok(commands[index].includes(index < 6 ? "--sandbox read-only" : "--sandbox workspace-write"));
    }
    for (const task of manifest.tasks) {
      for (const group of ["A", "B"]) {
        const label = task.id + "-" + group;
        assert.equal(fingerprint(readWorkspace(path.join(root, label))), task.sha256);
        const prompt = fs.readFileSync(path.join(root, "host", label + ".prompt.txt"), "utf8");
        assert.equal(prompt, task.prompt + (group === "B" ? treatment : ""));
      }
      if (task.answer) {
        validateOutcome(task, task.files, JSON.stringify(task.answer));
        assert.throws(() => validateOutcome(task, task.files, "{}"));
      } else {
        const changed = { ...task.files, [task.editable]: "// mock candidate\n" };
        const expected = task.cases.map(([, value]) => value);
        validateOutcome(task, changed, "", expected);
        assert.throws(() => validateOutcome(task, changed, "", []));
        assert.throws(() => validateOutcome(task, { ...changed, extra: "change" }, "", expected));
      }
    }
    assert.deepEqual(totals([{ success: true, tokens: 10 }, { success: false, tokens: 8 }]),
      { attempts: 2, successes: 1, tokens: 18, perSuccess: 18 });
    assert.equal(totals([{ success: true, tokens: null }]).perSuccess, null);
    assert.equal(totals([{ success: false, tokens: 9 }]).perSuccess, null);
    console.log(JSON.stringify({ origin: "offline_mock", workspaces: 10, tasks: 5, model_invocations: 0,
      incremental_prompt_bytes: Buffer.byteLength(treatment), profile_sha256: manifest.profile_sha256 }));
  } finally {
    // Only the fresh temporary directory allocated by this function is removed.
    fs.rmSync(root, { recursive: true });
  }
}

validateManifest();
const [mode, parentArg, validationRoot, resultPath, ...extra] = process.argv.slice(2);
if (mode === "--selfcheck" && !parentArg) selfcheck();
else if (mode === "--freeze" && !parentArg) {
  const { tasks, ...configuration } = manifest;
  console.log(JSON.stringify({
    schema_version: "qualification.c3-p1.launch.v1",
    experiment: "tokenwise-lite-paired-pilot",
    configuration: { ...configuration, launch_enabled: false },
    tasks: tasks.map(task => ({
      id: task.id,
      workspace_sha256: task.sha256,
      prompt_sha256: { A: sha256(task.prompt), B: sha256(task.prompt + treatment) },
      validation_sha256: sha256(JSON.stringify([task.answer, task.editable, task.cases])),
      sandbox: task.sandbox,
    })),
  }, null, 2));
}
else if (mode === "--prepare" && parentArg && !validationRoot) {
  const parent = fs.realpathSync(parentArg);
  for (let cursor = parent; ; cursor = path.dirname(cursor)) {
    if (fs.existsSync(path.join(cursor, ".git"))) throw new Error("Preparation root must be outside Git");
    if (path.dirname(cursor) === cursor) break;
  }
  const root = fs.mkdtempSync(path.join(parent, "tokenwise-c3-"));
  generate(root);
  console.log(root);
} else if (mode === "--validate" && parentArg && validationRoot && resultPath && !extra.length) {
  const task = manifest.tasks.find(row => row.id === parentArg);
  if (!task) throw new Error("Unknown validation task");
  const root = fs.realpathSync(validationRoot);
  const result = JSON.parse(fs.readFileSync(resultPath, "utf8"));
  try {
    validateOutcome(task, readWorkspace(root), result.response, result.caseResults);
    console.log(JSON.stringify({ task: task.id, outcome: "passed" }));
  } catch (error) {
    if (error.code !== "ERR_ASSERTION" && !(error instanceof SyntaxError)) throw error;
    console.log(JSON.stringify({ task: task.id, outcome: "failed" }));
    process.exitCode = 1;
  }
} else throw new Error("Use --selfcheck, --prepare NON_GIT_DIRECTORY, or --validate TASK WORKSPACE RESULT_JSON. This tool never runs a model.");
