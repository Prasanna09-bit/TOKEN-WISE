# TokenWise — Configuration Guide

TokenWise works out of the box with no configuration required. This document describes
optional configuration options for customizing behavior.

---

## Default Behavior

When loaded without configuration, TokenWise:
- Uses `SKILL.md` as the behavioral core and loads individual `rules/*.md` files on demand when triggered (or uses a compiled profile via `tools/tokenwise.mjs pack`).
- Automatically classifies task complexity.
- Applies the adaptive policy based on classification.
- Enforces the quality safeguard on all decisions.

> **Note:** The YAML blocks below are illustrative prompt/agent configuration hints for agents that read custom rules. The current v1.1.0 CLI (`tools/tokenwise.mjs`) does not parse a `tokenwise.yaml` runtime config file.

---

## Selective Rule Loading

If your agent supports loading individual rule files, you can load only the rules
relevant to your use case.

| Use Case | Recommended Rules |
|----------|------------------|
| Coding agent only | `SKILL.md`, `rules/context.md`, `rules/tools.md`, `rules/coding.md`, `rules/output.md`, `rules/stop-conditions.md` |
| Research agent only | `SKILL.md`, `rules/context.md`, `rules/tools.md`, `rules/research.md`, `rules/output.md`, `rules/stop-conditions.md` |
| General-purpose agent | All rule files |
| Memory-constrained agent | `SKILL.md` only (core workflow included) |

---

## Complexity Level Defaults

In most cases, let the agent classify complexity automatically. However, if your agent
has a known workload profile, you can hint the default level:

```yaml
# Example configuration hint (format depends on your agent)
tokenwise:
  default_complexity: moderate
```

Valid values: `simple`, `moderate`, `complex`, `deep`

> **Note:** This is a hint, not a hard constraint. The agent should still reclassify
> if the actual task differs from the default.

---

## Model Routing (Optional)

TokenWise provides guidance for routing tasks to different models based on complexity.
This is a pattern, not a hard requirement.

### Pattern

```
Task
 ↓
Classify complexity
 ├── Simple   → Smaller, faster model
 ├── Moderate → Medium model
 └── Complex  → Stronger model
```

### Implementation

Model routing must be implemented at the agent or infrastructure level. TokenWise
provides the classification; the routing decision is made by the agent's orchestration
layer.

TokenWise does not hard-code any model names or providers. A sample routing mapping:

```yaml
# Example — provider and model names are illustrative only
routing:
  simple:
    model: "your-fast-model"
  moderate:
    model: "your-medium-model"
  complex:
    model: "your-strong-model"
```

Adjust to your provider's model names and API.

---

## Caching Configuration

TokenWise recommends caching stable information within a session. Whether caching is
available depends on your agent implementation.

Candidates for caching:
- Repository structure / directory trees
- Database schemas
- API schemas
- Documentation indexes
- Configuration files that do not change during the session

If your agent supports explicit caching, enable it for these resource types.

---

## RAG Integration

If your agent uses a RAG (Retrieval-Augmented Generation) system:

1. Configure the RAG system to return **chunks**, not full documents.
2. Set a relevance score threshold to filter low-relevance chunks.
3. Limit the number of chunks returned per query to what is needed.
4. Do not pass all retrieved chunks to the model; rank and filter first.

TokenWise does not require a specific RAG implementation. Apply these principles to
whatever RAG system your agent uses.

---

## MCP Configuration

When using MCP (Model Context Protocol) tools:

- Prefer MCP tools with field selection support.
- Enable result filtering at the MCP tool level where available.
- Configure MCP tools to return minimal result sizes where possible.
- Use MCP tool descriptions to help the agent select the most specific tool.

No TokenWise-specific MCP configuration is required. The agent follows the tool rules
in [`rules/tools.md`](../rules/tools.md).

---

## Disabling Individual Rules

If a specific rule conflicts with your agent's design, you can disable it by noting the
exception in your agent's system configuration.

Example:
```
# Load TokenWise but disable OUT-8 (stop-when-done)
# because our agent always appends a standard footer.
tokenwise:
  disabled_rules:
    - OUT-8
```

> **Caution:** Disabling rules reduces the effectiveness of TokenWise optimization.
> Disable only rules that genuinely conflict with your agent's requirements.

---

## No Configuration Required

For most use cases, no configuration is needed. Load `SKILL.md` and the relevant
rule files, and TokenWise will operate with its default adaptive behavior.
