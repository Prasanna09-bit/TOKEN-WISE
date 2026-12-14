# Phase 6.5 Stage 2 technical qualification

**STAGE 2 VERIFIED — READY FOR STAGE 3**

The available offline technical checks completed. This verdict permits preparation for a separately authorized experiment. Phase 2 and Phase 3.5B real-agent evidence remain blocked. Stage 3 and Phase 7 have not started.

## Baseline, scope and debt

Stage 1's audit, traceability, architecture, reproducibility and debt artifacts were present. The checkout was at 643e0e9 on feat/phase-6-adaptive-learning with uncommitted Stage 1 edits. Those edits were retained. VD-005's duplicate-event correction was included in the test run. No unresolved critical defect was found in the qualified offline execution paths. This statement does not qualify wider filesystem isolation or live model usage.

[Telemetry and accounting](TELEMETRY_QUALIFICATION.md), [runtime](RUNTIME_QUALIFICATION.md), [context](CONTEXT_QUALIFICATION.md), [quality and recovery](QUALITY_RECOVERY_QUALIFICATION.md), [adaptive policy](ADAPTIVE_QUALIFICATION.md), and [component dispositions](COMPONENT_DISPOSITION.md) record supported boundaries. The [Stage 2 JSON](stage-2-results.json) holds the sanitized aggregate and runtime measurement record.

## Observed effects

| Area | Outcome |
|---|---|
| Codex import | Synthetic usage independently reconciled to 260 total tokens. Actual trace reconciliation blocked. |
| Accounting | Two synthetic successes at USD 0.000153 hypothetical cost per success. Actual billing unavailable. |
| Cache | Unchanged-read medians in ms were 37.833 direct, 37.910 observe, 38.899 conservative, 36.859 balanced. Both caching modes reused 30 results and still read the resource every time. No repeatable benefit established. |
| Filtering | 179 to 129 bytes with invariants passing in the structured fixture. |
| Context | Capped lexical retained full evidence for 12/12 at 479 median bytes. Compact retained 11/12 at 551 bytes. |
| Recovery | Compact improved from three to four fixture successes for 91 additional delivered bytes. Lexical achieved five at fewer delivered bytes. |
| Advisory | Matches fixed lexical on historical held-out evidence. Rollback restores an in-memory snapshot within the authorized project. |

## Commands and observed status

| Command | Outcome |
|---|---|
| pnpm.cmd run benchmark:test | 46 passed, 0 failed, 0 skipped after stress-fixture timeout correction |
| node --test tests/tokenwise.test.mjs | 8 passed, 1 Windows symlink skip |
| node tools/tokenwise.mjs validate . --repo | 17 passed |
| node tools/tokenwise.mjs inspect benchmarks/telemetry/codex-exec.synthetic.jsonl --adapter codex --synthetic --format json | Exit 0 |
| node tools/tokenwise.mjs runtime accounting | Exit 0 |
| node tools/tokenwise.mjs runtime qualify | Exit 0, 720 reads |
| node tools/tokenwise.mjs benchmark context --json | Exit 0, 384 shared records |
| node tools/tokenwise.mjs benchmark quality --json | Exit 0, 30 shared records |
| node tools/tokenwise.mjs benchmark adaptive --json | Exit 0, 80 frozen development records |

The first full test invocation ran alongside the runtime benchmark and recorded 45 passes and one stress timeout. The final suite ran after benchmark completion. Stress test timeout is explicit and cooperative timeout remains independently verified.

## Acceptance criteria

| ID | Result | Evidence |
|---|---|---|
| AC01 | Passed | Stage 1 audit and debt reviewed |
| AC02 | Passed within scope | Canonical and synthetic normalization tests |
| AC03 | Blocked explicitly | Real Codex run unavailable |
| AC04 | Blocked | No actual usage capture |
| AC05 | Passed within scope | Independent synthetic arithmetic |
| AC06 | Partial | Existing run/session and operation links pass; complete live chain unavailable |
| AC07 | Passed within scope | Controlled executor and fallback regression |
| AC08 | Passed | Reuse count and timings recorded independently |
| AC09 | Passed within scope | Structured fixture preserves required fields |
| AC10 | Partial | Grouped runtime timings; individual lookup, authorization and memory not isolated |
| AC11 | Passed within scope | Eligible bounded fixture indexing |
| AC12 | Passed within scope | Lookup, range, pin and recovery checks |
| AC13 | Passed within scope | Same capped context budgets; unconstrained rows separate |
| AC14 | Passed | Independent pack and recovery checks |
| AC15 | Partial | Four supported states; general not-applicable state absent |
| AC16 | Passed within scope | Oracle applied only at verification |
| AC17 | Passed within scope | Authorization, stale range, retry and budget checks |
| AC18 | Passed | All delivered bytes and recovery attempts counted |
| AC19 | Passed | Independent Wilson endpoint tested |
| AC20 | Passed | Cold-start and restored policy check current eligibility |
| AC21 | Passed within scope | In-memory restore tested. Persistent rollback remains open. |
| AC22 | Passed | Advisory only |
| AC23 | Passed | Latency regressions and evidence misses reported |
| AC24 | Passed | Disposition table |
| AC25 | Passed | No open debt closed without evidence |
| AC26 | Passed locally | Final mandatory suite passes |
| AC27 | Passed | No roadmap expansion |
| AC28 | Passed | Aggregate JSON generated |

## Remaining dependencies and Git state

No open Stage 1 debt item was closed. Stage 3 requires authorized real trace collection and a separate authorization for model consumption, with matched strategies and independent task validators. The exact capture and reconciliation procedure is in the telemetry report. This remains unresolved and does not qualify any affected historical phase. Platform installation and GitHub evidence remain pending under VD-003 and VD-004.

New implementation is limited to the scoped snapshot serializer/restorer and its use in the offline advisory fixture runner. Qualification changes also adjust the local stress-test deadline, add coverage, and produce the reports. The starting branch and uncommitted Stage 1 changes remain in the worktree. No publication was attempted in this milestone.
