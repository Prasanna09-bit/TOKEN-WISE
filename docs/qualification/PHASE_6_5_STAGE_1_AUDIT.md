# Phase 6.5 Stage 1 foundation audit

**STAGE 1 VERIFIED — READY FOR STAGE 2**

The audit established a reproducible local baseline, recovered 345 historical criteria, and documented the evidence still needed. This verdict opens the next **verification** stage. Phase 7 stays frozen. The central product claim of quality-preserving token optimization with actual agents remains blocked.

## Repository and publication

The workspace started clean on feat/phase-6-adaptive-learning at 643e0e9. Local branch history contained the foundation, benchmark, telemetry, runtime, context, quality and advisory checkpoints. The origin URL points to the authorized GitHub repository. Local upstream refs matched the recent phase checkpoints; remote lookup failed because Git could not resolve github.com, and gh had no authenticated session. Publication and remote CI therefore remain unverified. No repository AGENTS.md was located in the tracked checkout; the project instruction supplied in the session applies.

Reviewed historical files include Phase 1 and 2, Phase 3 runtime and hardening, 3.5B through 3.5E, Phase 4, 4.5 and final qualification, Phase 5 and Phase 6. Phase 0 is represented by the technical audit and development records. Phase 3.5A has Git history and the surrounding milestone records, without a recovered standalone criterion list. Maintainer commands remain in the existing manifests and CI workflow.

- [Architecture inventory and dependencies](ARCHITECTURE_INVENTORY.md)
- [Historical traceability by criterion](PHASE_0_TO_6_TRACEABILITY.md)
- [Prioritized verification debt](VERIFICATION_DEBT_REGISTER.md)
- [Reproducibility, exact commands and observed results](REPRODUCIBILITY_REPORT.md)

## Verification dimensions

| Phase | Implementation | Local correctness | Security | Reproducibility | Actual agent | Effectiveness | Publication / CI |
|---|---|---|---|---|---|---|---|
| 0 | Foundation present | Legacy CLI reproduced | Windows symlink skip | Existing install only | Unavailable | Unavailable | Local history only |
| 1 | Offline replay present | 42 runs reproduced | Bounded fixture path tests | Local verified | Live execution disabled | Synthetic only | Local history only |
| 2 | Telemetry and profiler present | Schema and CLI checked | Filtered fields verified on fixtures | Local verified | Real trace blocked | Observability only | Local history only |
| 3 / 3.5 | Controlled runtime, accounting and Codex subset present | Local tests, 720 reads | Trusted process qualification, platform gaps | Local verified | Real trace blocked | No demonstrated cache latency benefit | Local history only |
| 4 / 4.5 | Bounded context engine and packs present | 24 tasks, 384 shared records | Recovery verified in authorized fixtures | Local verified | Unavailable | Compact trails bounded lexical in tested held-out scope | Local history only |
| 5 | Independent deterministic quality and recovery present | 30 fixture runs | Local revocation and ceilings tested | Local verified | Unavailable | One compact recovery improvement; lexical result stronger | Local history only |
| 6 | Advisory prototype present | 32 tasks, internal holdout | Local eligibility and isolation checks | Local verified | Unavailable | Advisory matched lexical reference | Local history only |

The detailed matrix retains original progress labels alongside independent audit status. It includes 345 recovered criteria and two explicit unknown-list rows. The status count is 124 verified within stated local scope, 198 partial, 23 blocked including the two unknown rows, and two not implemented. The counts summarize this audit's evidence and do not replace any historical phase exit gate.

## Public claim audit and corrections

| Claim | Audit classification | Correction or supporting evidence |
|---|---|---|
| Progressive loading and CLI formats | Reproducible local behavior | Pack, audit and validation checks passed. Agent adherence untested. |
| Compatibility with any MCP agent or LLM | Unsupported broadly | VD-011 scopes README and SKILL wording to instruction-capable hosts and leaves native integration unverified. |
| Benchmark results are templates only | Incorrect for current repository | VD-011 distinguishes real local timings, fixture evaluation and unavailable live evidence. |
| Actual token or cost savings | Not evaluated | VD-001 needs actual matched runs and provider usage; offline pricing is hypothetical. |
| Cache improves latency | Unsupported in tested scope | Reuse still required reads. The audit observed slower conservative unchanged reads. |
| Compression preserves agent quality | Controlled local evidence only | Fixture validators measure evidence or deterministic outputs. Compact lost evidence on a held-out task. |
| Adaptive automatic optimization | Unsupported | Advisory mode preserves the configured execution strategy and did not outperform lexical. |
| Secure general execution sandbox | Unsupported | Existing in-process controls apply only to trusted application code and an authorized root. |
| Production readiness | Unqualified | Fresh install, remote cross-platform CI and real-world evaluation remain open. |

## Defect and test coverage

**VD-005:** two conflicting records with the same usage event identity normalized successfully and returned the first record's five tokens. The previous Set keyed only on the ID. The normalizer now compares duplicate payloads and rejects conflicts, while continuing to deduplicate equivalent records. The updated regression checks both cases. The mandatory benchmark suite passed 45 tests before and after the fix.

Existing tests exercise negative schemas, missing usage, conflicting replay records, unsafe paths, privacy filtering, revocation, cancellation, retries, capacity and failed-cost numerators. Coverage weaknesses include one skipped Windows symlink test, small self-authored fixtures, lack of an authorized real capture, aggregate pass counts that cannot certify each historical edge case, and limited cross-platform filesystem and dependency evidence. Reported milliseconds vary. The measured qualification compares bounded read paths and does not isolate every timing component.

## Required approvals and Stage 2 prerequisites

Stage 2 requires separate owner direction. Prioritize authorization for an existing trace and matched agent-quality/usage evaluation under an explicit model-usage budget. Separately obtain a reachable trusted package mirror, writable Git metadata and remote CI evidence. Use the debt register to scope exact verification and keep Phase 7 frozen. No paid calls, private history browsing, native integration or new optimization work was performed.

## Stage 1 acceptance

| ID | Result | Evidence |
|---|---|---|
| AC01 | Verified | Git and worktree inspected |
| AC02 | Verified | Reports inventoried; missing standalone baselines recorded |
| AC03 | Verified | Architecture and dependency map |
| AC04 | Verified | Unsupported, partial and experimental interfaces identified |
| AC05 | Verified | Claim audit table |
| AC06 | Verified where available | 345 original criteria, unknown lists recorded |
| AC07 | Verified as audit activity | Historical and current classifications separate |
| AC08 | Verified | Per-criterion test, command and debt links |
| AC09 | Verified | Eleven prioritized debt records |
| AC10 | Verified | Build, tests and all baseline benchmark commands executed |
| AC11 | Verified | Skip and install/remote failures retained |
| AC12 | Blocked explicitly | Fresh offline mirror metadata unavailable |
| AC13 | Verified | Historical outcomes reconciled locally |
| AC14 | Verified | Missing validation and cost denominators reviewed |
| AC15 | Verified | Coverage gaps recorded |
| AC16 | Verified within scope | Conflicting record handling corrected; central claim still blocked |
| AC17 | Verified | Compatibility and evidence claims narrowed |
| AC18 | Verified | Freeze observed |
| AC19 | Verified | JSON debt and traceability files generated |
| AC20 | Blocked explicitly | Git metadata write denied; remote DNS and CI access unavailable |

Modified files are README.md, SKILL.md, docs/DEVELOPMENT_STATE.md, docs/ROADMAP.md, the usage normalizer and benchmark regression test, plus the five qualification reports and two JSON registers. No dependency versions changed.
