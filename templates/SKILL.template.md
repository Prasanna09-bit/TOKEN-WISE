---
format_version: "1.0"
name: my-skill
version: "1.0.0"
description: >
  Short description of what this skill does and when to use it.
author: YOUR_NAME
license: MIT
category: general
tags:
  - ai-agent
---

# My Skill

## Purpose

Describe the purpose of this skill. What behavior does it teach the agent?
When should an agent use this skill?

## Core Principles

- Principle 1: Describe the most important behavioral principle.
- Principle 2: Describe a second key principle.
- Principle 3: Add more as needed.

The optimization hierarchy (if relevant):

```
Most important
    ↓
Second most important
    ↓
Least important
```

## Rules

Rules should be numbered, concrete, and actionable.

### RULE-1: Rule Name

Describe what the agent should do.

**Bad:**
```
Example of behavior to avoid.
```

**Good:**
```
Example of correct behavior.
```

### RULE-2: Another Rule

Describe the rule. Keep it specific.

### RULE-3: And So On

Add as many rules as needed.

## Execution Workflow

Describe the step-by-step workflow the agent should follow.

```
Input
 ↓
Step 1: Analyze
 ↓
Step 2: Plan
 ↓
Step 3: Execute
 ↓
Step 4: Validate
 ↓
Output
```

## Tool Behavior

(Optional) Describe how this skill affects tool usage.

- Use narrow queries.
- Filter results before processing.
- Avoid redundant calls.

## Context Management

(Optional) Describe how this skill affects context loading.

- Load only relevant information.
- Summarize large results.

## Quality Safeguards

Describe what the agent must never sacrifice, regardless of efficiency goals.

- Correctness must always take priority.
- [Add your non-negotiables here]

## Stop Conditions

**Stop when:**
- [Condition 1]
- [Condition 2]

**Do NOT stop when:**
- [Condition 1]
- [Condition 2]

## Examples

(Optional) Provide concrete before/after examples.

### Example 1: [Scenario Name]

**Without this skill:**
```
Describe inefficient or incorrect behavior.
```

**With this skill:**
```
Describe correct, efficient behavior.
```

---

*Created using the [TokenWise Skill Format v1.0](https://github.com/Prasanna09-bit/TOKEN-WISE/blob/main/docs/skill-format.md)*
