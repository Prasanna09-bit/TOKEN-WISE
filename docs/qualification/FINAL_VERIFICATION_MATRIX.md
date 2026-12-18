# Final verification matrix

| ID | Result | Evidence |
|---|---|---|
| AC01 | PASS | Stage 1 and 2 audit and debt carried forward |
| AC02 | PASS | Trusted-process and external-agent boundaries documented |
| AC03 | PARTIAL | Local containment coverage; platform links and hostile mutation gaps |
| AC04 | PARTIAL | 32-slot saturation and component limits tested; full cross-product open |
| AC05 | PARTIAL | Synthetic privacy, local deletion and corruption tests; live retention unverified |
| AC06 | PARTIAL | No confirmed critical or high issue in tested scope; platform gaps remain |
| AC07 | PASS | Dependency, audit and CI limits disclosed |
| AC08 | PARTIAL | Static byte counts and estimates recorded; actual load unavailable |
| AC09 | PASS | Duplicate or low-benefit surfaces identified in component audit |
| AC10 | PASS | Default, opt-in and experimental dispositions recorded |
| AC11 | PARTIAL | Existing explicit native-format importer; live path unverified |
| AC12 | BLOCKED | No authorized actual trace |
| AC13 | BLOCKED | Separate model authorization absent |
| AC14 | BLOCKED | Matched pilot designed; zero executions |
| AC15 | BLOCKED | Independent validation designed; zero actual outcomes |
| AC16 | BLOCKED | Actual provider usage unavailable |
| AC17 | PARTIAL | Offline attempt accounting tested; live attempt ledger unavailable |
| AC18 | PASS | Neutral and adverse fixture outcomes preserved |
| AC19 | PASS | Actual effectiveness unestablished; fixture comparisons scoped |
| AC20 | PASS | Build, typecheck, Windows benchmark suite, legacy suite and repository validation; one legacy platform skip |
| AC21 | BLOCKED | Fresh install blocked on registry metadata and network |
| AC22 | PARTIAL | Historical entries inherited with status and reproduction; remaining unresolved |
| AC23 | PASS | VD-001 through VD-011 retained with explicit status |
| AC24 | PASS | Docs reflect qualified local scope and blocked evidence |
| AC25 | BLOCKED | Read-only Git metadata and unreachable GitHub |
| AC26 | BLOCKED | Exact remote revision and CI results unavailable |
| AC27 | PASS | No actual token, cost or quality benefit claim |
| AC28 | PASS | No Phase 7 development |
| AC29 | PARTIAL | Local evidence reproducible with installed dependencies; fresh installation pending |
| AC30 | PASS | Missing mandatory evidence reflected in phase ratings |

## Phase status

Ratings apply to the original milestone scope. Y = YELLOW, R = RED, G = GREEN for verified local scope. A red external column records a release evidence gap, including where a historical local phase depends on the overall release gate.

| Phase | Implementation | Local verification | Security | Reproducibility | Actual agent | Effectiveness | Git and CI |
|---|---|---|---|---|---|---|---|
| 0 | G | Y | Y | R | R | R | R |
| 1 | G | G | Y | R | R | R | R |
| 2 | G | G | Y | R | R | R | R |
| 3 | Y | G | Y | R | R | R | R |
| 3.5A | Y | Y | Y | R | R | R | R |
| 3.5B | Y | G | Y | R | R | R | R |
| 3.5C | G | G | Y | R | R | R | R |
| 3.5D–E | Y | G | Y | R | R | R | R |
| 4–4.5 | Y | G | Y | R | R | R | R |
| 5 | Y | G | Y | R | R | R | R |
| 6 | Y | G | Y | R | R | R | R |

The [historical record](PHASE_0_TO_6_TRACEABILITY.md) preserves original requirements, supporting evidence and limitations. No historical unresolved item is promoted by an aggregate passing suite. Actual effectiveness remains unavailable. See the [debt register](VERIFICATION_DEBT_REGISTER.md).

## Revised Stage 3 acceptance criteria

These criteria correspond to the verification-debt closure brief.

| ID | Status | Reason |
|---|---|---|
| AC01 | Verified | Stage 1–2 reports and prior evidence retained |
| AC02 | Verified | Current changes preserved; no index changes |
| AC03 | Blocked | Prior isolated offline metadata failure; registry unreachable |
| AC04 | Blocked | Installed Windows suite available; clean Windows and Linux qualification absent |
| AC05 | Blocked | Remote DNS failure; cached upstream is local evidence |
| AC06 | Blocked | Exact revision has no verified remote CI |
| AC07 | Verified | Host trust boundary and agent separation documented |
| AC08 | Partial | Runtime overlap and saturation tested; link fixture setup and platform gaps |
| AC09 | Partial | No confirmed critical defect discovered in tested scope; qualification incomplete |
| AC10 | Blocked | No actual trace authorization |
| AC11 | Blocked | No actual trace imported |
| AC12 | Blocked | No actual source totals reconciled |
| AC13 | Partial | Synthetic privacy and local retention checked; real capture pending |
| AC14 | Partial | Five tasks and host validation contracts frozen; no external corpus or completed harness |
| AC15 | Blocked | No pilot authorization |
| AC16 | Blocked | Paired runs pending |
| AC17 | Blocked | No actual validation results |
| AC18 | Blocked | No actual usage |
| AC19 | Blocked | No actual attempts; offline accounting coverage retained |
| AC20 | Blocked | Actual effectiveness unavailable |
| AC21 | Verified | Negative and neutral fixture outcomes retained |
| AC22 | Verified | Dispositions tied to observed evidence |
| AC23 | Partial | Static surface measured; model-specific and actual overhead unavailable |
| AC24 | Verified | Proposed decisions documented; approval pending |
| AC25 | Verified | Zero approved exclusions and no silent exclusions |
| AC26 | Partial | Targeted historical evidence annotated; no status promoted |
| AC27 | Verified | No debt closed without required evidence |
| AC28 | Verified | Prior same-worktree build and mandatory suite evidence retained; docs validation rerun |
| AC29 | Verified | Public claims scoped to supported evidence |
| AC30 | Blocked | Git metadata read-only; GitHub DNS unavailable |
| AC31 | Verified | No Phase 7 changes |
| AC32 | Verified | Final readiness remains blocked |

## C2 preflight update

See [C2 qualification](PHASE_6_5_C2_REAL_TELEMETRY.md) for the individual C2 criteria and the updated evidence on C1.

## C1/C2 continuation

C2 AC01 remains blocked because copy mode did not complete a clean installation. AC04 is verified by explicit owner approval for one invocation after C1 clears. Historical criterion statuses remain unchanged.

## C1 final verification

The exact published head, equivalent CI checkout tree, hosted clean installations and three successful job conclusions satisfy C1. VD-003 and VD-004 are verified. This does not close C2 telemetry evidence. See [C1 evidence](PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md).

## C2 execution result

C1 and authorization are verified. The single authorized invocation failed at startup and actual reconciliation remains blocked. See the [current 20 criteria](PHASE_6_5_C2_REAL_TELEMETRY.md#authorized-execution-result).

## C2 final verification

The actual Codex capture passed independent usage reconciliation and scoped privacy checks. VD-002 is verified. See the [final 20 C2 criteria](PHASE_6_5_C2_REAL_TELEMETRY.md#final-actual-evidence).

## Final V2 closure

Native Windows protected-read isolation failed under both tested modes. Actual pilot launch, timeout, hidden-case execution and entitlement remain unverified. Original C3-P1A remains blocked. C1 and C2 scoped verification and historical criterion statuses stand. See the [final closure](PHASE_6_5_FINAL_REPORT.md#final-closure-and-strategic-handoff).
