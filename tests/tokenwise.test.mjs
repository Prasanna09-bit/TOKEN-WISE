import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  auditFootprint,
  compareUsageLogs,
  estimateTokens,
  packProfile,
  parseFrontmatter,
  validateRepositoryIntegrity,
  validateSkillFile,
} from "../tools/tokenwise.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("validateSkillFile passes on root SKILL.md and profiles/tokenwise-lite.md", () => {
  for (const rel of ["SKILL.md", "profiles/tokenwise-lite.md", "templates/SKILL.template.md"]) {
    const res = validateSkillFile(path.join(REPO_ROOT, rel));
    assert.equal(res.valid, true, `${rel} failed: ${JSON.stringify(res.checks)}`);
  }
});

test("validateRepositoryIntegrity passes with valid links and unique rule IDs", () => {
  const res = validateRepositoryIntegrity(REPO_ROOT);
  assert.equal(res.valid, true, JSON.stringify(res.checks));
});

test("parseFrontmatter parses folded blocks and arrays", () => {
  const md = `---
format_version: "1.0"
name: demo-skill
version: "1.2.3"
description: >
  Line one
  Line two
author: Tester
license: MIT
tags:
  - alpha
  - beta
---

# Demo Skill
`;
  const parsed = parseFrontmatter(md);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.fields.name, "demo-skill");
  assert.equal(parsed.fields.description, "Line one Line two");
  assert.deepEqual(parsed.fields.tags, ["alpha", "beta"]);
});

test("validateSkillFile detects missing fields and secrets", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tw-test-"));
  try {
    const badFile = path.join(tmpDir, "SKILL.md");
    fs.writeFileSync(
      badFile,
      `---
format_version: "1.0"
name: bad
version: "not-semver"
author: Test
license: MIT
---
# Bad Skill
api_key = "sk-1234567890abcdef123456"
`,
      "utf8"
    );
    const res = validateSkillFile(badFile);
    assert.equal(res.valid, false);
    assert.ok(res.checks.some((c) => c.status === "FAIL" && c.message.includes("description")));
    assert.ok(res.checks.some((c) => c.status === "FAIL" && c.message.includes("MAJOR.MINOR.PATCH")));
    assert.ok(res.checks.some((c) => c.status === "FAIL" && c.message.includes("Potential secret")));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("packProfile builds valid standalone bundles and lite is smaller than full", () => {
  const lite = packProfile(REPO_ROOT, "lite");
  const coding = packProfile(REPO_ROOT, "coding", { compact: true });
  const full = packProfile(REPO_ROOT, "full");

  assert.ok(estimateTokens(lite) < estimateTokens(coding));
  assert.ok(estimateTokens(coding) < estimateTokens(full));
  assert.ok(coding.includes("CODE-1"));
  assert.ok(coding.includes("ERR-1"));
  assert.ok(coding.includes("CACHE-1"));
  assert.ok(!coding.includes("## Checklist for Coding Tasks"));
});

test("auditFootprint counts files and returns positive totals", () => {
  const res = auditFootprint(path.join(REPO_ROOT, "rules"));
  assert.ok(res.totals.files >= 10);
  assert.ok(res.totals.estimated_tokens > 0);
});

test("compareUsageLogs compares metrics accurately without fabricating missing fields", () => {
  const baseline = [
    { usage: { prompt_tokens: 1000, completion_tokens: 400, total_tokens: 1400 }, tool_calls: 6, quality: "PASS" },
  ];
  const tokenwise = [
    { usage: { prompt_tokens: 500, completion_tokens: 200, total_tokens: 700 }, tool_calls: 2, quality: "PASS" },
  ];
  const out = compareUsageLogs(baseline, tokenwise);
  assert.equal(out.baseline.total_tokens, 1400);
  assert.equal(out.tokenwise.total_tokens, 700);
  assert.ok(out.markdown.includes("-700 (-50.0%)"));
  assert.ok(out.markdown.includes("| Duration (s) | N/A | N/A | N/A |"));
});

test("compareUsageLogs ignores null or non-object entries safely", () => {
  const out = compareUsageLogs(
    [null, { usage: { prompt_tokens: 100, completion_tokens: 50, total_tokens: 150 } }],
    [undefined, { usage: { prompt_tokens: 80, completion_tokens: 40, total_tokens: 120 }, quality: "PASS" }]
  );
  assert.equal(out.baseline.total_tokens, 150);
  assert.equal(out.tokenwise.total_tokens, 120);
  assert.equal(out.tokenwise.quality, "PASS");
});

test("auditFootprint skips symlinks when present", (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tw-symlink-"));
  try {
    const realFile = path.join(tmpDir, "real.md");
    const linkFile = path.join(tmpDir, "link.md");
    fs.writeFileSync(realFile, "# Real\n", "utf8");
    try {
      fs.symlinkSync(realFile, linkFile);
    } catch (err) {
      if (err && (err.code === "EPERM" || err.code === "EACCES")) {
        t.skip("Symlink creation requires elevated privileges on this host");
        return;
      }
      throw err;
    }
    const res = auditFootprint(tmpDir);
    assert.deepEqual(
      res.items.map((i) => i.path),
      ["real.md"]
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
