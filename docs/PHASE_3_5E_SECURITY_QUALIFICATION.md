# Phase 3.5E security and foundation qualification

**Verdict: CONDITIONALLY READY FOR PHASE 4.** The offline foundation is suitable for work within one trusted process and project root. Follow the [security boundaries](SECURITY_MODEL.md#controlled-runtime-security-boundaries). Native compatibility, adversarial filesystem mutation, distributed safety, and remote CI remain unverified. Phase 4 was not started.

## Baseline and changes

The checkout started clean at 4e0233b on feat/phase-3-runtime-hardening. The local upstream reference matched. Baseline verification passed 31 benchmark, telemetry and runtime tests, eight legacy CLI tests with one Windows symlink skip, and 17 repository checks. This milestone reuses the prior 720-read performance qualification as historical evidence. The local qualification regression reran with a smaller workload.

Two control gaps were addressed. The runtime had no active-operation cap, so concurrent work could grow with caller demand. It now admits at most 32 concurrent operations per instance across direct and runtime entry points, rejects saturation, and releases slots through finally. The shared path check used an existence check that can miss a dangling link. It now checks each component with lstat and treats only ENOENT as absent. These are defensive controls, not a complete OS sandbox.

The Windows and Linux benchmark CI job now also runs repository validation and legacy CLI tests. The Linux Bash validator is unchanged. Remote CI has not been verified.

## Concurrency, boundaries and recovery

The test ran 42 overlapping warm reads across batches of 2, 8 and 32. Including setup and follow-up, the instance recorded 49 operations. Separate tests held 32 concurrent operations behind a barrier, rejected the next operation, revoked authorization, and cancelled one operation. All 32 admitted operations rejected before returning a result and a subsequent authorized operation succeeded. Tests verified distinct operation IDs, decision history presence, stable budget counts, version changes, bounded cache eviction, and project-local results.

Filesystem checks cover ordinary replacement, oversized content, invalid UTF-8, invalid JSON, directories and out-of-root paths. Cooperative timeouts reject late results and release capacity after the executor settles. Existing tests verify restoration without replay and original operation errors. Tests do not claim to exercise all symlink and junction races or hostile same-process code.

Telemetry tests continue to reject malformed and oversized input and verify that synthetic private command/output markers are excluded from reports. The Codex smoke test remains blocked because no existing authorized real capture was supplied. No new model calls were made. Existing accounting correlation remains verified. Qualification reports retain operation and decision IDs, with standalone benchmark-to-profiler links still incomplete.

## Reproduce

~~~powershell
pnpm.cmd run benchmark:test
node --test tests/tokenwise.test.mjs
node tools/tokenwise.mjs validate . --repo
~~~

Changed files are the controlled executor, shared path guard, CI workflow, security model, foundation tests and this report. The worktree is intended for feat/phase-3-runtime-hardening. Git metadata and remote permissions govern publication.

## Acceptance criteria

| Criterion | Status | Evidence |
|---|---|---|
| AC01 | Passed | Baseline executed |
| AC02 | Passed | Trusted boundaries and limitations documented |
| AC03 | Passed | Overlapping reads of the same fixture |
| AC04 | Passed | Mixed authorized fixture reads |
| AC05 | Partial | Concurrent warm hits and changed-resource refresh. Eviction checked after a batch. |
| AC06 | Passed | Barrier revocation test |
| AC07 | Passed | Instance isolation and authorization recheck in tested contracts |
| AC08 | Passed | Absolute and parent paths rejected |
| AC09 | Passed | Replacement and mutation between reads tested |
| AC10 | Passed | Windows skip and platform limits documented |
| AC11 | Passed | Revocation blocks a previously accessible resource |
| AC12 | Passed | Existing invalid-strategy restoration tests |
| AC13 | Passed | Underlying errors and failed counts preserved |
| AC14 | Passed | Cooperative timeout and cancellation tests |
| AC15 | Partial | Per-instance and data caps verified. Host and noncooperative executor limits remain. |
| AC16 | Passed | Existing format and byte-limit regression tests |
| AC17 | Passed | Synthetic private markers excluded from Codex reports |
| AC18 | Passed | Imported fields treated as data |
| AC19 | Passed | Unique IDs and counts across concurrent success and failure |
| AC20 | Passed | Existing correlation regression |
| AC21 | Passed | Synthetic and local origins preserved |
| AC22 | Passed | Identified control gaps corrected within the documented scope |
| AC23 | Passed | Local verification suite |
| AC24 | Passed | Existing Windows symlink skip documented |
| AC25 | Passed | Cross-platform configuration reviewed, remote execution unverified |
| AC26 | Blocked | No authorized compatible real trace |
| AC27 | Passed | Remaining qualification linkage gap documented |
| AC28 | Passed | No unsupported security or savings claims |
| AC29 | Blocked | Git index write denied in the managed workspace |
| AC30 | Passed | No Phase 4 implementation |

Final local verification passed 35 benchmark, telemetry and runtime tests, eight legacy tests with one existing skip, and 17 repository checks. Git staging failed at .git/index.lock with Permission denied.
