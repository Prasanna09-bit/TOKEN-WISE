# Existing implementation feasibility

Decision B: minimal bounded research-harness corrections required; no production engine change justified. Static audit of exported baseline; owner regression and historical integrity verification complete; new research harness qualification pending. Independent corpus custody and evaluator availability are unresolved prerequisites, not assumed available.

## Source inventory

| Source (under packages/benchmark/src) | Findings |
|---|---|
| quality/engine.ts, `assessQuality` | Actual fixed lexical arm: lowercases ASCII `[a-z0-9_$]+`, any shared term per line, ±2 lines, first 20 unique line indices/file, joins selected lines with LF into one text per file, greedily admits whole candidate in index path order. No relevance score or path/symbol boost. `full` includes all files then rejects if over budget. Budget measures JSON array of path/text only, not task or ranges. Authorization callback defaults true, checked around indexing and per lexical read, not per index read. Exceptions propagate. |
| runners/contextCorpus.ts, `runContextCorpus` | Separate lexical implementation: splits LF, ±2/20 lines, groups contiguous blocks, greedy JSON row budget, substring evidence anchors. Corpus schema max 8 projects, 24 files/project; historical runner not fair full-envelope comparison. |
| context/index.ts, `indexRepository`, `readResource` | Eligible TS/JS variants, Markdown/JSON; excludes dot names, dependency/build/temp/vendor, credential/secret names and key/lock patterns. Defaults 256 files, 32 KiB/file, 1 MiB total, depth 8, 5 s, 8192 scan cap. Stable ordinal path order. UTF-8 strict, NUL rejection, bounded fd read with stat/realpath checks. Hash raw bytes; project ID hashes real root; generation hashes config/parser/entries. Index records skips rather than rejecting incomplete admission. TS AST symbols/imports only for parseable JS/TS. |
| context/retrieval.ts, `rank`, `current`, `pack`, `recover` | NOT pure lexical arm: exact symbol score 100, import 45, one-hop neighbor 15, pins 1000, path overlap ×8 + source overlap ×2; optional granular declarations/prose; stable score/path/start/end, max 256 candidates. Pack uses JSON payload budget up to 256 KiB, skips stale nonpinned candidates, overlap omissions; recovery reference checksum not authorization. `current` checks project, index membership and fingerprint. Do not use rank/pack/recover for H3. |
| context/compact.ts | Compact representation and source validation reusable as design reference, not treatment; structural ranking and recovery excluded. |
| security/guards.ts | Safe relative paths, symlink checks, canonical containment, bounded JSON/text, owned temp roots and cleanup. Not OS isolation or complete race/hardlink defense. |
| quality/contracts.ts, validators/qualityValidators.ts | Strict scalar output contract, unique JSON field/source-line extraction, exact expected-output validator, four statuses. No general cross-file reasoning. |
| runners/qualityFixtures.ts, runners/adaptiveFixtures.ts, learning/policy.ts | Existing deterministic fixtures and accounting; adaptive advisory runner uses history and recovery alternatives, excluded from experiment. |
| reporters/offlineEvaluation.ts, schemas/benchmark.ts, reporters/accounting.ts, usage/overhead.ts | Reuse provenance, run IDs, quality/status and accounting conventions; add research-local complete-envelope records rather than alter shared schemas. |

## Limitations and disposition

| Limitation | Classification / rationale |
|---|---|
| Same-name symbols, aliases, indirect references, cross-file dependencies | Acceptable within scope as explicit negative cases; do not add structural expansion. |
| Negation, warnings, error handling, distributed evidence beyond ±2 lines or first 20 | Acceptable within scope as quality failure cases, not silent exclusions. |
| Configuration JSON fragmented by selection | Acceptable within scope; existing executor may reject incomplete JSON. |
| No path/symbol boost, no IDF, path-order bias | Acceptable fixed B behavior; C is distinct whole-file comparator. |
| Disjoint lines joined without source ranges, LF normalization | Requires minimal correction in research adapter: preserve exact spans and original bytes, same selected line indices. |
| Baseline/treatment accounting excludes task and metadata | Requires minimal correction: shared serializer and full envelope cap. |
| Index denylist not explicit allowlist; silent skips; default authorization true | Requires minimal correction: admitted-only immutable root, manifest check, explicit grant, reject incomplete/stale index, read audit. |
| Symlink/junction/hardlink and concurrent mutation | Requires minimal correction for synthetic trusted roots; hostile concurrent filesystem isolation requires future research. |
| Scalar executor cannot prove multi-file reasoning | Requires minimal correction for path-aware declarative contracts where valid; otherwise unavailable. Blocks claims of general task quality. |
| Oracle custody and independent authors | Blocks held-out execution until approved custody/authoring arrangement; not evidence that unavailable permanently. |
| Provider usage, real AI quality, adaptive benefit | Future research, not Phase 7. |

## Minimum proposed delta (not implemented)

1. Research-only adapter exposing existing lexical line selection with contiguous exact ranges, no ranking change; reuse index/current and existing algorithm. One small module plus parity tests for CRLF, disjoint ranges, caps and tie order. Avoid production refactor by keeping adapter local; parity drift is maintenance risk.
2. Shared admission/serializer/attempt ledger for A/B/C; reuse guards, provenance and status conventions. One bounded harness module; tests for identity overflow, metadata cap, rejected attempts, stale/unauthorized sentinel and deterministic hashes. C whole-file overlap is a small comparator function, no framework.
3. Independent range checker and scalar/declarative evaluator adapter; reuse exact output validator. Separate oracle input/custody; mutation tests and path-conflict tests. Avoid broad reasoning executor; mark unavailable where invalid.
4. Corpus manifest and freeze procedure; reuse historical SHA-256 and fixture patterns. No new dependencies, production changes, recovery or adaptation. Proposed scope roughly three research modules plus tests and data; exact size to be reviewed in 7C, not committed now.

Historical reports: Phase 4.5/5 lexical 12/12 held-out evidence at 900 bytes, median 479 bytes; Phase 5 lexical 5/6 deterministic outcomes; Phase 6 lexical/advisory 9 passes each among 16 held-out, two unavailable, 2848 bytes, full baseline exceeded caps. These are historical, not new Phase 7 measurements. They motivate H3 but cannot establish 30% fair identity reduction. Existing context tests cover refresh, stale/cross-project recovery, caps, compact source verification and prose fallback; quality tests cover scalar validation, recovery budget and revocation; learning tests cover history and advisory eligibility. No direct complete-envelope lexical parity or independent range-oracle suite established. Do not run historical held-out benchmark commands during 7A.

## Reconciled disposition

Technical feasibility Decision B accepted for planning, not effectiveness. Owner Windows regression and historical integrity verification are complete as reported in the final report. No production architecture changes authorized. Phase 7B: corpus preparation, independent oracle specification, custody arrangement and population freeze preparation. Phase 7C: minimal lexical adapter, shared admission and serialization, complete accounting, comparator and evaluator implementation. Phase 7D: frozen comparative evaluation. Phase 7E: security and reproducibility qualification. Phase 7F: final decision. Each stage requires separate authorization; none has been initiated.

Independent scoring logic means evaluation logic separate from selection; held-out evaluation means tasks withheld from development; independent corpus authorship means authors separate from selector developers; independent replication means a separate team reproduces the experiment. None implies the others. Independent authorship and replication are not established. Oracle custody is a Phase 7B prerequisite. Application-level authorization does not establish OS isolation. The proposed supervised deadline remains conditional on actual enforcement capability; do not reopen historical live-agent isolation investigation.
