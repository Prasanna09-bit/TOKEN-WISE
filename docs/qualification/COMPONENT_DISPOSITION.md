# Component disposition

| Component | Recommendation | Evidence and limit |
|---|---|---|
| Behavioral skill and legacy CLI | KEEP ENABLED | Supported local packaging and validation continue to pass. Agent compliance remains unverified. |
| Offline benchmark and reporting | KEEP ENABLED | Reproducible local experiment and negative results. |
| Canonical telemetry | KEEP ENABLED | Local schema and privacy tests support stated contracts. |
| Codex native-format import | BLOCKED PENDING EVIDENCE | Documented and synthetic validation. Real capture required. |
| Usage and accounting | KEEP ENABLED | Exact synthetic tariff and run correlation verified. Live billing unsupported. |
| Controlled local executor and observe mode | KEEP ENABLED | Bounded authorized reads and fallback verified within trusted process. |
| Runtime cache | DISABLE BY DEFAULT | Required verification still performs reads and transformation work. |
| Structured output filtering | KEEP OPT-IN | Measured footprint reduction under explicit structured contract. |
| Context indexing and capped lexical retrieval | KEEP ENABLED | Best matched evidence preservation on the regression corpus. |
| Structural and compact retrieval | KEEP OPT-IN | Source and recovery metadata provide value in selected scopes. Comparative evidence misses remain. |
| Compact recovery and verification | KEEP OPT-IN | Bounded fixture improvement, with measured repeated-delivery overhead. |
| Strategy advisory and local snapshots | KEEP EXPERIMENTAL | Reproducible decisions and local rollback. No held-out gain. |
| Automatic adaptive execution and native interception | DISABLE BY DEFAULT | Unqualified; no activation introduced. |


The revised Stage 3 dispositions retain this table. Cache remains disabled by default, filtering and structural/compact/recovery stay opt-in, and adaptive advisory stays experimental. No actual usage results change these dispositions. See [scope decisions](HISTORICAL_SCOPE_DECISIONS.md).

## Current evidence and recommendations

The table above records the earlier Stage 3 disposition. C2 subsequently verified the native Codex adapter for the actual 0.177.3 capture. Live optimization and the Windows and nested Docker launch boundaries remain unqualified. See [current component dispositions](PHASE_6_5_FINAL_REPORT.md#capability-disposition).
