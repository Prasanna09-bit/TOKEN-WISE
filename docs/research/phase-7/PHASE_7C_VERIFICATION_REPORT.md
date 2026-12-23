# Phase 7C verification

Run from the repository root using existing dependencies.

```text
pnpm run benchmark:typecheck
pnpm run benchmark:test
node --test tests/tokenwise.test.mjs
node tools/tokenwise.mjs validate . --repo
node docs/research/phase-7/phase7c-development.mjs --development fresh-ledger.jsonl diagnostic-local fresh-commitment.json
```

The last command requires unused output names. Each invocation identifies one development-only schedule and five separately labeled diagnostic reproducibility repeats. The published run is `phase7c-dev-01`.

Parity control compares matched LF text against the built benchmark engine under an unconstrained envelope. Synthetic checks cover no matches, repeated tokens, overlapping and disjoint windows, CRLF, Unicode, line caps, ordinal ordering, full-file comparator ties, greedy skipping and exact ceiling boundaries. The new byte ceiling deliberately includes serialized metadata and exact ranges. The parity claim is for strategy rules and selected lines before the representation and ceiling differences documented in the implementation report.

Evaluator controls exercise dropped critical and cross-file evidence, a same literal in another file, incorrect range, stale fingerprint, changed text, removed negation, conflicting output lines, incorrect or missing output, unsupported recipe, synthetic unauthorized delivery, incomplete accounting and empty delivery. The positive control passes, and changing the expectation leaves the selected envelope digest invariant.

Admission checks cover wrong project, declined and revoked grants, traversal, file eligibility, synthetic oracle filename, extra and missing entries, stale fingerprint, invalid UTF-8, hardlinks, directory links, file count, size, aggregate bytes, depth and deadline checks. Windows returned EPERM for the file symlink control, and the directory junction control passed. The Node child supervisor forcibly terminated a CPU-bound synthetic process using its timeout path. The 15-second production setting covers a single subprocess, with additional in-process admission and dispatch deadline checks. This qualification covers bounded offline fixtures with trusted staging and no hostile concurrent writers. It supplies no claim about the behavior of uninterruptible OS I/O or process trees.

The local benchmark run preceding addition of the CI test wrapper passed all 46 existing tests on its first Phase 7C run. This is separate from the historical Phase 7B Windows file-lock failure and successful retry. The legacy CLI run passed eight with one Windows symlink skip. The direct Phase 7C suite passed eight controls with one Windows symlink skip. After adding the CI wrapper, one local benchmark invocation passed typecheck and stopped during compilation with missing global library types. The subsequent run passed, and the final wrapper-enabled run passed typecheck and 47/47 benchmark tests, including the nested Phase 7C suite. The wrapper asserts that the nested suite ran all nine controls. Repository integrity validation passed 17/17. Git publication and current CI results are recorded on [draft PR #7](https://github.com/Prasanna09-bit/TOKEN-WISE/pull/7).
