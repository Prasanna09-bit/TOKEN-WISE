# Phase 4 context intelligence

## Outcome and foundation

The offline context engine can index an explicit local root, extract JavaScript and TypeScript declarations, rank candidates, deliver byte-budgeted source ranges and recover current authorized ranges. Phase 4 is partial. Phase 5 should remain gated on broader evidence retention, validation, and benchmark integration.

The clean starting branch was feat/phase-4-context-intelligence at 616cf52, matching its local upstream reference. Baseline verification passed 35 benchmark, telemetry and runtime tests. The legacy CLI passed eight tests with the existing Windows symlink skip. Existing telemetry and accounting code was preserved.

## Implementation and trust contract

The index stores paths, content hashes, bounded AST ranges, diagnostics and relative import specifiers in process memory. It does not run source code or read unrelated roots. The parser imports the existing locked TypeScript dependency as an application dependency, with no added package or upgraded version. It parses source without creating a compiler program or resolving external packages. The parser handles supported named declarations and exported variables. It reports syntax failures as counts and uses lexical fallback. Relative import neighbors are one-hop heuristics rather than verified symbol binding.

Index updates reread and hash eligible files. Previous compatible metadata can be supplied to indexRepository to avoid reparsing content at the same path. Added, deleted, and changed files are discovered on each scan. Renames are a remove-and-add operation. The CLI builds a fresh index on each invocation. No query or source storage is created by the index.

Default limits are 256 files, 32 KiB per file, 1 MiB indexed bytes, directory depth 8 and a cooperative 5-second scan cap. There is no work queue. Dot-prefixed directories and files, dependency and build directories, common credential names, keys, links, unsupported extensions and oversized files are dropped. API callers can add bounded literal path exclusions. Gitignore pattern interpretation is outside the supported subset. Filename exclusions cannot establish that eligible content is free of secrets.

Ranking uses exact symbol names, file-path words, literal source words, and one-hop relative imports with fixed weights and deterministic tie breaks. Context packs use complete AST declaration boundaries or entire eligible files. Already covered ranges are omitted, and partially overlapping ranges are deferred with a recovery reference. The budget counts the compact UTF-8 delivered object including provenance and references. The outer CLI diagnostics and pretty printing are separate. Pins are resolved before optional candidates, with explicit conflict if pinned content exceeds capacity. Token usage remains unavailable.

Recovery references are project-scoped checked encodings of path, fingerprint and range. A checksum detects accidental edits. It is not a signature. Recovery still requires an explicitly selected root, eligible current index membership, bounded secure file access and a matching fingerprint. The caller is trusted to authorize the root and any narrower access scope. Portable file checks cannot isolate a hostile concurrent filesystem actor. Indexed text and emitted snippets remain untrusted data.

## Offline evidence and efficiency

The fixture compares four representations over three hand-authored queries. Recall counts independently specified evidence substrings. File precision is the fraction of selected files in an independent relevance set, with no selection reported as unavailable. Evidence recall is not agent task success.

| Query | Full bytes | Lexical bytes | Structural bytes | Budgeted bytes at 1800 | Budgeted recall |
|---|---:|---:|---:|---:|---:|
| requireSession Session | 4636 | 1460 | 400 | 1792 | 2/2 |
| Worker | 4636 | 1251 | 79 | 705 | 1/1 |
| active | 4636 | 1460 | 1460 | 711 | 1/2 |

All unbudgeted baselines preserved expected evidence. At 400 bytes, the fixed pack and recovery overhead prevented any evidence from fitting. At 900 bytes only Worker achieved full recall. For the authentication query the 1800-byte pack exceeded lexical retrieval by 332 bytes, despite smaller structural source. The active query still missed a condition at the highest tested budget because lexical fallback retrieved a full file that did not fit. These are retained as negative results. No billed token or money savings are inferred. An unchanged refresh reparsed zero of four files. Timing fields are emitted in JSON and vary by machine.

## Reproduce

~~~powershell
pnpm.cmd run benchmark:build
node tools/tokenwise.mjs context status .
node tools/tokenwise.mjs context query . --query indexRepository
node tools/tokenwise.mjs context pack . --query indexRepository --budget 10000
node tools/tokenwise.mjs context benchmark
pnpm.cmd run benchmark:test
node --test tests/tokenwise.test.mjs
node tools/tokenwise.mjs validate . --repo
~~~

Use context recover PATH --reference REF with a reference from a delivered segment or omission. Select a root small enough to fit the bounded scan. Use context index PATH to see skipped counts and parser diagnostics.

## Acceptance status

| Criterion | Status | Evidence |
|---|---|---|
| AC01 | Passed | Baseline executed |
| AC02 | Passed | Explicit local root and path checks |
| AC03 | Passed | Supported exclusions tested and documented |
| AC04 | Passed | Bounded scan, source reads and in-memory index |
| AC05 | Passed | Refresh, replacement and rename-as-add/delete tested |
| AC06 | Passed | Rechecked fingerprints and stale recovery |
| AC07 | Passed | TypeScript AST extractor |
| AC08 | Passed | Diagnostic counts and lexical fallback |
| AC09 | Partial | Static specifiers and heuristic neighbors, no verified graph |
| AC10 | Passed | One-hop bounded expansion |
| AC11 | Passed | Deterministic ranking within completed scan |
| AC12 | Passed | Weights, reasons and tie breaks |
| AC13 | Passed | Declaration ranges |
| AC14 | Partial | Same-file coverage and overlap handling. Cross-file duplicate detection absent. |
| AC15 | Partial | Fixture evidence passes some budgets and degrades at others |
| AC16 | Partial | Budget and overlap omissions carry references. Unselected files and capped candidates lack per-range references. |
| AC17 | Passed | Current root, eligibility and fingerprint checked |
| AC18 | Passed | Invalid encoding and cross-project references rejected |
| AC19 | Passed | Exact compact delivered payload bytes |
| AC20 | Passed | Explicit pin budget conflict |
| AC21 | Partial | Versioned payload generated. No standalone external pack validation command. |
| AC22 | Passed | Explicit CLI workflows |
| AC23 | Passed | Independent evidence literals |
| AC24 | Passed | Full, lexical and structural baselines |
| AC25 | Passed | Substring recall and file precision |
| AC26 | Passed | Representation byte counts |
| AC27 | Passed | Tight-budget misses and overhead penalties recorded |
| AC28 | Passed | Existing and focused path/privacy tests |
| AC29 | Passed | Existing telemetry and accounting suites |
| AC30 | Passed | JSON command and Markdown report |
| AC31 | Passed | Local byte evidence only |
| AC32 | Passed | Limitations and usage documented |
| AC33 | Blocked | Managed Git index write denied |
| AC34 | Passed | Phase 5 and later phases untouched |

The context benchmark is a fixture experiment using shared security helpers. It does not yet run as a task family through the existing benchmark orchestration. A larger held-out corpus, authenticated narrow recovery refs, persistent index or tokenizer support, and broader measured win conditions were not implemented.

Final local verification compiled with the existing TypeScript installation and passed 37 benchmark, runtime, telemetry and context tests. Repository validation passed 17 checks. A fresh offline pnpm install could not complete because the package mirror metadata was missing. Git staging failed at .git/index.lock with Permission denied.
