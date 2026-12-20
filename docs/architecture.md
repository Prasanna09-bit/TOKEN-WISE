# TokenWise — Architecture

The [6.6G decision](research/phase-6-6g/MINIMUM_VIABLE_OPTIMIZATION_ARCHITECTURE.md) separates implemented local modules, experimental delivery and future operational selection. The original target design below is historical.

> **Scope Note:** This document serves as TokenWise's authoritative architecture specification (preserving the `docs/architecture.md` path for cross-platform link compatibility). Sections 1–2 describe the **Implemented v1.1.0** system; Sections 3–6 define the **Target v2.0** modular architecture designed in Phase 0.

---

## 1. Current Architecture (Implemented — v1.1.0)

TokenWise v1.1.0 is a **behavioral skill** paired with a zero-dependency Node.js CLI toolkit (`tools/tokenwise.mjs`) and Bash validator (`tools/validate-skill`):

```text
SKILL.md (behavioral kernel, ~2.2k est. tokens)
 ├── profiles/tokenwise-lite.md (~392 est. tokens)
 ├── rules/*.md (10 progressive-loading modules, 101 unique rule IDs)
 └── tools/tokenwise.mjs (validate, audit, pack, eval-log)
```

### Behavioral Control Planes (Level 1)

| Plane | Purpose | Rule Modules |
|---|---|---|
| Context Control | Hierarchical discovery, targeted reads, deduplication | `rules/context.md`, `rules/coding.md`, `rules/memory.md`, `rules/caching.md` |
| Tools Control | Necessity checks, narrow queries, retry pivot, log filtering | `rules/tools.md`, `rules/error-recovery.md`, `rules/delegation.md` |
| Output Control | Task-matched length, minimal diffs, stop-when-done | `rules/output.md`, `rules/research.md`, `rules/stop-conditions.md` |

**Current limitation:** v1.1.0 has no runtime interception, no live telemetry collector, and no automated quality verification loop.

---

## 2. Capability-Based Integration Levels (W08)

TokenWise classifies every agent integration strictly by verified host capabilities:

| Level | Name | Capabilities | Enforcement |
|---|---|---|---|
| **Level 1** | Behavioral Guidance | `SKILL.md`, `tokenwise-lite.md`, compiled `pack` bundles | Advisory only (model adherence) |
| **Level 2** | Observable Execution | Trace/usage normalization, `observe` mode, waste diagnostics | Read-only telemetry |
| **Level 3** | Runtime Optimization | Deterministic tool filtering, read-only caching/dedup, scoped retrieval | Enforced via native hooks / MCP |
| **Level 4** | Supported Verification & Recovery | Quality gates (`Stop` / test validators), recoverable context expansion | Enforced with fallback |

---

## 3. Target Modular Architecture (Planned — Phases 1–7)

TokenWise v2.0 will be organized as a **local-first TypeScript/Node.js LTS** system with unidirectional dependencies (no circular imports):

```text
Layer 1: Behavioral Skill Layer      (SKILL.md, profiles/, rules/)
Layer 2: Agent Integration Layer     (OpenCode, Claude Code, Codex, Antigravity, MCP adapters)
Layer 3: Adaptive Policy Engine      (Engine B: risk, uncertainty, budget, bypass)
Layer 4: Optimization Runtime        (Engine C Context Intel, Engine D Compression, Engine E Tool Opt)
Layer 5: Quality Verification Engine (Engine F: acceptance checks, regression gates, context recovery)
Layer 6: Observability & Telemetry   (Engine A: trace normalizer, cost/token accounting, waste detector)
Layer 7: Adaptive Learning & Bench   (Engine G local stats, Engine H reproducible benchmark harness)
Layer 8: Local Storage & Config      (SQLite store, content-addressed cache, redacted JSONL logs, Zod config)
```

### Dependency Boundaries

- **Storage & Telemetry** (`Layer 8`, `Layer 6`) depend only on core schemas/types and Node stdlib / SQLite.
- **Optimization Runtime** (`Engines C, D, E`) depends on `Storage`, `Security` (redaction/path/symlink guards), and `Policy` decisions — never directly on specific agent SDKs.
- **Quality Verification** (`Engine F`) validates outputs independently via workspace commands/tests and calls `Engine D` (`restore`) or `Engine C` (`expand`) on failure.
- **Agent Adapters** (`Layer 2`) translate host-specific hook/plugin/MCP payloads into TokenWise's canonical event & tool contracts.

---

## 4. Planned Engine Contracts (Engines A–H)

| Engine | Primary Inputs | Primary Outputs | Core Invariants |
|---|---|---|---|
| **A — Profiler & Telemetry** | Raw agent/provider traces | Normalized `SessionTrace` + JSON/MD report | Strict provenance (`measured` vs `estimated` vs `inferred` vs `unavailable`); zero double-counting |
| **B — Adaptive Policy** | Task metadata, risk/uncertainty signals, context state | `PolicyDecision` (`mode`, `budget`, `strategy`, `bypass`, `reason`) | Deterministic & explainable; bypasses optimization when overhead > expected savings |
| **C — Context Intelligence** | Workspace files, query/symbol | Ranked file/symbol slices + dependency graph | Bounded initial scope; explicit language coverage limits (no false completeness on dynamic imports) |
| **D — Recoverable Compression** | Oversized tool/file payloads | Filtered output + `artifactRef` (`sha256`, byte/line range) | Never drops errors, security warnings, exit codes, or identifiers; permission-checked restoration |
| **E — Tool Optimization** | `PreToolUse` / `PostToolUse` events | Cache hit (read-only), retry warning, filtered result | Never suppresses/caches state-changing calls; preserves exit codes |
| **F — Quality Verification** | Acceptance criteria, workspace state | `VerificationReport` + recovery trigger | Independent verification (tests/linters/assertions); automatic conservative fallback |
| **G — Adaptive Learning** | Historical `SessionTrace` + `PolicyDecision` outcomes | Statistical priors per task/agent/model | Transparent statistical aggregation only; flags harmful policies |
| **H — Benchmarking** | Task fixtures + matrix config | Reproducible JSON/JSONL + summary stats | Multi-trial runs, uncertainty bounds, zero selective filtering |

---

## 5. Agent Capability Matrix (Verified Official Docs)

| Agent / Runtime | Verified Native Extension Surface | Max Achievable Level | Key Constraints & Integration Notes |
|---|---|---|---|
| **OpenCode** | TypeScript/JS Plugins (`tool.execute.before`, `tool.execute.after`, `experimental.chat.messages.transform`, `experimental.chat.system.transform`, `message.updated` events) | **Level 3–4** | `tool.execute.after` mutations to `output.output` may not propagate to UI/session state; use `tool.execute.before` + `experimental.chat.messages.transform` and `message.updated` for usage tracking |
| **Claude Code** | `.claude/settings.json` Hooks (`PreToolUse` with `updatedInput`, `PostToolUse` with `updatedMCPToolOutput` & `additionalContext`, `SessionStart`, `PreCompact`, `Stop`) + MCP | **Level 3–4** | Strong native hook support (`exit 2` / JSON block); `updatedInput` replaces entire input object; MCP tool outputs modifiable via `updatedMCPToolOutput` |
| **OpenAI Codex CLI** | `.codex/hooks.json` / `config.toml` (`SessionStart`, `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop`) + MCP (`codex mcp add`) | **Level 2–3** | Hooks enabled via `[features] hooks = true`; project-level configs limited to trusted workspaces |
| **Antigravity (AGY)** | `.agents/skills/<name>/SKILL.md`, `hooks.json` (`SessionStart`, `PreToolUse` with `overwrite`, `PostToolUse` with `overwriteResult`, `PreInvocation`, `PostInvocation`, `Stop`), MCP | **Level 3–4** *(within documented hooks)* | `PostToolUse` does **not** receive the original tool output in `stdin` (`overwriteResult` is blind replacement, not filtering); user/workspace hooks fail open; no arbitrary token-usage hook API exposed |
| **Generic MCP Clients** | Standard MCP tools (`stdio` / HTTP) | **Level 2–3** *(tool-scoped)* | Covers only explicit TokenWise MCP tools unless paired with host hooks |

**Primary Runtime Target (Phase 7):** **Claude Code** and **OpenCode** (verified native hooks + MCP/plugin APIs), with **Antigravity** supported via Level 1 skills + documented `hooks.json` `PreToolUse`/`Stop` workflows (without inventing unsupported `PostToolUse` stdout-filtering hooks).

---

## 6. Technology Stack Evaluation

- **Keep now (Phase 0):** Zero-dependency ESM (`tools/tokenwise.mjs`) and `node:test` so existing users can install/validate `SKILL.md` with zero `npm install` friction.
- **Introduce incrementally (Phases 1–3+):** TypeScript (strict mode) + `pnpm` workspace/build + `Zod` (for strict trace/benchmark/config schemas) + Node's built-in `node:sqlite` (available in Node 22.5+/24 LTS without native C++ build friction) or `better-sqlite3` only if needed.
- **Defer until Phase 4:** `Tree-sitter` (start with TypeScript/JavaScript compiler/AST + Python parsing after validating scope).
- **Defer CLI migration:** Keep `tools/tokenwise.mjs` working or wrap cleanly; adopt `Commander.js` only when subcommand complexity justifies it.

## Phase 1 benchmark package

The TypeScript benchmark package owns schema validation, fixture discovery, usage normalization, quality validation, comparison and JSON/Markdown reports. The lightweight CLI dynamically loads the benchmark package only for benchmark commands. No live provider adapter is registered.
