# Independent reconciliation of Phase 6.6D

Read the primary and timing records directly from [results](../phase-6-6d/results.json), joined arm and fixture identity, independently summed wire fields and selected the recorded nearest-rank P50. The [reconciled JSON](metric-reconciliation.json) records the outcomes and verified hashes.

| Quantity | Identity A | Filter B |
|---|---:|---:|
| Primary attempts | 20 | 20 |
| Verified deliveries / correct rejections | 8 / 12 | 8 / 12 |
| Unauthorized releases | 0 | 0 |
| Eligible wire bytes | 1,000 | 852 |
| Eligible framing and notice bytes | 60 | 194 |
| All-attempt wire bytes | 1,270 | 1,122 |
| Wire bytes per verified delivery | 158.75 | 140.25 |
| Eligible timing samples and P50 ms | 150 / 0.0368 | 150 / 0.1611 |

Three development cases and twenty held-out cases produce forty primary records and 1,200 timed repeats. The eligible numerator is the five primary pairs mixed, notice-cost, required-debug, minimal-nested and order. The all-attempt numerator additionally includes throw, bad-output and bad-omission at 90 bytes each per arm. Twelve rejections per arm delivered zero. The denominator of eight counts only primary successful verified deliveries, including the three safe bypass deliveries. Timing attempts and expected denials do not enter that denominator. Eligibility means included in the comparison, including required-debug bypass, rather than always transformed.

Gross 282 minus 134 extra wire bytes equals 148 net, or 14.8% of eligible baseline and 11.65% of all-attempt baseline. Notice alone moves its pair from 80 to 182 bytes, a 102-byte increase. The internal 50-byte floor passed. All frozen source hashes match, including the protocol and shared treatment dispatch. No numerator discrepancy required a correction.

The oracle imports no transform code. Its expected records, order, reason and notice are independently specified and compared to serialized delivery; mutation tests verify the distinction. The same team authored both, and the scope is synthetic. A cooperating host could plausibly enforce schema, snapshot and ordinal preservation and own a conditional wire notice. The notice text and encounter rate come from a fixture; actual host disclosure requirements, traffic distribution and production isolation remain unknown. A mock admission ledger and recording sink do not qualify a live boundary.
