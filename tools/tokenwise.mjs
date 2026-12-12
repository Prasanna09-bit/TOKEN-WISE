#!/usr/bin/env node
/**
 * TokenWise CLI Toolkit (Zero external dependencies, Node.js 18+ stdlib only)
 *
 * Subcommands:
 *   validate [path] [--repo] [--json]       Validate SKILL.md, rule IDs, and internal links
 *   audit [path] [--top N] [--json]         Measure file sizes & approximate token footprint
 *   pack --profile <name> [--out <file>]    Compile a single-file tailored SKILL.md bundle
 *   eval-log --baseline <a> --tokenwise <b> Compare measured API usage logs cleanly
 *   benchmark <subcommand> [options]        Run Phase 1 offline benchmark suite (requires workspace build)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const CLI_VERSION = "1.1.0";
const SPEC_VERSION = "1.0";
const REQUIRED_FIELDS = ["format_version", "name", "version", "description", "author", "license"];
const KNOWN_LICENSES = new Set([
  "MIT",
  "Apache-2.0",
  "GPL-3.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "CC0-1.0",
  "CC-BY-4.0",
  "Proprietary",
]);

const SECRET_REGEXES = [
  { name: "api_key assignment", re: /\bapi_key\s*[:=]\s*["']?[A-Za-z0-9_\-]{8,}/i },
  { name: "secret_key assignment", re: /\bsecret_key\s*[:=]\s*["']?[A-Za-z0-9_\-]{8,}/i },
  { name: "password assignment", re: /\bpassword\s*[:=]\s*["']?[^\s"']{4,}/i },
  { name: "token assignment", re: /\btoken\s*=\s*["']?[A-Za-z0-9_\-.]{8,}/i },
  { name: "sk- key", re: /\bsk-[A-Za-z0-9]{16,}/ },
  { name: "Bearer token", re: /\bBearer\s+[A-Za-z0-9._\-]{12,}/ },
  { name: "Private key block", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: "AWS access key", re: /\bAKIA[0-9A-Z]{16}\b/ },
];

const PROFILES = {
  lite: {
    description: "Ultra-compact behavioral kernel (~395 est. tokens)",
    source: "profiles/tokenwise-lite.md",
    rules: [],
  },
  core: {
    description: "SKILL.md + context, tools, output, stop-conditions",
    rules: ["context.md", "tools.md", "output.md", "stop-conditions.md"],
  },
  coding: {
    description: "Core + coding, error-recovery, caching",
    rules: ["context.md", "tools.md", "coding.md", "error-recovery.md", "caching.md", "output.md", "stop-conditions.md"],
  },
  research: {
    description: "Core + research, memory",
    rules: ["context.md", "tools.md", "research.md", "memory.md", "output.md", "stop-conditions.md"],
  },
  mcp: {
    description: "Core + tools, error-recovery, caching",
    rules: ["context.md", "tools.md", "error-recovery.md", "caching.md", "output.md", "stop-conditions.md"],
  },
  delegation: {
    description: "Core + delegation, memory",
    rules: ["context.md", "tools.md", "delegation.md", "memory.md", "output.md", "stop-conditions.md"],
  },
  full: {
    description: "SKILL.md + all 10 rule modules",
    rules: [
      "context.md",
      "tools.md",
      "coding.md",
      "research.md",
      "output.md",
      "memory.md",
      "stop-conditions.md",
      "delegation.md",
      "error-recovery.md",
      "caching.md",
    ],
  },
};

/** Estimate tokens conservatively (~4 chars/token) for footprint comparison only. */
export function estimateTokens(text) {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}

/** Parse YAML frontmatter block delimited by --- at the top of a Markdown file. */
export function parseFrontmatter(content) {
  const normalized = content.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) {
    return { ok: false, error: "Missing or malformed YAML frontmatter delimiters (---)", fields: {}, body: normalized };
  }

  const raw = match[1];
  const body = normalized.slice(match[0].length);
  const fields = {};
  const lines = raw.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;

    const key = kv[1];
    let val = kv[2].trim();

    if (val === ">" || val === "|") {
      const block = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || !lines[i + 1].trim())) {
        i++;
        if (lines[i].trim()) block.push(lines[i].trim());
      }
      fields[key] = block.join(" ");
    } else if (val === "" || val === "[]") {
      const items = [];
      while (i + 1 < lines.length && /^\s*-\s+/.test(lines[i + 1])) {
        i++;
        items.push(lines[i].replace(/^\s*-\s+/, "").trim().replace(/^["']|["']$/g, ""));
      }
      fields[key] = val === "[]" ? [] : items.length > 0 ? items : "";
    } else {
      fields[key] = val.replace(/^["']|["']$/g, "");
    }
  }

  return { ok: true, fields, body, raw };
}

/** Strip fenced code blocks from Markdown so link/heading checks ignore code samples. */
function stripCodeFences(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let fence = null;
  for (const line of lines) {
    const open = line.match(/^(`{3,}|~{3,})/);
    if (open) {
      if (!fence) {
        fence = open[1][0].repeat(open[1].length);
        continue;
      }
      if (line.startsWith(fence[0].repeat(fence.length))) {
        fence = null;
        continue;
      }
    }
    if (!fence) out.push(line);
  }
  return out.join("\n");
}

/** Validate a single SKILL.md file and return structured checks. */
export function validateSkillFile(filePath) {
  const absPath = path.resolve(filePath);
  const checks = [];
  const add = (status, message) => checks.push({ status, message });

  if (!fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) {
    add("FAIL", `File not found: ${filePath}`);
    return { valid: false, checks };
  }
  add("PASS", `File exists: ${filePath}`);

  const content = fs.readFileSync(absPath, "utf8");
  const parsed = parseFrontmatter(content);
  if (!parsed.ok) {
    add("FAIL", parsed.error);
    return { valid: false, checks };
  }
  add("PASS", "YAML frontmatter delimiters present (---)");

  for (const field of REQUIRED_FIELDS) {
    const val = parsed.fields[field];
    if (typeof val === "string" && val.trim().length > 0) {
      const preview = val.length > 60 ? `${val.slice(0, 57)}...` : val;
      add("PASS", `Required field '${field}': ${preview}`);
    } else {
      add("FAIL", `Required field '${field}' is missing or empty`);
    }
  }

  const ver = String(parsed.fields.version || "");
  if (/^\d+\.\d+\.\d+$/.test(ver)) {
    add("PASS", `Semantic version valid: ${ver}`);
  } else if (ver) {
    add("FAIL", `Version '${ver}' does not follow MAJOR.MINOR.PATCH`);
  }

  const fmtVer = String(parsed.fields.format_version || "");
  if (fmtVer === SPEC_VERSION) {
    add("PASS", `format_version matches spec: ${fmtVer}`);
  } else if (fmtVer) {
    add("WARN", `format_version '${fmtVer}' differs from current spec '${SPEC_VERSION}'`);
  }

  const lic = String(parsed.fields.license || "");
  if (KNOWN_LICENSES.has(lic)) {
    add("PASS", `License is a known SPDX identifier: ${lic}`);
  } else if (lic) {
    add("WARN", `License '${lic}' is not a standard SPDX identifier`);
  }

  const strippedBody = stripCodeFences(parsed.body);
  if (/^# /m.test(strippedBody)) {
    const heading = strippedBody.match(/^# .+$/m)[0];
    add("PASS", `Top-level heading present: ${heading}`);
  } else {
    add("FAIL", "No top-level heading (# Heading) found in skill body");
  }

  if (parsed.body.trim().length > 200) {
    add("PASS", `Skill body has content (${parsed.body.length} chars, ~${estimateTokens(content)} est. tokens)`);
  } else {
    add("WARN", `Skill body is short (${parsed.body.trim().length} chars)`);
  }

  let secretHit = false;
  for (const { name, re } of SECRET_REGEXES) {
    if (re.test(content)) {
      add("FAIL", `Potential secret detected (${name})`);
      secretHit = true;
    }
  }
  if (!secretHit) {
    add("PASS", "No secrets or API keys detected");
  }

  let contradictions = 0;
  for (const kw of ["tool", "context", "cache", "summary", "search"]) {
    const hasAlways = new RegExp(`always[^\\n]*${kw}`, "i").test(strippedBody);
    const hasNever = new RegExp(`never[^\\n]*${kw}`, "i").test(strippedBody);
    if (hasAlways && hasNever) {
      contradictions++;
      add("WARN", `Both 'always' and 'never' appear near '${kw}' — verify intent`);
    }
  }
  if (contradictions === 0) {
    add("PASS", "No obvious contradictory rules detected");
  }

  const failCount = checks.filter((c) => c.status === "FAIL").length;
  return { valid: failCount === 0, checks, fields: parsed.fields };
}

/** Recursively list files while skipping .git and node_modules. */
function walkFiles(rootDir, exts = null) {
  const results = [];
  const entries = fs.readdirSync(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.isSymbolicLink()) continue;
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (!exts || exts.has(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results.sort();
}

/** Validate relative Markdown links and unique rule IDs across a repository. */
export function validateRepositoryIntegrity(repoDir) {
  const absRoot = path.resolve(repoDir);
  const checks = [];
  const mdFiles = walkFiles(absRoot, new Set([".md"]));
  const brokenLinks = [];

  for (const file of mdFiles) {
    const content = stripCodeFences(fs.readFileSync(file, "utf8"));
    const linkRe = /\[[^\]]+\]\(([^)]+)\)/g;
    let match;
    while ((match = linkRe.exec(content)) !== null) {
      const rawTarget = match[1].trim();
      if (!rawTarget || /^(https?:|mailto:|#)/i.test(rawTarget)) continue;
      const targetPath = rawTarget.split("#")[0];
      if (!targetPath) continue;
      const resolved = path.resolve(path.dirname(file), targetPath);
      if (!fs.existsSync(resolved)) {
        brokenLinks.push(`${path.relative(absRoot, file)} -> ${rawTarget}`);
      }
    }
  }

  if (brokenLinks.length === 0) {
    checks.push({ status: "PASS", message: `All relative Markdown links valid across ${mdFiles.length} files` });
  } else {
    for (const broken of brokenLinks) {
      checks.push({ status: "FAIL", message: `Broken link: ${broken}` });
    }
  }

  const rulesDir = path.join(absRoot, "rules");
  if (fs.existsSync(rulesDir)) {
    const ruleFiles = walkFiles(rulesDir, new Set([".md"]));
    const seenIds = new Map();
    const dupes = [];
    for (const rf of ruleFiles) {
      const text = stripCodeFences(fs.readFileSync(rf, "utf8"));
      const matches = text.matchAll(/^###\s+([A-Z]+(?:-[A-Z]+)*-\d+)\s*:/gm);
      for (const m of matches) {
        const id = m[1];
        const rel = path.relative(absRoot, rf);
        if (seenIds.has(id)) {
          dupes.push(`${id} (${seenIds.get(id)} and ${rel})`);
        } else {
          seenIds.set(id, rel);
        }
      }
    }
    if (dupes.length === 0) {
      checks.push({ status: "PASS", message: `Unique rule IDs verified (${seenIds.size} rules across ${ruleFiles.length} files)` });
    } else {
      for (const d of dupes) checks.push({ status: "FAIL", message: `Duplicate rule ID: ${d}` });
    }
  }

  return { valid: checks.every((c) => c.status !== "FAIL"), checks };
}

/** Audit token/byte footprint of files in a path. */
export function auditFootprint(targetPath) {
  const abs = path.resolve(targetPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Path not found: ${targetPath}`);
  }
  const stat = fs.statSync(abs);
  const files = stat.isDirectory() ? walkFiles(abs) : [abs];
  const base = stat.isDirectory() ? abs : path.dirname(abs);

  const items = files.map((file) => {
    const content = fs.readFileSync(file, "utf8");
    const lines = content.split(/\r?\n/).length;
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    const bytes = Buffer.byteLength(content, "utf8");
    return {
      path: path.relative(base, file).replace(/\\/g, "/"),
      bytes,
      lines,
      words,
      estimated_tokens: estimateTokens(content),
    };
  });

  const totals = items.reduce(
    (acc, it) => ({
      files: acc.files + 1,
      bytes: acc.bytes + it.bytes,
      lines: acc.lines + it.lines,
      words: acc.words + it.words,
      estimated_tokens: acc.estimated_tokens + it.estimated_tokens,
    }),
    { files: 0, bytes: 0, lines: 0, words: 0, estimated_tokens: 0 }
  );

  return { items, totals };
}

/** Compile a single-file SKILL.md bundle for a named profile. */
export function packProfile(repoDir, profileName, { compact = false } = {}) {
  const profile = PROFILES[profileName];
  if (!profile) {
    throw new Error(`Unknown profile '${profileName}'. Available: ${Object.keys(PROFILES).join(", ")}`);
  }

  const absRoot = path.resolve(repoDir);
  if (profile.source) {
    const src = path.join(absRoot, profile.source);
    return fs.readFileSync(src, "utf8");
  }

  const skillPath = path.join(absRoot, "SKILL.md");
  const baseSkill = fs.readFileSync(skillPath, "utf8");
  const parsed = parseFrontmatter(baseSkill);
  const bundledHeading = `name: tokenwise-${profileName}`;
  const updatedFrontmatter = parsed.raw.replace(/^name:\s*.*$/m, bundledHeading);

  const sections = [`---\n${updatedFrontmatter}\n---\n`, parsed.body.trim()];
  for (const ruleFile of profile.rules) {
    const rfPath = path.join(absRoot, "rules", ruleFile);
    if (!fs.existsSync(rfPath)) {
      throw new Error(`Missing rule module: rules/${ruleFile}`);
    }
    let ruleText = fs.readFileSync(rfPath, "utf8").trim();
    if (compact) {
      ruleText = ruleText.replace(/\n## Checklist[\s\S]*$/m, "").trim();
    }
    sections.push(`\n\n---\n\n${ruleText}`);
  }

  return `${sections.join("")}\n`;
}

/** Compare baseline vs TokenWise JSON usage logs without fabricating missing fields. */
export function compareUsageLogs(baselineRaw, tokenwiseRaw) {
  const summarize = (raw) => {
    const runs = Array.isArray(raw) ? raw : [raw];
    const sum = (keys) => {
      let total = 0;
      let present = false;
      for (const r of runs) {
        if (!r || typeof r !== "object") continue;
        const u = r.usage && typeof r.usage === "object" ? r.usage : r;
        for (const k of keys) {
          if (typeof u[k] === "number") {
            total += u[k];
            present = true;
            break;
          }
        }
      }
      return present ? total : null;
    };

    const qualities = runs
      .filter((r) => r && typeof r === "object")
      .map((r) => r.quality)
      .filter(Boolean);
    return {
      runs: runs.length,
      input_tokens: sum(["prompt_tokens", "input_tokens"]),
      output_tokens: sum(["completion_tokens", "output_tokens"]),
      total_tokens: sum(["total_tokens"]),
      tool_calls: sum(["tool_calls"]),
      duration_s: sum(["duration_s", "execution_time_s"]),
      quality: qualities.length > 0 ? qualities.join(", ") : "UNSPECIFIED",
    };
  };

  const base = summarize(baselineRaw);
  const tw = summarize(tokenwiseRaw);
  const diff = (a, b) => {
    if (a === null || b === null) return "N/A";
    const delta = b - a;
    const pct = a > 0 ? `${((delta / a) * 100).toFixed(1)}%` : "N/A";
    return `${delta >= 0 ? "+" : ""}${delta} (${pct})`;
  };

  const fmt = (v) => (v === null ? "N/A" : String(v));
  return {
    baseline: base,
    tokenwise: tw,
    markdown: [
      "| Metric | Baseline | TokenWise | Difference |",
      "|---|---|---|---|",
      `| Runs | ${base.runs} | ${tw.runs} | - |`,
      `| Input tokens | ${fmt(base.input_tokens)} | ${fmt(tw.input_tokens)} | ${diff(base.input_tokens, tw.input_tokens)} |`,
      `| Output tokens | ${fmt(base.output_tokens)} | ${fmt(tw.output_tokens)} | ${diff(base.output_tokens, tw.output_tokens)} |`,
      `| Total tokens | ${fmt(base.total_tokens)} | ${fmt(tw.total_tokens)} | ${diff(base.total_tokens, tw.total_tokens)} |`,
      `| Tool calls | ${fmt(base.tool_calls)} | ${fmt(tw.tool_calls)} | ${diff(base.tool_calls, tw.tool_calls)} |`,
      `| Duration (s) | ${fmt(base.duration_s)} | ${fmt(tw.duration_s)} | ${diff(base.duration_s, tw.duration_s)} |`,
      `| Quality | ${base.quality} | ${tw.quality} | - |`,
    ].join("\n"),
  };
}

function parseFlags(args) {
  const flags = {};
  const positionals = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = args[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positionals.push(a);
    }
  }
  return { flags, positionals };
}

function printHelp() {
  console.log(`TokenWise CLI v${CLI_VERSION}

Usage:
  node tools/tokenwise.mjs validate [SKILL.md|dir] [--repo] [--json]
  node tools/tokenwise.mjs audit [path] [--top N] [--json]
  node tools/tokenwise.mjs pack --profile <name> [--compact] [--out <file>]
  node tools/tokenwise.mjs eval-log --baseline <file.json> --tokenwise <file.json> [--out <file.md>]
  node tools/tokenwise.mjs benchmark <list|validate|run|compare|report> [options]
  node tools/tokenwise.mjs inspect <trace> [--format json]
  node tools/tokenwise.mjs telemetry <import|sessions|export|delete> [value]
  node tools/tokenwise.mjs <stats|doctor>
  node tools/tokenwise.mjs context <index|status|query|pack|recover> <project>
  node tools/tokenwise.mjs runtime <doctor|config|evaluate|simulate>

Profiles for pack:
${Object.entries(PROFILES)
  .map(([k, v]) => `  ${k.padEnd(12)} ${v.description}`)
  .join("\n")}`);
}

async function main() {
  const [, , cmd, ...rest] = process.argv;
  if (!cmd || cmd === "-h" || cmd === "--help") {
    printHelp();
    process.exit(0);
  }

  if (["inspect", "telemetry", "stats", "doctor"].includes(cmd)) {
    const cliRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    const entry = path.join(cliRoot, "packages", "benchmark", "dist", "src", "telemetry", "cli.js");
    try {
      if (!fs.existsSync(entry)) throw new Error("Build telemetry with pnpm run benchmark:build");
      const { runTelemetry } = await import(pathToFileURL(entry).href);
      process.exitCode = runTelemetry([cmd, ...rest], process.cwd());
    } catch (error) {
      console.error(`Telemetry error: ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    }
    return;
  }

  if (cmd === "context") {
    try {
      const cliRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
      const entry = path.join(cliRoot, "packages", "benchmark", "dist", "src", "context", "cli.js");
      if (!fs.existsSync(entry)) throw new Error("Build context tooling with pnpm run benchmark:build");
      const { runContext } = await import(pathToFileURL(entry).href);
      await runContext(rest, process.cwd());
    } catch (error) {
      console.error(`Context error: ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    }
    return;
  }

  if (cmd === "runtime") {
    const cliRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    const entry = path.join(cliRoot, "packages", "benchmark", "dist", "src", "runtime", "cli.js");
    try {
      if (!fs.existsSync(entry)) throw new Error("Build the runtime with pnpm run benchmark:build");
      const { runRuntime } = await import(pathToFileURL(entry).href);
      await runRuntime(rest, process.cwd());
    } catch (error) {
      console.error(`Runtime error: ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
    }
    return;
  }

  if (cmd === "benchmark") {
    const cliRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    const benchEntry = path.join(cliRoot, "packages", "benchmark", "dist", "src", "cli", "main.js");
    if (!fs.existsSync(benchEntry)) {
      console.error(
        "Benchmark package is not built or installed. Run `pnpm.cmd install` (or `pnpm install`) and `pnpm run benchmark:build` first."
      );
      process.exit(1);
    }
    try {
      const benchMod = await import(pathToFileURL(benchEntry).href);
      const code = await benchMod.runCli(rest, process.cwd());
      process.exit(code);
    } catch (err) {
      console.error(`Benchmark error: ${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    }
  }

  const { flags, positionals } = parseFlags(rest);

  if (cmd === "validate") {
    const target = positionals[0] || "SKILL.md";
    const resolved = path.resolve(target);
    const isDir = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory();
    const skillTarget = isDir ? path.join(resolved, "SKILL.md") : resolved;
    const repoRoot = isDir ? resolved : path.dirname(resolved);

    const skillRes = validateSkillFile(skillTarget);
    const runRepo = Boolean(flags.repo || isDir);
    const repoRes = runRepo ? validateRepositoryIntegrity(repoRoot) : { valid: true, checks: [] };
    const allChecks = [...skillRes.checks, ...repoRes.checks];
    const valid = skillRes.valid && repoRes.valid;

    if (flags.json) {
      console.log(JSON.stringify({ valid, checks: allChecks }, null, 2));
    } else {
      console.log(`\nTokenWise Validator v${CLI_VERSION} (Spec v${SPEC_VERSION})\n`);
      for (const c of allChecks) {
        console.log(`  [${c.status}] ${c.message}`);
      }
      const passed = allChecks.filter((c) => c.status === "PASS").length;
      const failed = allChecks.filter((c) => c.status === "FAIL").length;
      const warned = allChecks.filter((c) => c.status === "WARN").length;
      console.log(`\nResult: ${valid ? "VALID" : "INVALID"} (${passed} passed, ${failed} failed, ${warned} warnings)\n`);
    }
    process.exit(valid ? 0 : 1);
  }

  if (cmd === "audit") {
    const target = positionals[0] || ".";
    const rawTop = flags.top === undefined ? 15 : Number(flags.top);
    if (!Number.isFinite(rawTop) || rawTop < 1) {
      console.error("Error: --top must be a positive integer.");
      process.exit(1);
    }
    const topN = Math.floor(rawTop);
    const res = auditFootprint(target);
    const sorted = [...res.items].sort((a, b) => b.estimated_tokens - a.estimated_tokens).slice(0, topN);

    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      process.exit(0);
    }

    console.log(`\nTokenWise Context Footprint Audit (${target})`);
    console.log("Note: Token counts are conservative ~4 chars/token estimates.\n");
    console.log(`${"File".padEnd(42)} ${"Lines".padStart(7)} ${"Bytes".padStart(8)} ${"~Tokens".padStart(9)}`);
    console.log("-".repeat(70));
    for (const item of sorted) {
      console.log(
        `${item.path.padEnd(42)} ${String(item.lines).padStart(7)} ${String(item.bytes).padStart(8)} ${String(item.estimated_tokens).padStart(9)}`
      );
    }
    console.log("-".repeat(70));
    console.log(
      `${`TOTAL (${res.totals.files} files)`.padEnd(42)} ${String(res.totals.lines).padStart(7)} ${String(res.totals.bytes).padStart(8)} ${String(res.totals.estimated_tokens).padStart(9)}\n`
    );
    process.exit(0);
  }

  if (cmd === "pack") {
    const profileName = String(flags.profile || "core");
    const repoDir = positionals[0] || ".";
    const bundled = packProfile(repoDir, profileName, { compact: Boolean(flags.compact) });
    if (flags.out) {
      fs.mkdirSync(path.dirname(path.resolve(flags.out)), { recursive: true });
      fs.writeFileSync(flags.out, bundled, "utf8");
      console.log(
        `Packed profile '${profileName}' -> ${flags.out} (${Buffer.byteLength(bundled, "utf8")} bytes, ~${estimateTokens(bundled)} est. tokens)`
      );
    } else {
      process.stdout.write(bundled);
    }
    process.exit(0);
  }

  if (cmd === "eval-log") {
    if (!flags.baseline || !flags.tokenwise) {
      console.error("Error: --baseline <file.json> and --tokenwise <file.json> are required.");
      process.exit(1);
    }
    let baseData;
    let twData;
    try {
      baseData = JSON.parse(fs.readFileSync(flags.baseline, "utf8"));
      twData = JSON.parse(fs.readFileSync(flags.tokenwise, "utf8"));
    } catch (err) {
      console.error(`Error reading usage log JSON: ${err.message}`);
      process.exit(1);
    }
    const report = compareUsageLogs(baseData, twData);
    if (flags.out) {
      fs.writeFileSync(flags.out, `${report.markdown}\n`, "utf8");
      console.log(`Wrote comparison table -> ${flags.out}`);
    } else {
      console.log(`\n${report.markdown}\n`);
    }
    process.exit(0);
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

const isEntrypoint = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isEntrypoint) {
  main();
}
