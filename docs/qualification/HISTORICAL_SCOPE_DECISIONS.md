# Historical scope decisions

All proposals await owner approval. Historical statuses remain in force. The [traceability matrix](PHASE_0_TO_6_TRACEABILITY.md) retains the original requirements, and the [debt register](VERIFICATION_DEBT_REGISTER.md) retains VD-009 and VD-010.

| Capability and criterion area | Current evidence and missing work | Relevance and proposed release scope | Consequence if approved |
|---|---|---|---|
| Phase 3 / 3.5 runtime interception | Registered local reads and explicit import; no native interception | Defer. External hooks introduce a host permission boundary and adapter maintenance. | No automatic coverage of tool calls or native agent context. |
| Phase 4 indexing durability | Authorized in-memory representation; no durable index | Defer. Persistence adds invalidation and sensitive data retention. | Rebuild per process. |
| Phase 6 durable decision history | Bounded in-memory history; no persistence | Defer. Storage requires retention and access controls. | No audit continuity across restarts. |
| Phase 4 dependency analysis | Bounded structural extraction; incomplete dependency resolution | Limit to supported lexical and structural inputs. Broader resolution would add parsers and filesystem scope. | Context packs cannot claim a complete dependency graph. |
| Phase 6 AC21 rollback | Checked in-memory snapshot and current authorization; persistent rollback absent | Keep experimental. Durable rollback needs authenticated storage and project isolation. | No persistent rollback guarantee. |
| Phase 3.5 AC18 and 3.5D AC04 runtime overhead | Grouped timings; individual authorization, memory and other costs unresolved | Report measured grouped timings. Fine-grained instrumentation has maintenance and perturbation costs. | No component-level break-even claim. |
| Phase 3.5D AC17 and 3.5E AC20 live correlation | Scoped synthetic fixtures; real end-to-end correlation unverified | Keep qualification blocked on live evidence. Real events require privacy and provenance checks. | Local inspect remains useful while actual integration stays open. |
| Phase 5 AC11 task sufficiency | Deterministic fixture evidence; arbitrary task adequacy unavailable | Keep independently testable contracts. General validation requires task-specific evidence and an external corpus. | No general task correctness or context sufficiency guarantee. |

The retained records and the Phase 0 audit commit document a baseline but do not contain the original enumerated Phase 0 and 3.5A requirement lists. Supply those original prompts to resolve VD-010.
