# TokenWise — Competitive Analysis

**Research Date:** 2026-12-12  
**Sources:** Official GitHub repositories, project documentation, and agent extension specifications accessed via web search.

---

## 1. Landscape Overview

The AI-agent token optimization space has matured rapidly into three distinct approaches:
1. **CLI / Shell Output Filters:** Intercept and compress noisy command output (`rtk-ai/rtk`, `lean-ctx` shell hooks).
2. **Local Proxies & MCP Gateways:** Sit in front of LLM APIs or replace built-in file/search tools with compressed, cached, or AST-skeleton equivalents (`headroom`, `lean-ctx`, `ooples/token-optimizer-mcp`, `llmtrim`).
3. **Model-Based Prompt Compression:** Use smaller neural models or token classifiers to prune low-information prompt tokens (`microsoft/LLMLingua`).

TokenWise v1.1.0 currently sits outside all three as a **Level 1 behavioral skill + static CLI toolkit**.

---

## 2. Competitor Matrix

| Project | Official Repo & License | Primary Approach | Compression & Context Recovery | Runtime Enforcement | Observability | Key Limitations |
|---|---|---|---|---|---|---|
| **RTK** | `rtk-ai/rtk` (Apache-2.0 OSS CLI; BUSL-1.1 engine/proxy) | Rust CLI proxy + `PreToolUse` rewrite hooks (`git` -> `rtk git`) | Deterministic command parsers (>100 tools): strip ANSI, group, truncate passing logs, deduplicate; raw `tee` fallback on errors | Yes, via agent `PreToolUse` shell-rewrite hooks | `rtk gain` savings analytics | Shell/Bash tools only (bypasses native `Read`/`Grep`/`Glob`); weaker Windows hook support; stateless text filtering without task/risk policy |
| **LLMLingua** | `microsoft/LLMLingua` (MIT; check HF model weights separately) | Python library (`PromptCompressor`); perplexity/token-classification compression | Neural token pruning (GPT-2/LLaMA perplexity or LLMLingua-2 classifier); lossy (no built-in raw recovery) | No (library-level call) | Compression ratio metrics | Requires Python/ML runtime & local inference latency; lossy pruning risks dropping critical code identifiers/syntax; not an agent hook/MCP tool |
| **Headroom** | `headroomlabs-ai/headroom` / `chopratejas/headroom` (Apache-2.0) | Local proxy, CLI wrapper (`headroom wrap`), Python/TS SDK, MCP server | Type-aware compressors (`SmartCrusher` JSON, `LogCompressor`, `CodeCompressor`, `DiffCompressor`) + **CCR** (Contextual Compression Registry) with `headroom_retrieve` recovery | Yes (HTTP proxy or MCP tools) | `headroom_stats` | Requires proxy/wrapper/MCP setup; fixed byte/type heuristics rather than task-risk/uncertainty-aware bypass or test-gated quality recovery |
| **lean-ctx** | `yvgude/lean-ctx` (Apache-2.0 OSS; separate Enterprise/OEM terms) | Rust binary: Shell hook + Tree-sitter MCP server (14+ languages) + Context Continuation Protocol (CCP) | AST skeleton views, cached file reads, entropy/shell output filtering | Yes (shell hooks + MCP tool replacement) | Local stats | Split licensing for enterprise/OEM; editor-bridge version parity issues; shell arithmetic evaluation edge cases; no independent test-gate quality verification |
| **token-optimizer-mcp** | `ooples/token-optimizer-mcp` (MIT) | Hybrid Node/Python MCP server + Claude Code 7-phase hooks | Smart chunking/skeletons, SQLite+Brotli cache, CLI/JSON filtering | Deep hooks on Claude Code; MCP-only elsewhere | Local CSV metrics & dollar-savings estimates | Diminishing returns on small payloads (<500 chars); heavy platform asymmetry (7-phase hooks only on Claude Code); historical local HTTP dashboard security concerns if misbound |
| **llmtrim** | `fkiene/llmtrim` (MPL-2.0) | Local MITM HTTP proxy, MCP server, multi-language library | Deterministic static/heuristic payload trimming (zero extra LLM calls) | Yes (proxy / MCP) | Local reduction stats | No proxy support for cloud-locked clients (Copilot, Warp, Devin); heuristic trimming risks edge-case syntax loss; requires `HTTPS_PROXY`/cert or MCP config |
| **mcp-context-optimizer** / `claude-context-optimizer` | Various GitHub repos (e.g., `AzozzALFiras/claude-context-optimizer`, `LEON-gittech/claude-context-optimizer`) | Local MCP servers / Claude Code plugins | Relevance scoring, budget fitting, log compression, file caching | Claude Code / MCP | Session/savings logs | Ecosystem-specific (primarily Claude Code); varying maintenance maturity |

---

## 3. Deep-Dive Comparison Across Required Dimensions

- **Quality Preservation & Recovery:** Most tools treat compression as an unconditional pipeline (`RTK`, `llmtrim`, `LLMLingua`). Only `Headroom` (CCR + `headroom_retrieve`) and `RTK` (`tee` error dumps) provide explicit raw-content recovery. None couple optimization directly to **task risk, uncertainty estimation, and automated test/acceptance-criteria verification** before accepting compressed context.
- **Optimization Overhead (W01):** Behavioral skills (`TokenWise` full bundle ~13.2k est. tokens) and MCP tool schemas add upfront prompt tokens; small-payload tools (`token-optimizer-mcp`) lose efficiency below ~500 chars. None dynamically **bypass** optimization when expected savings are smaller than overhead.
- **Observability & Provenance (W03):** Competitors widely advertise 60–99% savings using heuristic byte/char ratios or command-level deltas rather than **end-to-end provider-reported usage** (`input`, `output`, `cached`, `reasoning`, `cost per successful task`).
- **Security & Privacy (W13):** Local-first execution is now table stakes (`Headroom`, `RTK`, `lean-ctx`, `llmtrim`). However, MITM proxies (`HTTPS_PROXY`), local dashboards, and shell-rewrite hooks expand the attack surface (cache poisoning, prompt injection in compressed logs, command rewriting risks).

---

## 4. Differentiation Opportunities for TokenWise

TokenWise should **not** rebuild Rust CLI parsers for 100 developer commands (`RTK`) or neural token classifiers (`LLMLingua`). Instead, TokenWise can integrate them as **optional adapters** while owning the missing orchestration layer:

1. **Cost-Benefit & Risk-Aware Policy Engine:** Decide *when* to optimize, *which* strategy to apply, and *when to bypass* optimization altogether (including bypassing TokenWise itself on trivial tasks).
2. **Quality-Gated Recoverable Context:** Pair deterministic compression and recoverable content references with automated verification gates (tests, linters, acceptance criteria) and automatic context expansion on failure.
3. **End-to-End Provenance Telemetry:** Separate `measured` (provider API usage), `estimated`, `inferred`, and `unavailable` metrics; track optimization overhead and cost per successful task.
4. **Capability-Honest Cross-Agent Architecture:** Explicitly support Level 1–4 integration across OpenCode, Claude Code, Codex, Antigravity, and MCP without fabricating hooks.
5. **Observe-Only Default & Reproducible Benchmarks:** Ship an `observe` mode that proves waste exists before mutating anything, backed by controlled multi-trial benchmarks.
