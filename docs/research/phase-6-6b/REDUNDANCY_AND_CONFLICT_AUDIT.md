# Redundancy and conflict audit

Deterministic scan compared trimmed whole lines with one leading Markdown bullet marker removed. Input was SKILL and ten modules, with lines shorter than 30 characters, headings, table and quote rows, and code fences excluded. The only exact duplicate in that scan was a recurring box-drawing line in memory.md. Generated profiles contain zero repeated numbered IDs. These checks do not detect paraphrases or establish absence of duplicate multi-line meaning.

| Finding | Severity / confidence | Example and analysis |
|---|---|---|
| Repeated read guidance | Medium / high | Kernel workflow steps 4–6, CR-2/3, CODE-4/5 and TR-6 all target repeated or broad reads. Retain one narrow-and-expand rule with mutation invalidation. |
| Repeated stop gates | Medium / high | SKILL principle 5, OUT-8, RES-10, TR-9 and multiple SC-STOP headings. Preserve the conjunctive quality/requirements gate. Individual triggers such as available information or passing one check may be misread as enough to stop. |
| Prefix stability vs invalidation | High / high semantic | CACHE-2 favors a stable prefix while CACHE-6 requires invalidation after mutation. Freshness and authorization take precedence, even if cache reuse falls. |
| Compression vs evidence | High / high semantic | Lite's log filtering and CR-5/TR-5 can hide details needed by ERR-7, TR-11 and CR-12. Preserve diagnostic and safety evidence before reducing output. |
| Repeated classification and checking | Medium / medium | SKILL classifies then recaps checks at several stages. RES-5 checks after each retrieval. For bounded simple tasks this could add reasoning/tool work. No measured causal effect. |
| Recovery vs terminal stop | Medium / medium | ERR-1 and Lite's two-strike guidance allow diagnosis, while SC-CONTINUE items may encourage repeated work when checks fail. Explicit attempt and evidence limits resolve the tension. |
| Repeated examples, checklists and formatting | Medium / high for bytes | Bundled checklists repeat rule summaries. Compact Full removes 3,843 bytes with identical numbered IDs. This does not prove semantic equivalence. Preserve required formats and independently compare shorter variants. |
| Host behavior overlap | Medium / medium | Sandbox approval, write authorization, and structured schemas can enforce concrete limits. General planning, memory compaction, retrieval, retries and response truncation are not established as equivalent in the pinned tested configuration. |

Based on the repository's recorded CLI checks and [C3 plan](../../qualification/C3_EXECUTION_PLAN.md), model/reasoning flags, explicit approval and sandbox selection are available in pinned help. Windows V2 evidence only demonstrates the observed write policy and failed protected reads. Provider prompt cache behavior, automatic file selection, hidden output truncation, compaction, retry and planning defaults remain unverified for the proposed comparison. No instruction is credited for a native feature solely because the feature exists somewhere.
