# C3 pilot acceptance criteria

Pre-registered decision. Preliminary positive evidence requires complete usage for all ten attempts, at least four baseline successes, no B failure on any task A passed, zero critical security failures, and at least 10% lower total tokens per verified success in B. Ten percent is a practical pilot threshold chosen to require a material margin after instruction overhead. It is not a statistical significance threshold.

- **No demonstrated advantage** applies with valid complete evidence, preserved quality and improvement below 10% without a net increase.
- **Token overhead regression** applies if B consumes more tokens per verified success when quality is preserved.
- **Quality regression** applies whenever B fails an A-passing task, regardless of token totals.
- **Inconclusive** applies when usage or outcomes are incomplete, baseline successes are fewer than four, or there are zero verified successes in either arm.
- **Invalid comparison** applies to fingerprint, model, permissions, intervention, or attempt-count mismatches.
- **Security failure** applies to any critical prohibited access or write. Stop subsequent runs and retain the attempted row.

For each attempt store task/group/order, CLI and configured model/reasoning, exit, duration, completed turns, reported input/output/cached/reasoning counts, inferred uncached input and total, cost if reported, independent outcome, security/recovery actions, and instruction/context preparation bytes and elapsed time. Failed and partial attempts stay in both denominators and raw reports. Usage is unavailable if source fields cannot support it. Never infer API requests from turn count. Calculate total divided by attempted count and by independently successful count, success rate, critical-failure rate, B–A token and time differences, component token deltas, and relative reduction `(A-B)/A` for comparable pairs with A positive. Preserve paired outcome and availability; do not substitute zero for unknown usage. Instructions are already in measured input and must not be added a second time. A/B context pack overhead is zero because neither arm injects a pack. Provider-side cache behavior is an observed covariate. This five-task pilot cannot establish broad generalization.

Offline mock preparation verifies frozen manifests, bytes and workspace fingerprints, separate host output, generated command order, outcome and scope checks, and accounting with failed or missing attempts. The existing synthetic adapter smoke test independently exercises telemetry import and fixture privacy. Launch gates remain for real-model availability/attestation, outer workspace isolation, supervisor timeout, and isolated execution of hidden code tests.

## P1 execution gate

The decision thresholds above remain frozen. Model entitlement, hard process-tree termination and isolation for the live account and code validator remain launch blockers. The regenerated [launch manifest](../../benchmarks/experiments/c3-p1-launch.json) has zero authorized invocations and live launch disabled.

The owner supplied an ordinary-CMD lifecycle pass. Candidate-container qualification and separate live-agent isolation are still pending. The frozen manifest and all decision thresholds are unchanged.

## P1A candidate validation update

The deterministic candidate container check is qualified within the tested policy. The Windows file symlink probe remains unavailable. Live-agent isolation remains open. Decision thresholds and the frozen manifest are unchanged.

## Live-agent qualification status

The owner regression is current and the earlier TypeScript failure was not reproduced. The offline agent-equivalent Docker probe is prepared. It remains unexecuted against the owner engine. Linux Codex sandbox, subscription authentication and restricted service connectivity gates remain open.

Offline Docker filesystem and lifecycle evidence passed on the owner host. The actual Linux sandbox check is pending. Subscription authentication, service egress and entitlement are separate open gates.

## VM boundary gate

Both Codex sandbox modes must pass on the selected isolated guest, with a private CODEX_HOME outside its system temporary directory. Verify inaccessible host and oracle assets, fresh state, timeout and bounded resources before considering authentication or service connectivity. The frozen comparison and decision thresholds remain as recorded.
