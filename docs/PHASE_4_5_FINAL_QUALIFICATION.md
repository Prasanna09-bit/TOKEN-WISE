# Phase 4.5 final context qualification

**Verdict: NOT READY FOR PHASE 5.** The expanded benchmark is reproducible and exposes the relative strengths of bounded lexical retrieval and compact packs. The main benchmark CLI exposes the task family, but these runs still use a context-specific runner and report rather than the shared experiment and reporting schemas. The held-out split is internal and self-authored. Retain lexical snippets as the preferred baseline for these tested workloads.

## Baseline, corpus and freeze

The checkout started clean at 5a92efd on feat/phase-4-context-intelligence. The local upstream reference matched HEAD. The baseline used the already installed TypeScript compiler and passed 38 benchmark, telemetry, runtime and context tests, eight legacy CLI tests with a Windows symlink skip, and 17 repository checks.

The frozen corpus includes 24 tasks across four projects modeling access control, API service, asynchronous workers, and configuration and operator documentation. Each project has three development and three held-out tasks, with distractors including same-named functions whose semantics differ. Evaluation requires both a source file and a specific literal condition or declaration. Relevance precision counts selected files in the independent evidence set. The production ranker receives only the query and index, and has no access to the expected file-literal pairs. The immutable corpus file was written before runner integration and fallback edits. Its file SHA-256 at freeze was 22ce5e3c50a150c8632603648244a6ea8e8dc82de56abefafa7d5a39fbd85cbe. The normalized report fingerprint differs because it hashes parsed objects. The same implementation agent authored the corpus and correction, so the split is an internal holdout and cannot establish external generalization.

## Baselines and workflow

The main benchmark CLI exposes benchmark context, which reads the committed corpus and uses temporary authorized fixture roots. Each result has an experiment and run ID, independent evidence outcome, source and delivered sizes, elapsed time, and provenance. Full and lexical strategies deliver JSON arrays of file/text pairs. The bounded lexical strategy merges matched lines with up to two surrounding lines and caps coverage at 20 lines per file. Structural retrieval uses indexed ranges. The legacy and compact formats use their original richer payloads and exact serialized byte budgets. Full, lexical, and unbudgeted structural results are descriptive upper bounds on their own strategy, and budget compliance is reported as unavailable for these unconstrained rows. Compact packs are independently verified against source. No model usage, billed-token reduction or real cost is inferred.

JSON contains all 24 tasks, six strategy families, three budget levels, and development and held-out aggregates. Compact rows record protocol, manifest and total artifact bytes. Source, representation residual, and manifest together show why a smaller delivered payload can still require a larger artifact. No escalation chain was introduced because lexical snippets already preserved all expected evidence in this small corpus.

## Aggregate results

| Split and strategy | Complete | Micro recall | Median delivered bytes |
|---|---:|---:|---:|
| Development full | 12/12 | 100% | 828 |
| Development lexical files | 12/12 | 100% | 455.5 |
| Development lexical snippets | 12/12 | 100% | 455.5 |
| Development structural | 12/12 | 100% | 471.5 |
| Development legacy at 900 | 11/12 | 92% | 775.5 |
| Development compact at 900 | 12/12 | 100% | 551.5 |
| Held-out full | 12/12 | 100% | 828 |
| Held-out lexical files | 12/12 | 100% | 569 |
| Held-out lexical snippets | 12/12 | 100% | 479 |
| Held-out structural | 11/12 | 93% | 561.5 |
| Held-out legacy at 900 | 6/12 | 53% | 768 |
| Held-out compact at 900 | 11/12 | 93% | 551 |

The compact held-out result remained 11/12 at 1800 bytes. At 400 bytes it dropped to 5/12 with at least one entirely missed task. Thus a larger budget alone does not resolve every coverage failure. The compact format improves against legacy at the same cap, but does not outperform bounded lexical snippets across this corpus. Per-task comparisons, file precision, macro recall, minimum/median/maximum sizes, worst recall, latencies and actual budget violations are present in JSON.

## Documentation fallback

Before the correction, the large documentation block in configuration-5 produced only the 141-byte empty compact envelope at 900 bytes and missed all evidence. The matcher previously offered the paragraph or entire file. It now allows complete capitalized, punctuated prose lines from long non-fenced text blocks, keeping qualifications on the same line. The corrected output is 248 bytes and retains the full required restriction. A separate regression checks that a full negation and its source reference survive a small budget. This is a heuristic and does not guarantee that relevant caveats on other lines are retained.

## Reproduction and publication

~~~powershell
node packages/benchmark/node_modules/typescript/bin/tsc -p packages/benchmark/tsconfig.json
node --test packages/benchmark/dist/tests/*.test.js
node --test tests/tokenwise.test.mjs
node tools/tokenwise.mjs validate . --repo
node tools/tokenwise.mjs benchmark context --json
~~~

Final local verification passed 39 benchmark, telemetry, runtime and context tests, eight legacy tests with the existing Windows symlink skip, and 17 repository checks. Dependency declarations were unchanged. Fresh installation remains unverified following the previously observed offline mirror metadata failure. Source and recovery protections stayed in place, no private traces or paid requests were used, and no later-phase functionality was introduced.

Changed files cover the frozen fixture corpus, main benchmark command, context corpus runner, documentation fallback, regression test and this report. Local Git publication remains subject to write access to the checkout's index.

## Acceptance status

| Criterion | Status | Evidence |
|---|---|---|
| AC01 | Passed | Mandatory baseline verified |
| AC02 | Passed | 24 specified tasks |
| AC03 | Passed | Four fixture layouts |
| AC04 | Passed | Balanced development and internal held-out split |
| AC05 | Passed | Definitions frozen before fallback modification |
| AC06 | Passed | Expected evidence is evaluator-only |
| AC07 | Passed | All measured strategies report recall |
| AC08 | Partial | Exact representation bytes reported; simple baselines do not implement pack recovery overhead |
| AC09 | Partial | Budgets and required evidence measured. Pinned conflict remains in existing regressions. |
| AC10 | Passed | Oversized document case measured before the change |
| AC11 | Passed | Focused general prose regression |
| AC12 | Passed | Bounded lexical versus structural and compact comparison |
| AC13 | Passed | No unjustified escalation added |
| AC14 | Passed | Delivered, source, protocol, manifest and total sizes recorded |
| AC15 | Partial | Main CLI entry point works. Shared experiment/report schema integration remains open. |
| AC16 | Passed | Compact verification ran against source |
| AC17 | Passed | Existing cross-project and stale-source checks remain |
| AC18 | Passed | Evidence degradation and byte penalties retained |
| AC19 | Passed | Held-out results reported separately |
| AC20 | Passed | Local regression tests passed |
| AC21 | Blocked | Fresh offline mirror verification unavailable |
| AC22 | Passed | No model token or monetary claims |
| AC23 | Passed | Benchmark JSON and this report |
| AC24 | Blocked | Managed Git index write denied |
| AC25 | Passed | Phase 5 and later untouched |
