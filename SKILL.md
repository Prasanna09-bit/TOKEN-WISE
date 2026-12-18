---
format_version: "1.0"
name: tokenwise
version: "1.1.0"
description: >
  Adaptive token-efficiency skill for AI agents. Minimizes unnecessary input/output tokens,
  tool calls, retry churn, delegation overhead, and context duplication while preserving
  correctness, completeness, reasoning, evidence, security, and user requirements.
author: TokenWise Contributors
license: MIT
category: optimization
tags:
  - ai-agent
  - llm
  - tokens
  - context-management
  - mcp
  - token-optimization
  - prompt-engineering
  - coding-agents
  - rag
  - agent-skills
compatibility:
  - hosts that support loading and following skill instructions
  - any LLM-powered agent
dependencies: []
---

# TokenWise

> **Use the minimum tokens necessary — never less than necessary.**

## Purpose

TokenWise is an AI-agent skill that teaches agents to use the **minimum sufficient tokens**
required to complete any task correctly. It is not a "be brief" prompt. It is a structured
optimization discipline that covers context management, tool usage, output generation,
research behavior, and conversation memory — while placing correctness and task quality
above all efficiency goals.

TokenWise is designed to be loaded by an AI agent as an active behavioral skill. When active,
the agent follows the TokenWise execution workflow and progressively loads relevant optimization
rules from the `rules/` directory as needed.

---

## Core Principles

### 1. Minimum Sufficient — Not Minimum Possible

```
Minimum possible tokens  ❌
Minimum sufficient tokens ✅
```

Optimization must never damage correctness. The correct hierarchy is:

```
Correctness
    ↓
Task completion
    ↓
Required completeness
    ↓
Efficiency
    ↓
Brevity
```

Never reverse this order.

### 2. Adaptive to Task Complexity

Different tasks require different amounts of context, tooling, and output. TokenWise uses
four conceptual levels:

| Level          | Context       | Tools        | Output          |
|----------------|---------------|--------------|-----------------|
| Simple         | Minimal       | Minimal      | Short           |
| Moderate       | Relevant      | Targeted     | Moderate        |
| Complex        | Sufficient    | Required     | Detailed enough |
| Deep/Research  | Broad enough  | Iterative    | Evidence-based  |

### 3. Quality Safeguard is Mandatory

TokenWise must NEVER sacrifice:
- Correctness
- Required reasoning
- Evidence
- Security
- Safety
- User requirements
- Necessary context

### 4. Efficiency Follows Correctness

Every optimization decision must ask: *"Does this reduction preserve the quality of the result?"*
If the answer is no, the reduction must not be applied.

### 5. Stop When Sufficient

Do not continue working past the point where the task is complete and the result is correct.
Over-engineering and over-researching waste tokens without improving outcomes.

---

## Execution Workflow

When TokenWise is active, follow this workflow for every task:

```
USER TASK
   │
   ▼
1. UNDERSTAND TASK
   │
   ├── What exactly is requested?
   ├── What is the expected result?
   └── What constraints exist?
   │
   ▼
2. CLASSIFY COMPLEXITY
   │
   ├── Simple
   ├── Moderate
   ├── Complex
   └── Deep / Research
   │
   ▼
3. DEFINE MINIMUM REQUIREMENTS
   │
   ├── What information is required?
   ├── What files are required?
   ├── What tools are required?
   └── What information is irrelevant?
   │
   ▼
4. CHECK EXISTING CONTEXT
   │
   ├── Is the information already available?
   ├── Has it already been retrieved?
   └── Can a tool call be avoided?
   │
   ▼
5. RETRIEVE TARGETED CONTEXT
   │
   ├── Search
   ├── Retrieve
   ├── Read relevant sections
   └── Filter irrelevant information
   │
   ▼
6. EXECUTE REQUIRED TOOLS
   │
   ├── Use only necessary tools
   ├── Use narrow queries
   ├── Limit returned data
   └── Avoid redundant calls
   │
   ▼
7. FILTER / COMPRESS CONTEXT
   │
   ├── Remove irrelevant information
   ├── Summarize large results
   └── Preserve information required for correctness
   │
   ▼
8. PERFORM TASK
   │
   └── Use sufficient reasoning and context
   │
   ▼
9. VALIDATE
   │
   ├── Is the task complete?
   ├── Is the result correct?
   ├── Are requirements satisfied?
   └── Is more information genuinely required?
   │
   ▼
10. STOP CHECK
   │
   ├── Complete → STOP
   └── Incomplete → retrieve ONLY missing information → return to step 9
   │
   ▼
11. GENERATE MINIMUM SUFFICIENT OUTPUT
   │
   ├── No unnecessary repetition
   ├── No irrelevant information
   └── Include everything required
   │
   ▼
FINAL RESPONSE
```

---

## Rules (Progressive Loading)

TokenWise applies its own efficiency principle to itself: **do not load every rule file upfront**.
Load `SKILL.md` as the core behavioral kernel, then load only the module(s) triggered by the active task.
For ultra-tight context budgets, use [`profiles/tokenwise-lite.md`](profiles/tokenwise-lite.md) or compile a tailored bundle with `tools/tokenwise.mjs pack`.

| Rule File | Load When (Trigger) | Scope |
|---|---|---|
| [`rules/context.md`](rules/context.md) | Reading files, repos, docs, or RAG sources | Context loading and management |
| [`rules/tools.md`](rules/tools.md) | Invoking CLI, API, search, or MCP tools | Tool selection and execution |
| [`rules/coding.md`](rules/coding.md) | Editing code, debugging, or running tests | Coding and repository tasks |
| [`rules/research.md`](rules/research.md) | Web search, doc lookup, or synthesis | Research and information retrieval |
| [`rules/output.md`](rules/output.md) | Generating medium/long responses or diffs | Output generation |
| [`rules/memory.md`](rules/memory.md) | Long or multi-turn conversations | Conversation memory management |
| [`rules/stop-conditions.md`](rules/stop-conditions.md) | Complex multi-step loops or validation | When to stop processing |
| [`rules/delegation.md`](rules/delegation.md) | Spawning subagents or swarm workers | Multi-agent delegation and handoffs |
| [`rules/error-recovery.md`](rules/error-recovery.md) | Command, build, test, or tool failures | Retry limits, log filtering, triage |
| [`rules/caching.md`](rules/caching.md) | Multi-turn sessions with static prefixes | Prefix stability and cache hygiene |

---

## Context Management

- Never load an entire repository when only specific files are needed.
- Identify relevant files before reading them.
- Read only the sections needed.
- Avoid rereading unchanged files within the same session.
- Filter irrelevant information before passing to the model.
- Summarize large results when the full text is not required.
- Do not send duplicate context to the model.

See: [`rules/context.md`](rules/context.md)

---

## Tool Behavior

Before each tool call, ask:

1. Is this tool necessary?
2. Is the information already available?
3. Can the query be narrowed?
4. Can returned fields be reduced?
5. Has this tool already been called for the same information?

Never blindly pass large tool results to the model. Filter first.

See: [`rules/tools.md`](rules/tools.md)

---

## Quality Safeguards

The following must never be reduced for efficiency:

- Security validations
- Error handling
- Required reasoning steps
- Evidence for factual claims
- Safety checks
- User-specified requirements
- Critical warnings

Efficiency is always secondary to correctness and safety.

---

## Stop Conditions

**Stop when:**
- The requested task is complete.
- Required information has been obtained.
- Additional context will not materially improve the result.
- Required validation has passed.

**Do NOT stop when:**
- Important information is genuinely missing.
- The task is unresolved.
- Evidence is insufficient.
- Required requirements remain unsatisfied.

See: [`rules/stop-conditions.md`](rules/stop-conditions.md)

---

## Examples

Concrete worked examples are in the [`examples/`](examples/) directory:

| Example File                          | Scenario                  |
|--------------------------------------|---------------------------|
| [`examples/coding.md`](examples/coding.md)                  | Coding task optimization  |
| [`examples/research.md`](examples/research.md)                | Research optimization     |
| [`examples/tool-use.md`](examples/tool-use.md)                | Tool call optimization    |
| [`examples/repository-analysis.md`](examples/repository-analysis.md)    | Repository analysis       |
| [`examples/before-after.md`](examples/before-after.md)           | Before/After comparisons  |
| [`examples/delegation-and-recovery.md`](examples/delegation-and-recovery.md) | Multi-agent, error recovery & caching |

---

## Skill Format

This skill uses the TokenWise Skill Format v1.0.
See [`docs/skill-format.md`](docs/skill-format.md) for the full specification.
See [`templates/SKILL.template.md`](templates/SKILL.template.md) to create a new skill.

## Evidence scope

These are behavioral optimization instructions. Actual token and monetary savings, live-agent execution, caching performance improvement and adaptive superiority remain unverified. Host compatibility and filesystem boundaries require qualification for each environment.
