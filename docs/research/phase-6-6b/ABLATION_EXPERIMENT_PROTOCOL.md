# Future instruction ablation protocol v1

Frozen candidate fingerprints apply only to the research payloads. C3/V2 remains frozen. Task selection, oracle hashes and environment identity must be frozen under separate owner review before any new invocation.

## Minimal proposed instruction-only experiment

Use four approved, non-sensitive held-out synthetic tasks with independent outcomes. Use a separate development set for deterministic validator checks and payload review. No tuning on held-out outcomes. Spread the tasks across constrained retrieval, multi-file reasoning, error reporting and a bounded edit only if the edit validator is qualified. Choose and hash exact task bytes, candidate payload, allowed operations, time cap, and host-only independent oracle before the first attempt. Use the same account context, CLI/model/reasoning, permissions and tool access in each paired task, with fresh identical workspace bytes and isolated sessions. Preserve required approvals and trusted validation.

Proposed arms A, B and C, four tasks each, **12 total attempts**, one per arm/task and zero automatic retries or recovery invocations. Assignment of four held-out tasks to a frozen counterbalanced order can use A/B/C, B/C/A, C/A/B, A/C/B, fixed before output. The model receives only the corresponding prompt and authorized task data. Keep oracle, other workspaces and traces inaccessible. Blinded validators check task-specific expected results, permitted file changes and correctness outside agent access. Retain failures and outcomes marked unavailable.

Proposed quality gate: both evaluated policies must preserve all A-passing paired tasks, each evaluated pair must have a determinate independent outcome, at least 3 of 4 A tasks must pass, and zero critical security failures. Positive signal per arm requires complete usage and at least 10% lower all-attempt tokens per verified success than A with the quality gate satisfied. Below threshold is inconclusive or no demonstrated practical advantage as applicable. Report paired B–C differences descriptively; a smaller average alone has no quality implication. Stop for security violations, model/permission/fingerprint mismatch, unbounded process behavior or unavailable trusted runner. Preserve observed attempts, including costly failures. The pilot cannot establish population effectiveness.

## Expanded replication

On separately frozen new held-out tasks, test A/B/C/D with 12 tasks and four attempts per task, **48 maximum**, no retries. Use three cycles of a balanced four-arm Latin square and rotate tasks within strata before seeing outcomes. Use separate development tasks for any revising, and freeze new fingerprints if text changes. Report per-task quality/usage, aggregate all-attempt totals, cache imbalance and variation. Replicate candidate effects across additional task sets before claiming generalization.

Programmatic E is a different study. Compare fixed authorized host lexical delivery with an equivalent host baseline using identical instructions and validated task outcomes. Include a combined arm only in an explicitly approved interaction study. Use [all-attempt accounting](BREAK_EVEN_ANALYSIS.md). The owner must approve frozen gates and attempt budget, and authorize a qualified isolation boundary. No launch command, entitlement check or inference is authorized in this phase.
