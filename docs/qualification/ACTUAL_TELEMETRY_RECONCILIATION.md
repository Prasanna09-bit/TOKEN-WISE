# Actual telemetry reconciliation

No authorized capture exists. No actual event structure, measured usage, or accounting difference is available. The table records the planned comparison for fields supported by the current adapter.

| Source field | TokenWise report | Source | Normalized | Difference | Expected semantics |
|---|---|---|---|---|---|
| turn.completed.usage.input_tokens | input_tokens | Unavailable | Unavailable | Unavailable | Inclusive input |
| turn.completed.usage.output_tokens | output_tokens | Unavailable | Unavailable | Unavailable | Inclusive output |
| turn.completed.usage.cached_input_tokens | cached_tokens | Unavailable | Unavailable | Unavailable | Input subset |
| turn.completed.usage.reasoning_output_tokens | reasoning_tokens | Unavailable | Unavailable | Unavailable | Output subset if present |
| Explicit total if present, and independent input + output | total_tokens | Unavailable | Unavailable | Unavailable | Derived total without adding subsets |

The adapter accepts one UUID thread and emits a hashed session identifier. It assigns ordinal turn identifiers, uses final per-turn usage, deduplicates identical repeated terminals, rejects unmatched or conflicting terminals, and leaves unfinished turns visible. Upstream turn counts do not establish API request counts. Command and MCP items expose narrow lifecycle metadata. Unknown events are counted. The normalized payload excludes raw messages, tool arguments and results. Cache-write counts and unrelated upstream fields are outside the current report. These are source and fixture observations. Provider-measured turn fields and report aggregates must be distinguished during reconciliation. Raw IDs, paths and payloads must stay out of committed evidence.

## Current C2 observation

The single authorized CLI invocation failed during app-server initialization and wrote zero JSONL bytes. Every source, independent calculation, normalized value and difference is unavailable. The comparison above still applies. Completed turns, API request count, actual cost and task outcome are also unavailable. CLI exit 1 establishes the process failure only. Actual privacy filtering and adapter reconciliation could not be exercised.

## Owner capture reconciliation

The authorized owner capture is 367 bytes of valid UTF-8 JSONL with SHA-256 `1a3535bfca15df0f2a551dfe35c6a5a9d7536799b9274d5da77bc90a1d2b76a4`. It contains one UUID thread, one turn start, one agent-message completion and one turn completion, in that order. No tool events or incomplete turns were observed. The expected response matched exactly. One successful provider-backed turn is confirmed by the response and usage. API request count remains unavailable.

| Metric | Raw source value | Independently calculated value | TokenWise normalized value | Difference | Measurement provenance | Verification status |
|---|---|---|---|---|---|---|
| Completed turns | 1 terminal record | 1 | 1 observed turn | 0 | Source event count; adapter infers observed turns | Verified |
| Input tokens | 12,615 | 12,615 | 12,615 | 0 | Reported usage | Verified |
| Output tokens | 5 | 5 | 5 | 0 | Reported usage | Verified |
| Cached input tokens | 9,600 | 9,600 | 9,600 | 0 | Reported subset of input | Verified |
| Reasoning tokens | 0 | 0 | 0 | 0 | Reported subset of output | Verified |
| Total tokens | Unavailable | 12,620 | 12,620 | 0 | Inferred from inclusive input plus output | Verified |
| API request count | Unavailable | Unavailable | Unavailable | — | Unavailable in turn telemetry | Unavailable |
| Model identity | Unavailable | Unavailable | Unavailable | — | Unavailable in authorized evidence | Unavailable |
| Actual monetary cost | Unavailable | Unavailable | Unavailable | — | No billing measurement | Unavailable |
| Task outcome | Exact expected response | Pass | Unknown | — | Independent response check; adapter filters message content | Verified independently |

The source reported zero cache-write input tokens. This field is outside the normalized report. There was no explicit total or timing information. The 9,600 cached tokens are already included in input, leaving 3,015 uncached input tokens by subtraction. The adapter produced one `real_imported` report with four normalized events, one skipped unsupported agent-message item and zero duplicates. Session completeness remains false without session-end timing. The task outcome remains unknown in TokenWise because raw message content is filtered.

Privacy checks confirmed that the raw thread UUID, response, prompt, filesystem path and sensitive payload keys were absent from report output. There was no tool or credential payload in this source to exercise those redactions. Only sanitized aggregates and the source fingerprint were retained in Git artifacts. The source hash was unchanged after import. No comparable accounting discrepancy or importer defect was found.
