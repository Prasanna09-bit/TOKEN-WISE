# Real agent qualification

**Blocked.** Codex CLI 0.177.3 is installed. Version and help probes made no model calls. Installed help and the [official non-interactive documentation](https://developers.openai.com/codex/noninteractive) identify `exec --json` as the JSONL interface. The existing importer is the minimal explicit file-based interface. Context experiments would use a bounded lexical pack delivered as explicit prompt context. This interface has no native context interception.

## Approval scope

First authorize up to one separate smoke execution, using a disposable empty directory, read-only sandbox, ephemeral session, no approvals or tools requested, and only the prompt “Reply with the number 7.” No existing trace was authorized. Check exact output independently and reconcile the local temporary capture through `node tools/tokenwise.mjs inspect <file> --adapter codex --format json`. Discard the capture after reconciliation and retain only aggregate evidence. Missing reasoning, time, model and cost fields stay unavailable if absent. Count only input plus output in total and compare cached and reasoning fields as subsets where present.

A separate pilot would use three authored, disposable, nonsensitive fixture repos. Read-only tasks would discover a config precedence value, explain a two-file execution chain, and identify a missing error-handling branch plus a proposed correction. Independently check exact expected config result, the ordered call chain, and a rubric tied to prewritten error cases. Keep the validator outside both agent roots. One baseline and one lexical-pack run per task, zero recovery attempts, six executions maximum. Use fresh roots and sessions, the same pinned model, CLI, settings and read-only permissions, and alternate pair order. Record every attempted outcome, actual usage and elapsed time. Account for caching, nondeterminism, and the context delivery overhead. Stop on scope escape, provider or sandbox error, failed smoke reconciliation or budget exhaustion.

Provider/model identity is unverified and must be resolved before the pilot. No reliable token or currency estimate is available. Each execution may consume ChatGPT subscription allowance or incur API billing depending on authentication and provider. The provider would receive only the specified prompt and eligible synthetic fixture data in the pilot. No user repository data is required. No smoke or paired execution has been authorized or run.

## Exact smoke command for approval

In a new empty temporary directory selected by the host, with stdout captured to a local temporary JSONL file outside the repo, run exactly once:

```powershell
codex.cmd --ask-for-approval never exec --skip-git-repo-check --json --sandbox read-only --ephemeral --ignore-user-config --ignore-rules 'Reply with the number 7 and do not use tools.'
```

Expected final text is `7`. The provider receives the synthetic prompt and normal execution metadata. No project data is included in the supplied workspace or prompt. Model identity and cost are unknown. A subscription allowance or API charges may apply. Stop on a preflight, sandbox or provider error and do not retry without approval.

The revised five-task, ten-execution pilot supersedes the earlier three-task proposal. See [frozen pilot specification](STAGE_3_PILOT_TASKS.md). Pilot execution remains a separate authorization.
