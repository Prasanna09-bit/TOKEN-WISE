# Optimization capability and evidence

Direct means the local component changes bytes it returns. Model visibility still requires a host handoff. The evidence refers to current behavior and tested inputs.

| Mechanism | Classification and stage | Control, overhead and evidence |
|---|---|---|
| Lite/core/full and rules | Advisory, prompt construction | Caller must load text and agent must follow it. Every loaded instruction adds input. Exact bytes and approved capture could measure effect. Frozen comparison unexecuted. |
| Lexical selection | Direct locally, candidate pre-input | Explicit task/root/budget yields snippets. Ranking and labels cost CPU and delivery bytes. Offline independent evidence retention demonstrated on scoped corpus. Model delivery and quality open. |
| Structural and compact retrieval | Direct locally, candidate pre-input | AST ranges, budgeted excerpts and provenance/manifest. Separate transport artifacts can add tokens if injected. Scoped validation exists, comparative superiority absent. |
| Severity filtering | Direct locally, tool result before potential delivery | Removes debug records only with configured opt-in and valid structured output. Validation and policy cost local time. No native model/tool route. |
| Cache/reuse | Indirect, after local read | Scoped version-matched buffer reuse. Current read/revalidation and hashing remain. Fewer emitted tokens require a separate host delivery policy. |
| Budget | Supporting, before delivery and during reporting | Byte caps govern context and recovery. Runtime benefit/overhead inputs are estimates or absent. No provider input/output ceiling or automatic request gating. |
| Recovery | Indirect, after deterministic failure | Adds authorized missing evidence and may re-deliver context. Independent scoped pass gain with extra bytes. Bounded offline path. |
| Advisory selection | Advisory, before strategy choice | Fixture history scores strategies. Fixed selection is returned separately. No automatic execution, repeatable superiority or reliable live history. |
| Trace measurement | Supporting, after completion | Imports reported usage and emits provenance-aware aggregates. Does not alter the completed request. |
| Native interception and redundant provider request suppression | Unimplemented | Target architecture and skill guidance cannot enforce this on an external agent. |

## Fundamental questions

| # | Answer | Evidence |
|---:|---|---|
| 1 | PARTIALLY VERIFIED. It constructs local input candidates. Native input control requires host cooperation. | [Context CLI](../../../packages/benchmark/src/context/cli.ts) |
| 2 | NOT IMPLEMENTED. No native tool hook is connected. | [Controlled runtime](../../../packages/benchmark/src/runtime/controlled.ts) and [target design](../../architecture.md) |
| 3 | PARTIALLY VERIFIED. Opt-in debug filtering transforms local records. Pre-consumption application needs a caller. | [Reference runtime](../../../packages/benchmark/src/runtime/runtime.ts) |
| 4 | NOT IMPLEMENTED. Budget status and warnings do not suppress external provider requests. | [Reference runtime](../../../packages/benchmark/src/runtime/runtime.ts) |
| 5 | PARTIALLY VERIFIED. Scoped lexical evidence recall is tested. General semantic necessity is unknown. | [Context qualification](../../qualification/CONTEXT_QUALIFICATION.md) |
| 6 | BLOCKED. Actual usage can be imported. Matched quality-preserving savings data are missing. | [C2 reconciliation](../../qualification/ACTUAL_TELEMETRY_RECONCILIATION.md) and [V2](../../qualification/V2_EXPLORATORY_EFFECTIVENESS_V1.md) |
| 7 | PARTIALLY VERIFIED. An independent expected result validates deterministic contracts. Arbitrary live outcomes remain open. | [Contracts](../../../packages/benchmark/src/quality/contracts.ts) |
| 8 | PARTIALLY VERIFIED. Fixture-origin advisory scores comparable records, while execution stays fixed. Reliable live history is unqualified. | [Policy](../../../packages/benchmark/src/learning/policy.ts) |
| 9 | UNVERIFIED for actual workloads. Observed fixture comparisons favored or tied lexical in important cases. | [Adaptive qualification](../../qualification/ADAPTIVE_QUALIFICATION.md) |
| 10 | VERIFIED as a boundary. Instructions, pre-input injection, interception and response control need host or agent cooperation. | [Integrations](../../integrations.md) and [runtime](../../../packages/benchmark/src/runtime/controlled.ts) |
| 11 | VERIFIED in scope. Packing, local ranking, deterministic checks, replay, accounting and explicit import operate independently. | [Implemented flow](ARCHITECTURE_AUDIT.md) |
| 12 | NOT IMPLEMENTED for the target native runtime, automatic adaptive actuation and continuous collection. | [Target architecture](../../architecture.md) and [telemetry CLI](../../../packages/benchmark/src/telemetry/cli.ts) |
| 13 | VERIFIED as an accounting risk. Instructions add input and recovery re-delivers bytes. Net actual direction is unmeasured. | [Footprint](INSTRUCTION_OVERHEAD_BASELINE.md) |
| 14 | PARTIALLY VERIFIED. Several complex routes lack advantage on the available offline corpus. Broad value remains unknown. | [Complexity](COMPONENT_COMPLEXITY_MATRIX.md) |
| 15 | UNVERIFIED as an effectiveness claim. Start with one enforceable lexical input boundary, independent validator and actual usage bridge. | [Alternatives](ARCHITECTURE_ALTERNATIVES.md) |
