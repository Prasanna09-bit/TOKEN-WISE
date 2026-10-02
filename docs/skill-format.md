# TokenWise Skill Format Specification

**Version:** 1.0
**Status:** Stable

This document specifies the **TokenWise Skill Format** — a standardized format for
creating AI-agent skill files. TokenWise uses this format for its own `SKILL.md` and
provides it as a reusable standard for other developers to create their own skills.

---

## What Is a Skill?

A **skill** is a structured instruction document that an AI agent loads to modify or
extend its behavior. A skill can:
- Define optimization rules (like TokenWise).
- Teach the agent a specialized workflow.
- Provide domain-specific expertise.
- Enforce specific behavioral constraints.
- Define a reusable agent persona or mode.

Skills are intended to be:
- **Human-readable** — written in Markdown.
- **Machine-parseable** — with YAML frontmatter for metadata.
- **Agent-agnostic** — usable across different AI agents.
- **Self-contained** — the skill file describes everything needed to use it.

---

## The SKILL.md File

Every skill is defined in a file named `SKILL.md`. This file contains:

1. **YAML frontmatter** — structured metadata.
2. **Markdown body** — the skill's instructions.

---

## YAML Frontmatter

The frontmatter is a YAML block delimited by `---` at the start of the file.

### Full Example

```yaml
---
format_version: "1.0"
name: my-skill
version: "1.2.3"
description: >
  A brief description of what this skill does and when to use it.
author: Your Name or Organization
license: MIT
category: optimization
tags:
  - ai-agent
  - llm
  - your-tag
compatibility:
  - any MCP-compatible agent
  - custom-agent-name
dependencies:
  - other-skill-name
---
```

---

## Metadata Fields

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `format_version` | String | Skill format specification version. Use `"1.0"` for this spec. |
| `name` | String | Unique skill identifier. Lowercase, hyphens allowed. |
| `version` | String | Skill version in semantic versioning format (MAJOR.MINOR.PATCH). |
| `description` | String | Short description of the skill's purpose. |
| `author` | String | Author name or organization. |
| `license` | String | License identifier (e.g., `MIT`, `Apache-2.0`). |

### Optional Fields

| Field | Type | Description |
|-------|------|-------------|
| `category` | String | Skill category for discovery (e.g., `optimization`, `coding`, `research`). |
| `tags` | List[String] | Discovery tags. |
| `compatibility` | List[String] | Agents or environments this skill is tested with. |
| `dependencies` | List[String] | Other skill names this skill depends on. |

---

## Versioning

### Format Version vs. Skill Version

These are two distinct version numbers:

```yaml
format_version: "1.0"   # The skill FORMAT specification version
version: "1.2.3"        # THIS specific skill's version
```

`format_version` tells parsers and loaders which version of this specification to use.
It changes only when the specification itself changes.

`version` tracks the individual skill's releases.

### Semantic Versioning

Skills must use [Semantic Versioning](https://semver.org/):

```
MAJOR.MINOR.PATCH
```

| Component | When to increment |
|-----------|------------------|
| MAJOR | Breaking changes to the skill's behavior |
| MINOR | New rules or features, backward-compatible |
| PATCH | Bug fixes, clarifications, minor corrections |

Examples: `1.0.0`, `1.1.0`, `1.1.1`, `2.0.0`

---

## Skill Body Structure

The markdown body follows the frontmatter. The following sections are defined:

### Recommended Sections

| Section | Required | Description |
|---------|----------|-------------|
| `# [Skill Name]` | Yes | Top-level heading with skill name |
| `## Purpose` | Yes | What the skill does and when to use it |
| `## Core Principles` | Recommended | Foundational principles governing the skill |
| `## Rules` | Recommended | Numbered, concrete, actionable rules |
| `## Execution Workflow` | Recommended | Step-by-step behavioral workflow |
| `## Tool Behavior` | Optional | How the skill affects tool usage |
| `## Context Management` | Optional | How the skill affects context loading |
| `## Quality Safeguards` | Recommended | What must never be sacrificed |
| `## Stop Conditions` | Recommended | When the agent should stop |
| `## Examples` | Optional | Worked examples illustrating the skill |

Not every skill needs every section. Include the sections relevant to your skill's purpose.

---

## Rules Format

Rules within a skill should be:

1. **Numbered** — for easy reference (e.g., `RULE-1`, `CODE-3`).
2. **Concrete** — describe specific, actionable behavior.
3. **Non-contradictory** — rules within the same skill must not conflict.
4. **Non-prescriptive about providers** — avoid naming specific AI providers or models.

### Example Rule Format

```markdown
### CODE-1: Understand Before Reading

Before reading any file, understand what the task requires.

**Bad:**
```
Read all files speculatively.
```

**Good:**
```
Search for the specific function → read only that file.
```
```

---

## Validation

A skill file is valid if:

1. `SKILL.md` exists.
2. Valid YAML frontmatter is present (properly delimited by `---`).
3. All required metadata fields are present and non-empty.
4. `version` follows semantic versioning (MAJOR.MINOR.PATCH).
5. `format_version` is a known version (currently `"1.0"`).
6. No secrets, API keys, or credentials are present.
7. Rules do not obviously contradict each other.
8. The file is valid Markdown.

Use the provided validator to check your skill:

```bash
bash tools/validate-skill path/to/SKILL.md
```

---

## Example Minimal Skill

```markdown
---
format_version: "1.0"
name: be-concise
version: "1.0.0"
description: >
  Instructs the agent to provide concise answers without sacrificing correctness.
author: Your Name
license: MIT
category: output
tags:
  - output
  - conciseness
---

# Be Concise

## Purpose

This skill instructs the agent to produce shorter, focused outputs while preserving
correctness and completeness.

## Core Principles

- Match response length to task complexity.
- Never truncate a correct answer for brevity.
- Correctness first, brevity second.

## Rules

### BC-1: No Restating the Question

Do not begin responses by restating what the user asked.

### BC-2: Stop When Done

Do not add padding, affirmations, or meta-commentary after the answer is complete.

## Quality Safeguards

Never produce an incorrect or incomplete answer in pursuit of brevity.

## Stop Conditions

Stop generating output when the task is fully answered.
```

---

## Creating a New Skill

1. Copy the template:
   ```bash
   cp templates/SKILL.template.md my-new-skill/SKILL.md
   ```

2. Fill in the YAML frontmatter with your skill's metadata.

3. Write the skill body following the recommended section structure.

4. Validate:
   ```bash
   bash tools/validate-skill my-new-skill/SKILL.md
   ```

5. Test with your agent.

---

## Format Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2024 | Initial specification |

---

## Relationship to TokenWise

The TokenWise Skill Format was created alongside TokenWise. TokenWise is both:

1. **A useful token-efficiency skill** — the primary product.
2. **An example of the skill format** — demonstrating how to use the format.

The format is independent. You can use it to create any skill, not just token-efficiency skills.
