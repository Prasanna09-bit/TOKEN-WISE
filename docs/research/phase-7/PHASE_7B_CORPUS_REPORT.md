# Phase 7B corpus preparation

The subsequent [qualification report](PHASE_7B_CLOSURE_REPORT.md) records the methodological review, custody checks and draft PR. The [implementation handoff](PHASE_7C_IMPLEMENTATION_HANDOFF.md) specifies the controlled launch conditions. The observations below describe initial preparation.

The local Windows checkout of `feat/phase-7-bounded-lexical-delivery` and its GitHub branch both started at `1570fed791f2463243e9da39c5330b2d7f8f833e`. The expected main baseline `f77cc52abb2ca9b8c3ce113a5e31b5d291e0c96a` is an ancestor. The only unrelated working-tree item was the untracked `$cleanDir/` directory, which was preserved. The four published Phase 7A documents were read from that checkout. The branch Actions listing was empty at preflight. The workflow is configured for main pushes and pull requests targeting main.

| Fixture | Development | Candidate held-out |
| --- | ---: | ---: |
| Quay access | 2 | 4 |
| Kiln CLI | 2 | 4 |
| Orchard dispatch | 3 | 3 |
| Lumen library | 2 | 4 |
| Ferry handbook | 3 | 3 |
| Total | 12 | 18 |

The [population manifest](corpus/population.json) lists tasks, file fingerprints, limits and the salted oracle commitment. Each project has two easy, two medium and two hard tasks. The corpus includes path collisions, aliased configuration, precedence over null and false or zero, distributed dependencies, scoped absence, negative instructions and late evidence in a Unicode CRLF document. No strategy was run to select or discard cases.

The 18 candidates have complete scalar outcome recipes and exact range records. Static validation used complete source files and a draft envelope. Independent identity review, an approved information boundary and the formal freeze remain pending. The current scoring specifications are logically separate from selection and share the corpus author. See the [provenance](CORPUS_PROVENANCE.md), [custody](ORACLE_CUSTODY_REPORT.md) and [validation](CORPUS_VALIDATION_REPORT.md) reports.

The approved future gates remain all 18 held-out identity deliveries within the shared ceiling, at least 15 of 18 baseline outcomes passing with one or more per project, at least 30% aggregate complete delivered-byte reduction, 100% critical evidence preservation, zero lost baseline passes, zero unauthorized reads, zero oracle leakage, complete attempt accounting, deterministic reproducibility and measured preparation overhead. These gates remain unevaluated.

Restricted activity counts for preparation were zero experimental model requests, new authentication operations, external inference expenditure, new dependencies, production changes, frozen artifact modifications, held-out treatment executions, adaptive activations and subsequent phase executions. VD-001 remains blocked, VD-007 and VD-008 remain partial, and the C3, V2, F1 and historical intermittent failure limitations carry forward.
