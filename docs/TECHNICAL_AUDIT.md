# TokenWise — Technical Audit (Phase 0 Baseline)

**Audit Date:** 2026-12-12  
**Audited Commit:** `a104c48b610739420b811e75c4b31010793dc160` (`v1.1.0`)  
**Environment:** Windows, Node.js `v24.19.0`, npm `11.17.0`, pnpm `12.8.1`

---

## 1. Baseline Repository Inventory

Measured via `node tools/tokenwise.mjs audit . --top 10`:

- **Total repository footprint (baseline):** 42 files, 6,256 lines, 183,294 bytes (~44,736 est. tokens at ~4 chars/token)
- **Behavioral core (`SKILL.md`):** 304 lines, 9,114 bytes (~2,203 est. tokens)
- **Lite profile (`profiles/tokenwise-lite.md`):** 38 lines, 1,580 bytes (~392 est. tokens)
- **Rule modules (`rules/*.md`):** 10 files, 101 unique rule IDs (`CACHE`, `CODE`, `CR`, `DEL`, `ERR`, `MEM`, `OUT`, `RES`, `SC-*`, `TR`)
- **Compiled bundle footprints (measured via `packProfile`):**
  - `lite`: ~392 est. tokens
  - `core`: ~6,983 est. tokens
  - `coding --compact`: ~9,396 est. tokens
  - `full`: ~13,252 est. tokens

---

## 2. Capability Classification

| Component | Current Status | Evidence |
|---|---|---|
| Behavioral skill & progressive rule loading (`SKILL.md`, `rules/*.md`, `profiles/tokenwise-lite.md`) | **Implemented** | Validated by `validateSkillFile` and `validateRepositoryIntegrity` |
| Skill Format v1.0 specification & template (`docs/skill-format.md`, `templates/SKILL.template.md`) | **Implemented** | Schema validation passes in `tokenwise.mjs` and `validate-skill` |
| Zero-dependency Node CLI (`tools/tokenwise.mjs`: `validate`, `audit`, `pack`, `eval-log`) | **Implemented (Basic)** | Functional CLI with 7/7 baseline unit tests passing; lacks TypeScript types, telemetry normalization, and runtime hooks |
| Bash validator (`tools/validate-skill`) | **Implemented (Legacy v1.0.0)** | Checks single `SKILL.md`; lacks `--repo` link/rule-ID checks and triggers false positives on unstripped code blocks/prose containing `api_key` or `token =`; `bash.exe` unavailable in Windows sandbox |
| Benchmark task templates (`benchmarks/tasks/task-001..006`) | **Documented Only** | Markdown prompts and rubrics exist; zero automated runners, zero machine-readable schemas, zero measured runs |
| Usage comparison (`eval-log`) | **Partially Implemented** | Aggregates `input`/`output`/`total` tokens, `tool_calls`, `duration_s`; lacks `cached_tokens`, `reasoning_tokens`, cost calculation, and measured-vs-estimated provenance |
| YAML configuration (`docs/configuration.md`) | **Documented Only** | Illustrative YAML snippets (`default_complexity`, `disabled_rules`) have no parser or runtime support |
| Model routing & RAG filtering (`docs/configuration.md`) | **Documented Only** | Conceptual patterns only; no executable implementation |
| Runtime hooks, MCP server, context indexer, compression, quality gates, adaptive learning | **Missing** | Target scope for Phases 1–7 |

---

## 3. Baseline Verification Results

### Executed Before Phase 0 Edits
- `node --test tests/tokenwise.test.mjs`: **7 passed, 0 failed** (337.47ms)
- `node tools/tokenwise.mjs validate . --repo`: **VALID (17 passed, 0 failed, 0 warnings)**
- `node tools/tokenwise.mjs validate profiles/tokenwise-lite.md`: **VALID (15 passed, 0 failed, 0 warnings)**
- `bash tools/validate-skill SKILL.md`: **Not executable in Windows sandbox** (`bash.exe` inaccessible)

---

## 4. Confirmed Foundational Defects (Addressed in Phase 0)

1. **Placeholder repository URLs:** `README.md`, `docs/installation.md`, and `templates/SKILL.template.md` referenced `YOUR_USERNAME/tokenwise` instead of `Prasanna09-bit/TOKEN-WISE`.
2. **Stale installation docs & incorrect Antigravity path:** `docs/installation.md` omitted 3 v1.1.0 rule modules (`delegation.md`, `error-recovery.md`, `caching.md`), displayed outdated `v1.0.0` validator output, and pointed Antigravity users to `.antigravity/skills/tokenwise/` instead of `.agents/skills/tokenwise/` (workspace) or `~/.gemini/config/skills/tokenwise/` (global).
3. **Unmarked illustrative config & over-broad compatibility wording:** `docs/configuration.md` did not clarify that YAML config blocks are unparsed hints; `SKILL.md` line 42 stated the agent applies "all optimization rules" despite progressive loading; `README.md` implied broader MCP compatibility than a behavioral skill warrants.
4. **CLI defects in `tools/tokenwise.mjs`:**
   - `lite` profile description reported `~300 est. tokens` whereas actual file size is `1,580` bytes (~392 est. tokens).
   - `walkFiles` did not skip symbolic links (`entry.isSymbolicLink()`), creating loop/traversal risk.
   - `audit --top` accepted `0` or non-numeric values silently (`Number("abc") -> NaN -> []`).
   - `compareUsageLogs` threw `TypeError` on `null`/non-object array entries, and `eval-log` lacked JSON read/parse error handling.

---

## 5. Honest Phase 0 Assessment

Reassessment follows strict evidence rules: planned features do not raise scores.

| Category | Pre-Phase 0 | Post-Phase 0 | Evidence Basis |
|---|---:|---:|---|
| Problem selection | 9.0 | 9.0 | Validated by active competitor ecosystem addressing the same cost/context-rot problem |
| Core philosophy | 9.0 | 9.0 | "Minimum sufficient tokens" + quality hierarchy remains sound and differentiated |
| Documentation | 8.0 | 8.5 | Fixed broken URLs, stale rule tables, Antigravity paths; added audit, security, protocol, and state records |
| Architecture concept | 7.0 | 7.5 | Defined unidirectional 8-layer target architecture and L1–L4 capability contracts |
| Technical innovation | 4.0 | 4.0 | Adaptive/recoverable engines designed, not yet implemented |
| Implementation depth | 4.0 | 4.0 | Behavioral skill + hardened Node CLI (`validate`, `audit`, `pack`, `eval-log`) only |
| Competitive differentiation | 3.0 | 3.5 | Grounded differentiation gaps identified via competitor research; runtime proof pending |
| Benchmark evidence | 1.0 | 1.5 | Formal protocol defined (`BENCHMARK_PROTOCOL.md`); zero measured runs executed yet |
| Production readiness | 3.0 | 3.5 | Symlink safety, input validation, error handling, and security model added; CI/TS runtime pending |
| Future potential | 9.0 | 9.0 | Clear roadmap through Phase 10 with realistic native integration targets |
| **Overall (Mean)** | **5.70** | **5.95** | Modest, honest +0.25 gain reflecting documentation, security/protocol design, and CLI hardening only |
