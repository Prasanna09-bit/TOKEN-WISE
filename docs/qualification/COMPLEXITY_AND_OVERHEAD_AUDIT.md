# Complexity and instruction overhead

The measurement in [stage-3-results.json](stage-3-results.json) gives on-disk bytes for the skill, rules, profiles and integration instructions. The byte/4 column is a coarse estimate. These files are alternative or selectable inputs and their sum does not represent an agent load. There is no live tool schema payload, context manifest delivery, tokenizer count or provider usage measurement to reconcile. Recovery instructions are included as a rule file. The historical compact manifest and delivered context are separate values in the [Stage 2 evidence](stage-2-results.json).

| Component | Consumer, trade-off and disposition |
|---|---|
| Skill and legacy CLI | Local packaging and behavioral guidance. Instruction bytes create potential context cost. Keep the CLI and prefer a narrow loaded profile for testing. |
| Benchmark and report | Maintainer reproducibility. Fixture TS/Zod tooling adds install and maintenance cost. Keep as offline development tooling. |
| Canonical telemetry, Codex adapter, accounting | Local profiler and synthetic accounting. Retain explicit file selection and metadata validation. Real compatibility and billing evidence are open. |
| Controlled executor and observe | Host library consumers get bounded reads and decision records. Retain the trusted host requirement and observe default. |
| Runtime cache and filter | Verified reads recur even on cache hits and Stage 2 found no meaningful latency benefit. Keep cache off by default and filtering opt-in for its structured contract. |
| Lexical retrieval | Local context consumers. Capped lexical retained required evidence for 12/12 held-out lookups at 479 median bytes. Retain as the smallest experimental agent context interface. |
| Structural, compact and recovery | Optional source metadata and retries incur artifact bytes and maintenance. Compact retained evidence in 11/12 at 551 median delivered bytes. Prefer lexical; retain optional modes. |
| Strategy advisory and snapshots | Offline runner. No held-out benefit over fixed lexical. Retain experimental and do not execute advisory recommendations automatically. |
| Native interception and automatic adaptive execution | No qualified consumer or overhead measurement. Keep unavailable. |

Proposed simplification for owner review: keep explicit telemetry inspection, local accounting and bounded lexical context as the smallest supported surface. Defer host interception and durable adaptive state. Keep compact and recovery out of the default path. Relevant paths are the benchmark runtime, context, quality and learning modules and the agent-facing profiles. No component deletion was made.
