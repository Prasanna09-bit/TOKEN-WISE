# Development recovery and exploratory resource analysis

The ordinary canonical JSON and JSONL privacy repair is separate from the three measured failures. Stage 2 remains incomplete because no measured workflow passed independent engineering acceptance. This analysis is exploratory Stage 3 work on failure evidence. No optimizer or measured launch was performed.

The repair replaces native syntax exceptions with fixed JSON diagnostics or a physical JSONL line number. The independent CLI regression confirms nonzero exit, empty stdout, no synthetic fragments in stderr, and useful line context across a blank line and CRLF. Valid JSON and JSONL loads remain equivalent. Typecheck passed. The first full benchmark suite passed 48 of 49 and failed an unrelated CLI assertion expecting an invalid-option message. Its cause was not established. The focused telemetry suite passed 5/5 and a diagnostic full-suite retry passed 49/49, with one Windows symlink skip inside the nested controls.

## Execution procedure findings

The recorded launcher extracted the frozen delimited prompt, passed it as a positional argument, and supplied the disposable workspace as the working directory. The source fingerprint and restricted typecheck were checked before launch. The managed MXC profile's prior qualification allowed workspace writes. The measured trace does not echo the provider-visible prompt or record an actual working directory for any observed command terminal. The launcher records an explicit MXC configuration and named layer, while the per-command effective capability receipt is unavailable. Prior write permission and a successful typecheck do not prove that the agent's individual source edit commands could run.

The privacy prompt explicitly required implementation and regression tests before stopping. No contradictory stop instruction was identified. The CLI ended with one completed turn, and an independent comparison found no implementation change or added candidate in scope. This makes simple collection loss less likely within the checked scope. There is no observed turn cancellation, supervisor cutoff or reported model execution limit. The reason the agent ended without implementing the task remains unknown.

The sanitized lifecycle review classified eight inspection markers, two test/build markers, two write markers and zero repeated identical command strings. Categories overlap. These are lexical command markers rather than proof of completed activities or semantic duplication. The three failures were command terminals, with no separate error event. The first had test and write markers and no numeric exit status. The second had a write marker and no numeric exit status. Neither matched a recognized permission, sandbox, lookup or syntax diagnostic. The third reported exit 1 and contained a command-or-path lookup failure marker. This supports a local execution problem for the third command. It does not identify its exact cause or explain why the first two failed or why the turn ended. No raw command, output, or message text is published.

## Measured resource consumption

| Workflow | Reported input | Cached input subset | Derived uncached input | Reported output | Reasoning subset | Inferred total | Observed tools | Observed failures | CLI wall seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original tool accounting | 53,673 | 49,785 | 3,888 | 326 | 8 | 53,999 | 3 | 3 | 19.952 |
| MXC tool accounting | 113,547 | 104,973 | 8,574 | 1,136 | 17 | 114,683 | 4 | 0 | 63.880 |
| MXC canonical privacy | 410,768 | 397,158 | 13,610 | 3,903 | 51 | 414,671 | 14 | 3 | 200.939 |
| Audited sums | 577,988 | 551,916 | 26,072 | 5,365 | 76 | 583,353 | 21 | 6 | 284.771 |

Totals summarize separate failures and are not a controlled comparison. Cached input and reasoning output are subsets. No usage is counted twice. The denominator for resources per verified success is zero, so the ratio is undefined. Each launch used resources without an accepted implementation. The evidence cannot attribute tokens to specific commands, distinguish equivalent operations with different spellings, quantify a retry, or assign avoidable work. Provider request counts, prices, billing, exact tool totals and delivered output sizes remain unavailable. Provider caching is observed usage, with unknown cost and no TOKEN-WISE attribution.

## Ranked research hypotheses

1. **Completion-aware result acceptance.** The host can compare a bounded independent test and a scoped candidate diff with an agent's declared completion. This would prevent false success classification and expose incomplete tasks. Only a positive independent result could support ending further unnecessary continuation. Run an outcome check against the current candidate, record its cost and preserve failures. Keep it outside agent control. A failed or unavailable result must remain incomplete and must not automatically trigger a retry. Weak tests could cause premature stopping, and expensive checks can outweigh any benefit. No net resource benefit or optimizer qualification is established.
2. **Diagnose rejected operations before considering prevention.** Three observed failures in the latest workflow justify checking tool eligibility and sanitized failure categorization. No evidence establishes an avoidable retry or the cost of correcting the tools. Checks must preserve authorization and redaction. Retain each failure and compare only equivalent authorized operations.

No additional observability code was justified. The smallest missing observation is a host-owned acceptance receipt bound to the candidate revision and the final turn, with an outcome and validation duration. The existing importer provides supported lifecycle counts. Local deterministic classifiers can supply indicative inspection, write and validation markers without retaining command text. Reliable repeat attribution would also require authorized operation equivalence, input versions and invalidation. A status message or matching command string is insufficient.

## Prospective ordinary development

For a separately authorized normal development workflow, record the start revision and acceptance contract before work. If the existing host offers an authorized supported session export, obtain it prospectively and run the established importer outside the agent scope. Capture only sanitized usage, tool lifecycle counts and local timing. Record a separately generated candidate hash, independent outcome and verification time. Keep ordinary task instructions separate. If a normal session provides no supported usage export, mark usage unavailable and keep its engineering outcome separate. No nested launch is needed merely to create a measurement.

One unresolved task is to sanitize canonical schema-validation errors that echo raw field names. An independent synthetic JSON probe used valid JSON grammar with an unsupported marker key; the CLI rejected it and echoed the key in its diagnostic. Add bounded safe schema diagnostics for invalid canonical records while preserving rejection, useful context and valid-input handling. This is distinct from the repaired malformed-syntax path. The next measurement would need separate authorization.

[Original failed baseline](BASELINE_RESULTS.md) · [MXC tool-accounting baseline](MXC_OFFLINE_BASELINE_RESULTS.md) · [MXC privacy baseline](PRIVACY_BASELINE_RESULTS.md)
