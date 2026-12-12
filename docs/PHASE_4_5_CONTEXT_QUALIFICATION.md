# Phase 4.5 context intelligence qualification

**Verdict: NOT READY FOR PHASE 5.** Compact packs, granular fallback and independent validation now work locally. Qualification still lacks a distinct held-out corpus and integration into the main benchmark runner. The simple bounded lexical-snippet baseline remains smaller on four tasks where the compact pack preserves evidence.

## Baseline and changes

The starting branch was feat/phase-4-context-intelligence at 616cf52, with uncommitted Phase 4 work. That work was preserved. The baseline used the already installed compiler and passed 37 benchmark, runtime, telemetry and context tests, eight legacy CLI tests with the existing Windows symlink skip, and 17 repository checks.

The compact format separates snippets, source paths, numeric lookup IDs and an instruction from the runtime manifest. The manifest contains the project and index generation, checksummed recovery geometry, ranking reasons, pins and omission status. IDs are local to one artifact. No persistent reference store or narrower authorization mechanism was introduced. Source verification rebuilds the authorized index and checks its generation and exact source ranges, including omitted references. The checksum detects unintended changes and is not an authorization credential.

The independent validator recomputes serialized sizes, verifies the byte budget, checks schema, unique IDs, pinned delivery, reference checksums, range lengths and manifest consistency. When an explicit root is supplied it also compares delivered text with current source. Structural validation cannot prove retrieval completeness.

Optional lexical candidates can now select complete enclosing declarations and bounded documentation paragraphs before falling back to an eligible full file. This generalizes the active-query fix without task labels in ranking. Existing one-hop import heuristics and same-file overlap handling are preserved. Cross-file duplicates remain separate because they may have different contextual roles. Known budget, overlap and coverage omissions retain refs; candidates outside the bounded ranked set require authorized re-indexing and re-querying.

## Controlled evidence and representation overhead

The benchmark contains five specified queries in one four-file fixture project. It compares full context, full-file lexical, bounded lexical snippets, structural, legacy budgeted and compact budgeted retrieval. Evidence recall uses independent substrings and precision counts relevant files. At 900 bytes:

| Query | Lexical files bytes | Lexical snippets bytes | Legacy bytes and recall | Compact bytes and recall | Manifest bytes | Total artifact bytes |
|---|---:|---:|---|---|---:|---:|
| requireSession Session | 1460 | 285 | 787 / 1 of 2 | 467 / 2 of 2 | 2122 | 2716 |
| Worker | 1251 | 143 | 705 / 1 of 1 | 221 / 1 of 1 | 649 | 996 |
| inactive | 1377 | 205 | 207 / 0 of 1 | 299 / 1 of 1 | 669 | 1094 |
| keyboard | 1927 | 1295 | 207 / 0 of 1 | 141 / 0 of 1 | 675 | 942 |
| active | 1460 | 288 | 711 / 1 of 2 | 383 / 2 of 2 | 1167 | 1677 |

Four of five compact deliveries were smaller than lexical files with all required evidence and one smaller delivery lacked required evidence. Zero mandatory-budget conflicts occurred in this fixture table, while the dedicated pin test verifies explicit conflict. The keyboard case still loses its evidence at 900 bytes. A complete indexed paragraph exceeds the granular fallback ceiling, leaving an oversized whole-file candidate. Model-facing reduction does not imply total artifact reduction. The JSON includes source bytes, protocol instruction bytes, manifest bytes and total artifact bytes. Per-field serialization attribution and recovery request timing remain open. Queries and ranking reasons are not persisted by the engine.

## Reproduce and verify

~~~powershell
node packages/benchmark/node_modules/typescript/bin/tsc -p packages/benchmark/tsconfig.json
node --test packages/benchmark/dist/tests/*.test.js
node --test tests/tokenwise.test.mjs
node tools/tokenwise.mjs validate . --repo
node tools/tokenwise.mjs context benchmark
node tools/tokenwise.mjs context compact packages/benchmark/src/context --query validateCompact --budget 8000
~~~

Save the compact command's pack property as a JSON file under the current working directory. Use context validate FILE for structural validation and context validate FILE --root PATH for source verification. For recovery, pass the selected manifest row's full reference to context recover PATH --reference REF.

Final benchmark, telemetry, runtime and context suite passed 38 tests with zero failures or skips. The CLI structural and source verification smoke test passed. The package manifest and lockfile were unchanged by Phase 4.5. Fresh offline installation remains unverified after the prior metadata fetch failure. No actual model tokens or billing were measured.

## Acceptance status

| Criterion | Status | Evidence |
|---|---|---|
| AC01 | Passed | Baseline executed |
| AC02 | Partial | Source, protocol, manifest and total measured; individual manifest fields not broken out |
| AC03 | Passed | Versioned compact delivery |
| AC04 | Passed | Bounded manifest and scoped recovery |
| AC05 | Passed | Complete matching declarations and paragraphs |
| AC06 | Passed | Active retrieval preserves both expected findings at 900 bytes |
| AC07 | Passed | Pin conflict test |
| AC08 | Passed | Answers used only in benchmark |
| AC09 | Partial | Existing bounded heuristics retained; aliases and re-exports unresolved |
| AC10 | Passed | One-hop expansion |
| AC11 | Partial | Same-file coverage retained; cross-file dedup deferred |
| AC12 | Passed | Known planner omissions reference current ranges |
| AC13 | Passed | Authorized current scope and version checks |
| AC14 | Passed | Standalone structural and optional source validator |
| AC15 | Passed | Duplicate, budget and generation rejection tests |
| AC16 | Partial | Five tasks, one project, below target |
| AC17 | Blocked | No independent held-out split |
| AC18 | Passed | Additional bounded lexical snippet baseline |
| AC19 | Passed | Substring recall and file precision |
| AC20 | Passed | Delivered and total bytes separate |
| AC21 | Passed | Evidence misses retained |
| AC22 | Partial | Existing context benchmark extended; main runner bridge remains open |
| AC23 | Passed | Existing suites passed |
| AC24 | Passed | Local regression suite |
| AC25 | Blocked | Fresh offline dependency mirror metadata unavailable |
| AC26 | Passed | JSON benchmark and Markdown report |
| AC27 | Passed | Byte evidence only |
| AC28 | Passed | Scope and gaps documented |
| AC29 | Blocked | Managed Git index permissions |
| AC30 | Passed | Phase 5 and later work untouched |

The milestone modifies context retrieval, compact representation and validation, CLI, benchmark and context tests. Existing Phase 4 work remains part of the uncommitted worktree. Publish that work together only after reviewing the combined diff or separating it in an environment with Git write access.
