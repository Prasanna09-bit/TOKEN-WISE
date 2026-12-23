# Phase 7D optimization analysis

All comparisons use the same eighteen tasks. A positive reduction means the treatment sent fewer complete bytes.

| Comparison | Paired | Aggregate reduction | Mean task reduction | Equal-project mean | Expanded attempts | Worst byte change | Lost base passes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| BvsA | 18 | 35.03% | 35.13% | 34.66% | 0 | -110 | 16 |
| CvsA | 18 | 26.43% | 29.81% | 28.74% | 0 | 0 | 7 |
| BvsC | 18 | 11.69% | 6.57% | 7.27% | 0 | 0 | 9 |

## Projects

| Group | Tasks | A passes | B passes | C passes | B vs A bytes | C vs A bytes | B critical | C critical |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| quay-access | 4 | 4 | 1 | 4 | 31.46% | 25.48% | 8/8 | 8/8 |
| kiln-cli | 4 | 4 | 0 | 2 | 43.04% | 42.21% | 7/12 | 7/12 |
| orchard-dispatch | 3 | 3 | 0 | 1 | 29.08% | 27.46% | 5/8 | 5/8 |
| lumen-library | 4 | 4 | 1 | 2 | 35.50% | 35.12% | 9/11 | 9/11 |
| ferry-handbook | 3 | 3 | 0 | 2 | 34.23% | 13.42% | 1/3 | 2/3 |

## Leave-one-project-out sensitivity

| Omitted project | B vs A | C vs A | B vs C |
| --- | ---: | ---: | ---: |
| quay-access | 35.85% | 26.65% | 12.53% |
| kiln-cli | 33.10% | 22.63% | 13.53% |
| orchard-dispatch | 35.82% | 26.30% | 12.92% |
| lumen-library | 34.94% | 24.74% | 13.55% |
| ferry-handbook | 35.44% | 33.13% | 3.45% |

## Public categories and difficulty

Categories overlap. Cross-file combines the public dependency label and the path-qualified conflicting-evidence case documented during closure.

| Group | Tasks | A passes | B passes | C passes | B vs A bytes | C vs A bytes | B critical | C critical |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| auth | 3 | 3 | 0 | 3 | 23.59% | 16.87% | 7/7 | 7/7 |
| configuration | 3 | 3 | 0 | 2 | 40.90% | 40.47% | 6/9 | 6/9 |
| distributed evidence | 8 | 8 | 0 | 2 | 32.77% | 29.77% | 18/28 | 18/28 |
| error handling | 3 | 3 | 1 | 3 | 35.18% | 16.97% | 2/3 | 3/3 |
| interface relationships | 5 | 5 | 1 | 2 | 38.70% | 37.94% | 10/14 | 10/14 |
| lexical stress | 3 | 3 | 0 | 1 | 39.29% | 22.01% | 1/5 | 2/5 |
| multi-file dependency | 9 | 9 | 0 | 3 | 31.55% | 28.85% | 22/32 | 22/32 |
| negation | 6 | 6 | 1 | 3 | 38.98% | 27.14% | 8/14 | 9/14 |
| same-name conflict | 4 | 4 | 0 | 3 | 22.02% | 17.41% | 12/13 | 12/13 |
| single-file lookup | 5 | 5 | 1 | 5 | 35.42% | 26.08% | 5/5 | 5/5 |
| easy | 5 | 5 | 1 | 5 | 35.42% | 26.08% | 5/5 | 5/5 |
| medium | 5 | 5 | 1 | 3 | 38.01% | 28.89% | 8/10 | 8/10 |
| hard | 8 | 8 | 0 | 3 | 32.82% | 25.05% | 17/27 | 18/27 |
| crossFile | 10 | 10 | 0 | 4 | 31.61% | 29.09% | 24/34 | 24/34 |
| other | 8 | 8 | 2 | 7 | 37.78% | 24.30% | 6/8 | 7/8 |

## Overhead

| Arm | Raw selected source bytes | JSON metadata and escaping bytes | Source bytes read | Median / P95 preparation ms | Median / P95 total ms | Total ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 12385 | 11225 | 24770 | 15.61 / 21.87 | 262.30 / 328.08 | 4732.28 |
| B | 7313 | 8026 | 24770 | 19.91 / 30.24 | 271.12 / 336.37 | 4943.91 |
| C | 9258 | 8111 | 24770 | 13.95 / 30.31 | 266.58 / 331.73 | 4838.87 |

The metadata residual subtracts raw selected UTF-8 text bytes from complete JSON bytes. It includes schema, task, paths, offsets, delimiters and escaping. Preparation includes the authenticated re-read, with no source-read savings inferred from a smaller output. Total timing includes subprocess startup, scoring and in-memory reproducibility checks. It is descriptive on this host. Out-of-band ledger storage was 60141 UTF-8 bytes before Git checkout conversions.

## Optimization disposition

Arm B cleared the byte threshold but failed both quality gates. It delivered 5.85 times the identity bytes per verified pass. Arm C delivered 1.20 times the identity bytes per verified pass. Compared directly, B sent 11.69% fewer bytes than C and lost 9 C passes. Identity has the best observed quality and bytes per verified pass. B retains the lowest total delivered bytes across the fixed schedule, so this is a dominance finding on success-normalized efficiency and quality rather than on every raw cost measure.

Eight B attempts omitted critical evidence and eight were inconclusive because no valid scalar was computed from the delivered context. Six of the ten cross-file tasks had missing critical evidence under each treatment. B passed zero cross-file tasks and C passed four. Six of eight hard tasks lost critical evidence under B. Four B omissions occur in tasks labeled negation, and six in tasks labeled distributed evidence. Labels overlap. These counts identify vulnerable strata without attributing a specific omitted warning, negation or dependency to any private record. Given the evaluator contract, incomplete structured documents are a plausible cause of some inconclusive outcomes. The receipt reason establishes missing output, not a private case-by-case diagnosis.

B byte reductions were positive in all five projects and stayed above 30% under every leave-one-project-out analysis. B lost identity passes in every project and passed no tasks in three projects. C showed a better measured quality-efficiency trade-off than B, while identity passed every task at the lowest bytes per verified pass.

B’s metadata and escaping residual was 52.32% of delivered bytes. Its raw selected source reduction was 40.95%, compared with 35.03% after the whole envelope was counted. All arms read equal source bytes. Median preparation and total times are close at this scale and do not establish a compute or latency benefit. The quality losses dominate the decision.

Arm B disposition **REJECT AS PRIMARY OPTIMIZER — quality or efficiency requirements were not demonstrated.** Arm C disposition **RESTRICT — retain as the whole-file comparator only.** The smallest next hypothesis is complete structured-document delivery for declared JSON contracts with verified redundancy elimination, tested separately on development data and later confirmed independently. This run implements no corrective strategy.

Preparation, selection, serialization and evaluation timing distributions, task-level paired effects, outcome transitions, failure counts and range retention are available in [the metrics artifact](phase7d-metrics.json). Five small, shared synthetic project clusters do not support generalization. No bootstrap, provider billing, token conversion or inference costs were measured.
