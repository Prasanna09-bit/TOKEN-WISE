# Frozen telemetry repair baseline closure

**The original repair experiment is closed as unsuccessful.** Neither measured run delivered the frozen repair. The original failed baseline, the MXC run, their telemetry summaries, and the separate verified ordinary repair remain distinct. No model run, retry, infrastructure change, or optimizer was initiated for this review.

## Evidence and causality

The recorded launch procedure extracted the exact delimited task from the frozen specification and passed it as the positional prompt with the disposable workspace as the CLI working directory. The checked prompt text had SHA-256 `11ceb7f2539e825f1c608a5da0372dd265b8ba2fc066b2c0719dbf0be2368517` for the local extracted text. The JSONL has no user-message echo to independently confirm the exact provider-visible prompt. None of the four command terminals records a working directory field. The specified working directory is therefore verified at the launcher level only.

The frozen task explicitly instructs the agent to fix the importer and add regressions. It forbids network use, unrelated edits and Git publication by the agent. The later instruction to preserve a failed launch without relaunch applies to the supervisor. There is no identified stopping instruction before implementation. The previously qualified MXC profile permits workspace writes. There was no observed write attempt to establish whether the measured agent could actually edit source in that turn, and there was no reported denied command. No claim about the agent's internal interpretation is supported.

The sanitized trace has 28 records. The four supported command terminals, all exit zero, occurred at records 6, 10, 14 and 25, followed by turn completion at record 28. Command markers show inspection on the first three and build/test markers on the last two, with overlap on the third. No write marker was observed in those commands. Markers are classifications of the recorded command text and are not proof of side effects. The independent workspace comparison found no candidate source or test changes and the targeted acceptance test still failed. The observable stopping point is before implementation. **Why the agent stopped is unknown.** A mistaken completion judgment or incomplete follow-through is plausible, with no evidence to choose between them. No measured-run correction or further baseline is justified for this already repaired defect.

## Resource observations

| Failed baseline | Reported input | Reported output | Cached input subset | Reasoning output subset | Inferred total | Local CLI wall time | Verified successes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 53,673 | 326 | 49,785 | 8 | 53,999 | 19.952 s | 0 |
| Disposable MXC | 113,547 | 1,136 | 104,973 | 17 | 114,683 | 63.880 s | 0 |

The MXC run consumed reported usage and completed command activity without producing an accepted change. This is a candidate failure mode to measure on a different task. The evidence does not identify removable work, per-command tokens, avoidable provider requests, or what a completion intervention would cost. Cached and reasoning counts are already subsets. Bytes or tokens per verified success are undefined for both baselines. The environments differ, so differences in totals do not establish causality or savings. A future matched observation could track independently verified completion against full attempt usage and time, including failed attempts. No completion guard or other optimization is qualified here.

## One next ordinary development task

Fix canonical telemetry parse-error redaction in `tokenwise inspect`. A synthetic malformed canonical JSON file caused the current CLI to exit one and echo part of the synthetic input in stderr. This is separate from the completion-only tool repair. Limit the change to canonical JSON and JSONL parse diagnostics and tests. Accept valid inputs as before, retain nonzero exit status for malformed input, include safe JSONL line context where applicable, and verify that a synthetic marker appears in neither stderr nor stdout. Do not pass raw parser fragments through CLI errors. A future measured run would require separate authorization.

[Original measured failure](BASELINE_RESULTS.md) · [MXC measured failure](MXC_OFFLINE_BASELINE_RESULTS.md) · [Independent ordinary repair](TELEMETRY_REPAIR.md)
