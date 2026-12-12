# Phase 3.5D optimization qualification

## Result

Controlled file caching showed no demonstrated latency benefit. Each cache hit still performed authorization, filesystem verification, the full read, and any JSON transformation. Opt-in structured filtering reduced one fixture envelope from 179 to 129 bytes while preserving required data, warning and error records. No paid requests or real-agent token measurements were involved.

## Baseline, environment and method

The development branch started at 567c6c3 with a clean tree and a matching local upstream reference. Baseline verification passed 30 benchmark, telemetry and runtime tests, eight legacy CLI tests and 17 repository checks. The existing Windows symlink test skipped.

The qualification ran on Windows 10.0.26300, Node.js 24.19.0 and an Intel Core i5-13420H. For each timed workload, four modes ran for four warm-ups and 30 measured iterations per mode. Execution order rotates each iteration. The direct path shares input validation, authorization, path containment, handle-based identity and metadata checks, bounded reads, cancellation and result schema validation. It skips policy, caching and history. Independent output assertions ran outside the timed interval for every operation. Cold refers to a fresh in-memory runtime, not a cold operating-system page cache. Fixture rewrites happen before timing and only when content changes. Repetitions share process, filesystem and sometimes cache state.

## Observed median latency

| Workload | Direct ms | Observe ms | Conservative ms | Balanced ms | Conservative reuse / fallback |
|---|---:|---:|---:|---:|---:|
| Cold runtime read | 18.916 | 18.721 | 18.797 | 18.801 | 0 / 0 |
| Unchanged read | 18.144 | 17.872 | 17.841 | 17.883 | 30 / 0 |
| Changed resource | 18.829 | 18.873 | 17.597 | 18.751 | 0 / 0 |
| JSON parsing and serialization | 17.613 | 18.782 | 18.650 | 17.473 | 30 / 0 |
| Rejected strategy | 17.780 | 19.322 | 18.890 | 18.078 | 30 / 30 |
| Mixed changed and unchanged reads | 19.045 | 18.987 | 18.594 | 18.773 | 20 / 0 |

720 timed reads passed independent validation. Unsupported-operation bypass and debug filtering passed separate functional checks. Rejected strategies restored the original output without replay. For unchanged conservative reads, P95 was 21.308 ms versus 21.682 ms direct. The changed-resource case showed a larger apparent median improvement despite zero reuse, so small positive deltas cannot be attributed to caching.

## Timing and break-even

The optional timing collector uses a monotonic clock. Executor timing groups the bounded read and its nested path and version checks with output decoding and validation. It is a component of overall elapsed time. The separate policy/cache group includes content hashing, policy evaluation and cache bookkeeping. Fallback timing covers attempted validation and restoration. Timing samples are not summed alongside elapsed intervals. The median executor component ranged from 9.305 to 10.580 ms. The policy/cache median ranged from 0.130 to 0.180 ms. Median fallback was 0.075 ms conservative and 0.071 ms balanced. Authorization, path resolution, cache lookup and telemetry overhead were not isolated individually. Collector overhead and memory changes were not quantified.

The JSON report includes mean, median, min, max, P95, population SD, sample count, and direct median minus runtime median. Conservative JSON was 1.037 ms slower by that measure, despite 30 reuse outcomes. On the rejected strategy workload conservative was 1.110 ms slower and balanced was 0.298 ms slower. None of the successful cache paths avoided required I/O or downstream JSON processing. A break-even speedup requires work that the optimized path actually skips. No numerical policy threshold was changed.

| Strategy | Verdict | Recommendation |
|---|---|---|
| Verified file result reuse | NO DEMONSTRATED BENEFIT | Keep opt-in. Current path rereads and recomputes. |
| Derived JSON reuse | NO DEMONSTRATED BENEFIT | Defer performance claims until verified reuse avoids downstream work. |
| Explicit debug filtering | BENEFICIAL WITHIN TESTED SCOPE | Keep opt-in for envelope size. The 50-byte reduction does not establish latency or billing improvements. |
| Failure fallback | CONDITIONALLY BENEFICIAL | Retain as a correctness safeguard. All 30 optimized failures per caching mode restored the original output. |
| Observe mode | NO DEMONSTRATED BENEFIT | Retain as the default for observation and avoid treating its timing as an optimization win. |

No cache security requirements were weakened. Qualification reuses the controlled runtime and emits its operation and decision IDs. The existing Phase 3.5C accounting command remains separate and is covered by the regression suite. The qualification report itself does not embed profiler session links or attach synthetic prices to measured runtime performance.

## Reproduction and verification

~~~powershell
pnpm.cmd run benchmark:build
node tools/tokenwise.mjs runtime qualify
pnpm.cmd run benchmark:test
node --test tests/tokenwise.test.mjs
node tools/tokenwise.mjs validate . --repo
~~~

After implementation, 31 benchmark, telemetry and runtime tests passed. Legacy CLI passed eight with one existing skip, and repository validation passed 17 checks. Source changes cover the controlled direct executor and timing hooks, runtime qualification runner and CLI, and the qualification regression test. The JSON command generates a machine-readable run without retaining raw resource output.

## Acceptance status

| Criteria | Status | Evidence |
|---|---|---|
| AC01 | Passed | Existing baseline verified |
| AC02 | Passed | Direct controlled executor |
| AC03 | Passed | Equivalent secured read contracts |
| AC04 | Partial | Grouped timings, individual subcomponents unmeasured |
| AC05 | Partial | Six repeated timing workloads and two functional workloads |
| AC06 | Passed | Four warm-ups and 30 measured per mode |
| AC07 | Passed | Rotating order |
| AC08 | Passed | Verified reads counted in all modes, executor timing includes verification |
| AC09 | Passed | Envelope bytes and preservation checked |
| AC10 | Passed | Fallback count and timed restoration |
| AC11 | Passed | Independent output assertions |
| AC12 | Passed | Invariant violations fail qualification |
| AC13 | Passed | Real local timing and unavailable model usage |
| AC14 | Passed | Slower and negligible results recorded |
| AC15 | Passed | Median deltas and mechanism-specific limits |
| AC16 | Passed | Cache decisions evaluated against measured work and unchanged defaults |
| AC17 | Partial | Existing accounting regression passes; no embedded profiler links |
| AC18 | Passed | 31 tests plus legacy and validator checks |
| AC19 | Passed | JSON CLI |
| AC20 | Passed | This report |
| AC21 | Passed | Timing and statistical limitations recorded |
| AC22 | Passed | No model savings inferred |
| AC23 | Blocked | Local Git index write denied |
| AC24 | Passed | No Phase 4 work |

Phase 3.5E was not started. Qualification can serve as a local baseline. Broader readiness requires independent repetitions on other systems and complete telemetry correlation.
