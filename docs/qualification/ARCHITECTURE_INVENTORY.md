# Architecture inventory

Baseline 643e0e9. All code studied under the qualified local, single-trusted-process boundary.

| Component | Interface and source | Dependencies and responsibility | State, verification and limit |
|---|---|---|---|
| Behavioral skill | SKILL.md and profiles, rule files and standalone tools/tokenwise.mjs | Host loads instructions; zero dependencies for original CLI commands | Implemented guidance. Legacy CLI checks reproduced. Host compliance and measured savings are unqualified. |
| Benchmark orchestration | packages/benchmark/src/cli/main.ts and runners/fixtureRunner.ts | Zod schemas, fixture registry, controlled replay and validators | Offline replay and report generation exercised. Live adapter path explicitly rejects live execution. |
| Shared reports | reporters/reportGenerator.ts, offlineEvaluation.ts and statistics/aggregator.ts | Shared run schema, aggregation, quality and usage provenance | Used by fixture replay, context and quality. Adaptive result uses its own family output. |
| Usage accounting | usage/normalizer.ts, schemas/usage.ts and provenance.ts | Normalizes supported reported and synthetic usage; tracks null and provenance | Local test fields verified, broad provider completeness unqualified. Conflicting duplicate defect fixed in this audit. |
| Telemetry and profiling | telemetry/cli.ts, trace.ts, codex.ts and profile.ts | Canonical sessions and documented Codex JSONL subset; uses normalization and pricing | Synthetic smoke test reproduced. Real authorized trace, continuous observation and native interception absent from verified scope. |
| Runtime policy and controlled executor | runtime/runtime.ts and controlled.ts | Explicit project authorization, bounded reads, local memory cache, policy and cooperative deadlines | Implemented and exercised in controlled fixtures. No native global interception. |
| Pricing and runtime correlation | runtime/pricing.ts and reporters/accounting.ts | Exact hypothetical tariff calculation, telemetry and validated benchmark output | Local synthetic cost and measured file operations verified separately. Actual billing unverified. |
| Performance qualification | runtime/qualification.ts | Shared controlled and direct read contracts | 720 measured reads reproduced. No repeatable cache advantage established. |
| Context index, retrieval and recovery | context/index.ts, retrieval.ts, compact.ts and cli.ts | TypeScript AST, bounded reads, path guards, content fingerprint and pack validator | In-memory and explicitly scoped. Persistent index, full dependency binding and authenticated recovery tokens absent. |
| Quality engine | quality/contracts.ts, engine.ts and validators/qualityValidators.ts | Deterministic executor, independent expectations, recover and validate | Local task and recovery fixtures verified. Real model executor and general task sufficiency oracle absent. |
| Adaptive advisory | learning/policy.ts and runners/adaptiveFixtures.ts | Quality outcomes, versioned provenance, bounded history and Wilson interval | Experimental advice only. Persisted rollback and automatic adaptive control absent. |
| Security and CI | security/guards.ts, docs/SECURITY_MODEL.md and .github/workflows/validate.yml | Local path checks and cross-platform workflow configuration | Tests cover documented cases. Windows symlink test skipped; remote jobs and hostile-filesystem isolation unverified. |

External dependencies are TypeScript and Zod for the workspace, Node and pnpm for build, and Node types for development. No SQLite store, vector database, agent interception or mandatory network service is active. Configured workflow triggers apply to main pushes and main-targeted PRs, so development branch publication alone would not establish CI success.

## Dependency map

~~~mermaid
flowchart TD
  CLI["Standalone and compiled CLI"] --> Bench["Benchmark orchestration"]
  CLI --> Runtime["Controlled runtime"]
  CLI --> Context["Context retrieval and recovery"]
  CLI --> Trace["Telemetry import and profiler"]
  Bench --> Quality["Independent output and evidence validation"]
  Bench --> Report["Shared reporting and aggregation"]
  Bench --> Adaptive["Advisory evaluation"]
  Adaptive --> Quality
  Quality --> Context
  Context --> Guards
  Runtime --> Guards["Path and authorization contracts"]
  Trace --> Accounting["Usage normalization and pricing"]
  Accounting --> Report
  Quality --> Report
~~~

The context engine shares security helpers and the authorized-source contract with the controlled runtime. It does not execute through the runtime's file-operation dispatcher. Real-agent trace validity affects accounting and any future live benchmark or adaptive profile. The authorization boundary affects both retrieval and recovery. Benchmark denominators and independence affect comparisons and therefore learning recommendations.
