# Comparative results

Disposition **A — qualified within offline scope**. All predeclared gates passed. The intervention can still increase wire size for certain admitted items.

| Primary measure | Identity A | Filter B |
|---|---:|---:|
| Held-out attempts | 20 | 20 |
| Independently verified deliveries | 8 | 8 |
| Correct rejections | 12 | 12 |
| Bypasses | 0 | 5 |
| Fail / inconclusive / unavailable | 0 / 0 / 0 | 0 / 0 / 0 |
| All-attempt delivered bytes | 1,270 | 1,122 |
| All-attempt bytes per verified delivery | 158.75 | 140.25 |
| Eligible subset delivered bytes | 1,000 | 852 |

Eligible net reduction was **148 bytes (14.8%)**. Gross reduction was **282 record bytes**, offset by **134 added wire metadata bytes**. The net exceeded the frozen 50-byte floor. Across all attempts the relative reduction was 11.65%, with expected rejections excluded from the verified-delivery denominator.

| Eligible case | A bytes | B bytes | Gross record savings | Net wire savings |
|---|---:|---:|---:|---:|
| mixed | 304 | 194 | 110 | 110 |
| notice-cost | 80 | 182 | 32 | −102 |
| required-debug | 172 | 172 | 0 | 0 |
| minimal-nested | 111 | 111 | 0 | 0 |
| order | 333 | 193 | 140 | 140 |

The three transform fault pairs each delivered 90 bytes in each arm via safe identity/bypass. The twelve rejection pairs delivered zero bytes in both arms and contributed no savings. The [raw results](results.json) enumerate every primary and measured repeat; the [independent totals](summary.json) list every pair and gate. All 40 primary and 1,200 timed evaluations matched the oracle.

The prior 179-to-129-byte comparison measured records for one envelope. This study strengthens that scoped filtering evidence by measuring the complete delivered wire and independently checking semantics and failure outcomes. Lexical, compact retrieval, recovery, adaptive advice and local cache outcomes remain separate observations. Fixed lexical retains its prior held-out advantage over compact context; recovery can improve selected outcomes at an overhead; adaptive advice matched fixed lexical; cache gains have no repeatable demonstration.
