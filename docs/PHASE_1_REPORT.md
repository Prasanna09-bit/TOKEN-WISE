# Phase 1 verification and handoff

## A–D. Outcome, continuity, architecture and changes

The Antigravity checkpoint is 5bce87d, following the Phase 0 commit e9c2ec7. Phase 1 now has a working local offline benchmark workflow. Completion remains partial against the full prompt because extended provider and filesystem cases, remote CI and the final commit have outstanding verification or access constraints.

The existing zero-dependency CLI loads the TypeScript benchmark package for benchmark commands. The package validates inputs, discovers and hashes fixtures, replays them in temporary directories, normalizes usage, validates quality and writes JSON and Markdown reports. The handoff code previously ran JavaScript supplied by fixtures. Phase 1 now treats fixture source as data and validates exact source in coding fixtures. This verifies the reference transformations without executing fixture code.

| Area | Files and purpose |
|---|---|
| Dataset | benchmarks/tasks/task-001.json through task-007.json, benchmarks/fixtures and benchmarks/experiments contain definitions, reference traces and the default experiment. |
| Execution | packages/benchmark/src/cli, runners and security handle options, replay, containment and cleanup. |
| Measurement | packages/benchmark/src/schemas, usage, statistics and validators handle contracts, normalization, statistics and quality. |
| Verification | packages/benchmark/tests/benchmark.test.ts and .github/workflows/validate.yml provide local regression tests and configure Linux and Windows CI. |
| Documentation | README.md, benchmarks/README.md and development state, protocol, architecture, roadmap and traceability describe the workflow and evidence limits. |

## E–H. Registry, accounting, results and tests

The [benchmark guide](../benchmarks/README.md) lists each task, its validator and reproduction commands. The [protocol](BENCHMARK_PROTOCOL.md) documents provider formats, estimate and measurement provenance, denominators and missing data.

**OFFLINE FIXTURE VALIDATION — NOT EVIDENCE OF REAL MODEL OR AGENT PERFORMANCE.**

The reference experiment yields 42 successful replays from seven tasks, three profiles and two repetitions. The Python control supplies synthetic usage for six runs. The other 36 have unavailable usage. All profiles replay the same control usage. Costs are unavailable. A test repeats the full experiment and compares all 42 functional digests.

| Command | Result |
|---|---|
| node tools/tokenwise.mjs validate . --repo | 17 passed, 0 failed, 0 warnings |
| node --test tests/tokenwise.test.mjs | 8 passed, 1 Windows symlink skip |
| pnpm.cmd run benchmark:typecheck | Passed |
| pnpm.cmd run benchmark:test | 11 passed, 0 failed, 0 skipped |
| node tools/tokenwise.mjs benchmark run --mode fixture | 42 records and validated JSON and Markdown reports |
| node tools/tokenwise.mjs benchmark compare --report benchmarks/results/offline-baseline-vs-lite-and-full.offline.report.json | Parsed the generated report and produced two comparisons |
| node tools/tokenwise.mjs benchmark report --report benchmarks/results/offline-baseline-vs-lite-and-full.offline.report.json --out tmp/phase1-regen.md | Regenerated Markdown |

## I. Acceptance criteria

| Criterion | Status | Evidence |
|---|---|---|
| AC01 | Passed | Existing CLI tests and repository validation |
| AC02 | Passed | Four versioned schemas and invalid-input assertions |
| AC03 | Passed | Per-metric provenance and independent synthetic origin |
| AC04 | Passed | All six original workloads mapped, plus one feature fixture |
| AC05 | Passed | 42 local offline runs |
| AC06 | Passed | Negative output and critical quality tests |
| AC07 | Partial | Representative accounting verified. Broader stream and pricing cases remain. |
| AC08 | Partial | Known mean, median, sample deviation, failure cost, zero baseline, and the three overhead outcomes verified. Quality and cost trade-off fixture coverage remains partial. |
| AC09 | Passed | Validated JSON and rendered Markdown |
| AC10 | Passed | Matching functional digests across two full runs |
| AC11 | Passed | Verified documented CLI paths |
| AC12 | Partial | Path, size and command restrictions tested. Additional symlink and hostile filesystem cases remain. |
| AC13 | Partial | Local tests executed with a legacy symlink skip. Bash failed to start and remote CI remains unverified. |
| AC14 | Passed | Scope, commands and evidence limitations documented |
| AC15 | Passed | Synthetic origin and offline report banner |
| AC16 | Passed | Fixture-only scope |

## J. Critical weaknesses

| ID | Phase 1 status |
|---|---|
| W01 | Static overhead estimation is available. Net live benefit remains unmeasured. |
| W02 | Runtime enforcement remains open. |
| W03 | Usage provenance and adapters exist. Live telemetry remains open. |
| W04 | Offline quality validation is available. Live quality preservation remains open. |
| W05 | Comparable replay inputs exist. Competitive advantage remains unproven. |
| W06 | Complexity classification remains open. |
| W07 | Live stopping behavior remains open. |
| W08 | Phase 0 documentation mitigation remains. |
| W09 | Benchmark setup is documented. Broader integration setup remains open. |
| W10 | Reproducible offline harness exists. Real agent benchmark evidence remains open. |
| W11 | Context restoration remains open. |
| W12 | Live cache invalidation remains open. |
| W13 | Local tests and CI configuration exist. Remote and production verification remain open. |

## K–O. Security, assessment, blockers, reproduction and next phase

The runner validates relative paths and JSON, bounds fixture reads, hashes copied inputs, rejects scenario commands and unimplemented adapters, and limits cleanup to directories it created. Runtime security boundaries and concurrent filesystem mutation behavior require further work.

| Assessment category | Score |
|---|---:|
| Problem selection | 9.0 |
| Core philosophy | 9.0 |
| Documentation | 8.5 |
| Architecture concept | 7.5 |
| Technical innovation | 4.0 |
| Implementation depth | 5.0 |
| Competitive differentiation | 3.5 |
| Benchmark evidence | 1.5 |
| Production readiness | 4.0 |
| Future potential | 9.0 |
| **Arithmetic mean** | **6.10** |

Implementation depth and readiness receive credit for the working harness and local regression tests. Evidence and competitive scores carry forward from Phase 0. The local Git index is read-only to this session. The completed changes must be committed from the user's writable checkout session.

Follow the [reproduction commands](../benchmarks/README.md#reproduce). Phase 2 planning starts with a telemetry event contract, test traces for provider request boundaries, reliable usage attribution and provenance, and credential-safe local capture. Phase 2 implementation requires authorization after the Phase 1 checkpoint.
