# Performance and overhead

The wire serializer adds 96 bytes in A and 230 in B across primary attempts, a 134-byte incremental cost. Gross record reduction of 282 bytes yields net wire reduction of 148 bytes. Additional instructions and recovery are zero. The notice-cost case shows 32 gross bytes removed but 102 net bytes added. Host-only receipt sizes total 4,298 bytes for A and 4,379 for B, excluding result-report formatting and timing fields. Receipt serialization is included in the measured elapsed duration. These receipts are outside the wire totals.

Measured timing uses performance.now(), five warm-up sweeps and 30 measured sweeps alternating execution order. All twenty cases were timed; the table is for the five eligible cases (150 matched measurements per arm). All 1,200 timed observations are preserved. Values are milliseconds. MAD is the median absolute deviation; P95 is nearest rank.

| Stage | A median / P95 / MAD | B median / P95 / MAD |
|---|---|---|
| Admission | .0147 / .0273 / .0035 | .0138 / .0282 / .0034 |
| Transform | .0004 / .0007 / .0001 | .1213 / .3972 / .0274 |
| Serialization | .0028 / .0039 / .0004 | .0034 / .0073 / .0006 |
| Sink | .0007 / .0010 / .0001 | .0008 / .0023 / .0001 |
| Validation | .0122 / .0216 / .0024 | .0143 / .0385 / .0040 |
| Total | .0368 / .0602 / .0069 | .1611 / .5824 / .0343 |

Totals also include accounting and instrumentation overhead, so stage medians need not add to total median. The local filtering arm was slower. No production timing budget was justified, and this in-memory microbenchmark cannot qualify AI runtime performance. Silent exclusion of rejected and bypassed cases is avoided in the raw timing data.

The existing estimateTokens function in tools/tokenwise.mjs (source fingerprint in the freeze) uses the ceiling of UTF-16 code units divided by four. Applied per final wire payload, its sum is 320 for A and 284 for B. Actual provider usage, monetary savings and model quality are unavailable.
