# Measured canonical telemetry privacy baseline

**C. STAGE 2 INCOMPLETE — SPECIFIC BLOCKER IDENTIFIED**

The canonical JSON and JSONL diagnostic repair had no existing measured run in the repository. One authorized Codex CLI 0.179.0 launch used the frozen concise prompt, the existing disposable source and self-contained offline pnpm store, and the previously qualified workspace-only MXC settings. Prelaunch synthetic inputs reproduced both disclosures. Restricted typecheck and sentinel denial passed. The measured CLI exited zero after one reported completed turn. No relaunch occurred.

| Quantity | Observation |
| --- | ---: |
| Provider-reported input tokens | 410,768 |
| Provider-reported output tokens | 3,903 |
| Cached input subset | 397,158 |
| Reasoning output subset | 51 |
| Inferred total | 414,671 |
| Inferred uncached input | 13,610 |
| Inferred supported observed tool invocations | 14 |
| Normalized failure events | 3 |
| Local CLI wall time | 200,939.2205 ms |
| Restricted compiler and sentinel preflight | 10,068.8881 ms |

The existing workspace preparation was reused. No new dependency installation occurred. The prior archive and store seeding cost 4,495.80 ms and offline installation reported 533 ms, separate from this run. The trusted importer outside the disposable workspace read 77 source records and returned 31 normalized events, 47 unsupported records and zero duplicates. Its full-session completeness flag was false. Exact tool-call totals, individual provider requests, retry count, actual tool-output bytes, model identity and billed cost remain unavailable. Failure events are not an inferred retry count. Raw telemetry remains in private capture storage outside Git.

Independent typecheck and all 47 existing benchmark tests passed, with one nested Windows file-symlink skip. A comparison found no implementation edits or added files in the inspected implementation and test scope. The only tracked difference against the disposable frozen source was the pre-existing workspace-local pnpm setting. Valid canonical JSONL still exited zero with a usable report. Both malformed formats exited one and retained useful error categories, but both still exposed a truncated synthetic input fragment. JSONL also lacked line context. Acceptance failed despite the completed turn and passing existing suite. No successful repair was available to publish separately.

Stage 3 did not start. There is no qualified resource-per-success observation, opportunity ranking, selected operator or Stage 4 contract. The historical 53,999 and 114,683 inferred-token failures remain separate, with zero verified successes and unknown cause of their early termination. No optimizer, retry, new authentication, new paid API configuration, infrastructure change or later stage occurred.

[Frozen privacy task](PRIVACY_BASELINE_TASK.md) · [Earlier baseline closure](BASELINE_FAILURE_ANALYSIS.md)
