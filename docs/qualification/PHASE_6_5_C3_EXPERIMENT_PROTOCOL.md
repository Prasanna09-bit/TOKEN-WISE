# C3-P0 real-agent experiment protocol

The local and published qualification branch matched `5237dd35cc8dabdec45519025db96b625cba5a0c`. GitHub reports success for [run 49517144890](https://github.com/Prasanna09-bit/TOKEN-WISE/actions/runs/49517144890) at that head. C1 and C2 evidence stands. Zero new model invocations.

The primary question is whether task guidance reduces total reported input plus output per independently verified successful task. Group A receives the task prompt alone. Group B receives the identical task text followed by the normalized-LF output of `packProfile(repository, "lite")` and a fixed separator. The additional prompt is exactly 1,614 UTF-8 bytes at the frozen profile hash. Both groups otherwise use ordinary Codex. This isolates the effect of behavioral guidance, including its instruction cost. Context preparation, runtime and adaptive effects would require separate arms.

| Capability | Status for this pilot |
|---|---|
| Skill/instruction delivery | Directly operational by appending the existing Lite profile; compliance experimental |
| Context packs and controlled retrieval | Controlled offline only; no live Codex hook exercised |
| Runtime policy and tool-result filtering | Controlled offline only; no live interception |
| Deterministic quality validation | Directly operational as host-side post-run validation contract; never fed to the agent |
| Recovery | Controlled offline only; disabled during experiment |
| Adaptive recommendations | Advisory/experimental; disabled |
| Automatic interception or adaptive execution | Unsupported for this pilot |

Optional C receives the unchanged task text plus a bounded plain lexical excerpt from the same initial workspace. Tokenize lowercased task/path/text on ASCII alphanumerics, rank regular files by distinct query-term overlap, break ties by ascending relative path, include only positive scores, and append filename plus UTF-8 excerpt within a 1,614-byte total added cap, including separator and labels. No path or content from the oracle. This arm requires separate freeze, offline checks and approval.

Use [corpus](C3_TASK_CORPUS.md), [validation contracts](C3_VALIDATION_CONTRACTS.md), [execution plan](C3_EXECUTION_PLAN.md), and [criteria](C3_ACCEPTANCE_CRITERIA.md). The design qualifies the supported intervention and offline mock workflow. Live account model availability, isolated execution and timeout enforcement remain launch gates.

## Verification results

The offline mock harness verified ten matching fixture workspaces, exact frozen prompts and command order, host-side pass/fail classification, failure-inclusive accounting and unavailable denominators. The synthetic adapter smoke reproduced 260 tokens. The benchmark build succeeded, 46 benchmark tests passed with zero skips, 8 legacy CLI tests passed with one Windows symlink skip, and 17 repository validation checks passed. All commands exited 0. No actual experiment was executed.

Preparation is partial. The frozen comparison is specified, and its mocked preparation and accounting were checked. The isolated supervisor, real model entitlement and separate host code-test runner still need verification before requesting execution.

Changed files include the five preparation documents, the experiment manifest, the offline harness and development state.

Git staging was denied at .git/index.lock. From a writable checkout on the qualification branch:

```powershell
git add -- benchmarks/experiments/c3-p0.json tools/qualification/c3-prepare.mjs docs/DEVELOPMENT_STATE.md docs/qualification/PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md docs/qualification/C3_TASK_CORPUS.md docs/qualification/C3_VALIDATION_CONTRACTS.md docs/qualification/C3_EXECUTION_PLAN.md docs/qualification/C3_ACCEPTANCE_CRITERIA.md
git diff --cached --check
git diff --cached
git commit -m "test(qualification): freeze C3 pilot preparation"
```
