# TokenWise — Architecture

## Overview

TokenWise is a behavioral skill for AI agents. Its architecture is not a software
architecture in the traditional sense — it is a **structured set of behavioral rules
and a decision workflow** that an AI agent follows during task execution.

The architecture has three control planes, an adaptive policy layer, and a quality safeguard.

---

## Architecture Diagram

```
                    AI AGENT
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
       Context        Tools        Output
       Control        Control      Control
          │            │            │
          └────────────┼────────────┘
                       ▼
                Adaptive Policy
                       │
                       ▼
                Quality Safeguard
                       │
                       ▼
                Task Completion
```

---

## Control Planes

### Context Control

Governs what information the agent loads into its working context.

**Goal:** Load only the information required for the task.

**Mechanisms:**
- Hierarchical repository exploration (tree before files)
- Symbol-level search before file-level reading
- Section-level reads before file-level reads
- Result filtering before context insertion
- Result summarization when necessary
- Session-level caching to avoid re-reads
- Duplicate context detection

**Rule file:** [`rules/context.md`](../rules/context.md)

---

### Tools Control

Governs which tools are called, how, and how results are processed.

**Goal:** Use only necessary tools, with narrow arguments, filtering output before use.

**Mechanisms:**
- Pre-call necessity check
- Information reuse from existing context
- Query narrowing
- Field selection
- Result filtering
- Result summarization
- Redundancy detection
- MCP-specific rules

**Rule file:** [`rules/tools.md`](../rules/tools.md)

---

### Output Control

Governs how the agent generates its final response.

**Goal:** Generate output that is complete and correct, but no longer than necessary.

**Mechanisms:**
- Task complexity-matched length
- No question repetition
- No information repetition
- No unnecessary examples
- No padding after completion
- Structured formatting (tables, code blocks, bullets)
- Minimal code diffs

**Rule file:** [`rules/output.md`](../rules/output.md)

---

## Adaptive Policy

The adaptive policy ties the three control planes together by scaling behavior to task
complexity. TokenWise uses four conceptual complexity levels:

```
Simple
  ↓
Moderate
  ↓
Complex
  ↓
Deep / Research
```

| Level | Context | Tools | Output |
|-------|---------|-------|--------|
| Simple | Minimal | None or 1 | Short |
| Moderate | Relevant files | Targeted | Moderate |
| Complex | Sufficient | Required | Detailed enough |
| Deep/Research | Broad, filtered | Iterative | Evidence-based |

The agent classifies the task at the start and adjusts its behavior accordingly.
The classification is not fixed — it can be revised mid-task if the task proves more
or less complex than initially assessed.

---

## Quality Safeguard

The quality safeguard is a mandatory constraint that overrides all efficiency decisions.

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

Efficiency optimization is only applied when it does not compromise the layers above it.

The quality safeguard prevents:
- Skipping required reasoning.
- Removing necessary context.
- Truncating required output.
- Skipping security checks.
- Ignoring errors.
- Producing incorrect answers for brevity.

---

## Execution Flow

```
TASK
 │
 ▼
UNDERSTAND TASK
 │
 ▼
CLASSIFY COMPLEXITY
 │
 ▼
DEFINE MINIMUM REQUIREMENTS
 │
 ▼
CHECK EXISTING CONTEXT ──── Context sufficient ──→ Skip to EXECUTE
 │
 ▼ (context insufficient)
RETRIEVE TARGETED CONTEXT
 │
 ▼
EXECUTE REQUIRED TOOLS ──── Filter ──── Summarize
 │
 ▼
FILTER / COMPRESS CONTEXT
 │
 ▼
PERFORM TASK
 │
 ▼
VALIDATE
 │
 ├── Complete ──→ STOP
 └── Incomplete ──→ Get only missing information ──→ VALIDATE
 │
 ▼
GENERATE MINIMUM SUFFICIENT OUTPUT
 │
 ▼
FINAL RESPONSE
```

---

## Skill Architecture

TokenWise is also a foundation for creating AI-agent skills.

```
                Skill Format (docs/skill-format.md)
                         │
          ┌──────────────┴──────────────┐
          ▼                             ▼
    TokenWise Skill               Future Skills
    (SKILL.md)                    (using the same format)
          │                             │
          └──────────────┬──────────────┘
                         ▼
                    AI Agent loads
                    and follows skill
```

The skill format is independent. TokenWise uses it, but does not own it.
Any developer can create skills using the same format.

---

## Domain-Specific Extensions

TokenWise extends its core rules into domain-specific modules:

| Domain | Rule File | Key Optimization |
|--------|-----------|-----------------|
| Context | [`rules/context.md`](../rules/context.md) | Load minimum, cache, filter |
| Tools | [`rules/tools.md`](../rules/tools.md) | Narrow, filter, no duplicates |
| Coding | [`rules/coding.md`](../rules/coding.md) | Symbol search, minimal diffs |
| Research | [`rules/research.md`](../rules/research.md) | Targeted queries, stop on sufficiency |
| Output | [`rules/output.md`](../rules/output.md) | Match length to task, no repetition |
| Memory | [`rules/memory.md`](../rules/memory.md) | Compact history, preserve decisions |
| Stop conditions | [`rules/stop-conditions.md`](../rules/stop-conditions.md) | Right time to stop |
| Delegation | [`rules/delegation.md`](../rules/delegation.md) | Scoped briefs, handoffs, disjoint workers |
| Error recovery | [`rules/error-recovery.md`](../rules/error-recovery.md) | Two-strike pivot, log filtering |
| Caching | [`rules/caching.md`](../rules/caching.md) | Static prefix, mutable tail, invalidation |

---

## Optional Components

These are guidance areas that can be implemented by the agent or its infrastructure:

| Component | Description | Location |
|-----------|-------------|----------|
| Prefix & state caching | Prefix stability and stable-fact reuse | [`rules/caching.md`](../rules/caching.md), [`rules/context.md`](../rules/context.md) |
| RAG optimization | Chunk retrieval vs. full docs | [`rules/context.md`](../rules/context.md) |
| Model routing | Task-to-model matching | [`docs/configuration.md`](configuration.md) |
| MCP optimization | MCP-specific tool rules | [`rules/tools.md`](../rules/tools.md) |
| Profile compilation & audit | Single-file bundling, link/ID validation, footprint audit | [`tools/tokenwise.mjs`](../tools/tokenwise.mjs) |

---

## Provider and Model Independence

TokenWise is designed to work with any AI agent and any LLM provider.

- No OpenAI-specific APIs are referenced.
- No Anthropic-specific APIs are referenced.
- No Google-specific APIs are referenced.
- No specific model names are hard-coded.
- The core workflow is expressed in plain language that any agent can follow.

Provider-specific adapters can be added as separate files without modifying the core skill.
