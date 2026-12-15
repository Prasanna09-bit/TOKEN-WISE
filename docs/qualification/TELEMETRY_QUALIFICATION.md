# Stage 2 telemetry and accounting qualification

Canonical imports were exercised through the existing test suites for ordering and session reconstruction, malformed and oversized data, conflicts and duplicates, incomplete turns, unknown fields, privacy filtering, and preservation of missing values. Tests also exercise normalized final and incremental usage, source origin, and explicit schema errors. The supported Codex adapter treats a turn as a turn. Model request count and latency remain unavailable without evidence.

## Independent synthetic reconciliation

The committed JSONL has two distinct turn starts and three terminal usage records. The repeated terminal after the first turn counts once. Each accepted turn reports 100 input and 30 output tokens, of which 45 input tokens are cached and 12 output tokens are reasoning. The independently recomputed session amounts are 200 input, 60 output, 90 cached, 24 reasoning and 260 total. The command output is checked against these sums. The trace is synthetic and raw marker strings must stay out of the report.

The synthetic accounting fixture has 42 input, 10 cached and 58 output tokens. Its sample tariff is USD 1 per million uncached input, USD 0.5 per million cached input and USD 2 per million output. Thus (32 × 1 + 10 × 0.5 + 58 × 2) / 1,000,000 equals USD 0.000153 per attempt. Two verified successes yield USD 0.000306 summed cost and USD 0.000153 per success. Failed-attempt inclusion and unavailable or zero-success denominators are separately covered by tests. The independently computed tariff is hypothetical. Provider/model mismatches and missing applicable rates leave estimates unavailable. Actual provider billing and mixed-tariff live reconciliation remain open.

The accounting runner tests protect run/session/model-fixture linkage, operation identity, validation and correlation across runtime and profiler reports. Existing quality reports retain each recovery attempt and its validation result. There is no single published live-trace chain spanning all runtime decisions, usage and recovery.

## Real Codex dependency

Installed CLI 0.177.3 was inspected locally. The [official non-interactive interface](https://developers.openai.com/codex/noninteractive) documents the exec JSONL stream, including turn and usage events. No authorized real trace was processed in this milestone. VD-001 and VD-002 stay blocked.

For Stage 3, prefer an explicitly authorized existing capture. If none exists, the following is a capture proposal only. Running it sends a model request and can consume subscription allowance or incur charges. Obtain separate owner approval and use a non-sensitive test directory.

~~~powershell
New-Item -ItemType Directory -Force tmp | Out-Null
codex.cmd exec --json --sandbox read-only "Reply with the number 7 and do not use tools." | Set-Content -Encoding utf8 tmp/codex-authorized-trace.jsonl
node tools/tokenwise.mjs inspect tmp/codex-authorized-trace.jsonl --adapter codex --format json
~~~

Compare input and output totals and their cached and reasoning subsets against source turn summaries. Preserve unsupported and missing fields, avoid conflating turn and request counts, and keep the raw file local and untracked. Record the actual Codex version and authorization scope. Use independently scored paired model tasks for the separate quality-and-usage claim.

## C2 preflight update

C2 rechecked installed Codex 0.177.3 and the local adapter. No real capture exists. See [reconciliation status](ACTUAL_TELEMETRY_RECONCILIATION.md).

## C2 execution result

The one authorized CLI invocation exited 1 with Windows OS error 5 during app-server initialization. No actual telemetry was emitted. VD-002 remains blocked.

## C2 actual capture closure

Codex CLI 0.177.3 JSONL imported as real telemetry. Input 12,615, output 5, cached input 9,600, reasoning output 0, derived total 12,620. All comparable fields agreed and the reviewed export passed privacy checks. See [reconciliation](ACTUAL_TELEMETRY_RECONCILIATION.md).
