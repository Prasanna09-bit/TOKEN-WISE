# Phase 6 adaptive strategy learning

**Verdict: NOT READY FOR PHASE 7.** A bounded, deterministic advisory prototype and an expanded offline evaluation are implemented. The advisory strategy did not beat the lexical reference. Actual model evaluation and broader independent qualification remain open. Adaptive execution is not enabled.

## Baseline and frozen corpus

The clean starting checkout was cb1cc79 on feat/phase-5-quality-verification with a matching upstream reference. Baseline validation passed 42 benchmark, telemetry, runtime and quality tests, eight legacy CLI tests with one Windows symlink skip, and 17 repository checks. The final suite passed 45 tests.

The 32 deterministic tasks span access, service, worker and configuration fixtures. Each project provides four development and four held-out tasks. The authored corpus was frozen before policy implementation. Its file SHA-256 is 39b6492acdf2e278fc2fdccfb4e14a4127884372ab3f3c23ec8d3297f617cf93 and the parsed corpus fingerprint is 73714327c4f58ad10a799eb1f652cadacb934d2a5d004fd996b1c959b284bad8. The internal holdout shares the same fixture projects and author. It does not establish external generalization.

The cases exercise configuration extraction, ambiguous identifiers, guard and error conditions, local import and re-export evidence, tight budgets, exact values, unavailable validation and recovery. Existing Phase 5 tests continue to exercise revocation and budget failures; stale and pinned recovery contracts are covered by the earlier context tests rather than encoded as separate adaptive corpus tasks.

## Evaluation and selection design

strategy.evaluation.v1 records provider, model and agent identities where applicable, task and strategy IDs, stable versions, execution limits, outcome, independent-validation eligibility, and metrics. Duration uses the local clock. Token and cost metrics reuse the existing provenance schema and remain null when unavailable. Actual-model records require provider, model and agent identities and reject synthetic metrics. The engine makes no external calls.

The bounded 512-record in-memory history rejects conflicting identities and ignores exact duplicates. Defensive copies isolate snapshots. The advisory selector uses only observed selector kind and byte-budget band, and filters to project-scoped deterministic fixture observations. Only independently validated passes and failures qualify. Inconclusive and unavailable validation are observable and excluded from the statistical sample. This narrow compatibility rule does not qualify pooling across actual models or future strategy versions; the schema pins the current implementation and policy versions. No user prompt, raw source or oracle is included in the history.

Observe and fixed modes retain the caller's configured eligible reference. Advisory mode can recommend a different eligible strategy after at least four eligible observations and a Wilson lower bound of at least 0.50. It also requires observed quality no worse than the eligible reference, then orders qualified candidates by delivered bytes per verified success. Project authorization and current strategy eligibility take precedence. Recovery strategies are excluded from the advisory set and keep the existing manifest-order recovery logic. Wilson bounds are heuristic here because related fixture tasks are not independent population draws.

The held-out runs use frozen per-project development snapshots. Outcomes from held-out evaluation never update history. Selecting the advisory branch in the evaluator scores that strategy's independently executed result on the same task. Ordinary execution retains the explicit reference. Older snapshots can be supplied in process, subject to the current contract and authorization; persisted snapshot lifecycle and rollback are not implemented.

## Results

| Strategy | Development passes / 16 | Held-out passes / 16 | Held-out inconclusive | Held-out unavailable | Held-out delivered bytes |
|---|---:|---:|---:|---:|---:|
| Full, capped | 0 | 0 | 0 | 2 | 0 |
| Bounded lexical | 12 | 9 | 5 | 2 | 2848 |
| Structural | 13 | 9 | 5 | 2 | 3571 |
| Compact | 12 | 7 | 7 | 2 | 4876 |
| Compact with recovery | 13 | 10 | 4 | 2 | 5918 |
| Conservative default | 12 | 9 | 5 | 2 | 2848 |
| Adaptive advisory | — | 9 | 5 | 2 | 2848 |

Full context exceeded all caps. Its zero delivered bytes reflect conflict, not an efficiency gain. Two held-out cases had no oracle, so 14 were evaluable. Unavailable cases count toward attempted and resource totals rather than being counted as passes or failures. Lexical passed 9/14 evaluable tasks at 316.44 bytes per verified success across all held-out attempts. Compact with recovery passed 10/14 at 591.8 bytes per success with six applied recovery actions. The measured benefit is mixed and does not justify a default switch. The advisory fell back on 14 tasks and recommended lexical on two. Each reported row retains execution, validation, selection and recovery durations where applicable and all attempted context bytes, including failed or inconclusive work.

## Reproduce

~~~powershell
node packages/benchmark/node_modules/typescript/bin/tsc -p packages/benchmark/tsconfig.json
node --test packages/benchmark/dist/tests/*.test.js
node --test tests/tokenwise.test.mjs
node tools/tokenwise.mjs validate . --repo
node tools/tokenwise.mjs benchmark adaptive --json
~~~

No dependencies changed. The installed toolchain compiled successfully. A new offline install remains unverified after the earlier missing package-mirror metadata. Work is scoped to a corpus, the advisory policy, the benchmark CLI and runner, regression tests and this report. The managed checkout denied Phase 6 branch creation and staging. Phase 7 was not started.

## Acceptance status

| Criterion | Status | Evidence |
|---|---|---|
| AC01 | Passed | Existing baseline run |
| AC02 | Passed | 32 tasks across four projects |
| AC03 | Passed | 16 development and 16 held-out |
| AC04 | Passed | Corpus frozen before policy tuning |
| AC05 | Passed | Versioned provider-independent outcome record |
| AC06 | Passed | Versioned read-only capabilities |
| AC07 | Passed | Pre-execution selector and budget band |
| AC08 | Passed | Oracles stay in evaluator |
| AC09 | Passed | Existing metric provenance and quality lifecycle |
| AC10 | Passed | Duplicate and conflict tests |
| AC11 | Passed | Actual and fixture evidence separated |
| AC12 | Passed | Counts and Wilson lower bound |
| AC13 | Passed | Explicit reference fallback |
| AC14 | Passed | Deterministic guarded advice with reason |
| AC15 | Passed | Validated sample and quality gate |
| AC16 | Passed | Explicit authorization and eligibility gate |
| AC17 | Passed | Only validated observations eligible |
| AC18 | Passed | Observe and fixed policy |
| AC19 | Passed | Advisory mode explicit |
| AC20 | Passed | Versioned policy and frozen records |
| AC21 | Partial | Snapshot reuse in process; no persisted rollback workflow |
| AC22 | Passed | 512-entry hard bound |
| AC23 | Passed | Existing bounded recovery order retained |
| AC24 | Passed | Same fixture contracts across strategies |
| AC25 | Passed | No held-out updates in primary evaluation |
| AC26 | Passed | Conflict, inconclusive and unavailable retained |
| AC27 | Passed | Selection and recovery durations emitted |
| AC28 | Passed | All attempted bytes included |
| AC29 | Passed | Usage and cost null |
| AC30 | Passed | Automatic adaptive execution disabled |
| AC31 | Passed | 45 local tests |
| AC32 | Passed | JSON CLI and Markdown report |
| AC33 | Passed | Semantics and limits documented |
| AC34 | Blocked | Git metadata write denied |
| AC35 | Passed | No actual model or savings claim |
| AC36 | Passed | No Phase 7 implementation |
