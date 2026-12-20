# Instruction inventory

[Machine-readable inventory](instruction-inventory.csv) lists 138 indexed units: 101 numbered module rules, 25 kernel units, 9 Lite units, and 3 generated guidance/data surfaces. Kernel and Lite units are indexed by section or workflow step, with supporting paragraphs covered by the parent unit. These labels are audit identifiers. They do not change source identifiers or imply independent effects. Line references target the audited checkout. Numbered rule headings are exact source intent. Activation, overlap and removal risks are documented judgments. Shared dependencies and risk descriptions apply at family level.

| Source | Delivery and trigger |
|---|---|
| [Kernel](../../../SKILL.md) | Host may load it directly or through every non-Lite bundle. Progressive modules only add input when the host/agent reads or embeds them. |
| [Lite](../../../profiles/tokenwise-lite.md) | Standalone byte-for-byte selection by packer. C3 B appends exact frozen LF Lite plus separator. |
| [Packer](../../../tools/tokenwise.mjs) | Core, coding, research, MCP, delegation and full combine kernel and fixed module lists. Default includes checklist text. Compact mode truncates each module at its checklist heading. Generated bundles contain the source rules mapped by profile in the CSV, not extra rules. |
| [Installation](../../installation.md), [integration](../../integrations.md), [template](../../../templates/SKILL.template.md) | Setup and composition examples for humans. The template becomes model-facing only when someone uses it to build and deliver a profile. Installation documentation and examples are not automatically appended by the analyzed packers. Kernel-embedded examples do count. |
| [Compact delivery](../../../packages/benchmark/src/context/compact.ts) | Literal provenance/safety guidance accompanies compact delivered snippets. Its instructions reach a model only when a host sends the pack. A compact context pack is separate from a compact instruction bundle. |
| [Recovery](../../../packages/benchmark/src/quality/engine.ts), [advisory](../../../packages/benchmark/src/learning/policy.ts), [runtime](../../../packages/benchmark/src/runtime/runtime.ts) | Local structured decisions, status and exception text. No automatic delivery to a model was found. Recovery emits authorized source and action records in fixtures. Recommendations remain distinct from selection. Status strings are excluded from profile footprints. |

Unnumbered checklists, examples, formatting and frontmatter are counted in payload bytes. They are supporting material grouped under their enclosing section or module. The source paths are local. External wrappers and private agent configuration are outside this inventory.
