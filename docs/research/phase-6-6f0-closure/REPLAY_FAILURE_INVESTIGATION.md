# Held-out replay investigation

**UNRESOLVED INTERMITTENT FAILURE — NOT REPRODUCED WITHIN BOUNDED INVESTIGATION.**

The [original F0 report](../phase-6-6f0/PHASE_6_6F0_FINAL_REPORT.md) retains exit 1, one validation failure and a primary mismatch. The row was lost. The earlier successful diagnostic run cannot identify that row or its cause.

Ran `node tools/qualification/phase-6-6d/run.mjs held` three times sequentially in fresh processes at dd28743. Windows 10.0.26300, Node v24.19.0, i5-13420H. Budget exhausted.

| Capture | Exit | Primary | Timed | Failed rows | Primary differences | stderr bytes |
|---|---:|---:|---:|---:|---:|---:|
| [1](replay-1.json) |0|40|1200|0|0|0|
| [2](replay-2.json) |0|40|1200|0|0|0|
| [3](replay-3.json) |0|40|1200|0|0|0|

Each JSON preserves start, environment, exit, stderr, full stdout string with SHA-256, failures and drift. Parse stdout as JSON for attempts and timings. All three hashes checked after writing. Compare primary outcomes against [held results](../phase-6-6d/results.json) excluding timing variation. Five discarded warm-up sweeps precede 30 alternating timed sweeps after the initial primary pass. Warm-ups have no emitted attempt ledger.

The runner processes fixed fixtures synchronously. Fresh filter runtimes with caching disabled limit carryover. Shared grant data are read as fixed inputs. There is no parallel attempt scheduling inside the loop. Other host workloads could affect elapsed time. The cooperative pre-delivery check can reject elapsed time over 25 ms or excessive bytes under the same delivery_budget reason. This is no preemptive timer. A rejection changes delivery and can fail exact wire or reason checks even when elapsed fields are excluded from comparison. An error or comparison mismatch alone cannot identify which path fired. Neither contention nor a deadline breach is established. Preserve the negative result and require row-level capture for any future authorized investigation.
