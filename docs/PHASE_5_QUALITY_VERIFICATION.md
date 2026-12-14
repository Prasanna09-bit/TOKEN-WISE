# Phase 5 quality verification and recovery

**Verdict: NOT READY FOR PHASE 6.** The offline implementation demonstrates independent output validation and one bounded recovery success. It has a small self-authored quality corpus, no held-out quality split and no verified actual model outcomes. Bounded lexical retrieval wins on both fixture success and delivered bytes.

## Baseline and shared integration

The clean starting checkout was 7717a64 on feat/phase-4-context-intelligence and matched its upstream tracking reference. Baseline verification ran from the installed TypeScript toolchain and the existing suites. The Phase 4.5 context experiment was preserved. Its output now includes validated benchmark.run.v1 records and a benchmark.report.v1 produced using the shared report builder, group aggregation, experiment identifiers and existing provenance model. The benchmark family contains 384 rows over the original 24 tasks after adding equally capped lexical and structural alternatives.

The shared report labels context validation success as required retrieval evidence only. At 900 bytes the held-out bounded lexical strategy retained all 12 tasks at 479 median bytes. Structural retained nine at 487.5 median bytes, and compact retained 11 at 551 median bytes. No usage, billing or agent success is attributed.

## Task contracts and independent validation

The strict quality.contract.v1 allows a bounded explicit query, one JSON field or source-line selector, a byte budget, a recovery budget, a cooperative deadline and at most three attempts. Its executor reads selected strings and returns a scalar value when the answer is unique. Supported output tasks extract a configuration value or identify an authorization or documentation condition. It cannot execute repository instructions or commands.

Validation checks output shape before using the existing exact-output validator against separately supplied expectations. Results record version, dimension, status, failure category and elapsed validation time. There is no universal quality score in task reports. Missing and ambiguous answers are inconclusive, a missing oracle is unavailable, and incorrect values and invalid shape are failures. Shared binary-score rows represent only the specified deterministic output check. Root cause is explicitly unknown.

## Recovery and accounting

Recovery is available only after an inconclusive missing-output check with an omitted range. Available references are selected in manifest order without consulting expected output. The engine checks current trusted project authorization, recovers from the existing index and reference code, verifies the fingerprint and rejects later output on revocation. It stops on retry exhaustion, absence of an omitted candidate, repeated context, authorization failure or recovery-budget exhaustion. The deadline is cooperative. Attempts are read-only, so recovery never replays external effects. Exceptions for stale or unauthorized source are surfaced and do not trigger another attempt.

Reports contain initial delivery, repeated delivery, recovered source bytes, attempt validation times, recovery timing and total elapsed time. Byte totals include failed attempts and the serialized retry context. They exclude out-of-band manifest storage and any hypothetical model instructions outside the delivered representations. Model usage and cost stay null. Full-context runs stop explicitly when the common task cap is exceeded.

## Fixture comparison

Each row below includes six task contracts, including one with no expected answer. The shared benchmark only certifies independently passing fixture outcomes. The quality fixtures are self-authored development examples; the separate retained retrieval benchmark has its earlier internal held-out split.

| Strategy | Initial passes | Final passes | Total delivered bytes |
|---|---:|---:|---:|
| Full, capped | 3/6 | 3/6 | 1340 |
| Bounded lexical | 5/6 | 5/6 | 640 |
| Structural | 5/6 | 5/6 | 651 |
| Compact | 3/6 | 3/6 | 1210 |
| Compact with recovery | 3/6 | 4/6 | 1301 |

One compact retry recovered 82 source bytes and used 91 bytes of additional delivered context, improving its fixture task from inconclusive to passed. The one-attempt version stopped at the explicit retry limit. The comparison includes regressions against any successful full baseline run, and separately retains capacity conflicts and missing-oracle outcomes. A focused negative test verifies incorrect output classification even with usable context. This experiment establishes a safe recovery mechanism within the documented scope, without establishing production benefits.

## Reproduce and publish

~~~powershell
node packages/benchmark/node_modules/typescript/bin/tsc -p packages/benchmark/tsconfig.json
node --test packages/benchmark/dist/tests/*.test.js
node --test tests/tokenwise.test.mjs
node tools/tokenwise.mjs validate . --repo
node tools/tokenwise.mjs benchmark context --json
node tools/tokenwise.mjs benchmark quality --json
~~~

Changes cover the shared report adapter, benchmark CLI and context runner, quality contracts and controlled lifecycle, fixture experiment, regression tests and this report. Dependency declarations were unchanged. The installed compiler was verified; fresh offline install remains unverified after the earlier mirror metadata failure. No paid calls or private traces were used. The managed Git metadata policy prevented Phase 5 branch creation and staging. Phase 6 was not started.

## Acceptance status

| Criterion | Status | Evidence |
|---|---|---|
| AC01 | Passed | Existing baseline run |
| AC02 | Passed | Shared report and run schemas validated |
| AC03 | Passed | Capped lexical and structural rows |
| AC04 | Passed | Strict quality contract |
| AC05 | Passed | Quality wrapper reuses exact validator |
| AC06 | Passed | Failure, unavailable and inconclusive distinguished |
| AC07 | Passed | Scalar configuration and documented source conditions |
| AC08 | Passed | Deterministic fixture provenance |
| AC09 | Passed | Observed validation classifications |
| AC10 | Passed | Null inferred cause |
| AC11 | Partial | Observable missing and ambiguous outputs. No general sufficiency oracle. |
| AC12 | Passed | Executor and planner receive no expected value |
| AC13 | Passed | Manifest-order recovery on missing context |
| AC14 | Passed | Authorization checked before and after recovery |
| AC15 | Passed | Existing reference and staleness checks |
| AC16 | Passed | Attempt, byte, resource and cooperative deadline caps |
| AC17 | Passed | Read-only executor |
| AC18 | Passed | Explicit budget and retry results |
| AC19 | Passed | Same task and validator across strategies |
| AC20 | Passed | Attempt bytes and times retained |
| AC21 | Passed | Independent task output checks |
| AC22 | Passed | Observed retry success, duration and bytes |
| AC23 | Passed | Negative and unavailable outcomes retained |
| AC24 | Passed | No held-out quality claim |
| AC25 | Blocked | Real models never run; future provider contract incomplete |
| AC26 | Passed | Usage and cost unavailable |
| AC27 | Passed | Local tests including revocation and budget rejection |
| AC28 | Passed | Shared JSON and Markdown report |
| AC29 | Passed | Scope and limitations documented |
| AC30 | Blocked | Managed Git index and branch write denied |
| AC31 | Passed | No unsupported claims |
| AC32 | Passed | No Phase 6 functionality |
