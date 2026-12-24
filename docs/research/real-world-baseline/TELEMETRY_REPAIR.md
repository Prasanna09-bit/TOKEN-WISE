# Targeted baseline failure resolution

This ordinary repair follows published failed-baseline revision `d8d1c8ed6831b7372c4737b508b40ae73866305a`. The frozen task and original results and accounting remain the permanent baseline record. It measured 53,673 input, 326 output, 49,785 cached input and eight reasoning output tokens, for 53,999 inferred total. The three matching observed command lifecycles all failed with reported status -1. It produced zero verified engineering successes. No model was launched for this repair.

## Execution checks

The original failure's cause is unknown. Published sanitized records contain command failure statuses and no diagnostic that attributes them to invocation, authorization, sandbox, or environment. The current deterministic control started the installed Windows PowerShell by absolute path and read the public task source successfully. The same portable absolute shell invoked through the existing Codex sandbox probe failed before executing the child, both with the configured sandbox and the explicit existing Windows sandbox setting. Both reported that the app runtime provisioning service was unavailable and helper fallback was refused. This establishes a current sandbox startup blocker. It does not establish why the earlier three commands failed. No alternate executor, provisioning, or fallback was enabled.

A future measured execution would require separately approved use of the original frozen source revision and a successful deterministic check of the existing restricted launch path before any model call. The original revision remains available and the final repair commit can stay separate. The measured path is currently blocked by unavailable sandbox provisioning. The ordinary repair is not a substitute baseline.

## Telemetry repair

The importer correlates supported command and MCP lifecycles within each turn using local normalized identifiers, without publishing native tool IDs. The profiler counts each observed invocation once. A recognized success or failure terminal is sufficient evidence even when no start was observed. It does not synthesize a start. Native `tool_calls` is an inferred lower bound, while the exact full-workflow count remains unavailable. Older normalized native records without correlation still use observed starts. Canonical accounting, usage subsets and redaction remain unchanged.

The acceptance test covers completion-only success and failure, a paired invocation, repeated terminal deduplication, unsupported items, identifier privacy, across-turn identity reuse, and legacy normalization. See [original baseline evidence](BASELINE_RESULTS.md) and [frozen task](BASELINE_TASK.md).

Independent verification passed: the original completion-only probe counted one inferred invocation without a synthesized start and preserved the 25 fixture tokens. Benchmark typecheck and 48/48 tests passed, with one Windows file-symlink skip inside the nested Phase 7C controls. Repository validation passed all 17 checks.
