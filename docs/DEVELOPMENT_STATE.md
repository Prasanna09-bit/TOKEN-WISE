# TokenWise — Development State

## Real development baseline preparation

The [baseline execution](research/real-world-baseline/BASELINE_RESULTS.md) consumed one authorized Codex launch. Provider-reported turn usage was captured. All three observed command tools failed, no implementation changed, and independent acceptance still fails. The failed baseline is retained without relaunch. No optimization stage has started.

## Host-owned producer evidence check

The [producer assessment](research/optimization/o2/HOST_OWNED_PRODUCER_ASSESSMENT.md) records the approved host-owned, quality-constrained direction and stops at the absence of representative sanitized producer receipts. The earlier registered synthetic filter remains below the 15% screening gate at 14.80%. Optimizer development remains suspended and the frozen phases stay closed.

## O2 resource waste discovery

The [O2 decision](research/optimization/o2/O2_FINAL_DECISION.md) selects no optimization opportunity. Historical registered filtering yielded 14.80% net eligible complete-byte reduction against a 15% O2 screening threshold. Existing telemetry cannot attribute provider usage to removable content, and repeated source reads provide required freshness assurance. O2 added research evidence only. Phase 7E, Phase 7F and Phases 8–10 remain frozen, and O3 has not started.

## O1 contract-preserving redundancy elimination

The [O1 feasibility decision](research/optimization/o1/O1_FINAL_DECISION.md) rejects whitespace compaction before implementation. Existing parsed-data delivery already compacts JSON. Phase 7 exact-source delivery excludes representation changes, and its twelve development envelopes have a 4.74% counterfactual bound against the 10% O1 threshold. The project retains its quality-aware optimization objective. Phase 7E, Phase 7F and Phases 8–10 remain frozen. O2 has not started.

## Phase 7D internal exploratory optimization evaluation

The [Phase 7D report](research/phase-7/PHASE_7D_FINAL_REPORT.md) records a valid 54-attempt evaluation with failed primary optimization gates. Arm B reduced complete bytes by 35.03%, retained 30 of 42 critical ranges and lost 16 identity passes. Identity had the lowest measured bytes per verified success. Arm B is rejected as the primary optimizer, and Arm C remains a separate comparator. The exploratory scope and historical limitations carry forward. VD-001 is blocked and VD-007 and VD-008 remain partial. Phase 7E has not started.

## 2026-12-23 — Phase 7C transparent exploratory implementation

The [approved redesign](research/phase-7/PHASE_7_RESEARCH_DESIGN_AMENDMENT.md) preserves the original restricted-launch failure and permits transparent internal exploratory research. The [implementation report](research/phase-7/PHASE_7C_IMPLEMENTATION_REPORT.md) covers the fixed three-arm adapter and separate deterministic evaluator. The [development results](research/phase-7/PHASE_7C_DEVELOPMENT_RESULTS.md) record 36 primary attempts and paired losses. Candidates remain inactive, and any freeze or evaluation requires separate authorization. VD-001 is blocked and VD-007 and VD-008 remain partial.

## 2026-12-20 — Phase 7B qualification

The [closure report](research/phase-7/PHASE_7B_CLOSURE_REPORT.md) records the methodological audit, verified oracle custody and synthetic access checks. The candidate remains inactive pending owner approval of the internally authored offline research scope and the launch preflight specified by the [implementation handoff](research/phase-7/PHASE_7C_IMPLEMENTATION_HANDOFF.md). Draft PR #7 tracks existing CI. Phase 7C and held-out treatments remain unstarted. VD-001 is blocked, and VD-007 and VD-008 remain partial.

## 2026-12-20 — Phase 7B candidate corpus preparation

The [Phase 7B report](research/phase-7/PHASE_7B_CORPUS_REPORT.md) records 12 development tasks and 18 inactive candidate held-out tasks across five original fixtures. Static recipe and resource checks passed. The local owner-controlled custody folder holds the candidate oracle and the public manifest records its commitment. Independent authorship, owner approval of activation and an implementation-agent information boundary remain outstanding. Phase 7C and held-out treatment execution have not started. Existing verification debt carries forward.

## 2026-12-20 — Phase 7A protocol preparation

[Phase 7A report](research/phase-7/PHASE_7A_FINAL_REPORT.md): technical feasibility B accepted; owner Windows regression and historical integrity verification complete (owner-reported). Protocol amendments prepared for owner approval; corpus independence and oracle custody unresolved. Publication requires owner action. Phase 7B is corpus/oracle/custody preparation only; implementation belongs to 7C. Phase 7B and later not initiated. No held-out evaluation, experimental model calls, authentication, production changes or adaptive activation. VD-001 BLOCKED; VD-007 and VD-008 PARTIAL. C3, V2, F1 and historical intermittent failure limitations preserved.


## 2026-12-20 — Phase 6.6G decision

[Owner review](research/phase-6-6g/PHASE_6_6G_FINAL_REPORT.md) pending. Prefer fixed authorized host transformations with independent validation. F1 closed inconclusive. Phase 7 H3 feasibility proposed only. No operational adaptation or verified provider savings. Prior entries are historical.

## 2026-12-20 — Phase 6.6F0 closure

[Decision C](research/phase-6-6f0-closure/PHASE_6_6F0_CLOSURE_REPORT.md) closes the current effectiveness experiment as inconclusive. Three clean replays leave the earlier failure unexplained. Serialized bytes fell 1.74%. Actual token savings remain unknown. F1 stays blocked. Phase 6.6G is recommended for separate review only. Earlier entries below are historical.

**Last Updated:** 2026-12-14
**Current phase:** Phase 6.5 Stage 1 foundation audit. The Phase 0 notes below are historical.
**Audited baseline:** 643e0e9 on feat/phase-6-adaptive-learning. See the [Stage 1 audit](qualification/PHASE_6_5_STAGE_1_AUDIT.md).

---

## 1. Completed Tasks (Phase 0)

- **0.1 Workspace Safety:** Verified clean working tree on `main` (`a104c48`); attempted local branch creation (`phase-0/audit-and-foundation` and `phase0-audit`), blocked by sandbox `.git/refs/heads/*.lock` permission restriction (documented below).
- **0.2 Repository Inspection:** Audited all 42 baseline files across `SKILL.md`, `profiles/`, `rules/`, `examples/`, `docs/`, `templates/`, `benchmarks/`, `tests/`, `tools/`, and `.github/workflows/`.
- **0.3 Baseline Verification:** Verified Node `v24.19.0`, `npm.cmd` `11.17.0`, `pnpm.cmd` `12.8.1`; ran `node --test tests/tokenwise.test.mjs` (7/7 pass), `tokenwise.mjs validate . --repo` (17/17 pass), and `audit` (~44,736 est. tokens).
- **0.4 Critical Weakness Audit:** Evaluated `W01`–`W13` against actual code and docs; recorded in [`docs/TRACEABILITY_MATRIX.md`](TRACEABILITY_MATRIX.md).
- **0.5 Competitive Research:** Researched `rtk-ai/rtk`, `microsoft/LLMLingua`, `headroomlabs-ai/headroom`, `yvgude/lean-ctx`, `ooples/token-optimizer-mcp`, `fkiene/llmtrim`, and native extension surfaces of OpenCode, Claude Code, Codex CLI, and Antigravity; recorded in [`docs/COMPETITIVE_ANALYSIS.md`](COMPETITIVE_ANALYSIS.md).
- **0.6 Architecture Decisions:** Defined 8-layer target architecture, Engines A–H contracts, L1–L4 capability levels, and agent capability matrix in [`docs/architecture.md`](architecture.md).
- **0.7 Foundational Fixes:**
  - Replaced `YOUR_USERNAME/tokenwise` placeholders in `README.md`, `docs/installation.md`, `templates/SKILL.template.md`.
  - Fixed Antigravity skill path (`.agents/skills/tokenwise/`), added missing v1.1.0 rules, updated validator example output, and added rollback docs in `docs/installation.md`.
  - Clarified progressive loading in `SKILL.md`, illustrative YAML hints in `docs/configuration.md`, and MCP skill status in `README.md`.
  - Hardened `tools/tokenwise.mjs` (accurate `lite` estimate `~395`, symlink skip in `walkFiles`, `--top` validation, `eval-log` null-entry safety & JSON error handling) and added regression tests in `tests/tokenwise.test.mjs`.
- **0.8–0.9 Protocol & Authoritative Docs:** Created `PROJECT_VISION.md`, `TECHNICAL_AUDIT.md`, `COMPETITIVE_ANALYSIS.md`, `ROADMAP.md`, `BENCHMARK_PROTOCOL.md`, `SECURITY_MODEL.md`, `TRACEABILITY_MATRIX.md`, `DEVELOPMENT_STATE.md`, and updated `architecture.md`.

---

## 2. Remaining Tasks

- **Phase 1 (Next, Requires Authorization):** Benchmark schemas (`benchmark.task.v1`, `benchmark.run.v1`), offline task fixtures, baseline runner, usage normalizer (`measured`/`estimated`/`inferred`/`unavailable`), automated quality scorer, and report generator.
- **Phases 2–10:** Detailed in [`docs/ROADMAP.md`](ROADMAP.md).

---

## 3. Verified Functionality & Test Status

- `tools/tokenwise.mjs` (`validate`, `audit`, `pack`, `eval-log`): **Verified working** on Windows Node `v24.19.0`.
- `tests/tokenwise.test.mjs`: Expanded from 7 to **9 tests** (pending final Phase 0 verification run).
- `tools/validate-skill` (Bash): **Not executable** inside Windows sandbox (`bash.exe` unavailable); remains covered by Linux CI (`.github/workflows/validate.yml`).

---

## 4. Key Architectural Decisions (ADRs)

- **ADR-001 (Reuse `docs/architecture.md`):** Preserved lowercase `docs/architecture.md` instead of creating `docs/ARCHITECTURE.md` to avoid Windows NTFS case collisions and preserve existing links on case-sensitive Linux CI.
- **ADR-002 (Incremental TypeScript Migration in Phase 1+):** Keep `tools/tokenwise.mjs` zero-dependency for standalone skill users while introducing TypeScript + `pnpm` + `Zod` + `node:sqlite` for runtime engines starting in Phase 1–2.
- **ADR-003 (Adapter Strategy Over Reinvention):** Integrate `RTK`, `LLMLingua`, etc. as optional adapters rather than duplicating 100+ CLI parsers or ML models; differentiate on adaptive bypass, quality-gated recovery, and provenance telemetry.
- **ADR-004 (Primary Runtime Targets):** Prioritize **Claude Code** and **OpenCode** for Level 3–4 native hooks; support **Antigravity** via Level 1 skills + documented `hooks.json` (`PreToolUse`/`Stop`), recognizing Antigravity `PostToolUse` does not expose raw tool output in `stdin`.

---

## 5. Open Risks & Blockers

- **Blocker (Sandbox Git Ref Lock):** Creating a local git branch (`git checkout -b`) fails inside the sandbox with `Permission denied` on `.git/refs/heads/*.lock`. Work remains safely uncommitted on `main` for user review/branching outside the sandbox.
- **Blocker (Sandbox Bash & Windows Symlinks):** `bash.exe` cannot run inside this sandbox (`tools/validate-skill` unverified locally), and unprivileged Windows accounts cannot create symlinks (`symlinkSync` test skips gracefully on `EPERM`).
- **Open Risk (PowerShell `.ps1` Execution Policy):** `npm` and `pnpm` `.ps1` shims are blocked by Windows execution policy; invoke `npm.cmd` / `pnpm.cmd` in automated scripts or CI.

---

## 6. Next Recommended Action

1. Review Phase 0 changes (`git status` / `git diff`).
2. Optionally create the local development branch outside the sandbox (`git checkout -b phase-1/benchmark-infrastructure`).
3. Authorize **Phase 1 — Benchmark Infrastructure** to implement the schemas, offline fixtures, usage normalizer, quality scorer, and baseline runner defined in [`docs/BENCHMARK_PROTOCOL.md`](BENCHMARK_PROTOCOL.md).

## Phase 1 handoff

The local benchmark workflow is implemented in packages/benchmark and documented in the [offline benchmarks guide](../benchmarks/README.md). The default experiment replays seven tasks across three groups with two repetitions. Remote CI and live performance remain unverified. Phase 2 requires separate authorization.

See the [Phase 1 verification report](PHASE_1_REPORT.md) for acceptance status and the handoff.

See the [Phase 2 telemetry handoff](PHASE_2_TELEMETRY.md) for supported local workflows and verification gaps.

See the [Phase 3 controlled runtime](PHASE_3_RUNTIME.md) for reproduction and remaining work.

See the [Phase 3.5 hardening report](PHASE_3_5_HARDENING.md) for the controlled executor and remaining acceptance gaps.

## Phase 6.5 Stage 2

The offline technical qualification and its component dispositions are recorded in the [Stage 2 report](qualification/PHASE_6_5_STAGE_2_QUALIFICATION.md). Phase 7 and actual-agent execution remain gated. Stage 3 requires separate scope and usage authorization.

## Phase 6.5 Stage 3

Final qualification is blocked on actual authorized agent evidence, clean-install verification, publication and remote CI. See the [final qualification report](qualification/PHASE_6_5_FINAL_REPORT.md).

## C2 preflight update

Phase 6.5 C2 preflight is recorded in the [C2 qualification report](qualification/PHASE_6_5_C2_REAL_TELEMETRY.md). Actual Codex execution awaits prerequisites and explicit approval.

## C1 final closure

VD-003 and VD-004 are verified. [C1 evidence](qualification/PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md) records fresh hosted Windows and Ubuntu installs and the equivalent head and CI-tested merge trees. C2 execution awaits instructions. Phase 7 remains frozen.

## C2 execution result

One authorized Codex invocation failed before it produced JSONL. VD-002 remains blocked. See [C2 execution](qualification/PHASE_6_5_C2_REAL_TELEMETRY.md).

## C2 final closure

C2 is verified for the supported actual Codex capture. VD-002 is closed. See [C2 qualification](qualification/PHASE_6_5_C2_REAL_TELEMETRY.md). C3 and Phase 7 await separate direction.

## Phase 6.5 C3-P0 preparation

The [C3-P0 experiment protocol](qualification/PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md) freezes a preliminary five-task Codex pilot and a Lite-only intervention. Offline mock checks passed. Actual execution remains gated and no model invocation was made. VD-001, VD-007 and VD-008 retain their existing statuses.

## Phase 6.5 C3-P1 infrastructure

Offline infrastructure checks are recorded in the [C3-P1 report](qualification/PHASE_6_5_C3_P1_INFRASTRUCTURE_QUALIFICATION.md). The Windows process-tree check failed and live launch remains disabled. No model invocation or debt closure occurred.

## Phase 6.5 C3-P1A

The [infrastructure closure report](qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md) records the Windows tree-command failure and the scoped offline sentinel results. Owner environment evidence is required. No model invocation or verification debt closure occurred.

The owner reported 8/8 ordinary Windows supervisor tests and a reachable Docker server. Managed Docker access remains denied. The deterministic candidate isolation script is prepared and awaits owner-side execution. No inference occurred.

## Phase 6.5 C3-P1A owner evidence reconciliation

The [C3-P1A closure](qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md#final-owner-container-evidence-reconciliation) records the successful owner candidate-container check. The service-connected live agent boundary and entitlement remain unqualified. Live launch remains disabled. No model calls or debt closure occurred.

## C3-P1A live-agent investigation

Fresh owner regressions passed with one legacy Windows skip. The [live-agent evidence](qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md#final-live-agent-isolation-investigation) records the offline Docker probe and the remaining connected-agent gates. No model invocation, dependency change or debt closure occurred.

The owner passed the offline agent-equivalent container check. [Linux runtime preparation](qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md#linux-codex-runtime-continuation) is ready for an owner execution check. No inference or authentication ran.

## C3-P1A execution boundary disposition

The owner verified Docker scratch-home creation, then encountered the Codex helper-location rejection and a Bubblewrap namespace failure. The nested Docker live-agent boundary is rejected. The [closure report](qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md#execution-boundary-disposition) records alternatives and the deterministic VM plan. Candidate validation remains separate. No model or authentication operation occurred.

## Shared handoff and current state

Mission: quality-aware, adaptive agent optimization with independently verified task quality. Current components include behavioral profiles, telemetry and accounting, offline benchmarks, bounded retrieval, host-authorized runtime controls, validation and advisory policy. The [final report](qualification/PHASE_6_5_FINAL_REPORT.md#final-closure-and-strategic-handoff) records scope, negative results, dispositions and ownership. V2 read isolation failed and the current pilot is suspended. C3-P1A remains blocked. Phases 7–10 are frozen. The branch is feat/phase-6-5-comprehensive-qualification and the verified published head at closure review is 5237dd35cc8dabdec45519025db96b625cba5a0c. The next owner decision is publication of the reviewed closure. Further implementation, security changes, authentication and experimental inference require separate authorization.

## Phase 6.6A architecture audit

The [audit report](research/phase-6-6a/PHASE_6_6A_FINAL_REPORT.md) traces the implemented boundaries, audits instruction overhead and records the deterministic results. The audit recommends testing a single enforceable input surface against a fixed comparator. The managed Windows mock tree test still has its known failure. C3 and V2 remain blocked. Actual effectiveness and production readiness remain unverified. No model, authentication or production implementation occurred.

## Phase 6.6B instruction overhead research

The [recovered 6.6B final report](research/phase-6-6b/PHASE_6_6B_FINAL_REPORT.md) records the source-linked inventory, matched footprints, frozen candidate fingerprints and proposed ablation. Candidate policies remain research-only. C3 and V2 remain blocked. No active profiles, production code, experiment or authentication operations changed.

## Phase 6.6C programmatic optimization research

The [6.6C final report](research/phase-6-6c/PHASE_6_6C_FINAL_REPORT.md) recommends an offline identity-versus-filter comparison at one host-owned structured tool-result boundary. Local filtering reduced one qualified fixture from 179 to 129 bytes. Actual token savings, live integration qualification and adaptive effectiveness remain unverified. C3 and V2 remain blocked. Phase 6.6D and Phase 7 await separate authorization.

## Phase 6.6D structured output filtering

The [6.6D final report](research/phase-6-6d/PHASE_6_6D_FINAL_REPORT.md) records an offline-qualified fixed transform for one host-owned fixture schema. Eligible wire delivery fell from 1,000 to 852 bytes with independently verified quality preserved. One notice increased wire size and local filtering added processing time. Actual model effectiveness and production integration remain unverified. C3 and V2 remain blocked. Phase 6.6E and Phase 7 await separate authorization.

## Phase 6.6E research hypothesis selection

The [6.6E final report](research/phase-6-6e/PHASE_6_6E_FINAL_REPORT.md) selects schema-bound structured output filtering as the primary research hypothesis and bounded lexical context delivery as the sole fallback. F0 deterministic readiness work awaits owner review and authorization. Live execution, C3 and V2 remain blocked. No inference, authentication, adaptive activation or Phase 7 implementation occurred.

## Phase 6.6F0 deterministic readiness

The [6.6F0 final report](research/phase-6-6f0/PHASE_6_6F0_FINAL_REPORT.md) records eight comparable mock requests, independent oracle tests, synthetic usage accounting and scoped Node filesystem sentinel evidence. F1 remains blocked pending live boundary and owner approval. No experimental inference or authentication occurred.
