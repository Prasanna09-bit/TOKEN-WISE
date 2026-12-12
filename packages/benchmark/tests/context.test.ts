import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { indexRepository } from "../src/context/index.js";
import { pack, rank, recover } from "../src/context/retrieval.js";
import { benchmarkContext } from "../src/context/benchmark.js";
import { cleanupIsolatedWorkspace, createIsolatedWorkspace } from "../src/security/guards.js";

test("index refresh and byte-limited packs preserve a stable authorized recovery reference", () => {
  const root = createIsolatedWorkspace();
  const other = createIsolatedWorkspace();
  try {
    const source = "export function findAccount() { return 7; }\nexport const irrelevant = 12;\n";
    fs.writeFileSync(path.join(root, "account.ts"), source);
    fs.writeFileSync(path.join(root, ".env"), "PRIVATE_MARKER");
    fs.writeFileSync(path.join(root, "secrets.json"), "{}");
    fs.writeFileSync(path.join(root, "large.ts"), " ".repeat(32769));
    fs.writeFileSync(path.join(root, "broken.ts"), "function {");
    const first = indexRepository(root);
    assert.deepEqual(first.entries.map(x => x.resource), ["account.ts", "broken.ts"]);
    assert.ok(first.entries[1]!.diagnostics > 0);
    assert.equal(indexRepository(root, {}, first).reparsed, 0);
    assert.equal(rank(root, first, "findAccount")[0]?.reasons[0], "exact symbol identifier");
    const result = pack(root, first, "findAccount", 1200);
    assert.equal(result.status, "ok");
    if (result.status !== "ok") return;
    assert.equal(result.bytes, Buffer.byteLength(JSON.stringify(result.delivered)));
    const segment = result.delivered.segments[0]!;
    assert.match(segment.text, /findAccount/);
    assert.doesNotMatch(segment.text, /irrelevant|PRIVATE_MARKER/);
    assert.equal(recover(root, first, segment.reference).text, segment.text);
    assert.throws(() => recover(other, indexRepository(other), segment.reference), /Cross-project/);
    assert.throws(() => recover(root, first, "%%%"), /Invalid/);
    assert.equal(pack(root, first, "findAccount", 200, ["account.ts"]).status, "budget_conflict");
    fs.writeFileSync(path.join(root, "account.ts"), source.replace("return 7", "return 9"));
    assert.throws(() => recover(root, first, segment.reference), /Stale/);
    fs.renameSync(path.join(root, "broken.ts"), path.join(root, "renamed.ts"));
    const updated = indexRepository(root, {}, first);
    assert.deepEqual(updated.entries.map(x => x.resource), ["account.ts", "renamed.ts"]);
    assert.equal(updated.reparsed, 2);
  } finally { cleanupIsolatedWorkspace(root); cleanupIsolatedWorkspace(other); }
});

test("context experiment keeps independent evidence misses and budget failures visible", () => {
  const report = benchmarkContext();
  assert.equal(report.index.reparsed_on_refresh, 0);
  assert.ok(report.tasks.every(task => task.baselines[0]?.recall === 1));
  assert.ok(report.tasks.some(task => task.budgets[0]?.recall === 0));
  assert.ok(report.tasks.some(task => task.budgets.at(-1)?.recall === 1));
  assert.ok(report.tasks.every(task => task.budgets.every(row => row.bytes <= row.budget)));
});

test("compact artifact validates source and preserves evidence inside enclosing declarations", async () => {
  const { compactPack, validateCompact } = await import("../src/context/compact.js");
  const root = createIsolatedWorkspace();
  const other = createIsolatedWorkspace();
  try {
    fs.writeFileSync(path.join(root, "access.ts"), 'export function check(value: { active: boolean }) { if (!value.active) throw Error("inactive"); }\n' +
      Array.from({ length: 35 }, (_, i) => `export const distraction${i} = ${i};\n`).join(""));
    fs.writeFileSync(path.join(root, "session.ts"), "export interface Session { active: boolean; }");
    const index = indexRepository(root);
    const output = compactPack(root, index, "active", 500);
    assert.equal(output.status, "ok");
    if (output.status !== "ok") return;
    assert.ok(output.pack.delivered.snippets.some(snippet => snippet.text.includes("if (!value.active)")));
    assert.ok(output.pack.delivered.snippets.some(snippet => snippet.text.includes("interface Session")));
    assert.equal(validateCompact(output.pack, { root, repository: index }).source, "passed");
    assert.throws(() => validateCompact({ ...output.pack, delivered_bytes: 1 }), /byte counts/);
    const repeatedManifest = {
      ...output.pack.manifest, entries: [...output.pack.manifest.entries, output.pack.manifest.entries[0]],
    };
    assert.throws(() => validateCompact({ ...output.pack, manifest: repeatedManifest,
      manifest_bytes: Buffer.byteLength(JSON.stringify(repeatedManifest)) }), /Duplicate/);
    assert.throws(() => validateCompact(output.pack, { root: other, repository: indexRepository(other) }), /scope/);
    assert.equal(compactPack(root, index, "active", 500, ["access.ts"]).status, "budget_conflict");
    fs.writeFileSync(path.join(root, "session.ts"), "export interface Session { active: string; }");
    assert.throws(() => validateCompact(output.pack, { root, repository: indexRepository(root) }), /generation/);
  } finally { cleanupIsolatedWorkspace(root); cleanupIsolatedWorkspace(other); }
});

test("oversized documentation retrieves a full qualified prose line", async () => {
  const { compactPack, validateCompact } = await import("../src/context/compact.js");
  const root = createIsolatedWorkspace();
  try {
    const padding = "The operator dashboard displays background service activity.";
    const expected = "Read-only mode permits viewing but never configuration changes.";
    fs.writeFileSync(path.join(root, "guide.md"), [...Array.from({ length: 45 }, () => padding), expected].join("\n"));
    const index = indexRepository(root);
    const result = compactPack(root, index, "read-only configuration", 500);
    assert.equal(result.status, "ok");
    if (result.status !== "ok") return;
    assert.equal(result.pack.delivered.snippets[0]?.text, expected);
    assert.equal(validateCompact(result.pack, { root, repository: index }).source, "passed");
  } finally { cleanupIsolatedWorkspace(root); }
});
