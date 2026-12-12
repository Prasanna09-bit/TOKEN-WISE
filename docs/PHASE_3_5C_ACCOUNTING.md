# Phase 3.5C accounting integration

## Baseline and scope

Work started from cb739d4 on feat/phase-3-runtime-hardening, whose local upstream reference matched HEAD. The baseline passed 28 benchmark, telemetry and runtime tests. The legacy CLI passed eight tests and skipped the existing Windows symlink test. No Phase 4 features, private trace uploads, or model calls were introduced.

## Accounting and pricing

Canonical profiler sessions continue to use the shared usage normalizer. Incremental streams now leave aggregates unavailable when a constituent measurement is missing. Final reports supersede earlier samples. The Codex adapter retains its turn scope and does not infer a provider request count.

The profiler accepts an explicit validated tariff and API or API-equivalent mode through its programming interface. Rates are converted to integer trillionths of one USD by the existing exact helper. Estimation requires a matching model, provider, event date and complete input, output and cache subtotals. An available provider-reported cost is labeled separately. Missing or mixed evidence leaves the estimate unavailable. The controlled experiment uses a synthetic tariff and the hypothetical API-equivalent category. There is no price download or universal provider billing inference.

## Operation budgets and run links

The controlled executor records a unique operation ID, decision ID, elapsed time and observed prior failures. It increments supported operation counters once per authorized execution and retains token counts as unavailable for local filesystem operations. Durations are summed operation timings, rather than session wall time or isolated policy overhead.

Each unified row links one validated benchmark run to a synthetic usage session, a separate locally observed runtime session, two operation IDs and both profiler report IDs. Correlation validation rejects missing rows, conflicting links and duplicate operation IDs. Controlled reads contribute observed timings and tool events. Their outputs are excluded from the report. Benchmark quality and success come from the existing task validators.

## Cost per successful attempt

The aggregate accepts comparable hypothetical USD estimates from all included attempts. Failed attempts contribute to the numerator. Missing cost or zero successes leaves cost per success unavailable. Success rate has its own denominator. The report expresses cost per success as an exact fraction of trillionths of a dollar. Real, provider-reported and synthetic costs must not be pooled.

## Run locally

~~~powershell
pnpm.cmd run benchmark:build
node tools/tokenwise.mjs runtime accounting
pnpm.cmd run benchmark:test
node tools/tokenwise.mjs validate . --repo
node --test tests/tokenwise.test.mjs
~~~

The controlled workflow uses task-001 with two validated fixture attempts and two authorized reads per attempt. Each simulated attempt reports 100 tokens, including 10 cached and 12 reasoning tokens, and a hypothetical API-equivalent cost of 0.000153 USD. Four operations are timed locally. These results validate accounting and correlation, and make no claim about real usage, billing, latency savings or agent performance.

## Acceptance criteria

| Criterion | Status | Evidence |
|---|---|---|
| AC01 | Passed | Baseline and legacy tests run |
| AC02 | Passed | Shared normalization and unavailable partial aggregates |
| AC03 | Passed | Inclusive cached and reasoning counts verified |
| AC04 | Passed | Missing data remains null |
| AC05 | Passed | Validated tariff enters profiler via its API |
| AC06 | Passed | Reported, estimated, hypothetical, and unavailable categories |
| AC07 | Passed | Controlled execution updates operation counts and duration |
| AC08 | Passed | Accounting at execution boundary and duplicate link rejection |
| AC09 | Passed | Fixture runs linked to canonical sessions |
| AC10 | Passed | Unique operation and decision references |
| AC11 | Partial | Unified reports include supported results. Isolated runtime overhead is unavailable. |
| AC12 | Passed | Exact aggregate fraction and missing/zero cases tested |
| AC13 | Passed | Failed-cost inclusion verified in focused tests |
| AC14 | Passed | Distinct canonical runtime and synthetic usage origins |
| AC15 | Passed | Runtime accounting CLI builds a validated report |
| AC16 | Passed | Regression and legacy verification |
| AC17 | Passed | Scope, metrics and limitations documented |
| AC18 | Blocked | This session cannot write the Git index |

The changes are scoped to the usage normalizer, profiler, telemetry CLI compatibility, controlled executor, accounting reporter and CLI, two synthetic fixtures, and regression tests. No actual Codex trace was available. Real-world compatibility, cross-tariff and cross-model estimates within one session, standalone pricing CLI input, and isolated policy overhead measurement remain open.
