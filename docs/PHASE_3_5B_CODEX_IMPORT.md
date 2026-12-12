# Phase 3.5B Codex trace compatibility

## Baseline and source format

The checkout started from Phase 2 commit 285ef18 with existing Phase 3 and 3.5 edits. The baseline passed 24 benchmark, telemetry and runtime tests, plus eight legacy CLI tests with one existing Windows symlink skip.

The installed Codex CLI reported 0.177.3 and its exec help exposed --json. The adapter targets the documented, unversioned stdout stream produced by codex exec --json. The internal compatibility label codex-exec-jsonl-v1 identifies TokenWise's mapping, not an upstream release or a stream version negotiated with Codex.

- [Codex non-interactive mode](https://developers.openai.com/codex/noninteractive)
- [Codex exec event source](https://github.com/openai/codex/blob/main/codex-rs/exec/src/exec_events.rs)
- [Codex SDK event types](https://github.com/openai/codex/blob/main/sdk/typescript/src/events.ts)

## Inspect an existing trace

~~~powershell
pnpm.cmd run benchmark:build
node tools/tokenwise.mjs inspect path/to/existing.jsonl --adapter codex --format json
node tools/tokenwise.mjs inspect benchmarks/telemetry/codex-exec.synthetic.jsonl --adapter codex --synthetic --format json
~~~

The native CLI path is read-only and requires an explicit file. It reports source record, imported event, unsupported record and duplicate counts. Canonical CLI commands retain their existing behavior. There is no support for rollout files, app-server streams, concatenated threads or continuous collection.

The adapter correlates final usage to observed turn boundaries. A turn can contain multiple model requests, so report request counts remain unavailable. Within a completed turn, the cached input and reasoning output counts are subsets of input and output. Total tokens are inferred from input plus output. Equal usage in distinct turns is counted separately. An identical terminal that appears again without an intervening turn start is ignored, and a conflicting terminal is rejected. Incremental and cumulative native snapshots are outside the supported exec format. Missing turn usage keeps session totals unavailable rather than counting only the turns with data.

The adapter maps command and MCP item boundaries and errors where available. Its tool count is based on observed tool starts from those categories. Unknown records are counted without forwarding their content. Timestamp, session duration, context occupancy, provider costs and task outcome remain unavailable. Even complete turns do not establish a thread completion.

## Privacy and verification

Files must be regular UTF-8 files within 4 MiB and 10,000 nonblank records. The importer selects only supported metadata, uses a hashed thread pseudonym, generates local event and turn identifiers, and avoids echoing failed records. Commands, arguments, prompts, agent text, raw errors and tool outputs never enter the exported report. Source files still contain their original data and should be treated as sensitive. Hashes are pseudonyms and support correlation. This field allowlist cannot establish that all possible future input formats or output fields are safe.

The synthetic end-to-end fixture imports two completed turns and reports 260 total tokens, 90 cached tokens and 24 reasoning tokens. It also tests identical duplicate suppression, malformed and unsupported inputs, missing usage, truncation, file bounds and sensitive payload exclusion. A real trace smoke test is blocked because no existing Codex exec output was authorized or available. No new model calls were made.

| Criterion | Status |
|---|---|
| AC01 | Passed locally |
| AC02 | Documented Codex exec JSONL subset implemented |
| AC03 | Verified against upstream docs and event types. Installed CLI verified via version and help. Real capture remains unverified. |
| AC04–AC08 | Passed in synthetic regression tests |
| AC09 | Blocked, no authorized real trace available |
| AC10 | Passed, format and limitations documented |
| AC11 | Blocked where local Git metadata or network access is denied |

After the change, 28 benchmark, telemetry and runtime tests passed. Phase 4 was not started.
