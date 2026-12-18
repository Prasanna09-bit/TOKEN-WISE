# Implemented architecture and boundaries

The system can produce smaller input candidates and measure usage afterward. The missing link is an authorized host that reliably routes those candidates into model input and records comparable outcomes. The legacy skill and toolkit are genuinely implemented. The broader architecture in [architecture.md](../../architecture.md) specifies target integrations. The benchmark package adds executable local components to the legacy toolkit.

```mermaid
flowchart LR
  S["Skill and profile packer"] --> H["Caller chooses input"]
  C["Context tools and controlled runtime"] --> H
  T["Explicit trace import"] --> R["Usage and quality reports"]
```

```mermaid
flowchart LR
  F["Task registry and fixtures"] --> X["Deterministic runner"]
  X --> V["Host-held oracle"]
  X --> A["Synthetic accounting"]
  V --> R["Paired reports"]
  A --> R
```

```mermaid
sequenceDiagram
  participant O as Authorized owner
  participant C as Codex CLI
  participant T as TokenWise adapter
  participant R as Sanitized profiler
  O->>C: Historical separately approved smoke command
  C-->>O: Completed JSONL on disk
  O->>T: Explicit file inspection
  T->>R: Canonical events
```

```mermaid
flowchart LR
  P["Proposed native agent hook"] --> G["Authorized pre-input gateway"]
  G --> M["Model and tool loop"]
  M --> V["Independent quality and usage"]
  V --> A["Proposed evidence-driven policy"]
  A --> G
```

The last diagram is a target. Native interception, provider request suppression, automatic policy action and a qualified live evaluation host are outside current scope. Candidate validation has a separate offline boundary.

| Source surface | Inputs and outputs | Ownership, dependencies, and failure |
|---|---|---|
| [Legacy CLI](../../../tools/tokenwise.mjs), [skill](../../../SKILL.md), rules and profiles | Local Markdown to bundles, footprint estimates, validation and usage-log comparisons | Host chooses delivery. Node built-ins, no npm runtime dependencies for this tool. Invalid profiles or absent rule files fail. Bundles add model text if injected. |
| [CLI](../../../packages/benchmark/src/cli/main.ts), [fixture runner](../../../packages/benchmark/src/runners/fixtureRunner.ts), task registry, schemas, reporters, statistics | Task/experiment JSON and controlled fixtures to measured local timing, synthetic usage and comparison reports | Host owns source registry and workspaces. Zod validates; fixtures select bounded behaviors. Live and unknown adapters fail. Copy/hash/validate costs are host work. |
| [Trace](../../../packages/benchmark/src/telemetry/trace.ts), [Codex adapter](../../../packages/benchmark/src/telemetry/codex.ts), [profiler CLI](../../../packages/benchmark/src/telemetry/cli.ts), [usage normalization](../../../packages/benchmark/src/usage/normalizer.ts) | Explicit traces to canonical events, inferred sets and usage reports | Owner authorizes source; canonical persistence is local and separate from Codex inspection. Parser rejects malformed/conflicting data, filters payloads and counts unsupported items. Processing is after execution. |
| [Controlled runtime](../../../packages/benchmark/src/runtime/controlled.ts), [reference policy](../../../packages/benchmark/src/runtime/runtime.ts), pricing and runtime qualification | Authorized text/JSON read and structured records to optional transformed records, timing, policy and budget observations | Trusted embedding host supplies permission callback. 4096-byte reads, 32 in-flight operations, scoped cache. Cooperative deadlines, portable file checks and original-output fallback. No native result interception. |
| [Index](../../../packages/benchmark/src/context/index.ts), [rank and pack](../../../packages/benchmark/src/context/retrieval.ts), [compact pack](../../../packages/benchmark/src/context/compact.ts) | Explicit project root/query/pins and byte limit to snippets, provenance ranges and recoverable references | TypeScript AST, lexical terms, Zod guards. Host owns authorized root. Stale fingerprints rejected; failed non-pins may be skipped. File count/bytes/depth bounds. Files are re-read and serialized during delivery. Caller decides what enters a model. |
| [Quality engine](../../../packages/benchmark/src/quality/engine.ts), [contracts](../../../packages/benchmark/src/quality/contracts.ts), [fixture validators](../../../packages/benchmark/src/validators/qualityValidators.ts) | Task contract, authorized content and separate expected values to independent fixture outcomes | Trusted scorer owns oracle. Missing/ambiguous evidence or exhausted budget stops recovery. Extra attempts re-deliver context; no model request or mutating replay. |
| [Advisory policy](../../../packages/benchmark/src/learning/policy.ts), [adaptive runner](../../../packages/benchmark/src/runners/adaptiveFixtures.ts) | Scoped outcomes and task features to fixed selection, optional recommendation and snapshot | In-memory bounded records, fixture-origin only for scoring. Sample and pass-rate gates and Wilson score. Snapshot checksum detects corruption. No live policy actuation or signed durable history. |
| [Guards](../../../packages/benchmark/src/security/guards.ts), [supervisor](../../../tools/qualification/c3-supervisor.mjs), [CI](../../../.github/workflows/validate.yml) | Host path validation, mock execution evidence, deterministic CI | Filesystem checks and mocks depend on host permissions. Docker checks qualify only tested candidate boundaries. The actual C3 launch path is disabled. CI uses pinned pnpm plus a frozen lockfile, Node 24 and Windows/Ubuntu jobs. |

This architecture supports experiments on controlled inputs. A minimal effectiveness architecture is one authorized host-owned input boundary, a fixed lexical selector or one bounded transformation, a stable baseline, actual usage import and task-specific independent checking. Keep the policy fixed through the first comparative measurement. See [capability answers](OPTIMIZATION_CAPABILITY_MATRIX.md) and [evidence limits](EVIDENCE_AND_LIMITATIONS.md).
