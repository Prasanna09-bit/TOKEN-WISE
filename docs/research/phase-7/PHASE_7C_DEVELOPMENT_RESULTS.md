# Phase 7C development results

Run phase7c-dev-01 recorded all 36 scheduled primary attempts with no retries or fallbacks. The first task ran ABC, the second BCA, and the third CAB. The cycle repeated in the published development task order. All 36 deliveries completed, their accounting checks passed, and no candidate task ran. The ledger includes schedule, per-attempt source reads, exact bytes, ranges, outcomes and timing. Five diagnostic repetitions checked deterministic fields on 180 additional attempts with zero mismatches. Repetitions are outside the primary denominator.

| Arm | Scheduled | Delivered | Rejected | Fail | Inconclusive | Unavailable | Pass | Critical ranges | Complete evidence tasks | Bytes | Bytes per pass | Median bytes | P95 bytes | Paired reduction vs. A | Lost A passes | Largest paired byte change |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 12 | 12 | 0 | 0 | 0 | 0 | 12 | 19/19 | 12 | 16972 | 1414.33 | 1064 | 2674 | 0.00% | 0 | 0 |
| B | 12 | 12 | 0 | 2 | 5 | 0 | 5 | 16/19 | 10 | 10442 | 2088.40 | 632 | 1917 | 38.48% | 7 | -281 |
| C | 12 | 12 | 0 | 2 | 0 | 0 | 10 | 16/19 | 10 | 12391 | 1239.10 | 663.5 | 2458 | 26.99% | 2 | -202 |

Each arm has 12 comparable deliveries. Paired reduction uses the ratio of aggregate complete envelope bytes. Bytes per pass include all completed deliveries, including failures and inconclusive outcomes. A negative largest change means every paired delivery was smaller than identity.

| Arm | Preparation | Serialization | Evaluation | Worker total | Supervised total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 15.78 / 26.63 | 0.22 / 0.65 | 1.12 / 3.88 | 17.30 / 27.77 | 140.44 / 182.71 |
| B | 15.35 / 27.04 | 0.24 / 0.39 | 0.98 / 1.61 | 17.09 / 28.19 | 147.49 / 193.80 |
| C | 19.44 / 23.00 | 0.20 / 0.40 | 0.87 / 3.51 | 20.74 / 24.59 | 161.87 / 191.67 |

Timing entries are median / nearest-rank P95 in milliseconds. Worker total includes the three phases and bookkeeping. Supervised time includes child launch and result collection and is reported separately.

| Task | A | B | C | B minus A bytes | C minus A bytes |
| --- | --- | --- | --- | ---: | ---: |
| quay-access-lookup | PASS (1057 B) | INCONCLUSIVE (427 B, missing_output) | PASS (430 B) | -630 | -627 |
| quay-access-closed | PASS (1071 B) | PASS (444 B) | PASS (513 B) | -627 | -558 |
| kiln-cli-default-format | PASS (1118 B) | INCONCLUSIVE (622 B, missing_output) | PASS (682 B) | -496 | -436 |
| kiln-cli-resolved-format | PASS (1146 B) | INCONCLUSIVE (835 B, missing_output) | PASS (895 B) | -311 | -251 |
| orchard-dispatch-incoming | PASS (894 B) | INCONCLUSIVE (384 B, missing_output) | PASS (413 B) | -510 | -481 |
| orchard-dispatch-stale | PASS (894 B) | PASS (598 B) | PASS (601 B) | -296 | -293 |
| orchard-dispatch-scheduled-cap | PASS (938 B) | FAIL (642 B, missing_critical_evidence) | FAIL (645 B, missing_critical_evidence) | -296 | -293 |
| lumen-library-api-encoding | PASS (932 B) | INCONCLUSIVE (651 B, missing_output) | PASS (689 B) | -281 | -243 |
| lumen-library-archive-binding | PASS (935 B) | FAIL (423 B, missing_critical_evidence) | FAIL (426 B, missing_critical_evidence) | -512 | -509 |
| ferry-handbook-ticket | PASS (2653 B) | PASS (1732 B) | PASS (2309 B) | -921 | -344 |
| ferry-handbook-alarm | PASS (2674 B) | PASS (1767 B) | PASS (2330 B) | -907 | -344 |
| ferry-handbook-cabinet-desk | PASS (2660 B) | PASS (1917 B) | PASS (2458 B) | -743 | -202 |

Arm B lost seven identity passes despite reducing aggregate bytes. Two B attempts omitted critical evidence and five others could not produce the required output from delivered material. Path-aware JSON recipes require complete delivered JSON, so a preserved literal can still yield an inconclusive output. Arm C lost two identity passes. These small synthetic development results do not establish any candidate-population gate.

The local ledger contains 46909 UTF-8 bytes of audit metadata. This storage is outside experimental delivery accounting. No provider-token or cost measurement was made.

[Primary ledger and diagnostic summary](phase7c-development-ledger.jsonl)
