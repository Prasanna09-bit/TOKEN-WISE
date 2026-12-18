# Rule classification and dispositions

The [inventory CSV](instruction-inventory.csv) is the row-level matrix. One primary label per unit. A classification identifies the dominant purpose, without ruling out secondary effects. C/D coverage is a design judgment and does not change host policy.

| Category | Units | Meaning and default research action |
|---|---:|---|
| A | 12 | Essential correctness. Retain the constraint. |
| B | 8 | Essential security. Retain the constraint and rely on the host to enforce permissions. |
| C | 21 | Quality preservation. Retain independent validation and required evidence. |
| D | 21 | Direct optimization guidance. Consolidate equivalent guidance. |
| E | 29 | Conditional optimization. Scope by workload and available tools. |
| F | 7 | Candidate agent-native duplication. Investigate exact backend behavior. |
| G | 14 | Semantic duplication. Test consolidated wording. |
| H | 4 | Explanatory sections. Keep discoverable for owners outside minimal payloads. |
| I | 3 | Unsupported optimization premise. Investigate with comparative data. |
| J | 13 | Potentially conflicting. Replace absolute language with a conditional research treatment. |
| K | 6 | Candidate for programmatic enforcement. Require an authorized boundary. |
| L | 0 | Insufficient classification evidence. No units assigned this primary category. |

Examples of why the classifications matter: CACHE-6 protects freshness and remains necessary in any cache. CR-12 protects evidence completeness. TR-12 guards required security checks. CR-5 and TR-5 need explicit failure/output preservation before compression. RES-5's repeated sufficiency checks could add work, which remains a hypothesis. DEL-6 relies on a host control and evidence that tier changes preserve required quality. Conditional policies and omissions in the research candidates do not weaken existing permissions or checks.
