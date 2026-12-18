# Hypothesis comparison

Scores are ordinal research-priority judgments, with 0 absent or adverse, 1 weak or unresolved, 2 credible in limited scope, and 3 strong relative to current candidates. Live gates are external to this score. Unknown savings or compatibility earns limited credit, never a forecast.

| Column | What it measures |
|---|---|
| Evidence E | Existing comparative evidence and strength of reproducible baseline |
| Boundary B | Enforceability, documented integration feasibility and security qualification burden |
| Benefit N | Evidence for net benefit after overhead in the available unit |
| Quality Q | Existing independent validation and preservation risk |
| Transfer G | Generalization potential and relevance across tasks |
| Cost C | Experimental cost, implementation/maintenance burden and reuse |
| Test T | Measurement integrity, falsifiability and relevance to the optimization mission |

| Candidate | E / B / N / Q / G / C / T | Rationale in column order |
|---|---|---|
| H1 | 3/3/2/3/2/3/3 | Frozen replay with net-wire accounting; one owned pre-submit boundary with a narrow contract; 148 bytes in scope, offset by notice/time; exact separate oracle; one producer and uncertain frequency; reuse filter and recording sink; exact paired payload accounting with model usage and quality gates. |
| H2 | 1/2/1/1/2/3/3 | Verified instruction footprints only; initial injection is documented, subsequent behavior uncontrolled; overhead could move into turns; behavioral regression untested; applies across tasks with native prompt overlap; frozen ablation assets; clean paired design if isolation and usage reconcile. |
| H3 | 3/3/2/2/3/2/3 | Strong fixed comparator; owned context assembly; measurable local byte benefit, live recovery unknown; misses can silently omit necessary cross-file evidence; broad authorized-context scope; existing retrieval reused but more corpus/host work; paired full/native comparator and exact evaluation possible. |
| H4 | 0/2/1/1/2/2/2 | No scoped comparative evidence; host could own approved identical slices; metadata may erase gain; source/repetition loss unresolved; appears reusable; can reuse hashing but identity semantics and validator add work; falsifiable once duplicates are defined. |
| H5 | 2/2/0/1/1/1/2 | Deterministic structural results; owned context path; loses held-out to fixed lexical; misses and graph expansion risk; language/dependency coverage limits; added parsing and maintenance; testable on paired cross-file facts. |
| H6 | 2/1/0/1/2/0/3 | Advisory comparison exists; live selector not qualified; matched fixed lexical; class errors and oracle leakage; potentially broad after evidence; costly multi-arm longitudinal validation; clear comparison to strongest fixed strategy. |
| H7 | 2/3/0/1/1/1/2 | Verified local integrity; owned read boundary; no repeatable gain; freshness and authorization race risks; workload-specific; read verification and invalidation add maintenance; testable only with a new falsifiable mechanism. |

Sensitivity uses weighted means on the same ordinal scale. Base E/B/N/Q/G/C/T weights are 20/20/15/15/10/10/10. Transfer-heavy weights are 15/10/10/15/35/5/10, and low-complexity weights are 15/15/10/10/10/30/10. Equal uses one per criterion.

| Weight set | Ranked weighted means |
|---|---|
| balanced | H1 2.75 · H3 2.60 · H2 1.70 · H7 1.55 · H5 1.35 · H4 1.30 · H6 1.25 |
| qualityAndGeneralization | H3 2.70 · H1 2.55 · H2 1.75 · H6 1.55 · H4 1.45 · H7 1.35 · H5 1.25 |
| lowComplexity | H1 2.80 · H3 2.50 · H2 2.05 · H4 1.50 · H7 1.45 · H5 1.30 · H6 1.05 |
| equal | H1 2.71 · H3 2.57 · H2 1.86 · H4 1.43 · H7 1.43 · H5 1.29 · H6 1.29 |

The top ranking is sensitive to emphasizing transfer breadth. H3 can lead under that priority, so prefer H1 for the current smallest attributable experiment, and retain H3 as the only fallback. Scores do not establish probabilities, token savings or security readiness. See [machine-readable decision](decision.json).
