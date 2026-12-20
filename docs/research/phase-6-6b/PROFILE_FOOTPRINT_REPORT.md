# Reproducible instruction footprint

Normalize CRLF to LF. Measure UTF-8 via Buffer.byteLength, Unicode code points via spread iteration, lines excluding a terminal delimiter, words as maximal non-whitespace spans (Markdown punctuation can be a word), and numbered rule headings using an anchored family-and-number regex. The repository estimate is ceil(UTF-16 units/4). No tokenizer was used and no additional dependency or external count service was used.

| Artifact | Bytes | Code points | Lines | Words | Unique IDs | Repeated IDs | Estimated tokens |
|---|---:|---:|---:|---:|---:|---:|---:|
| SKILL.md | 9,460 | 9156 | 307 | 1202 | 0 | 0 | 2289 |
| profiles/tokenwise-lite.md | 1,580 | 1566 | 38 | 213 | 0 | 0 | 392 |
| rules/caching.md | 3,365 | 3357 | 92 | 503 | 7 | 0 | 840 |
| rules/coding.md | 4,377 | 4357 | 150 | 707 | 12 | 0 | 1090 |
| rules/context.md | 4,734 | 4704 | 178 | 736 | 12 | 0 | 1176 |
| rules/delegation.md | 4,139 | 4105 | 130 | 637 | 8 | 0 | 1027 |
| rules/error-recovery.md | 4,653 | 4608 | 121 | 763 | 8 | 0 | 1152 |
| rules/memory.md | 4,099 | 3757 | 126 | 540 | 8 | 0 | 940 |
| rules/output.md | 4,339 | 4327 | 161 | 715 | 11 | 0 | 1082 |
| rules/research.md | 4,891 | 4857 | 167 | 752 | 11 | 0 | 1215 |
| rules/stop-conditions.md | 4,369 | 4327 | 146 | 663 | 12 | 0 | 1082 |
| rules/tools.md | 5,793 | 5733 | 220 | 966 | 12 | 0 | 1434 |
| lite | 1,580 | 1566 | 38 | 213 | 0 | 0 | 392 |
| lite-compact | 1,580 | 1566 | 38 | 213 | 0 | 0 | 392 |
| core | 28,723 | 28275 | 1023 | 4286 | 47 | 0 | 7069 |
| core-compact | 27,218 | 26772 | 983 | 3993 | 47 | 0 | 6693 |
| coding | 41,138 | 40617 | 1395 | 6262 | 74 | 0 | 10155 |
| coding-compact | 38,446 | 37927 | 1328 | 5745 | 74 | 0 | 9482 |
| research | 37,729 | 36905 | 1322 | 5580 | 66 | 0 | 9227 |
| research-compact | 35,405 | 34583 | 1263 | 5139 | 66 | 0 | 8646 |
| mcp | 36,752 | 36251 | 1242 | 5554 | 62 | 0 | 9063 |
| mcp-compact | 34,577 | 34078 | 1187 | 5137 | 62 | 0 | 8520 |
| delegation | 36,979 | 36155 | 1285 | 5465 | 63 | 0 | 9039 |
| delegation-compact | 34,805 | 33985 | 1229 | 5053 | 63 | 0 | 8497 |
| full | 54,283 | 53352 | 1827 | 8194 | 101 | 0 | 13338 |
| full-compact | 50,440 | 49513 | 1733 | 7471 | 101 | 0 | 12379 |
| B | 1,614 | 1600 | 41 | 218 | 0 | 0 | 400 |
| A_BASELINE | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| C_MINIMAL_STATIC | 453 | 453 | 1 | 61 | 0 | 0 | 114 |
| D_TASK_CONDITIONAL | 569 | 569 | 1 | 78 | 0 | 0 | 143 |

Raw rows describe real source artifacts. Generated rows use default or compact packer settings. A/C/D rows measure exact candidate payloads without the Markdown label, B measures the frozen appended separator plus Lite. Actual model-facing footprint would include host system context, tools, task text and later conversation. Those quantities are unavailable here. Provider-reported usage is a distinct measured outcome.

Lite 1,580, Core 28,723 and Full 54,283 bytes exactly reproduce 6.6A. The frozen treatment adds 34 separator bytes to Lite for 1,614. Core packs four rule modules plus the renamed kernel. Full packs ten. Default full section separators add 7 bytes each before per-module trimming and the final newline. Compared against untrimmed kernel plus all rule sources (54219 bytes), Full has a net composition delta of 64 bytes; this includes name replacement, separators, trimming, frontmatter/body joining and final newline. Compact removes 1,505 bytes from Core and 3,843 from Full. It removes checklist text and does not perform semantic deduplication.

Reproduce generated measurements from the root using the existing packer:

```js
import { packProfile, estimateTokens } from "./tools/tokenwise.mjs";
for (const name of ["lite","core","coding","research","mcp","delegation","full"]) {
  for (const compact of [false,true]) {
    const s = packProfile(process.cwd(), name, {compact}).replace(/\r\n/g,"\n");
    const ids = [...s.matchAll(/^### ([A-Z]+(?:-[A-Z]+)*-\d+):/gm)].map(m => m[1]);
    console.log(name, compact, Buffer.byteLength(s), [...s].length,
      s.split("\n").length - Number(s.endsWith("\n")),
      (s.match(/\S+/g) || []).length, new Set(ids).size,
      ids.length - new Set(ids).size, estimateTokens(s));
  }
}
```

Run that snippet as an ES module, or pipe it to `node --input-type=module`. Replace the packer return with `readFileSync(path, "utf8")` for raw sources. For A/C/D use only bytes between the fenced-text lines, and for B prepend the frozen separator in the C3 preparer. [Candidate fingerprints](candidates/fingerprints.json).
