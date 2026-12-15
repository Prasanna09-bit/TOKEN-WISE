# Phase 6.5 C2 real telemetry qualification

**C2 BLOCKED — AUTHORIZATION OR ENVIRONMENT REQUIRED**

On branch `feat/phase-6-5-comprehensive-qualification` at `ffc675748d5bd3a28ff15e189d1b060635f18855`, Windows Node v24.19.0 and Codex CLI 0.177.3 were verified. Codex login status reported ChatGPT sign-in. CLI help confirms exec JSONL, ephemeral execution, read-only sandbox, explicit working directory and repository-check opt-out. TokenWise's inspect help confirms the Codex adapter. No model execution was authorized or attempted. No raw telemetry was created. No adapter change was made.

C1 publication was confirmed through Git remote and GitHub REST. [PR #5](https://github.com/Prasanna09-bit/TOKEN-WISE/pull/5) targets main and [run 49289548023](https://github.com/Prasanna09-bit/TOKEN-WISE/actions/runs/49289548023) reports the same PR head and three successful jobs. Job logs returned HTTP 403, so actual checkout SHA and test skip details could not be independently inspected. The owner's Windows transcript used Command Prompt for PowerShell syntax and installed in the original checkout. The two independently extracted exact-SHA archives started without node_modules. Both clean installations reached the registry, verified lockfile policies and exited 1 with Windows package import access denied. The alternate used a short scratch path and requested copy-based imports. C1 clean-install closure remains open. The untracked folder from the earlier Command Prompt run was preserved.

## Proposed authorization

Exactly one Codex 0.177.3 invocation from a newly allocated empty temporary directory outside the repository, with its own local JSONL capture outside that directory. Expected final output is `OK`. The supplied data is only the test prompt and normal service metadata. The effective model and monetary cost are unknown. Sign-in uses ChatGPT, so subscription usage may apply. Stop after the first invocation, on preflight or execution failure, or on unexpected tool activity. Do not invoke a second time or resume a session. No optimization is enabled. The exact PowerShell command after approval and C1 clearance is:

```powershell
codex.cmd --ask-for-approval never exec --cd $smokeDir --json --sandbox read-only --skip-git-repo-check --ephemeral --ignore-user-config 'Reply with exactly the word OK. Do not use tools or access files.' > $trace
```

Here `$smokeDir` is a newly allocated empty directory under the OS temp directory and `$trace` is `codex-real-trace.jsonl` in its private temporary parent. The invocation runs once. Capture its exit code before processing the file. Keep stdout capture UTF-8. Do not commit the raw trace.

## Regression

All commands exited 0 on the current Windows worktree using installed dependencies. `pnpm.cmd run benchmark:build` compiled. `pnpm.cmd run benchmark:test` passed 46 with no skips. `node --test tests/tokenwise.test.mjs` passed eight and skipped one Windows symlink test. `node tools/tokenwise.mjs validate . --repo` passed 17 checks.

## Acceptance criteria

| ID | Status | Evidence |
|---|---|---|
| AC01 | Blocked | Clean exact-revision installation incomplete |
| AC02 | Verified | Codex CLI 0.177.3 |
| AC03 | Verified | Installed exec help and official JSONL documentation |
| AC04 | Verified | Owner explicitly approved one C2 Codex execution. C1 still gates execution. |
| AC05 | Blocked | Zero executions |
| AC06 | Blocked | No trace |
| AC07 | Blocked | No actual source fields |
| AC08 | Blocked | No actual input |
| AC09 | Blocked | No actual output |
| AC10 | Partial | Synthetic cached subset coverage |
| AC11 | Partial | Synthetic reasoning subset coverage |
| AC12 | Partial | Synthetic inclusive sum coverage |
| AC13 | Verified | Missing-usage regression |
| AC14 | Verified | Synthetic terminal deduplication regression |
| AC15 | Verified | Conflicting terminal and canonical usage regressions |
| AC16 | Verified | Synthetic unsupported and incomplete event regressions |
| AC17 | Partial | Synthetic privacy coverage only |
| AC18 | Verified | Build and local regression suite, one legacy platform skip |
| AC19 | Verified | Zero model executions |
| AC20 | Blocked | Actual reconciliation unavailable |

VD-002 remains blocked. Actual amounts and differences are unavailable. No C2 commit or publication was created. C3 and Phase 7 remain frozen.

## Continuation

AC01 remains blocked after two explicit copy-mode attempts. See [C1 details](PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md). AC04 is verified by the owner authorization recorded below. All other criterion statuses are unchanged. Actual invocation count remains zero.

For future capture, run the proposed command through PowerShell 7.4 or later, which preserves native stdout bytes on redirection. This host has PowerShell 7.6.9. Do not use Windows PowerShell 5.1 native stdout redirection for the JSONL because it produces UTF-16LE. Keep the empty working directory and raw trace outside the repository. No trace was created in this continuation.

## Owner authorization

The owner replied 'Approve one C2 Codex execution.' This authorizes exactly one proposed invocation after C1 clears. C1 remains blocked and zero invocations have been made. AC04 is verified. AC01 and VD-002 remain blocked.

## C1 prerequisite cleared

C1 is verified. Current AC01 and AC04 are Verified. Earlier gate states describe the preflight and continuation. No model experiment occurred in the C1 closure checkpoint. Actual telemetry and VD-002 remain open pending instructions to resume C2.

## Authorized execution result

**C2 BLOCKED — AUTHORIZATION OR ENVIRONMENT REQUIRED**

At revision `ffc675748d5bd3a28ff15e189d1b060635f18855`, Codex CLI 0.177.3 reported ChatGPT sign-in. Installed help confirmed all options in the approved PowerShell command above. PowerShell 7.6.9 preserved native stream bytes. The OS temporary directory was under a Git ancestor, so preflight selected an empty disposable directory under the separate writable scratch root, outside Git. The scope and command flags stayed the same.

Owner authorization was used for exactly one CLI invocation. Exit status 1 after 15,990 ms. Codex failed to initialize the in-process app-server client with Windows access denied (OS error 5). The stdout capture contained zero bytes. Model identity, provider activity, task outcome and usage are unavailable. No event was available to check for tool activity. There was no retry, importer run, adapter defect diagnosis, or code change.

The local build exited 0. Benchmark tests passed 46 with zero failures or skips. Legacy CLI tests passed 8 with zero failures and one host symlink privilege skip. Repository validation passed 17 checks with zero failures or warnings. These tests cover equivalent and conflicting duplicates, missing and incomplete usage, unsupported events, malformed records, invalid counts, oversized inputs and synthetic privacy filtering.

| ID | Status | Evidence |
|---|---|---|
| AC01 | Verified | C1 closed on equivalent CI-tested contents |
| AC02 | Verified | Installed CLI 0.177.3 |
| AC03 | Verified | Installed CLI supports JSONL and the approved flags |
| AC04 | Verified | One invocation explicitly approved |
| AC05 | Failed | CLI exited 1 during initialization |
| AC06 | Blocked | Zero stdout bytes |
| AC07 | Blocked | No source events |
| AC08 | Blocked | Input unavailable |
| AC09 | Blocked | Output unavailable |
| AC10 | Partial | Cached subset covered by fixtures only |
| AC11 | Partial | Reasoning subset covered by fixtures only |
| AC12 | Partial | Inclusive total verified only with fixtures |
| AC13 | Verified | Missing-usage regression |
| AC14 | Verified | Equivalent duplicate regression |
| AC15 | Verified | Conflicting duplicate regression |
| AC16 | Verified | Unsupported and incomplete event regressions |
| AC17 | Partial | Fixture privacy verified; no actual import |
| AC18 | Verified | Mandatory commands exited 0, one legacy platform skip |
| AC19 | Verified | One authorized invocation, zero retries |
| AC20 | Blocked | No actual reconciliation |

VD-002 remains blocked. Debt distribution remains 4 verified, 4 partial and 3 blocked. Historical statuses are unchanged.

### Windows CMD procedure for a separately authorized attempt

The authorized attempt has been used. The following procedure is for a future attempt only if separately authorized. Run in a regular Windows Command Prompt outside the managed execution environment. First verify `codex.cmd --version` reports 0.177.3 and `codex.cmd login status` succeeds. Use a fresh location outside Git. The outer directory holds the native UTF-8 stdout capture and stderr. Keep both outside the repository.

```cmd
set "C2_DIR=%TEMP%\tokenwise-c2-%RANDOM%-%RANDOM%"
mkdir "%C2_DIR%\empty"
git -C "%C2_DIR%\empty" rev-parse --is-inside-work-tree
```

Proceed only if the directory was newly created and Git reports it is outside a repository. Then run exactly once:

```cmd
codex.cmd --ask-for-approval never exec --cd "%C2_DIR%\empty" --json --sandbox read-only --skip-git-repo-check --ephemeral --ignore-user-config "Reply with exactly the word OK. Do not use tools or access files." > "%C2_DIR%\codex-real-trace.jsonl" 2> "%C2_DIR%\stderr.txt"
echo Codex exit code: %ERRORLEVEL%
```

Stop on failure. If successful, authorize inspection of that exact local file for reconciliation. Do not paste raw telemetry into public artifacts.

### Git publication

The index lock was denied. All C1 and C2 documentation edits remain local. On the existing qualification branch in a writable shell, stage only these reviewed evidence files:

```powershell
git add -- docs/DEVELOPMENT_STATE.md docs/qualification/ACTUAL_TELEMETRY_RECONCILIATION.md docs/qualification/FINAL_VERIFICATION_MATRIX.md docs/qualification/PHASE_0_TO_6_TRACEABILITY.md docs/qualification/PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md docs/qualification/PHASE_6_5_C2_REAL_TELEMETRY.md docs/qualification/PHASE_6_5_FINAL_REPORT.md docs/qualification/REPRODUCIBILITY_REPORT.md docs/qualification/TELEMETRY_QUALIFICATION.md docs/qualification/VERIFICATION_DEBT_REGISTER.md docs/qualification/c2-reconciliation.json docs/qualification/phase-0-to-6-traceability.json docs/qualification/verification-debt.json
git diff --cached --check
git diff --cached
git commit -m "docs(qualification): record C1 closure and C2 execution blocker"
git push origin feat/phase-6-5-comprehensive-qualification
```

## Final actual evidence

**C2 VERIFIED — READY FOR C3**

Repository revision `ffc675748d5bd3a28ff15e189d1b060635f18855`. The managed attempt remains recorded as exit 1, OS error 5, 15,990 ms and zero captured bytes. The owner subsequently ran the approved command once in ordinary Windows CMD outside Git, using Codex CLI 0.177.3 with ChatGPT authentication and the requested settings. It exited 0. The two explicitly authorized files measured 367 bytes on stdout and 453 bytes on stderr. The stderr warning says noninteractive Codex rejects approval requests if received. No tool activity was recorded. Manual run duration and model identity remain unavailable.

Two historical CLI starts are recorded, one failed and one successful. The successful trace confirms one completed provider-backed turn. Provider activity for the failed startup and total API requests remain unavailable. Reconciliation invoked no model and modified neither source file. No adapter correction was needed. See [actual reconciliation](ACTUAL_TELEMETRY_RECONCILIATION.md) for field-by-field values and privacy checks.

| ID | Status | Evidence |
|---|---|---|
| AC01 | Verified | C1 closure recorded |
| AC02 | Verified | Owner capture identifies Codex CLI 0.177.3 |
| AC03 | Verified | Installed help and observed UTF-8 JSONL |
| AC04 | Verified | Explicit authorization to inspect the two exact files |
| AC05 | Verified | Owner invocation exited 0 and one completed turn was observed |
| AC06 | Verified | 367 bytes, strict UTF-8 and four parsed JSONL records |
| AC07 | Verified | Independent raw extraction before TokenWise import |
| AC08 | Verified | 12,615 measured input tokens |
| AC09 | Verified | 5 measured output tokens |
| AC10 | Verified | 9,600 cached input tokens included in input |
| AC11 | Verified | Explicit zero reasoning output tokens included in output |
| AC12 | Verified | 12,620 inferred total, exact agreement |
| AC13 | Verified | Request count, model, time and monetary cost remain unavailable |
| AC14 | Verified | Equivalent-duplicate regression passed |
| AC15 | Verified | Conflicting-duplicate regression passed |
| AC16 | Verified | Unsupported and incomplete event regressions passed; actual response item filtered |
| AC17 | Verified | Actual normalized report passed targeted privacy checks |
| AC18 | Verified | Build and mandatory regressions passed with one known platform skip |
| AC19 | Verified | No additional invocation during reconciliation; failed managed attempt retained |
| AC20 | Verified | Actual supported Codex usage and privacy independently reconciled |

All four mandatory commands exited 0. Build succeeded. Benchmark tests passed 46 with zero failures or skips. Legacy tests passed 8 with zero failures and one Windows symlink privilege skip. Repository validation passed 17 checks with zero failures or warnings.

VD-002 is verified for this capture. Debt now stands at 5 verified, 4 partial, 2 blocked. Historical counts are 129 verified, 196 partial, 20 blocked and 2 not implemented. VD-001, VD-007 and VD-008 keep their prior statuses. The run establishes measurement correctness within this scope. C3 and Phase 7 were not started.

### Final publication status

The managed Git index lock is read-only. All reviewed C1 and C2 documentation remains local. Run this in a writable checkout on the existing qualification branch:

```powershell
git add -- docs/qualification/ACTUAL_TELEMETRY_RECONCILIATION.md docs/qualification/PHASE_6_5_C2_REAL_TELEMETRY.md docs/qualification/TELEMETRY_QUALIFICATION.md docs/qualification/VERIFICATION_DEBT_REGISTER.md docs/qualification/FINAL_VERIFICATION_MATRIX.md docs/qualification/PHASE_0_TO_6_TRACEABILITY.md docs/qualification/PHASE_6_5_FINAL_REPORT.md docs/DEVELOPMENT_STATE.md docs/qualification/PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md docs/qualification/REPRODUCIBILITY_REPORT.md docs/qualification/c2-reconciliation.json docs/qualification/phase-0-to-6-traceability.json docs/qualification/verification-debt.json
git diff --cached --check
git diff --cached
git commit -m "docs(qualification): reconcile actual Codex telemetry"
git push origin feat/phase-6-5-comprehensive-qualification
```
