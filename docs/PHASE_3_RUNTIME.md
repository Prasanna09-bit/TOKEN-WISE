# Phase 3 controlled optimization runtime

The starting commit is 285ef18 on phase-2-telemetry. Its upstream tracking reference matches the local commit after the repository owner published the branch. The local origin/main reference points to the Phase 1 commit. Use the Phase 2 branch as the stacked pull request base unless GitHub shows it has been merged.

## Reproduce

~~~powershell
pnpm.cmd run benchmark:build
node tools/tokenwise.mjs runtime doctor
node tools/tokenwise.mjs runtime config show
node tools/tokenwise.mjs runtime simulate benchmarks/runtime/example.json
pnpm.cmd run benchmark:test
~~~

Use runtime config validate FILE for a policy.config.v1 JSON object and runtime evaluate FILE for a runtime.operation.v1 JSON object. Evaluate uses observe mode and no cache state. Simulate takes an explicit policy and structured records. Cache statistics and budget state are scoped to the simulation or to a ReferenceRuntime instance. The CLI has no persistent cache or decision history.

## Scope and outcomes

Observe returns every original record. Conservative mode can reuse an in-memory copy of a registered, content-hash-verified immutable fixture snapshot when the supplied estimated benefit exceeds overhead. Balanced mode additionally allows explicit filtering of debug records before returning the result. Data, warnings and errors retain their original ordering and content. Filtered operations use a separate path from cache reuse. Unknown tools and mismatched snapshot versions bypass optimization. No command runner is registered.

The synthetic experiment uses net estimates of -10, 0 and +10 tokens. Negative and zero cases bypass. Positive cases exercise opt-in debug filtering and snapshot reuse. These inputs are assumed test values. Output record counts and cache hits do not measure billed savings.

The runtime uses the existing provenance schema for soft budget accounting and emits synthetic processing observations compatible with the Phase 2 canonical importer. Retry evidence is supplied by the reference caller. A warning never triggers automatic replay. Context, local execution and publication boundaries belong to the caller. Input and output schemas validate data and temporary strategy state stays in the runtime instance. No host blocks or agent configurations are installed.

## Acceptance and follow-up

Phase 3 is partial. The controlled policy, risk and uncertainty checks, bounded versioned cache, optional filtering, budget state, CLI simulation, regression tests and basic telemetry mapping exist. Native adapters, genuine operation interception, runtime fallback execution, richer policy context and cost modeling, per-operation budget integration, evidence-driven retry tracking, historic decision lookup, concurrency stress and benchmark-run linking remain open. The simulation reports synthetic behavior only. Phase 4 has not begun.

The intended development branch is feat/phase-3-optimization-runtime. This session could not lock the branch ref or index, so reviewed edits remain in the working tree. Start the development branch at 285ef18 before committing the Phase 3 files.
