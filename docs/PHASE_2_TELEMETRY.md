# Phase 2 telemetry and profiler

The local profiler accepts explicitly selected canonical JSON or JSONL files. It reconstructs sessions, correlates requests, and shares the Phase 1 usage normalizer. The lightweight CLI loads the compiled TypeScript module only for telemetry commands. Existing benchmark tests and telemetry tests run in the same CI job.

## Run locally

~~~powershell
pnpm.cmd run benchmark:build
node tools/tokenwise.mjs inspect benchmarks/telemetry/example.jsonl
node tools/tokenwise.mjs inspect benchmarks/telemetry/example.jsonl --format json
node tools/tokenwise.mjs telemetry import benchmarks/telemetry/example.jsonl
node tools/tokenwise.mjs telemetry sessions
node tools/tokenwise.mjs telemetry export example
node tools/tokenwise.mjs stats
node tools/tokenwise.mjs telemetry delete example
node tools/tokenwise.mjs doctor
~~~

The trace fixture is synthetic. It contains 100 input tokens and 30 output tokens, including 40 cached and 12 reasoning tokens respectively. The reported total is 130. A 900-token context snapshot is independent of usage. Cost and task outcome are unavailable.

## Formats and accounting

A JSON file is an array of events or a telemetry.import.v1 envelope. JSONL contains one telemetry.event.v1 event per line. All formats have a 4 MiB input limit. See the example for field names. Use opaque IDs and supply only approved metrics. The strict schema rejects raw prompts, tool arguments, arbitrary tool response bodies and unsupported fields.

Identical event duplicates are collapsed. Conflicting duplicates and mixed origins in one session are rejected. Events are ordered by timestamp, sequence and ID. Provider-compatible token counts use the canonical generic usage envelope. Final usage supersedes incremental samples for that request. An incomplete request without usage leaves session totals unavailable. Missing prices and partial costs produce unavailable cost. The profiler reports source-event IDs alongside metrics. Lower-level request latency, estimated tariffs and multi-request benchmark correlation remain pending.

The profiler flags repeated read fingerprints, large responses, explicit retries, observed failures, context pressure and instruction overhead. Findings express hypotheses or observations. They are never summed into estimated savings. An explicit task outcome is required to claim success.

## Privacy and storage

Inspection reads an explicit file and prints a report. Import stores schema-validated session metadata under the ignored tmp/tokenwise-telemetry directory in the current folder. Conflicting IDs are rejected. Export writes canonical JSON to standard output. Delete removes one explicitly named session. Tokens, text and identifiers in a supplied trace are the caller's responsibility. Avoid identifying strings in opaque metadata fields. Protection against a concurrent local filesystem attacker is outside this implementation.

Supported observation is offline import. No agent configuration, prompt, tool output or behavior is changed. Native Codex, Claude Code and OpenCode intake and a real trace smoke test remain open. Codex documents a JSONL execution stream, but this work did not verify a version-pinned real capture or enough timestamp semantics to support it safely.

## Verification and publishing

The Phase 1 baseline passed all 11 benchmark tests. Phase 2 acceptance is partial. Canonical import, session reconstruction, summary statistics, local persistence and CLI reports are implemented. Native import, real trace validation, broad benchmark-to-profiler integration, performance qualification and remote CI remain open. Branch creation was denied by the read-only Git metadata policy and the shell could not resolve github.com. Review and publish the working-tree edits from a write-enabled session on feat/phase-2-profiler-telemetry. Phase 3 remains pending authorization.

## Acceptance status

| Criterion | Status | Evidence |
|---|---|---|
| AC01 | Passed | Phase 1 baseline tests and repository validation |
| AC02 | Passed | Legacy CLI tests pass with one pre-existing Windows symlink skip |
| AC03 | Passed | Versioned event, import, session, report and finding contracts |
| AC04 | Passed | JSON and JSONL round-trip coverage |
| AC05 | Blocked | No verified native trace capture |
| AC06 | Passed | Out-of-order sorting, duplicates and missing requests tested |
| AC07 | Partial | Inclusive categories and final summaries tested. Broader stream shapes remain open. |
| AC08 | Passed | Provenance and origin are independent |
| AC09 | Passed | Session, resource, status and evidence summaries |
| AC10 | Partial | Six detectors with limitations. Duplicate context remains open. |
| AC11 | Passed | Findings report evidence without aggregating speculative savings |
| AC12 | Partial | Reported cost and missing data supported. Pricing tables remain open. |
| AC13 | Passed | Explicit context and boundary-based elapsed time |
| AC14 | Partial | Explicit overhead markers supported. Comparable baseline attribution remains open. |
| AC15 | Passed | Explicit import, metadata persistence, export and removal tested |
| AC16 | Passed | Offline inspection leaves agent behavior untouched |
| AC17 | Passed | CLI entry points exercised by the fixture and tests |
| AC18 | Passed | Schema-validated JSON and Markdown rendering |
| AC19 | Partial | Shared normalizer and regression suite. Run-to-session links remain open. |
| AC20 | Partial | Strict schema, duplicate rejection and bounded file loading. Wider adversarial coverage remains open. |
| AC21 | Passed | Local benchmark, telemetry and legacy suites executed |
| AC22 | Passed | Available commands and limitations recorded |
| AC23 | Passed | Synthetic origin is explicit and no savings are claimed |
| AC24 | Blocked | Protected Git index |
| AC25 | Blocked | GitHub DNS unavailable from this shell |
| AC26 | Blocked | Requires published development branch and GitHub access |

See the later [Codex trace adapter report](PHASE_3_5B_CODEX_IMPORT.md) for the supported inspection format and remaining real-trace verification.
