# Instruction overhead baseline

Measured checkout content and default `packProfile` results after CRLF-to-LF normalization. Lines are logical lines excluding a final empty line. Characters are Unicode code points. These files yielded the same UTF-16 code-unit count. Estimates are the existing `ceil(text.length / 4)` heuristic. Estimates include the whole artifact and are neither provider tokenization nor measured usage.

| Artifact | UTF-8 bytes | Characters | Lines | Estimated tokens | Module rule IDs |
|---|---:|---:|---:|---:|---:|
| SKILL.md | 9,460 | 9,156 | 307 | 2,289 | — |
| caching | 3,365 | 3,357 | 92 | 840 | 7 |
| coding | 4,377 | 4,357 | 150 | 1,090 | 12 |
| context | 4,734 | 4,704 | 178 | 1,176 | 12 |
| delegation | 4,139 | 4,105 | 130 | 1,027 | 8 |
| error-recovery | 4,653 | 4,608 | 121 | 1,152 | 8 |
| memory | 4,099 | 3,757 | 126 | 940 | 8 |
| output | 4,339 | 4,327 | 161 | 1,082 | 11 |
| research | 4,891 | 4,857 | 167 | 1,215 | 11 |
| stop-conditions | 4,369 | 4,327 | 146 | 1,082 | 12 |
| tools | 5,793 | 5,733 | 220 | 1,434 | 12 |
| Lite | 1,580 | 1,566 | 38 | 392 | 0 module IDs |
| Core | 28,723 | 28,275 | 1,023 | 7,069 | 47 |
| Full | 54,283 | 53,352 | 1,827 | 13,338 | 101 |

Counts use headings such as CODE-1 and multipart SC-STOP-1. The validator reports 101 unique rule IDs across ten modules. The frozen **1,614-byte** treatment includes the separator. The offline self-check confirms the unchanged Lite profile SHA-256 `3fa9ebe0b91875ead0894dff015364d0ea5486e0f320e253712c57b8c1bfcce8`.

Repeated guidance includes targeted reads across context/coding/tools, reread avoidance across context/coding/caching, quality-first gates across SKILL/output/stopping and repeated checklists in bundled modules. These can turn a trivial task into classification, search and checking before any work. Prefix stability and immediate invalidation pull in different directions when content changes. Early stopping and completeness require explicit precedence. Retry limits with diagnose-first safeguards may overlap ordinary agent retry behavior. Delegation, memory, tool filtering, and prefix caching depend on host capabilities. These are audit observations and overhead hypotheses, without demonstrated causal attribution. Examples and templates were inspected as optional guidance, separate from default bundled bytes.

Net token benefit = baseline total tokens − optimized total tokens. Include every attempt, injected instruction, delivered context/tool output, reasoning/output, retry and recovery in provider totals. The same instruction should not be counted again when included in reported input. Report unavailable usage explicitly. Cache and reasoning counts remain subsets. A local byte delta does not establish break-even. See [estimator and bundler](../../../tools/tokenwise.mjs) and [effective total](../../../packages/benchmark/src/usage/overhead.ts).
