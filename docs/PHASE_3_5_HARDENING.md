# Phase 3.5 runtime hardening

Phase 3.5 is partially implemented. The checkout starts at Phase 2 commit 285ef18 and includes the existing uncommitted Phase 3 runtime. No Phase 4 work was introduced.

## Controlled execution

ControlledRuntime supports authorized UTF-8 text and JSON reads in a caller-specified root. An exact authorization callback gates each read and is checked again before returning a result. Paths are resolved with repository containment guards. Reads use a file handle, cap data at 4096 bytes, check file identity and metadata before and after reading, and accept cooperative cancellation and timeouts. The injected executor and strategy are trusted application code. These checks do not isolate an untrusted process or eliminate all local filesystem races.

The runtime hashes the current result for cache identity. Every cache hit still reads and verifies the underlying file. A rejected cached-result transformation returns the already-read original and records a fallback reason. It never replays the read to restore that response. Failures from actual read attempts feed retry warnings. Recent decision records are held in memory per runtime instance and contain the decision ID, elapsed time and outcome.

The pricing helper accepts a user-supplied USD tariff for models that count cached tokens inside input tokens. It returns exact integer trillionths of a dollar as text, with source and effective date. Missing usage or missing applicable pricing leaves cost unavailable. The helper has unit coverage and is not wired into profiler session reports.

## Verification

| Check | Result |
|---|---|
| Phase 1–3 benchmark baseline | 20 passed |
| pnpm.cmd run benchmark:test | 24 passed after hardening |
| node --test tests/tokenwise.test.mjs | 8 passed, 1 existing Windows symlink skip |
| node tools/tokenwise.mjs validate . --repo | 17 passed |
| git diff --check | Passed |

Use Node.js 24.19.0 and pnpm 12.8.1 to reproduce the local verification environment.

~~~powershell
pnpm.cmd run benchmark:build
pnpm.cmd run benchmark:test
node tools/tokenwise.mjs runtime benchmark-read benchmarks/runtime/example.json
~~~

In one fixed-order local run, 10 observe reads had a 31.51 ms median. Ten conservative reads had a 31.79 ms median and nine cache reuse outcomes. The sample provides no performance advantage and does not isolate the cost of cache processing from filesystem timing or run order. The existing synthetic policy experiment retains negative, neutral and positive break-even inputs. These inputs are not measured token effects.

## Open criteria and publishing

Basic controlled execution, fallback, mutable-file verification, scoped history and precise pricing arithmetic are verified. Wider provider accounting, automatic per-operation budget integration, benchmark-to-profiler linking, real trace compatibility, systematic contention and filesystem-race testing, and measured break-even policy remain open. Branch creation is blocked by protected local Git metadata. GitHub DNS resolution also failed. No commit, push or pull request was made in this session.

Phase 4 readiness remains blocked on the foundation criteria above.
