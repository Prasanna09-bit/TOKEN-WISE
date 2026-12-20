# TokenWise

**Research status.** TokenWise supports behavioral profiles, offline comparisons and scoped Codex trace import. A cooperating host can test fixed transformations on synthetic inputs. Autonomous integration, operational adaptive selection and live savings remain unverified. [Architecture decision](docs/research/phase-6-6g/PHASE_6_6G_FINAL_REPORT.md)

> **TokenWise — Minimum sufficient tokens for maximum useful work.**

TokenWise is an open-source AI-agent skill that teaches agents to use the **minimum sufficient
tokens** required to complete any task correctly — without sacrificing correctness, completeness,
reasoning, evidence, security, or user requirements.

---

## The Problem

Modern AI agents are often inefficient:

- They read entire repositories when only a few files are relevant.
- They make redundant tool calls for information already retrieved.
- They pass massive, unfiltered tool results to the model.
- They repeat information already present in context.
- They perform deep research when a simple answer would suffice.
- They generate long outputs when short ones would fully answer the question.
- They retain entire conversation histories when only recent context matters.

These behaviors increase cost, latency, and context pressure — and can degrade quality by
crowding relevant context with irrelevant noise.

---

## The Solution

TokenWise provides a **structured behavioral skill** that AI agents can follow to:

1. **Classify task complexity** before doing any work.
2. **Define minimum requirements** before retrieving anything.
3. **Check existing context** before making tool calls.
4. **Retrieve targeted context** rather than broad dumps.
5. **Filter and compress** tool results before passing them to the model.
6. **Stop when sufficient** — not after exhaustive exploration.
7. **Generate minimum sufficient output** — not the shortest possible, but no longer than required.

---

## Core Philosophy

```
Minimum possible tokens  ❌
Minimum sufficient tokens ✅
```

The optimization hierarchy:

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

Correctness always comes first. Efficiency is never a reason to produce an incorrect or
incomplete result.

---

## Architecture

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

TokenWise operates across three control planes:

| Plane           | What it optimizes                                         |
|-----------------|----------------------------------------------------------|
| Context Control | What information the agent loads and retains             |
| Tools Control   | Which tools are called, how, and how results are handled |
| Output Control  | How the final response is structured and sized           |

An **Adaptive Policy** ties these together, scaling behavior to task complexity.
A **Quality Safeguard** ensures correctness and completeness are never traded for brevity.

---

## Execution Workflow

```
TASK
 │
 ▼
UNDERSTAND → CLASSIFY → MINIMUM REQUIREMENTS
                                │
                                ▼
                       CHECK EXISTING CONTEXT
                                │
                    ┌───────────┴───────────┐
                    ▼                       ▼
              Context OK           Retrieve Targeted
                    │              Context / Tools
                    └───────────┬───────────┘
                                ▼
                       FILTER / COMPRESS
                                │
                                ▼
                          DO THE TASK
                                │
                                ▼
                            VALIDATE
                                │
                    ┌───────────┴───────────┐
                    ▼                       ▼
                Complete              Incomplete
                    │                       │
                    ▼               Get only missing
                   STOP                information
                                           │
                                       Validate
                                           │
                                           ▼
                               MINIMUM SUFFICIENT RESPONSE
```

---

## Features

- **Adaptive complexity levels** — Simple, Moderate, Complex, Deep/Research
- **Progressive rule loading** — loads `SKILL.md` core first, pulling domain rules on demand
- **Lite & compiled profiles** — [`profiles/tokenwise-lite.md`](profiles/tokenwise-lite.md) or `pack --profile <name>` single-file bundles
- **Context optimization rules** — avoid loading unnecessary files, filter results
- **Tool optimization rules** — avoid redundant calls, narrow queries, filter outputs
- **Coding agent rules** — targeted file reading, minimal diffs, no unnecessary refactoring
- **Research rules** — stop conditions, targeted queries, evidence filtering
- **Multi-agent delegation rules** — scoped briefs, structured handoffs, disjoint workers
- **Error recovery rules** — two-strike pivot, noisy log filtering, narrow reproduction
- **Prefix & cache hygiene rules** — static prefix, mutable tail, immediate invalidation
- **Output rules** — no repetition, match length to task, concise formatting
- **Memory/conversation rules** — compact history, preserve important decisions
- **Behavioral skill** for hosts that can load and follow skill instructions. Native MCP integration is planned.
- **Provider-neutral instructions** with host and model compatibility evaluated individually.
- **Quality safeguard** — correctness always beats brevity
- **Skill format specification** — create your own skills using the same format
- **Cross-platform CLI toolkit** — validate, footprint audit, profile packing, log comparison (`tools/tokenwise.mjs`)
- **Benchmark structure** — measure token efficiency and task quality

---

## Repository Structure

```
tokenwise/
│
├── SKILL.md                    ← The skill itself (progressive core)
├── README.md
├── LICENSE
├── CHANGELOG.md
├── CONTRIBUTING.md
├── .gitignore
│
├── profiles/
│   └── tokenwise-lite.md       ← Ultra-compact single-file profile
│
├── rules/
│   ├── context.md              ← Context management rules
│   ├── tools.md                ← Tool optimization rules
│   ├── coding.md               ← Coding agent rules
│   ├── research.md             ← Research optimization rules
│   ├── output.md               ← Output generation rules
│   ├── memory.md               ← Conversation memory rules
│   ├── stop-conditions.md      ← When to stop processing
│   ├── delegation.md           ← Multi-agent & subagent handoff rules
│   ├── error-recovery.md       ← Retry pivot & log filtering rules
│   └── caching.md              ← Prefix stability & cache invalidation
│
├── examples/
│   ├── coding.md
│   ├── research.md
│   ├── tool-use.md
│   ├── repository-analysis.md
│   ├── before-after.md
│   └── delegation-and-recovery.md
│
├── docs/
│   ├── architecture.md         ← Current & target v2.0 architecture
│   ├── installation.md
│   ├── configuration.md
│   ├── integrations.md         ← Integration & profile bundling patterns
│   ├── benchmarking.md
│   ├── skill-format.md         ← Skill file format specification
│   ├── PROJECT_VISION.md
│   ├── TECHNICAL_AUDIT.md
│   ├── COMPETITIVE_ANALYSIS.md
│   ├── ROADMAP.md
│   ├── BENCHMARK_PROTOCOL.md
│   ├── SECURITY_MODEL.md
│   ├── TRACEABILITY_MATRIX.md
│   └── DEVELOPMENT_STATE.md
│
├── templates/
│   └── SKILL.template.md       ← Template for creating new skills
│
├── benchmarks/
│   ├── README.md
│   ├── tasks/
│   └── results/
│
├── tests/
│   └── tokenwise.test.mjs      ← Zero-dependency unit tests
│
└── tools/
    ├── tokenwise.mjs           ← Cross-platform CLI (validate, audit, pack, eval-log)
    └── validate-skill          ← Bash skill validator script
```

---

## Installation

### Quick Start

1. Clone the repository:
   ```bash
   git clone https://github.com/Prasanna09-bit/TOKEN-WISE.git tokenwise
   ```

2. Copy `SKILL.md` into your agent's skills directory (for Antigravity, use `.agents/skills/tokenwise/SKILL.md`):
   ```bash
   cp tokenwise/SKILL.md ~/.your-agent/skills/tokenwise.md
   ```

3. Enable the skill in your agent's configuration (method varies by agent).

### CLI Toolkit (No Dependencies, Node.js 18+)

```bash
# Validate SKILL.md, links, rule IDs, and secrets
node tools/tokenwise.mjs validate . --repo

# Measure footprint of skills or any repo
node tools/tokenwise.mjs audit .

# Compile a tailored single-file skill bundle
node tools/tokenwise.mjs pack --profile coding --compact --out dist/SKILL.md

# Compare baseline vs TokenWise API usage JSON logs
node tools/tokenwise.mjs eval-log --baseline base.json --tokenwise tw.json
```

See [`docs/installation.md`](docs/installation.md) and [`docs/integrations.md`](docs/integrations.md) for full instructions.

---

## Using the Skill Format

TokenWise doubles as a **skill format standard**. You can use the same `SKILL.md` format
to create your own AI-agent skills.

1. Copy the template:
   ```bash
   cp tokenwise/templates/SKILL.template.md my-skill/SKILL.md
   ```

2. Fill in your skill's metadata and instructions.

3. Validate your skill:
   ```bash
   bash tokenwise/tools/validate-skill my-skill/SKILL.md
   ```

See [`docs/skill-format.md`](docs/skill-format.md) for the full format specification.

---

## Benchmarking

The `benchmarks/` directory provides a structure for measuring token efficiency.

To run a benchmark comparison:
1. Run a defined task without TokenWise (baseline).
2. Run the same task with TokenWise active.
3. Record metrics: input tokens, output tokens, tool calls, quality.
4. Store results in `benchmarks/results/`.

See [`docs/benchmarking.md`](docs/benchmarking.md) for the full methodology.

> **Evidence scope:** The repository includes reproducible offline fixture results and local runtime timings. Live agent quality, token savings and cost savings remain unverified.
> Actual token counts must be measured in your specific agent and environment.
> No percentage savings are claimed without measured evidence.

---

## Limitations

TokenWise is a **behavioral skill** — a set of instructions for AI agents. It therefore:

- Requires an AI agent that can read and follow skill instructions.
- Cannot enforce compliance; it depends on agent adherence.
- Does not automatically count tokens (requires agent/API support).
- Cannot control provider-level tokenization.
- Effectiveness varies by agent, model, and task type.
- Does not implement automatic context compression (that is an agent/infrastructure feature).
- Does not hard-code model-routing logic (it provides guidance patterns only).

---

## Contributing

Contributions are welcome. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for guidelines.

Areas for contribution:
- Additional rule files
- More worked examples
- Benchmark tasks and results
- Agent-specific integration guides
- Provider-specific adapters
- Translated documentation

---

## License

MIT License. See [`LICENSE`](LICENSE) for details.

---

## GitHub Topics

```
ai  ai-agents  llm  token-optimization  prompt-engineering
mcp  coding-agents  rag  context-management  agent-skills
```

## Offline benchmarks

See the [offline benchmark guide](benchmarks/README.md) for the reproducible fixture suite, report commands and evidence limits.

The [Phase 2 telemetry guide](docs/PHASE_2_TELEMETRY.md) covers local trace inspection and persistence.

## Qualification status

The offline suite passes on the tested Windows checkout. Real Codex reconciliation and actual optimization effectiveness remain unverified. See the [Phase 6.5 qualification report](docs/qualification/PHASE_6_5_FINAL_REPORT.md).

## Current qualification

TokenWise's mission is quality-aware, adaptive AI agent optimization with independently verified task quality. Behavioral profiles and offline tooling are available. Actual Codex telemetry was reconciled within the tested capture scope. Actual token and monetary savings, live-agent execution, adaptive superiority and production readiness remain unverified. The current effectiveness pilot is suspended following a Windows read-isolation failure in the tested configuration. [Development state](docs/DEVELOPMENT_STATE.md) · [Qualification closure](docs/qualification/PHASE_6_5_FINAL_REPORT.md#final-closure-and-strategic-handoff)
