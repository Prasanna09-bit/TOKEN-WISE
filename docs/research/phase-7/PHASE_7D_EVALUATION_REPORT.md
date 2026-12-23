# Phase 7D evaluation results

Outcome **OPTIMIZATION FAILURE**. The protocol scheduled 54 primary attempts, 54 delivered and 54 have complete accounting. The attempts were neither retried nor replaced.

| Arm | Scheduled | Delivered | Rejected | Unknown or unrun | PASS | FAIL | INCONCLUSIVE | UNAVAILABLE | Success rate | Complete bytes | Bytes/pass | Critical ranges | Complete evidence tasks | Lost A passes | Median bytes | P95 bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 18 | 18 | 0 | 0 | 18 | 0 | 0 | 0 | 100.00% | 23610 | 1311.67 | 42/42 | 18 | 0 | 1094 | 2692 |
| B | 18 | 18 | 0 | 0 | 2 | 8 | 8 | 0 | 11.11% | 15339 | 7669.50 | 30/42 | 10 | 16 | 696 | 1900 |
| C | 18 | 18 | 0 | 0 | 11 | 7 | 0 | 0 | 61.11% | 17369 | 1579.00 | 31/42 | 11 | 7 | 706 | 2466 |

Bytes per pass use the complete delivered bytes from every completed delivery, irrespective of its evaluation status.

| Gate | Result | Observation |
| --- | --- | --- |
| All 18 identity deliveries valid and in ceiling | PASS | 18/18 delivered |
| At least 15 baseline passes | PASS | 18/18 |
| At least one identity pass per project | PASS | quay-access 4, kiln-cli 4, orchard-dispatch 3, lumen-library 4, ferry-handbook 3 |
| At least 30% complete paired B byte reduction | PASS | 35.03% |
| 100% B critical evidence retained | FAIL | 30/42 |
| Zero lost A passes in B | FAIL | 16 |
| Zero observed unauthorized content reads within the declared boundary | PASS | Manifest-only grant and authenticated revalidation, with no read violations |
| Zero private oracle leakage into selection or delivery | PASS | Scoring-only custody environment and public-only selector inputs, with no observed leakage |
| Complete primary attempt accounting | PASS | 54/54 receipts |
| Deterministic operation on the same snapshot and wire | PASS | 54/54 in-memory checks |
| Measured preparation and execution overhead | PASS | Admission, selection, revalidation, serialization, evaluation and elapsed time recorded |

## Primary attempts

| Attempt | Task | Arm | Delivery | Outcome | Complete bytes | Failure class |
| ---: | --- | --- | --- | --- | ---: | --- |
| 1 | quay-access-observer | A | delivered | PASS | 1050 | — |
| 2 | quay-access-observer | B | delivered | INCONCLUSIVE | 644 | missing_output |
| 3 | quay-access-observer | C | delivered | PASS | 684 | — |
| 4 | quay-access-bad-badge | B | delivered | PASS | 475 | — |
| 5 | quay-access-bad-badge | C | delivered | PASS | 515 | — |
| 6 | quay-access-bad-badge | A | delivered | PASS | 1073 | — |
| 7 | quay-access-server-create | C | delivered | PASS | 933 | — |
| 8 | quay-access-server-create | A | delivered | PASS | 1125 | — |
| 9 | quay-access-server-create | B | delivered | INCONCLUSIVE | 861 | missing_output |
| 10 | quay-access-release | A | delivered | PASS | 1132 | — |
| 11 | quay-access-release | B | delivered | INCONCLUSIVE | 1022 | missing_output |
| 12 | quay-access-release | C | delivered | PASS | 1132 | — |
| 13 | kiln-cli-built-in-retry | B | delivered | INCONCLUSIVE | 670 | missing_output |
| 14 | kiln-cli-built-in-retry | C | delivered | PASS | 679 | — |
| 15 | kiln-cli-built-in-retry | A | delivered | PASS | 1115 | — |
| 16 | kiln-cli-color-override | C | delivered | PASS | 889 | — |
| 17 | kiln-cli-color-override | A | delivered | PASS | 1140 | — |
| 18 | kiln-cli-color-override | B | delivered | INCONCLUSIVE | 883 | missing_output |
| 19 | kiln-cli-override-retries | A | delivered | PASS | 1180 | — |
| 20 | kiln-cli-override-retries | B | delivered | FAIL | 477 | missing_critical_evidence |
| 21 | kiln-cli-override-retries | C | delivered | FAIL | 477 | missing_critical_evidence |
| 22 | kiln-cli-stream | B | delivered | FAIL | 581 | missing_critical_evidence |
| 23 | kiln-cli-stream | C | delivered | FAIL | 604 | missing_critical_evidence |
| 24 | kiln-cli-stream | A | delivered | PASS | 1149 | — |
| 25 | orchard-dispatch-grading-cap | C | delivered | PASS | 728 | — |
| 26 | orchard-dispatch-grading-cap | A | delivered | PASS | 902 | — |
| 27 | orchard-dispatch-grading-cap | B | delivered | INCONCLUSIVE | 722 | missing_output |
| 28 | orchard-dispatch-replay-queue | A | delivered | PASS | 897 | — |
| 29 | orchard-dispatch-replay-queue | B | delivered | FAIL | 583 | missing_critical_evidence |
| 30 | orchard-dispatch-replay-queue | C | delivered | FAIL | 604 | missing_critical_evidence |
| 31 | orchard-dispatch-lane-pair | B | delivered | FAIL | 658 | missing_critical_evidence |
| 32 | orchard-dispatch-lane-pair | C | delivered | FAIL | 676 | missing_critical_evidence |
| 33 | orchard-dispatch-lane-pair | A | delivered | PASS | 969 | — |
| 34 | lumen-library-extension | C | delivered | PASS | 356 | — |
| 35 | lumen-library-extension | A | delivered | PASS | 926 | — |
| 36 | lumen-library-extension | B | delivered | PASS | 356 | — |
| 37 | lumen-library-canvas-version | A | delivered | PASS | 942 | — |
| 38 | lumen-library-canvas-version | B | delivered | INCONCLUSIVE | 639 | missing_output |
| 39 | lumen-library-canvas-version | C | delivered | PASS | 645 | — |
| 40 | lumen-library-renderer-wire | B | delivered | FAIL | 757 | missing_critical_evidence |
| 41 | lumen-library-renderer-wire | C | delivered | FAIL | 763 | missing_critical_evidence |
| 42 | lumen-library-renderer-wire | A | delivered | PASS | 1006 | — |
| 43 | lumen-library-probe-stability | C | delivered | FAIL | 736 | missing_critical_evidence |
| 44 | lumen-library-probe-stability | A | delivered | PASS | 979 | — |
| 45 | lumen-library-probe-stability | B | delivered | FAIL | 733 | missing_critical_evidence |
| 46 | ferry-handbook-berth-code | A | delivered | PASS | 2653 | — |
| 47 | ferry-handbook-berth-code | B | delivered | INCONCLUSIVE | 1900 | missing_output |
| 48 | ferry-handbook-berth-code | C | delivered | PASS | 2466 | — |
| 49 | ferry-handbook-fare-topic | B | delivered | FAIL | 1593 | missing_critical_evidence |
| 50 | ferry-handbook-fare-topic | C | delivered | FAIL | 2134 | missing_critical_evidence |
| 51 | ferry-handbook-fare-topic | A | delivered | PASS | 2680 | — |
| 52 | ferry-handbook-release-notice | C | delivered | PASS | 2348 | — |
| 53 | ferry-handbook-release-notice | A | delivered | PASS | 2692 | — |
| 54 | ferry-handbook-release-notice | B | delivered | FAIL | 1785 | missing_critical_evidence |

The machine-readable ledger records the frozen schedule, each outcome, content digests and measured times. It contains no oracle values, private range coordinates or delivered text.

[Primary ledger](phase7d-primary.jsonl) · [Metrics and all gate results](phase7d-metrics.json)
