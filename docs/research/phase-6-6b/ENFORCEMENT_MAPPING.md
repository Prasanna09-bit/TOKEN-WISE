# Advisory guidance and possible enforcement

| Intent and sources | Candidate deterministic enforcement | Required boundary and evidence |
|---|---|---|
| CORRECTNESS and scope (CODE-6/11/12, SC-STOP-4, OUT-11) | Immutable permission envelope, candidate diff limits, independent outcome checks | Trusted host must own scope and oracle. Existing offline contracts protect fixtures. Keep explicit quality instructions until parity is verified. |
| Authorization and failure truth (TR-12, DEL-8, ERR-7, RES-11) | Host authorization at every read/recover, schema-preserving error records | Agent instructions cannot enforce ACL or sandbox. Current trusted reader controls only its own calls. |
| Context budget and relevance (CR-1/2/7/8/9/11, CODE-2/4) | Authorized bounded lexical lookup, explicit pins and escalating retrieval when evidence missing | Host-owned pre-input surface. Local pack is implemented and has scoped evidence. External delivery unqualified. |
| Output filtering (CR-5/6, TR-3/4/5) | Typed field selection with required warning/error validation and fallback | Mediated result boundary. Scoped structural filtering demonstrated. No native interception. |
| Duplicate context / stable state (CR-3/4/10, CACHE-1–6, MEM-4/6/8) | Content and scope identity, invalidation, secure reread before reuse where necessary | Host owns cache, identity and delivery. Existing rereads reduce latency advantage. |
| Recovery and stopping (ERR-1/3/5, SC-STOP, SC-CONTINUE) | Attempt/byte budget, hard stop on verification failure or lost authorization, explicit escalation | Actual process/deadline supervision and trusted checker. Offline recovery is bounded and increases delivery. |
| Planning, delegation, tool geometry (DEL-1–8, TR-1/2/7/8/10) | Tool eligibility, scoped delegation contract, argument schema and prioritized calls | Needs authorized host hooks or agent cooperation. Avoid mirroring already enforced owner controls unless verified useful. |
| Response quality (OUT-1–11, SKILL validation) | Host schema and deterministic assertions where practical, blinded review for residual claims | Task-specific oracle outside workspace. Strict brevity cannot replace semantic validation. |
| Adaptive recommendation | Compare fixed lexical against eligible treatment and record reasons | Existing deterministic history and advisory only. Actual measured outcomes and actuation boundary need separate approval. |

The [classification matrix](RULE_CLASSIFICATION_MATRIX.md) and CSV assign one recommended disposition per unit. Current active profiles and runtime settings remain untouched.
