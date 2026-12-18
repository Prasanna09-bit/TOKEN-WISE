# Candidate architectures

| Path | Enforceability and dependencies | Optimization and quality | Evidence, security, burden |
|---|---|---|---|
| A. Instruction only | Agent follows a short profile by choice. Portable when host supports explicit prompt text. Strong model dependence. | Low-cost test of behavior, overhead paid on delivery. Quality guardrails are requests. | Paired real usage plus independent validation is feasible when approved. Small maintenance surface. Agent compliance and isolation open. |
| B. Deterministic programmatic | Explicit host owns a bounded context or tool-result surface. Lower model dependence, host-specific wiring. | Controls outgoing bytes, with narrow schema/retention invariants. General task quality remains external. | Byte and retention checks offline, actual usage with matched traces. Authorization and stale-state checks are essential. Moderate maintenance. |
| C. Hybrid adaptive | Host owns delivery and evaluator, policy chooses eligible transforms. Strongest integration contract and data dependency. | Potential task-specific wins. May amplify ranking errors and introduce retries or variance. | Requires comparable independent observations and isolated evaluation. Greatest complexity and maintenance. Current adaptive advice matched fixed lexical on historical data. |

The smallest credible core is B for a single input surface with a bounded fixed lexical baseline, actual telemetry reconciliation and independent outcomes. A remains a cheap separate hypothesis. Hold C until repeatable evidence shows an advantage over B and identifies which error cases require adaptation. No architectural alternative is implemented by this audit.
