# Phase 0 to 6 traceability

Historical statuses and audit outcomes are distinct. A verified row is credited only within the independently reproduced local scope. Partial rows retain their original requirement and need a focused closure check. Where a historical heading was the recovered identifier text, its linked report retains supplementary scope. Component paths and test suites for partial rows are leads, not proof of criterion coverage.

Details including commands, severity, implementation locations and closure actions are in [phase-0-to-6-traceability.json](phase-0-to-6-traceability.json).

| Phase | Criterion | Recovered requirement | Historical status | Current status | Debt |
|---|---|---|---|---|---|
| 1 | AC01 | Existing compatibility | Passed | PARTIAL | VD-009 |
| 1 | AC02 | Versioned schemas | Passed | VERIFIED | VD-009 |
| 1 | AC03 | Metric provenance | Passed | VERIFIED | VD-009 |
| 1 | AC04 | Task registry | Passed | VERIFIED | VD-009 |
| 1 | AC05 | Offline execution | Passed | VERIFIED | VD-009 |
| 1 | AC06 | Quality verification | Passed | VERIFIED | VD-009 |
| 1 | AC07 | Usage normalization | Partial | PARTIAL | VD-005 |
| 1 | AC08 | Statistical correctness | Partial | PARTIAL | VD-008 |
| 1 | AC09 | Reports | Passed | VERIFIED | VD-009 |
| 1 | AC10 | Reproducibility | Passed | VERIFIED | VD-009 |
| 1 | AC11 | CLI | Passed | PARTIAL | VD-009 |
| 1 | AC12 | Security | Partial | PARTIAL | VD-006 |
| 1 | AC13 | Regression testing | Partial | PARTIAL | VD-009 |
| 1 | AC14 | Documentation | Passed | PARTIAL | VD-009 |
| 1 | AC15 | Evidence integrity | Passed | VERIFIED | VD-007 |
| 1 | AC16 | Phase boundaries | Passed | PARTIAL | VD-009 |
| 2 | AC01 | Phase 1 baseline verified. | Passed | PARTIAL | VD-007 |
| 2 | AC02 | Legacy skill and CLI compatibility preserved. | Passed | PARTIAL | VD-009 |
| 2 | AC03 | Versioned telemetry schemas implemented and tested. | Passed | VERIFIED | VD-009 |
| 2 | AC04 | Canonical JSON/JSONL trace import works. | Passed | VERIFIED | VD-009 |
| 2 | AC05 | At least one native trace adapter verified against a supported format, or the native integration requirement explicitly reported as blocked. | Blocked | BLOCKED | VD-002 |
| 2 | AC06 | Session reconstruction handles partial, duplicate and out-of-order events. | Passed | VERIFIED | VD-009 |
| 2 | AC07 | Usage accounting avoids double-counting. | Partial | PARTIAL | VD-005 |
| 2 | AC08 | Measured, estimated, inferred, unavailable and synthetic data remain distinguishable. | Passed | VERIFIED | VD-009 |
| 2 | AC09 | Profiler produces actionable session summaries. | Passed | PARTIAL | VD-009 |
| 2 | AC10 | Waste detectors provide evidence and acknowledge false positives. | Partial | PARTIAL | VD-007 |
| 2 | AC11 | Overlapping waste findings are not double-counted. | Passed | PARTIAL | VD-009 |
| 2 | AC12 | Cost accounting handles missing prices and accounting differences. | Partial | PARTIAL | VD-005 |
| 2 | AC13 | Context and latency analysis do not fabricate unavailable measurements. | Passed | VERIFIED | VD-008 |
| 2 | AC14 | TokenWise overhead is measured or estimated with correct attribution. | Partial | PARTIAL | VD-005 |
| 2 | AC15 | Local persistence works with privacy-first defaults. | Passed | PARTIAL | VD-009 |
| 2 | AC16 | Observe-only mode does not alter agent behavior. | Passed | PARTIAL | VD-009 |
| 2 | AC17 | Documented CLI commands work. | Passed | PARTIAL | VD-009 |
| 2 | AC18 | Validated JSON and human-readable reports are generated. | Passed | PARTIAL | VD-007 |
| 2 | AC19 | Phase 1 benchmark integration works. | Partial | PARTIAL | VD-009 |
| 2 | AC20 | Security and privacy tests pass. | Partial | PARTIAL | VD-006 |
| 2 | AC21 | Existing and new mandatory tests pass or environmental blockers are documented. | Passed | VERIFIED | VD-006 |
| 2 | AC22 | Documentation reflects actual functionality. | Passed | PARTIAL | VD-009 |
| 2 | AC23 | No unsupported optimization or competitive superiority claims are introduced. | Passed | PARTIAL | VD-009 |
| 2 | AC24 | Relevant changes are committed locally. | Blocked | PARTIAL | VD-004 |
| 2 | AC25 | Verified commits are pushed to the authorized GitHub development branch when permissions allow. | Blocked | BLOCKED | VD-004 |
| 2 | AC26 | Pull request is created when supported and authorized. | Blocked | BLOCKED | VD-004 |
| 3 | AC01 | Phase 2 baseline verified. | Unavailable as a per-criterion status | PARTIAL | VD-007 |
| 3 | AC02 | Existing skill and CLI compatibility preserved. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC03 | Versioned runtime schemas implemented. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC04 | Adaptive policy engine produces deterministic decisions. | Unavailable as a per-criterion status | PARTIAL | VD-008 |
| 3 | AC05 | Risk and uncertainty influence optimization eligibility. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC06 | Unknown and unsupported operations bypass optimization. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC07 | Cost-benefit evaluation accounts for optimization overhead. | Unavailable as a per-criterion status | PARTIAL | VD-005 |
| 3 | AC08 | Observe mode does not alter execution or results. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC09 | Conservative mode applies verified low-risk optimizations. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC10 | Balanced mode applies only supported validated strategies. | Unavailable as a per-criterion status | PARTIAL | VD-007 |
| 3 | AC11 | Runtime execution preserves operation semantics. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC12 | Tool capabilities are explicitly registered. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC13 | Operation fingerprinting is deterministic. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC14 | Eligible read-only caching works. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC15 | Stale and unauthorized cache reuse is prevented within tested contracts. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC16 | State-changing operations are not cached or automatically replayed. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC17 | Deterministic filtering preserves required output invariants. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC18 | Failed validation restores original behavior where safe. | Unavailable as a per-criterion status | PARTIAL | VD-007 |
| 3 | AC19 | Budget tracking distinguishes measured, estimated and unavailable usage. | Unavailable as a per-criterion status | PARTIAL | VD-005 |
| 3 | AC20 | Retry-loop detection produces evidence-backed decisions. | Unavailable as a per-criterion status | PARTIAL | VD-007 |
| 3 | AC21 | Fallback does not duplicate potentially state-changing operations. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC22 | Runtime configuration is validated and functional. | Unavailable as a per-criterion status | PARTIAL | VD-007 |
| 3 | AC23 | Optimization decisions are explainable. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC24 | Runtime telemetry integrates with Phase 2. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC25 | Controlled reference adapter demonstrates the complete runtime lifecycle. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC26 | Documented CLI commands work. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC27 | Controlled benchmarks execute successfully. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC28 | Break-even experiments include negative and neutral outcomes where observed. | Unavailable as a per-criterion status | PARTIAL | VD-008 |
| 3 | AC29 | Security and concurrency tests pass. | Unavailable as a per-criterion status | PARTIAL | VD-006 |
| 3 | AC30 | Existing and new mandatory tests pass or environmental blockers are documented. | Unavailable as a per-criterion status | VERIFIED | VD-006 |
| 3 | AC31 | Documentation accurately describes actual functionality. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC32 | No unsupported real-world optimization claims are introduced. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3 | AC33 | Relevant changes are committed locally. | Unavailable as a per-criterion status | PARTIAL | VD-004 |
| 3 | AC34 | Verified commits are pushed to the authorized development branch when permissions allow. | Unavailable as a per-criterion status | BLOCKED | VD-004 |
| 3 | AC35 | Pull request is created when supported and authorized. | Unavailable as a per-criterion status | BLOCKED | VD-004 |
| 4 | AC01 | Existing mandatory tests pass. | Passed | VERIFIED | VD-009 |
| 4 | AC02 | Repository indexing operates within explicit project authorization. | Passed | PARTIAL | VD-006 |
| 4 | AC03 | Ignore rules and resource exclusions are documented and tested. | Passed | PARTIAL | VD-009 |
| 4 | AC04 | Repository scanning and storage are bounded. | Passed | PARTIAL | VD-009 |
| 4 | AC05 | Incremental indexing handles supported resource changes. | Passed | VERIFIED | VD-009 |
| 4 | AC06 | Stale index entries are detected or invalidated. | Passed | VERIFIED | VD-007 |
| 4 | AC07 | Supported JavaScript and TypeScript symbols are extracted. | Passed | VERIFIED | VD-009 |
| 4 | AC08 | Parser failures and unsupported syntax are handled explicitly. | Passed | VERIFIED | VD-009 |
| 4 | AC09 | Supported dependency relationships are represented. | Partial | PARTIAL | VD-009 |
| 4 | AC10 | Dependency traversal is bounded and cycle-safe. | Passed | PARTIAL | VD-009 |
| 4 | AC11 | Context candidates are generated deterministically. | Passed | PARTIAL | VD-009 |
| 4 | AC12 | Relevance ranking is interpretable and reproducible. | Passed | PARTIAL | VD-009 |
| 4 | AC13 | Targeted source-range retrieval works. | Passed | VERIFIED | VD-007 |
| 4 | AC14 | Exact duplicates and overlapping ranges are handled safely. | Partial | PARTIAL | VD-009 |
| 4 | AC15 | Compression preserves documented evidence requirements. | Partial | PARTIAL | VD-007 |
| 4 | AC16 | Omitted content has explicit recovery references. | Partial | PARTIAL | VD-009 |
| 4 | AC17 | Recovery revalidates authorization and resource version. | Passed | VERIFIED | VD-006 |
| 4 | AC18 | Invalid and cross-project recovery references are rejected. | Passed | VERIFIED | VD-009 |
| 4 | AC19 | Context budgets include applicable representation overhead. | Passed | PARTIAL | VD-008 |
| 4 | AC20 | Mandatory evidence is not silently discarded. | Passed | VERIFIED | VD-007 |
| 4 | AC21 | Versioned context packs are generated and validated. | Partial | PARTIAL | VD-007 |
| 4 | AC22 | CLI workflows are reproducible. | Passed | PARTIAL | VD-009 |
| 4 | AC23 | Independent expected-evidence sets are implemented. | Passed | PARTIAL | VD-007 |
| 4 | AC24 | Full-context and lexical retrieval baselines are included. | Passed | PARTIAL | VD-007 |
| 4 | AC25 | Evidence recall and precision are measured. | Passed | PARTIAL | VD-007 |
| 4 | AC26 | Context reduction is measured against comparable baselines. | Passed | PARTIAL | VD-007 |
| 4 | AC27 | Negative results and quality degradation are preserved. | Passed | PARTIAL | VD-009 |
| 4 | AC28 | Security and privacy regression tests pass. | Passed | PARTIAL | VD-006 |
| 4 | AC29 | Existing accounting and telemetry infrastructure remains consistent. | Passed | PARTIAL | VD-005 |
| 4 | AC30 | Machine-readable and human-readable reports are generated. | Passed | PARTIAL | VD-009 |
| 4 | AC31 | No unsupported model-token or monetary savings claims are introduced. | Passed | PARTIAL | VD-005 |
| 4 | AC32 | Documentation accurately describes supported scope and limitations. | Passed | PARTIAL | VD-009 |
| 4 | AC33 | Verified changes are committed and published when permissions allow. | Blocked | BLOCKED | VD-004 |
| 4 | AC34 | No unauthorized Phase 5, Phase 6 or Phase 7 functionality is introduced. | Passed | PARTIAL | VD-009 |
| 5 | AC01 | Existing mandatory baseline tests pass. | Passed | VERIFIED | VD-007 |
| 5 | AC02 | Context evaluation integrates with shared experiment and reporting contracts. | Passed | VERIFIED | VD-009 |
| 5 | AC03 | Comparable budget-constrained retrieval baselines are supported. | Passed | VERIFIED | VD-007 |
| 5 | AC04 | Versioned quality contracts are implemented. | Passed | VERIFIED | VD-009 |
| 5 | AC05 | Existing independent validators are extended. | Passed | VERIFIED | VD-007 |
| 5 | AC06 | Validation distinguishes failure, unavailable and inconclusive outcomes. | Passed | VERIFIED | VD-007 |
| 5 | AC07 | Meaningful deterministic output tasks are implemented. | Passed | VERIFIED | VD-009 |
| 5 | AC08 | Simulated and real task outcomes are clearly distinguished. | Passed | PARTIAL | VD-009 |
| 5 | AC09 | Failure classification is evidence-based. | Passed | VERIFIED | VD-007 |
| 5 | AC10 | Unknown causes remain explicitly unknown. | Passed | VERIFIED | VD-009 |
| 5 | AC11 | Context sufficiency checks use observable evidence. | Partial | PARTIAL | VD-007 |
| 5 | AC12 | Production retrieval and recovery cannot access hidden benchmark answers. | Passed | PARTIAL | VD-007 |
| 5 | AC13 | Recovery planning is deterministic and explainable. | Passed | PARTIAL | VD-009 |
| 5 | AC14 | Recovery revalidates current authorization. | Passed | VERIFIED | VD-006 |
| 5 | AC15 | Stale and invalid recovery references are rejected. | Passed | PARTIAL | VD-009 |
| 5 | AC16 | Verification and recovery loops are bounded. | Passed | VERIFIED | VD-009 |
| 5 | AC17 | Side-effecting operations are not automatically replayed. | Passed | PARTIAL | VD-009 |
| 5 | AC18 | Retry and recovery exhaustion produce explicit outcomes. | Passed | VERIFIED | VD-009 |
| 5 | AC19 | Quality regression detection compares equivalent task contracts. | Passed | PARTIAL | VD-009 |
| 5 | AC20 | All applicable attempts are included in resource accounting. | Passed | VERIFIED | VD-005 |
| 5 | AC21 | Baseline and optimized task outcomes are independently validated. | Passed | PARTIAL | VD-007 |
| 5 | AC22 | Recovery benefit and overhead are measured. | Passed | VERIFIED | VD-008 |
| 5 | AC23 | Negative and inconclusive results are retained. | Passed | VERIFIED | VD-009 |
| 5 | AC24 | Development and held-out evaluation limitations are disclosed. | Passed | PARTIAL | VD-007 |
| 5 | AC25 | Real model-quality preservation is measured only when authorized and supported. | Blocked | BLOCKED | VD-001 |
| 5 | AC26 | Unavailable model usage and billing remain unavailable. | Passed | VERIFIED | VD-005 |
| 5 | AC27 | Security and regression tests pass. | Passed | PARTIAL | VD-006 |
| 5 | AC28 | Machine-readable and human-readable reports are generated. | Passed | PARTIAL | VD-009 |
| 5 | AC29 | Documentation accurately describes the supported scope. | Passed | PARTIAL | VD-009 |
| 5 | AC30 | Verified changes are committed and published when permissions allow. | Blocked | BLOCKED | VD-004 |
| 5 | AC31 | No unsupported quality, token or monetary savings claims are introduced. | Passed | PARTIAL | VD-005 |
| 5 | AC32 | Phase 6 and later functionality remains untouched. | Passed | PARTIAL | VD-009 |
| 6 | AC01 | Existing baseline tests pass. | Passed | VERIFIED | VD-007 |
| 6 | AC02 | Quality evaluation corpus is meaningfully expanded. | Passed | VERIFIED | VD-007 |
| 6 | AC03 | Quality development and held-out tasks are separated. | Passed | VERIFIED | VD-007 |
| 6 | AC04 | Held-out definitions are frozen before policy tuning. | Passed | PARTIAL | VD-007 |
| 6 | AC05 | Provider-independent evaluation contract is complete. | Passed | PARTIAL | VD-009 |
| 6 | AC06 | Supported strategies have versioned capability descriptions. | Passed | PARTIAL | VD-009 |
| 6 | AC07 | Task features use observable pre-execution information. | Passed | VERIFIED | VD-009 |
| 6 | AC08 | Benchmark answers remain evaluator-only. | Passed | PARTIAL | VD-009 |
| 6 | AC09 | Outcome records reuse existing provenance and accounting. | Passed | PARTIAL | VD-005 |
| 6 | AC10 | Duplicate and conflicting observations are handled. | Passed | VERIFIED | VD-009 |
| 6 | AC11 | Incompatible execution origins remain separate. | Passed | VERIFIED | VD-009 |
| 6 | AC12 | Statistical profiles expose sample size and uncertainty. | Passed | VERIFIED | VD-008 |
| 6 | AC13 | Cold-start behavior is conservative. | Passed | VERIFIED | VD-009 |
| 6 | AC14 | Strategy selection is deterministic and explainable. | Passed | VERIFIED | VD-009 |
| 6 | AC15 | Quality guardrails are enforced. | Passed | PARTIAL | VD-009 |
| 6 | AC16 | Historical success cannot bypass current authorization. | Passed | VERIFIED | VD-006 |
| 6 | AC17 | Learning uses independently validated eligible observations. | Passed | PARTIAL | VD-007 |
| 6 | AC18 | Observe and fixed modes remain supported. | Passed | PARTIAL | VD-009 |
| 6 | AC19 | Experimental adaptive behavior is explicitly opt-in. | Passed | VERIFIED | VD-008 |
| 6 | AC20 | Policy snapshots are versioned. | Passed | PARTIAL | VD-009 |
| 6 | AC21 | Policy rollback preserves security restrictions. | Partial | NOT IMPLEMENTED | VD-006 |
| 6 | AC22 | Historical storage is bounded. | Passed | VERIFIED | VD-009 |
| 6 | AC23 | Recovery selection remains safe and evidence-based. | Passed | PARTIAL | VD-007 |
| 6 | AC24 | Adaptive and fixed strategies are compared fairly. | Passed | VERIFIED | VD-008 |
| 6 | AC25 | Held-out evaluation uses a frozen policy. | Passed | VERIFIED | VD-007 |
| 6 | AC26 | Negative and unsuccessful outcomes are retained. | Passed | VERIFIED | VD-009 |
| 6 | AC27 | Selection and recovery overhead are measured. | Passed | PARTIAL | VD-008 |
| 6 | AC28 | Failed attempts remain included in resource accounting. | Passed | PARTIAL | VD-005 |
| 6 | AC29 | Unavailable actual model usage and cost remain unavailable. | Passed | VERIFIED | VD-005 |
| 6 | AC30 | Adaptive controlled mode is enabled only if justified. | Passed | VERIFIED | VD-008 |
| 6 | AC31 | Security and regression tests pass. | Passed | PARTIAL | VD-006 |
| 6 | AC32 | Machine-readable and human-readable reports are generated. | Passed | PARTIAL | VD-009 |
| 6 | AC33 | Documentation accurately describes supported scope. | Passed | PARTIAL | VD-009 |
| 6 | AC34 | Verified changes are committed and published when permissions allow. | Blocked | BLOCKED | VD-004 |
| 6 | AC35 | No unsupported model-quality, token or monetary savings claims are introduced. | Passed | PARTIAL | VD-005 |
| 6 | AC36 | Phase 7 and later functionality remains untouched. | Passed | PARTIAL | VD-009 |
| 3.5 | AC01 | Existing Phase 1–3 baseline verified. | Unavailable as a per-criterion status | VERIFIED | VD-007 |
| 3.5 | AC02 | Existing skill and CLI functionality preserved. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5 | AC03 | Actual controlled operation executor implemented. | Unavailable as a per-criterion status | VERIFIED | VD-009 |
| 3.5 | AC04 | Complete controlled runtime lifecycle works. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5 | AC05 | Safe fallback executes and is tested. | Unavailable as a per-criterion status | VERIFIED | VD-009 |
| 3.5 | AC06 | Mutable-resource cache validation works within documented contracts. | Unavailable as a per-criterion status | PARTIAL | VD-007 |
| 3.5 | AC07 | Cache reuse respects authorization and project boundaries. | Unavailable as a per-criterion status | PARTIAL | VD-006 |
| 3.5 | AC08 | Filtering preserves required invariants. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5 | AC09 | Usage accounting handles supported incremental, cumulative and final events correctly. | Unavailable as a per-criterion status | PARTIAL | VD-005 |
| 3.5 | AC10 | Configurable cost accounting works. | Unavailable as a per-criterion status | PARTIAL | VD-005 |
| 3.5 | AC11 | Per-operation budget state is updated. | Unavailable as a per-criterion status | VERIFIED | VD-009 |
| 3.5 | AC12 | Retry detection uses actual runtime evidence. | Unavailable as a per-criterion status | VERIFIED | VD-007 |
| 3.5 | AC13 | Scoped decision history is inspectable. | Unavailable as a per-criterion status | VERIFIED | VD-009 |
| 3.5 | AC14 | Benchmark runs link to telemetry and profiler reports. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5 | AC15 | Real trace compatibility is verified or explicitly blocked with evidence. | Unavailable as a per-criterion status | PARTIAL | VD-002 |
| 3.5 | AC16 | Actual controlled performance benchmarks execute. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5 | AC17 | Negative and neutral benchmark results remain visible. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5 | AC18 | Runtime overhead and break-even conditions are measured. | Unavailable as a per-criterion status | PARTIAL | VD-008 |
| 3.5 | AC19 | Concurrency tests pass within documented scope. | Unavailable as a per-criterion status | VERIFIED | VD-006 |
| 3.5 | AC20 | Security regression tests pass. | Unavailable as a per-criterion status | PARTIAL | VD-006 |
| 3.5 | AC21 | All mandatory existing and new tests pass or environmental blockers are documented. | Unavailable as a per-criterion status | VERIFIED | VD-006 |
| 3.5 | AC22 | Documentation accurately describes functionality. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5 | AC23 | No unsupported real-agent optimization claims are introduced. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5 | AC24 | Relevant changes are committed locally when Git permissions allow. | Unavailable as a per-criterion status | PARTIAL | VD-004 |
| 3.5 | AC25 | Verified changes are pushed to the authorized development branch when permissions allow. | Unavailable as a per-criterion status | BLOCKED | VD-004 |
| 3.5 | AC26 | Pull request is created when supported. | Unavailable as a per-criterion status | BLOCKED | VD-004 |
| 3.5 | AC27 | Phase 4 readiness is explicitly evaluated. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5 | AC28 | No unauthorized Phase 4 or later functionality has been introduced. | Unavailable as a per-criterion status | PARTIAL | VD-009 |
| 3.5C | AC01 | Existing baseline tests pass. | Passed | VERIFIED | VD-007 |
| 3.5C | AC02 | Shared usage accounting remains consistent. | Passed | PARTIAL | VD-005 |
| 3.5C | AC03 | Cached and reasoning tokens are not double-counted. | Passed | VERIFIED | VD-005 |
| 3.5C | AC04 | Missing usage remains unavailable. | Passed | VERIFIED | VD-005 |
| 3.5C | AC05 | Pricing helper is integrated into profiler reports. | Passed | PARTIAL | VD-009 |
| 3.5C | AC06 | Cost provenance and billing semantics are explicit. | Passed | PARTIAL | VD-005 |
| 3.5C | AC07 | Actual controlled operations update supported budget metrics. | Passed | VERIFIED | VD-009 |
| 3.5C | AC08 | Duplicate budget accounting is prevented. | Passed | PARTIAL | VD-005 |
| 3.5C | AC09 | Benchmark runs correlate with telemetry sessions. | Passed | VERIFIED | VD-009 |
| 3.5C | AC10 | Runtime decisions correlate with benchmark operations. | Passed | VERIFIED | VD-009 |
| 3.5C | AC11 | Unified reports contain supported usage, cost and outcome metrics. | Partial | PARTIAL | VD-005 |
| 3.5C | AC12 | Cost per successful task is calculated correctly. | Passed | VERIFIED | VD-005 |
| 3.5C | AC13 | Failed attempts are handled correctly. | Passed | VERIFIED | VD-009 |
| 3.5C | AC14 | Synthetic and real measurements remain distinguishable. | Passed | VERIFIED | VD-009 |
| 3.5C | AC15 | End-to-end controlled workflow is reproducible. | Passed | VERIFIED | VD-009 |
| 3.5C | AC16 | New and existing mandatory tests pass. | Passed | PARTIAL | VD-009 |
| 3.5C | AC17 | Documentation accurately describes implementation and limitations. | Passed | PARTIAL | VD-009 |
| 3.5C | AC18 | Verified changes are committed and pushed when permissions allow. | Blocked | BLOCKED | VD-004 |
| 3.5D | AC01 | Existing baseline tests pass. | Passed | VERIFIED | VD-007 |
| 3.5D | AC02 | Direct baseline configuration is implemented. | Passed | VERIFIED | VD-007 |
| 3.5D | AC03 | All four runtime configurations are comparable within documented contracts. | Passed | PARTIAL | VD-009 |
| 3.5D | AC04 | Runtime overhead is instrumented. | Partial | PARTIAL | VD-008 |
| 3.5D | AC05 | Representative workload suite is implemented. | Partial | PARTIAL | VD-009 |
| 3.5D | AC06 | Benchmark methodology includes warm-up and repeated measurements. | Passed | VERIFIED | VD-009 |
| 3.5D | AC07 | Execution order effects are addressed. | Passed | VERIFIED | VD-009 |
| 3.5D | AC08 | Cache verification work is measured. | Passed | PARTIAL | VD-009 |
| 3.5D | AC09 | Filtering effectiveness is measured. | Passed | VERIFIED | VD-009 |
| 3.5D | AC10 | Fallback overhead is measured. | Passed | VERIFIED | VD-008 |
| 3.5D | AC11 | Independent correctness validators execute. | Passed | VERIFIED | VD-007 |
| 3.5D | AC12 | Invalid optimization outcomes are not classified as successes. | Passed | PARTIAL | VD-009 |
| 3.5D | AC13 | Actual runtime measurements remain separate from synthetic model usage. | Passed | VERIFIED | VD-005 |
| 3.5D | AC14 | Negative and neutral results are preserved. | Passed | VERIFIED | VD-009 |
| 3.5D | AC15 | Break-even analysis is produced. | Passed | PARTIAL | VD-008 |
| 3.5D | AC16 | Policy calibration is evaluated against measured results. | Passed | PARTIAL | VD-009 |
| 3.5D | AC17 | Unified accounting and telemetry correlation remain functional. | Partial | PARTIAL | VD-005 |
| 3.5D | AC18 | Existing and new mandatory tests pass. | Passed | VERIFIED | VD-009 |
| 3.5D | AC19 | Machine-readable benchmark reports are generated. | Passed | VERIFIED | VD-009 |
| 3.5D | AC20 | Human-readable benchmark reports are generated. | Passed | PARTIAL | VD-009 |
| 3.5D | AC21 | Documentation accurately describes limitations. | Passed | PARTIAL | VD-009 |
| 3.5D | AC22 | No unsupported billed-token savings claims are introduced. | Passed | PARTIAL | VD-005 |
| 3.5D | AC23 | Verified changes are committed and pushed when permissions allow. | Blocked | BLOCKED | VD-004 |
| 3.5D | AC24 | No unauthorized Phase 4 functionality is introduced. | Passed | PARTIAL | VD-009 |
| 3.5E | AC01 | Existing baseline tests pass. | Passed | VERIFIED | VD-007 |
| 3.5E | AC02 | Security threat model accurately defines supported boundaries. | Passed | PARTIAL | VD-006 |
| 3.5E | AC03 | Concurrent same-resource operations are tested. | Passed | VERIFIED | VD-006 |
| 3.5E | AC04 | Concurrent different-resource operations are tested. | Passed | VERIFIED | VD-006 |
| 3.5E | AC05 | Cache population, invalidation and eviction are tested under concurrency. | Partial | PARTIAL | VD-006 |
| 3.5E | AC06 | Authorization changes are handled safely. | Passed | VERIFIED | VD-006 |
| 3.5E | AC07 | Cross-project and cross-permission isolation are verified. | Passed | PARTIAL | VD-006 |
| 3.5E | AC08 | Supported path traversal cases are rejected. | Passed | VERIFIED | VD-009 |
| 3.5E | AC09 | Supported resource modification and replacement cases are tested. | Passed | VERIFIED | VD-009 |
| 3.5E | AC10 | Symlink and platform-specific limitations are documented. | Passed | PARTIAL | VD-006 |
| 3.5E | AC11 | Cached results cannot bypass current authorization. | Passed | VERIFIED | VD-006 |
| 3.5E | AC12 | Invalid optimization outputs trigger safe recovery. | Passed | VERIFIED | VD-009 |
| 3.5E | AC13 | Underlying operation errors remain distinguishable. | Passed | PARTIAL | VD-009 |
| 3.5E | AC14 | Timeout and cancellation behavior is tested. | Passed | VERIFIED | VD-009 |
| 3.5E | AC15 | Resource limits are bounded and validated. | Partial | PARTIAL | VD-007 |
| 3.5E | AC16 | Telemetry import rejects malformed and oversized inputs. | Passed | VERIFIED | VD-009 |
| 3.5E | AC17 | Sensitive raw telemetry content is excluded from reports. | Passed | VERIFIED | VD-009 |
| 3.5E | AC18 | Embedded instruction-like telemetry content remains inert. | Passed | PARTIAL | VD-009 |
| 3.5E | AC19 | Concurrent accounting avoids duplicate consumption records. | Passed | VERIFIED | VD-006 |
| 3.5E | AC20 | Benchmark and session correlation remains consistent. | Passed | PARTIAL | VD-009 |
| 3.5E | AC21 | Synthetic and real data origins remain distinguishable. | Passed | PARTIAL | VD-009 |
| 3.5E | AC22 | Critical and high-severity confirmed defects are corrected or explicitly block readiness. | Passed | PARTIAL | VD-006 |
| 3.5E | AC23 | Existing and new mandatory tests pass. | Passed | VERIFIED | VD-009 |
| 3.5E | AC24 | Platform-specific test skips are documented. | Passed | PARTIAL | VD-009 |
| 3.5E | AC25 | Available CI configuration supports reproducible verification. | Passed | PARTIAL | VD-009 |
| 3.5E | AC26 | Real Codex trace verification succeeds or remains explicitly blocked. | Blocked | BLOCKED | VD-002 |
| 3.5E | AC27 | Phase 3.5D reporting gaps are corrected where practical or documented. | Passed | PARTIAL | VD-009 |
| 3.5E | AC28 | No unsupported security, compatibility or savings claims are introduced. | Passed | PARTIAL | VD-006 |
| 3.5E | AC29 | Verified changes are committed and pushed when permissions allow. | Blocked | BLOCKED | VD-004 |
| 3.5E | AC30 | No unauthorized Phase 4 functionality is introduced. | Passed | PARTIAL | VD-009 |
| 4.5 | AC01 | Existing baseline tests pass. | Passed | VERIFIED | VD-007 |
| 4.5 | AC02 | Context representation overhead is measured by component. | Partial | PARTIAL | VD-008 |
| 4.5 | AC03 | Compact model-facing context is implemented. | Passed | VERIFIED | VD-009 |
| 4.5 | AC04 | Runtime-side metadata remains bounded and recoverable. | Passed | PARTIAL | VD-009 |
| 4.5 | AC05 | Granular fallback retrieval is implemented. | Passed | PARTIAL | VD-007 |
| 4.5 | AC06 | The active-query regression is investigated and corrected where feasible. | Passed | VERIFIED | VD-009 |
| 4.5 | AC07 | Budget planning preserves mandatory pinned context. | Passed | VERIFIED | VD-009 |
| 4.5 | AC08 | Production ranking does not use benchmark answer keys. | Passed | PARTIAL | VD-009 |
| 4.5 | AC09 | Supported dependency relationships are improved. | Partial | PARTIAL | VD-009 |
| 4.5 | AC10 | Dependency traversal remains bounded. | Passed | PARTIAL | VD-009 |
| 4.5 | AC11 | Cross-file redundancy handling preserves provenance. | Partial | NOT IMPLEMENTED | VD-009 |
| 4.5 | AC12 | Known omitted content has appropriate recovery coverage. | Passed | PARTIAL | VD-009 |
| 4.5 | AC13 | Recovery revalidates current authorization and version. | Passed | VERIFIED | VD-006 |
| 4.5 | AC14 | Independent context-pack validation is implemented. | Passed | VERIFIED | VD-007 |
| 4.5 | AC15 | Invalid and inconsistent packs are rejected. | Passed | VERIFIED | VD-009 |
| 4.5 | AC16 | Expanded benchmark corpus is implemented. | Partial | PARTIAL | VD-007 |
| 4.5 | AC17 | Development and held-out evaluation tasks are separated. | Blocked | PARTIAL | VD-007 |
| 4.5 | AC18 | Meaningful lexical and structural baselines are included. | Passed | PARTIAL | VD-007 |
| 4.5 | AC19 | Evidence recall and precision are measured. | Passed | PARTIAL | VD-007 |
| 4.5 | AC20 | Model-facing and total artifact sizes are reported separately. | Passed | PARTIAL | VD-009 |
| 4.5 | AC21 | Negative outcomes and evidence loss are preserved. | Passed | PARTIAL | VD-007 |
| 4.5 | AC22 | Context benchmark integrates with existing orchestration. | Partial | PARTIAL | VD-009 |
| 4.5 | AC23 | Existing telemetry and accounting remain consistent. | Passed | PARTIAL | VD-005 |
| 4.5 | AC24 | Security and regression tests pass. | Passed | PARTIAL | VD-006 |
| 4.5 | AC25 | Installation reproducibility is verified or explicitly blocked. | Blocked | VERIFIED | VD-003 |
| 4.5 | AC26 | Machine-readable and human-readable reports are generated. | Passed | PARTIAL | VD-009 |
| 4.5 | AC27 | No unsupported token or monetary savings claims are introduced. | Passed | PARTIAL | VD-005 |
| 4.5 | AC28 | Documentation accurately describes remaining limitations. | Passed | PARTIAL | VD-009 |
| 4.5 | AC29 | Verified changes are committed and pushed when permissions allow. | Blocked | BLOCKED | VD-004 |
| 4.5 | AC30 | No unauthorized Phase 5 or later functionality is introduced. | Passed | PARTIAL | VD-009 |
| 4.5-final | AC01 | Existing mandatory tests pass. | Passed | VERIFIED | VD-009 |
| 4.5-final | AC02 | At least 24 meaningful retrieval tasks are implemented. | Passed | VERIFIED | VD-007 |
| 4.5-final | AC03 | At least four distinct repository structures are evaluated. | Passed | VERIFIED | VD-009 |
| 4.5-final | AC04 | Development and held-out tasks are separated. | Passed | VERIFIED | VD-007 |
| 4.5-final | AC05 | Held-out definitions are frozen before final tuning. | Passed | PARTIAL | VD-007 |
| 4.5-final | AC06 | Production retrieval does not access expected evidence. | Passed | PARTIAL | VD-007 |
| 4.5-final | AC07 | Every baseline reports required evidence recall. | Passed | VERIFIED | VD-007 |
| 4.5-final | AC08 | Every baseline reports comparable delivered context size. | Partial | PARTIAL | VD-007 |
| 4.5-final | AC09 | Budget compliance and mandatory evidence are evaluated. | Partial | PARTIAL | VD-007 |
| 4.5-final | AC10 | Documentation fallback failure is reproduced and investigated. | Passed | PARTIAL | VD-009 |
| 4.5-final | AC11 | Generalized documentation retrieval is tested. | Passed | VERIFIED | VD-007 |
| 4.5-final | AC12 | Simplest-sufficient retrieval is evaluated. | Passed | VERIFIED | VD-007 |
| 4.5-final | AC13 | Additional retrieval complexity is justified by measured outcomes. | Passed | PARTIAL | VD-007 |
| 4.5-final | AC14 | Representation overhead is reported transparently. | Passed | VERIFIED | VD-008 |
| 4.5-final | AC15 | Context evaluation integrates with the main benchmark runner. | Partial | PARTIAL | VD-009 |
| 4.5-final | AC16 | Independent pack validation remains operational. | Passed | VERIFIED | VD-007 |
| 4.5-final | AC17 | Recovery and authorization protections remain intact. | Passed | PARTIAL | VD-006 |
| 4.5-final | AC18 | Negative and unsuccessful results are retained. | Passed | VERIFIED | VD-009 |
| 4.5-final | AC19 | Held-out aggregate results are reported separately. | Passed | VERIFIED | VD-007 |
| 4.5-final | AC20 | Existing security and regression tests pass. | Passed | VERIFIED | VD-006 |
| 4.5-final | AC21 | Installation is verified or explicitly blocked. | Blocked | VERIFIED | VD-003 |
| 4.5-final | AC22 | No unsupported model-token or monetary savings claims are introduced. | Passed | PARTIAL | VD-005 |
| 4.5-final | AC23 | Machine-readable and human-readable reports are generated. | Passed | PARTIAL | VD-009 |
| 4.5-final | AC24 | Verified changes are committed and published when permissions allow. | Blocked | BLOCKED | VD-004 |
| 4.5-final | AC25 | Phase 5 and later functionality remains untouched. | Passed | PARTIAL | VD-009 |
| 3.5B | AC01 | Existing tests pass. | Passed locally | VERIFIED | VD-009 |
| 3.5B | AC02 | At least one documented native agent trace format is supported. | Documented Codex exec JSONL subset implemented | VERIFIED | VD-002 |
| 3.5B | AC03 | Adapter format assumptions are verified. | Verified against upstream docs and event types. Installed CLI verified via version and help. Real capture remains unverified. | VERIFIED | VD-009 |
| 3.5B | AC04 | Canonical normalization works. | Passed in synthetic regression tests | VERIFIED | VD-009 |
| 3.5B | AC05 | Usage accounting avoids double-counting. | Passed in synthetic regression tests | VERIFIED | VD-005 |
| 3.5B | AC06 | Missing measurements remain unavailable. | Passed in synthetic regression tests | VERIFIED | VD-009 |
| 3.5B | AC07 | Sensitive raw trace content is not persisted by default. | Passed in synthetic regression tests | VERIFIED | VD-009 |
| 3.5B | AC08 | Regression tests cover supported and malformed inputs. | Passed in synthetic regression tests | VERIFIED | VD-009 |
| 3.5B | AC09 | A real authorized trace is successfully imported, or the requirement is explicitly blocked. | Blocked, no authorized real trace available | VERIFIED | VD-002 |
| 3.5B | AC10 | Documentation accurately describes supported capabilities. | Passed, format and limitations documented | PARTIAL | VD-009 |
| 3.5B | AC11 | Relevant changes are committed and pushed when permissions allow. | Blocked where local Git metadata or network access is denied | BLOCKED | VD-004 |
| 0 | Unavailable | Unavailable | Unavailable | BLOCKED | VD-010 |
| 3.5A | Unavailable | Unavailable | Unavailable | BLOCKED | VD-010 |

## Stage 2 overlay

The Stage 1 statuses above are preserved. For current evidence, see the [Stage 2 report](PHASE_6_5_STAGE_2_QUALIFICATION.md) and [machine-readable results](stage-2-results.json). Phase 6 AC21 gains verified in-memory snapshot restoration under the current read-only advisory scope. Persisted rollback remains outside that evidence. Phase 2 and Phase 3.5B real Codex criteria remain blocked. Source-backed compact validation, bounded recovery and controlled runtime checks were rerun. This overlay does not change any historical phase exit criteria.

## Stage 3 reassessment

Before and after, 347 entries remain: 124 verified, 198 partial, 23 blocked, and 2 not implemented. The 23 blocked include the two unavailable original lists (Phase 0 and 3.5A), so there are 345 recovered criteria. No status changed. See the Stage 3 evidence annotations in [the machine-readable record](phase-0-to-6-traceability.json).

## C2 preflight update

Phase 3.5B actual telemetry compatibility remains blocked. C2 added local preflight and fixture regression evidence without promoting historical statuses.

## C1 final reassessment

The exact published and CI-tested trees match. Only Phase 4.5 AC25 and Phase 4.5-final AC21 move from BLOCKED to VERIFIED on hosted clean-install evidence. Across 347 entries, the new counts are 126 verified, 198 partial, 21 blocked and 2 not implemented. Earlier counts remain above as a historical snapshot.

## C2 execution result

The approved invocation emitted no telemetry. Phase 3.5B actual-agent compatibility remains blocked, with historical counts unchanged.

## C2 final reassessment

Phase 3.5B AC02, AC03 and AC09 are VERIFIED for the tested Codex CLI 0.177.3 JSONL format and [actual authorized capture](ACTUAL_TELEMETRY_RECONCILIATION.md). Counts across 347 entries are 129 verified, 196 partial, 20 blocked and 2 not implemented. Prior totals above are historical.
