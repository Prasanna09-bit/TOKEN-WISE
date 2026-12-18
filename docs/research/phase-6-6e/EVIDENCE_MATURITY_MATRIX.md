# Evidence maturity and hard gates

Levels are cumulative for the claim scoped in each row: 0 concept, 1 implemented, 2 verified local correctness, 3 controlled offline benefit, 4 qualified authorized live model-input actuation, 5 measured provider token benefit with independent quality, 6 independent replication.

| Candidate | Level | Qualified scope and independent quality requirement |
|---|---:|---|
| H1 schema-bound filter | 3 | Net serialized byte benefit on one synthetic schema with exact fixture checks. Model answer must independently preserve diagnostics, decision and ordered evidence. |
| H2 minimal instruction | 1 | Frozen candidate texts and verified fingerprints. Behavioral correctness unverified. Apply hidden task tests, diagnostics, authorized action checks and regression criteria in unchanged A/B/C ablation. |
| H3 bounded lexical | 3 | Fixed lexical retains required evidence in 12/12 held-out at 900 bytes, median 479 bytes, and has 5/6 quality passes in separate fixtures. Require unseen cross-file facts, provenance and tests. |
| H4 exact dedup | 0 | Elision policy unqualified. Require exact output semantics, source multiplicity, identity/ranges and scoped evidence. |
| H5 dependency-aware retrieval | 2 | Structural implementation works locally, with 9/12 held-out vs lexical 12/12. Require independent dependency facts and correct behavior against fixed lexical. |
| H6 adaptive selection | 2 | Deterministic advisory path exercised. It matched fixed lexical (9/16, 2 unavailable and 2,848 bytes each). Require independently scored quality across comparable tasks and strategy attribution. |
| H7 cache and redundant operations | 2 | Local correctness and freshness verified in scope, with compulsory reads and verification. Require exact current authorized values and no skipped side effects. No repeatable performance advantage. |

Compact retrieval retained 11/12 at 900 bytes and had 3/6 quality passes against lexical 5/6 in separate fixtures. Recovery raised the compact quality result to 4/6 at 91 added bytes in that replay. These are separate scope-specific results. Telemetry import has actual reconciliation within scope but does not actuate optimization. No optimization reaches levels 4–6.

## Live hard gates

| Mandatory gate | Current finding |
|---|---|
| Supported authorized delivery | Generic application-owned request construction is documented, but no authorized live TokenWise host is qualified. H2 has an initial-input design only; H3 needs host-owned context. H4–H7 lack qualified actuation. |
| Security and hidden oracle separation | All candidates blocked for live execution. C3 nested sandbox initialization failed and V2 protected-read isolation failed. H1's narrower no-tools host concept still needs its own boundary checks. |
| Independent quality | H1/H3 have offline oracles only; H2/H4–H7 have no separately qualified live evaluator. Require owner-controlled expectations inaccessible to provider and candidate. |
| Actual usage and all-attempt accounting | Actual telemetry supports prior scoped observation, while matched request attribution, failed request usage and cost remain unqualified for the proposed path. |
| Resources and treatment isolation | H1 can be dry-run using existing offline artifacts; H3 has scoped offline comparators. H2 has a frozen design, H4 is design only, and H5–H7 have deterministic baselines but no approved live comparison. Model snapshot/access, isolated runtime, and quotas remain unresolved. |
| Explicit owner authorization | None for F0 or F1 in this phase. All candidates are blocked for live execution regardless of ranking. |

[F0](PHASE_6_6F_EXPERIMENT_PROTOCOL.md) is ready for owner review as a deterministic readiness check. Its execution authorization and its exit criteria are separate from F1 readiness.
