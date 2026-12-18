
# C3-P1 infrastructure qualification

**C3-P1 PARTIAL — SPECIFIC LAUNCH GATES REMAIN**

The local baseline is `5237dd35cc8dabdec45519025db96b625cba5a0c`. C3-P0 changes were preserved. The frozen Lite profile SHA-256 is `3fa9ebe0b91875ead0894dff015364d0ea5486e0f320e253712c57b8c1bfcce8` and the added prompt is 1,614 UTF-8 bytes. The new launch manifest records task, exact prompt and validation fingerprints, sandbox modes, order, model settings, thresholds and zero authorized invocations. Regeneration is compared with the committed-form manifest in the offline test. No task, oracle, threshold or Lite content was changed.

| Gate | Evidence |
|---|---|
| Process supervision | Offline Node mocks passed explicit cwd, separate stdout and stderr, timestamps, success, nonzero exit, malformed/partial JSONL and duplicate reservation checks. Spawn errors have a distinct classification. The CLI rejects live launch. |
| Timeout and cancellation | Cancellation and partial output retention passed. Windows taskkill returned status 1 for the mock tree. No delayed descendant marker appeared, and the unrelated process was still alive. This does not establish process-tree termination. The targeted timeout test remains failed. |
| Workspaces | Ten byte-matched fixture workspaces were materialized independently in the preparation self-check. Prompts are stored separately and no oracle is copied into candidates. Preparation refuses Git ancestors. Snapshot validation rejects non-regular entries and caps file size and directory depth. OS-level reader isolation, junction-race resistance and protection of host-only files under the live account remain unverified. |
| Codex configuration | Installed CLI 0.177.3 reported ChatGPT login and exposes explicit model, reasoning config, sandbox, working directory, JSON, ephemeral mode and approval options. It emitted local temporary-directory access warnings. CLI capability and sign-in do not establish gpt-5.4 entitlement or provider model identity. |
| Host validation | Exact semantic JSON, plausible wrong answer, incomplete answer and prohibited modification were checked. Frozen behavior cases distinguish trusted known-good code and buggy originals using bounded Node permission-mode subprocesses. These tests do not qualify execution of untrusted candidate code outside a separate OS sandbox. Unavailable isolated results remain inconclusive. |
| Accounting | Mocks verified inclusive totals, cached and reasoning subsets, timeout/missing and incomplete usage, unequal success counts, zero successes, and paired reductions. Expensive failures remained in the numerator. Overhead is already included in reported input. |

Build exited 0. Benchmark tests passed 46 with no failures or skips. Legacy CLI passed 8, with one Windows symlink skip and no failures. Repository validator passed 17. Targeted infrastructure tests passed 6 of 7, with one failure in tree termination and no skips. No inference, live optimization or retries occurred.

Changed files add the supervisor, targeted tests, frozen launch manifest and this report, and update the preparation harness, execution plan, criteria, contracts and development state. The [execution plan](C3_EXECUTION_PLAN.md) lists the offline commands and explicitly gated launch/reconciliation paths. No model smoke test or experiment authorization is being requested at this checkpoint. Once execution controls qualify, account entitlement must be verified separately or a minimal single entitlement preflight separately authorized. VD-001, VD-007 and VD-008 retain existing statuses.

## Publication

Git staging failed because .git/index.lock could not be created. On the existing qualification branch in a writable checkout, review and publish only the combined preparation files:

```powershell
git add -- benchmarks/experiments/c3-p0.json benchmarks/experiments/c3-p1-launch.json tools/qualification/c3-prepare.mjs tools/qualification/c3-supervisor.mjs tools/qualification/c3-supervisor.test.mjs docs/DEVELOPMENT_STATE.md docs/qualification/PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md docs/qualification/PHASE_6_5_C3_P1_INFRASTRUCTURE_QUALIFICATION.md docs/qualification/C3_TASK_CORPUS.md docs/qualification/C3_VALIDATION_CONTRACTS.md docs/qualification/C3_EXECUTION_PLAN.md docs/qualification/C3_ACCEPTANCE_CRITERIA.md
git diff --cached --check
git diff --cached
git commit -m "test(qualification): qualify C3 offline execution infrastructure"
git push origin feat/phase-6-5-comprehensive-qualification
```
