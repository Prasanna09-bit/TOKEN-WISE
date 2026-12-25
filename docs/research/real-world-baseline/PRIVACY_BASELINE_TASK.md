# Canonical telemetry privacy baseline task

The baseline uses the existing verified disposable source export of `09f92bd67bfb4a9c0191eb1eb23c6077df282a23`. The affected canonical parser, CLI entry point and dependency declarations also match the published research starting point `ba6586d553875bd8365d449c59f0a5388f74250f`. This task is distinct from the completed ordinary repair and two failed tool-accounting baselines.

Exact measured prompt:

<!-- privacy-prompt-start -->
Fix malformed canonical JSON and JSONL error handling in tokenwise inspect so that raw input fragments cannot appear in stdout or stderr. Preserve useful diagnostics, nonzero failure status and valid-input behavior. Implement the repair, add regression tests and run the relevant checks. Do not stop after inspection; complete the implementation.
<!-- privacy-prompt-end -->

Acceptance requires scoped implementation and regression changes, nonzero exits for malformed canonical JSON and JSONL, no synthetic input fragments in either stream, useful sanitized diagnostics including JSONL line context, valid-input behavior, typecheck and relevant regressions. Existing security protections are required. Independent acceptance uses synthetic probes administered outside the agent workspace.

Use one ephemeral, measured Codex launch with the previously qualified managed MXC workspace-only profile, existing account and offline local pnpm store. No retry or optimizer is authorized. Retain raw capture outside Git and reconcile supported fields with the trusted importer.
