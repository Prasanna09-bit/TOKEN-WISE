# Baseline execution result

**B. BASELINE EXECUTED — MEASUREMENT OR QUALITY INCOMPLETE**

Exactly one authorized Codex CLI launch executed the frozen task on preparation revision `be89d4fb19076c7ab6da506e56fa2560e5a25b7d`, with target files matching starting revision `09f92bd67bfb4a9c0191eb1eb23c6077df282a23`. The CLI exited zero and recorded one completed turn. The three observed command starts each had a matching failed terminal event with exit status -1. The cause of the tool failures is unconfirmed. No tool completion succeeded and no implementation or task test file changed. No relaunch was performed.

| Quantity | Value | Provenance |
| --- | ---: | --- |
| Input tokens | 53,673 | Provider-reported turn usage |
| Output tokens | 326 | Provider-reported turn usage |
| Cached input tokens | 49,785 | Subset of input |
| Reasoning output tokens | 8 | Subset of output |
| Total tokens | 53,999 | Inferred input plus output |
| Uncached input tokens | 3,888 | Inferred input minus cached input |
| CLI wall time | 19,951.8634 ms | Local monotonic timing including launch, tool attempts, and capture |
| Supported observed command starts / terminals / failures | 3 / 3 / 3 | Distinct recognized lifecycle records. Exact tool-call total is unavailable |
| Raw JSONL / stderr capture size | 4,588 / 1,420 bytes | Local artifact sizes separate from delivered tool bytes |

The existing importer processed 17 JSONL records, normalized 10 events, recorded eight unsupported source records and found zero duplicates. Native importer completeness remained false and the importer could not classify the engineering outcome. The trace supplies no individual provider-request count, model identity, delivered tool-output bytes, exact retry count, native session duration, or billed cost. Three observed invocations are a lower bound. One completed turn does not establish full session accounting or successful task completion.

Independent typecheck and all 47 existing benchmark tests passed. The nested Phase 7C suite recorded eight passes and one Windows file-symlink skip. The targeted acceptance probe independently failed on the resulting code. A completion-only input yielded one recognized terminal and an unavailable call count, where one observed invocation was required. The repair outcome is failed. No new regression implementation exists to pass the remaining frozen acceptance cases.

Raw telemetry remained in owner-only local custody outside Git. No production implementation, additional launch, optimizer, recovery, or subsequent stage took place. There is no verified-success denominator for this baseline and no optimization savings claim.

[Frozen task and capture procedure](BASELINE_TASK.md) · [Accounting record](baseline-accounting.json)
