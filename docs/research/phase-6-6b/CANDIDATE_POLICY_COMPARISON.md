# Experimental candidate policies

All treatments are **EXPERIMENTAL — NOT QUALITY QUALIFIED**. Scope is incremental instruction payload. See [fingerprints](candidates/fingerprints.json).

| Candidate | Bytes / estimated tokens | Coverage and enforcement | Burden and break-even hypothesis |
|---|---:|---|---|
| A | 0 / 0 | Host policy and original task remain. No added TokenWise instructions. | Lowest incremental footprint. Required baseline under matched controls. |
| B | 1,614 / 400 | Frozen Lite guidance and separator. Agent compliance unmeasured. | Low maintenance. Requires more avoided usage than its added delivery and retries. |
| C | 453 / 114 | Explicit scope, correctness, evidence preservation, narrow retrieval, independent checks and stopping. Advisory. | Smaller proposed break-even hurdle than B. Essential outcomes still require measurement. |
| D | 569 / 143 | Same safety and correctness protections with task-triggered retrieval, edit and recovery clauses. Entire text is delivered uniformly. | Adds conditional detail vs C. Benefit depends on task mix and agent compliance. |
| E | Unavailable | Design-only fixed lexical gate, typed filtering, explicit authorized host and independent checks. | Medium integration cost. Potential direct control, unavailable at the external agent boundary. |

C/D retain or consolidate the essential correctness, security and quality rules in categories A/B/C. They retain core targeted retrieval and stopping concepts. They omit source-specific checklists, diagrams, worked examples, tier selection, prefix claims, automatic delegation, and speculative caching assumptions. D retains the relevant recovery concept without hard-coding the two-strike policy. Both preserve required diagnostics and disallow invented claims of successful validation. Detailed source dispositions are in the inventory. Omission from a research payload does not remove any active host control or production rule.

A/B/C/D can become eligible for an instruction-only trial after owner approval and a qualified boundary. E remains blocked on a safe, enforceable host delivery interface and needs a separate programmatic comparison.
