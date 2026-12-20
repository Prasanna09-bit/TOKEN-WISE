# TokenWise — Implementation Roadmap

The [proposed Phase 7–10 sequence](research/phase-6-6g/REVISED_DEVELOPMENT_ROADMAP.md) prioritizes a fixed comparison before live integration or adaptation. The original plan below remains historical. No phase is authorized.

Phases execute sequentially. **No phase begins until the prior phase's acceptance criteria are verified and authorized.**

---

## Phase Overview

The table lists original planned scope. Current verification status is in the [Phase 6.5 Stage 1 audit](qualification/PHASE_6_5_STAGE_1_AUDIT.md). Feature development and Phase 7 are paused during qualification.

| Phase | Title | Status | Core Deliverables | Exit Gate |
|---|---|---|---|---|
| **0** | Repository foundation & technical audit | **In Progress** | Audit, competitive intelligence, architecture/security/benchmark specs, foundational fixes, traceability & dev state | All Phase 0 acceptance criteria met |
| **1** | Benchmark infrastructure | Planned | JSON schemas, fixture tasks, baseline runner, usage normalizer (`measured`/`estimated`), quality scorer, report generator | Reproducible offline fixture suite + baseline runner passing tests |
| **2** | Profiler & telemetry | Planned | `SessionTrace` normalizer, token/cost accounting, waste & overhead detector, `observe` mode (`tokenwise observe/inspect/stats`) | Accurate trace reports with zero double-counting or fabricated fields |
| **3** | Optimization runtime | Planned | Policy interfaces, budget manager, safe tool filtering, exact deduplication, version-aware read-only caching | Deterministic `conservative` mode passing safety & invariance tests |
| **4** | Context intelligence | Planned | Incremental repo indexing (TS/JS first), symbol extraction, targeted retrieval, recoverable compression (`artifactRef` + restore) | Verified compression + loss-free recovery tests |
| **5** | Quality verification | Planned | Acceptance criteria tracker, test/lint validators, regression gates, automatic context expansion & conservative fallback | Zero silent regressions on failure-injection suite |
| **6** | Adaptive learning | Planned | Local SQLite effectiveness stats, expected-vs-observed savings tracker, transparent policy adjustment & harmful-policy flagging | Statistical calibration validated on historical traces |
| **7** | Agent integrations | Planned | Capability discovery (`tokenwise doctor`), native adapters (Claude Code / OpenCode primary; Antigravity & Codex documented), `init` / `disable` / rollback | Tested install, live/mocked hook verification, clean rollback |
| **8** | Competitive evaluation | Planned | Controlled multi-trial benchmarks comparing baseline, Lite, Full skill, Runtime, RTK, Headroom, lean-ctx | Published reproducible results with uncertainty intervals |
| **9** | Production readiness | Planned | Security hardening audit, cross-platform CI (Linux/macOS/Windows), npm packaging, release automation | Security checklist + multi-OS CI green |
| **10** | Public release & adoption | Planned | Stable v2.0 release, demos, external user testing, feedback triage | Tagged release + verified install paths |

Phase 1 offline replay is implemented. See the [benchmark guide](../benchmarks/README.md) for local verification and the development state for remaining evidence gaps.

## Current qualification gate

Phases 7–10 are frozen. C3-P1A remains blocked and V2 execution is suspended after the tested Windows protected-read gate failed. The [development handoff](DEVELOPMENT_STATE.md#shared-handoff-and-current-state) gives the current scope and owner decisions.
