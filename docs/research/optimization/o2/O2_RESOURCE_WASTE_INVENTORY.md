# O2 resource waste inventory

Evidence was admitted from the public O1 baseline before calculation. Each path, exact Git blob, population, unit and permitted use is recorded in the machine-readable register. No private telemetry or oracle was accessed.

| ID | Source | Workload and population | Provenance and unit | Attribution and savings use |
| --- | --- | --- | --- | --- |
| T | [docs/qualification/ACTUAL_TELEMETRY_RECONCILIATION.md](../../../../docs/qualification/ACTUAL_TELEMETRY_RECONCILIATION.md) | Codex smoke turn (1) | MEASURED · provider-reported tokens | Overall input and output only. no qualified savings estimate. No component attribution or savings comparator |
| I | [docs/research/phase-6-6a/INSTRUCTION_OVERHEAD_BASELINE.md](../../../../docs/research/phase-6-6a/INSTRUCTION_OVERHEAD_BASELINE.md) | Static profile packs (3) | MEASURED and ESTIMATED · LF-normalized bytes and heuristic tokens | Artifact footprint. no qualified savings estimate. No complete comparable request or matched quality |
| R | [docs/qualification/RUNTIME_QUALIFICATION.md](../../../../docs/qualification/RUNTIME_QUALIFICATION.md) | Controlled runtime (6) | DETERMINISTIC OFFLINE and SYNTHETIC · runtime milliseconds and bytes | Cache path rereads and decodes. no qualified savings estimate. No reliable incremental latency benefit |
| L | [docs/qualification/CONTEXT_QUALIFICATION.md](../../../../docs/qualification/CONTEXT_QUALIFICATION.md) | Context fixture qualification (12) | DETERMINISTIC OFFLINE and SYNTHETIC · delivered bytes and evidence counts | Evidence retention on the recorded fixture scope. no qualified savings estimate. No real-agent outcomes |
| Q | [docs/PHASE_5_QUALITY_VERIFICATION.md](../../../../docs/PHASE_5_QUALITY_VERIFICATION.md) | Quality and recovery fixtures (6) | DETERMINISTIC OFFLINE and SYNTHETIC · delivered bytes and verified outcomes | Recovery trade-off. no qualified savings estimate. No actual rework or provider usage |
| A | [docs/PHASE_6_ADAPTIVE_LEARNING.md](../../../../docs/PHASE_6_ADAPTIVE_LEARNING.md) | Adaptive versus fixed advisory (16) | DETERMINISTIC OFFLINE and SYNTHETIC · delivered bytes and verified outcomes | No incremental advisory gain on this workload. no qualified savings estimate. No operational activation claim |
| D | [docs/research/phase-6-6e/metric-reconciliation.json](../../../../docs/research/phase-6-6e/metric-reconciliation.json) | Registered structured output (20) | DETERMINISTIC OFFLINE and SYNTHETIC · complete delivered bytes and local milliseconds | Declared removable records and required metadata. historical offline only. Scoped retrospective estimate only; one producer, eight eligible cases |
| F | [docs/research/phase-6-6f0/PHASE_6_6F0_FINAL_REPORT.md](../../../../docs/research/phase-6-6f0/PHASE_6_6F0_FINAL_REPORT.md) | Complete mock request pairs (4) | DETERMINISTIC OFFLINE and SYNTHETIC · complete serialized request bytes | Required wire notice and bypass. historical offline only. Scoped retrospective estimate only; no transmission |
| P7C | [docs/research/phase-7/phase7c-development-ledger.jsonl](../../../../docs/research/phase-7/phase7c-development-ledger.jsonl) | Phase 7 development (12) | DETERMINISTIC OFFLINE and SYNTHETIC · complete wire bytes and deterministic outcomes | Identity and treatment counters. no qualified savings estimate. Development only |
| P7D | [docs/research/phase-7/phase7d-primary.jsonl](../../../../docs/research/phase-7/phase7d-primary.jsonl) | Phase 7 exploratory evaluation (18) | DETERMINISTIC OFFLINE and SYNTHETIC · wire bytes, source bytes read, outcomes and local milliseconds | Delivery, failed attempts, metadata and revalidation. no qualified savings estimate. Small synthetic projects and no provider attribution |
| O1 | [docs/research/optimization/o1/o1-feasibility.json](../../../../docs/research/optimization/o1/o1-feasibility.json) | O1 static screen (12) | INFERRED · counterfactual complete envelope bytes | Whitespace ceiling and consumer eligibility. analytical bound only. No optimized deliveries or actual savings |

## Resource accounting and attribution

The objective is resource consumption per verified success, reported separately by unit. A delivered envelope overlaps source content and metadata. The token total already includes cache and reasoning subsets. Neither tool events nor turn counts establish model-request counts. Bytes, tokens, time and prices are never pooled.

| Consumption category | Evidence status | Observation and attribution |
| --- | --- | --- |
| System and developer instructions | Partially quantified | Static Lite/Core/Full pack sizes of 1,580/28,723/54,283 bytes. Causal provider input contribution unavailable. |
| User task instructions | Not observable separately | Phase 7 has task metadata embedded in the wire. The actual turn provides no decomposition. |
| Repeated conversation history | Not observable | No input decomposition or verified receiver state. |
| Source-file context | Quantified offline | Phase 7D selected source bytes A/B/C 12385/7313/9258. These bytes are included in the wire. |
| Structured tool responses | Quantified offline | D and F capture complete serialized host outputs. Required diagnostics and notices are quality-preserving overhead. |
| Unstructured tool responses | Not observable separately | No authorized measured real delivery breakdown. |
| Repeated file reads | Quantified offline | Each Phase 7D arm read 24,770 bytes. The second pass authenticates freshness under the current contract. |
| Repeated tool executions | Not observable for real workloads | No observed equivalent repeated external operations. Existing reuse still performs authorized reads. |
| Tool-result metadata and escaping | Partially quantified | Phase 7D wire minus selected raw source A/B/C 11225/8026/8111 bytes. Residual combines metadata, escaping and framing. |
| Model-generated output | Partially quantified | Five provider-reported tokens on one verified smoke turn. |
| Reasoning consumption | Partially quantified | Zero reported reasoning tokens on that turn, within output. |
| Failed attempts | Quantified offline | Non-passing Phase 7D deliveries consumed A/B/C 0/14508/5994 bytes. These belong to the fixed comparisons and do not measure preventable real-agent retries. |
| Recovery and rework | Partially quantified | Earlier fixture studies record recovery bytes and deterministic outcomes. Real-agent rework is unavailable. |
| Context reconstruction | Not observable | No verified receiver state or provider reconstruction visibility. |
| Optimization and verification overhead | Partially quantified | D separates 134 extra wire metadata bytes and reports local timing. Phase 7 reports offline preparation and evaluation phases. Provider latency and billed cost are unavailable. |

The sanitized Codex reconciliation records one completed provider-backed turn with 12,615 input and five output tokens. Its 9,600 cached tokens are included in input. Subtraction yields 3,015 uncached input and addition yields 12,620 inferred total. Cache price, actual billed cost, model identity, request count, per-component input, and end-to-end duration are unavailable. The historical failed launch supplied no usage. No observed cache usage is attributed to TOKEN-WISE or classified as removable.

The 18-task Phase 7D comparison reconfirmed A/B/C wire totals 23610/15339/17369, passes 18/2/11, critical retention 42/30/31 of 42, and lost identity passes 0/16/7. B and C reduced complete bytes by 35.03% and 26.43%, while bytes per verified success rose to 7,669.50 and 1,579.00 from 1,311.67. Arm B remains rejected as primary and C remains comparator-only. The separate twelve-task development ledger reconfirmed 16972/10442/12391 bytes, passes 12/5/10 and critical retention 19/16/16 of 19. No workload pooling or reruns occurred.

O1 was a counterfactual ceiling of 804/16,972 complete bytes (594 raw whitespace plus 210 escape expansion, or 4.74%) against a 10% gate, with zero of twelve exact-source deliveries eligible and zero primary attempts. Controlled read_json already removes insignificant grammar whitespace through compact serialization. Historical context checks measured evidence retrieval, and fixed lexical and adaptive advisory matched on the earlier fixture. Neither establishes current provider savings.

## Control and avoidability

Known optional records are contract-removable only in the original registered filtering case, where the transformation already exists. No newly proven residual block was found. Apparent repetition is insufficient: omission requires equivalent content, a fresh source, current authorization, verified receiver state, side-effect equivalence and proven quality. Required warnings, exact ranges, verification and freshness reads remain necessary. Static profile footprint is potentially avoidable only after quality qualification. Actual input is unattributable by semantic component, and external provider caching and context management behavior remain unknown.

Observable provider totals can be measured but neither controlled nor decomposed here. A cooperating host controls its own inputs (A) and tool results (B), and the runtime can enforce registered read operations (C). Advisory instructions (D) cannot enforce external behavior. Arbitrary request interception needs unavailable authority (E). Unknown control is F. Only published sanitized artifacts were inspected. No price estimates or token conversions were used for opportunity selection.

[Machine-readable register and measurements](o2-opportunity-assessment.json)
