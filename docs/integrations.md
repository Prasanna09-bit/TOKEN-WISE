# TokenWise — Integration Patterns

TokenWise is agent- and provider-agnostic. This guide shows practical patterns for
integrating TokenWise into different agent runtimes without wasting context tokens on
unused rules.

---

## 1. Choose the Right Footprint for Your Agent

| Integration Mode | Best For | Command / File |
|---|---|---|
| **Lite Profile** | Small context windows, fast loops, simple assistants | [`profiles/tokenwise-lite.md`](../profiles/tokenwise-lite.md) |
| **Progressive Disclosure** | General & coding agents with file-read tools | Load [`SKILL.md`](../SKILL.md) + read `rules/*.md` on trigger |
| **Compiled Single-File Bundle** | System prompts that only accept one markdown file | `node tools/tokenwise.mjs pack --profile coding --compact --out dist/SKILL.md` |

---

## 2. Compiled Profile Bundles (`pack`)

Instead of pasting all 10 rule files into every session, compile a tailored bundle:

```bash
# Coding + error-recovery + prefix caching
node tools/tokenwise.mjs pack --profile coding --compact --out dist/tokenwise-coding.md

# Research + memory
node tools/tokenwise.mjs pack --profile research --compact --out dist/tokenwise-research.md

# MCP tool-heavy agents
node tools/tokenwise.mjs pack --profile mcp --compact --out dist/tokenwise-mcp.md

# Multi-agent orchestrators / coordinators
node tools/tokenwise.mjs pack --profile delegation --compact --out dist/tokenwise-delegation.md
```

Use `--compact` to strip per-module review checklists when context size is tight.

---

## 3. Prompt Prefix Placement (`CACHE-1`)

When assembling the system prompt programmatically, place static instructions first:

```text
[1] Core System Prompt + TokenWise Skill (static across turns)
[2] Tool / MCP Definitions               (fixed order across turns)
[3] Session Fact Ledger                  (append/update compactly)
[4] Recent Turns + Current User Task     (mutable tail)
```

Avoid injecting timestamps or per-turn counters before `[1]` or `[2]`.

---

## 4. Multi-Agent & Subagent Pattern (`rules/delegation.md`)

When an orchestrator spawns subagents:
1. Keep the full skill in the coordinator; pass [`profiles/tokenwise-lite.md`](../profiles/tokenwise-lite.md) (or only the required rule rules) to bounded workers.
2. Send a scoped brief: objective, exact file paths/symbols, constraints, and return schema.
3. Require structured handoffs (`Outcome`, `Summary`, `Pointers`, `Verification`, `Open Gaps`).

---

## 5. CI Validation Pattern

Validate skill files, relative links, rule IDs, and secret hygiene automatically on every commit:

```bash
node tools/tokenwise.mjs validate . --repo
node --test tests/tokenwise.test.mjs
```

See [`.github/workflows/validate.yml`](../.github/workflows/validate.yml) for a ready-to-use GitHub Actions workflow.

---

## 6. Measuring Real Usage Logs (`eval-log`)

Export API response usage metadata from a baseline run and a TokenWise run as JSON arrays/objects:

```json
[
  {
    "usage": { "prompt_tokens": 1200, "completion_tokens": 350, "total_tokens": 1550 },
    "tool_calls": 5,
    "duration_s": 4.2,
    "quality": "PASS"
  }
]
```

Then generate an honest comparison table:

```bash
node tools/tokenwise.mjs eval-log --baseline baseline.json --tokenwise tokenwise.json
```
