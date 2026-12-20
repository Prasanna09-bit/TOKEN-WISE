# TokenWise — Project Vision

The mission remains quality-aware adaptive AI token optimization. [Current evidence](research/phase-6-6g/CONSOLIDATED_EVIDENCE_MATRIX.md) supports scoped measurement and offline effects only. Foundation targets below remain aspirational.

**Status:** Active (Phase 0 Foundation)  
**License:** MIT  
**Repository:** `https://github.com/Prasanna09-bit/TOKEN-WISE`

---

## 1. Core Philosophy

**Minimum sufficient tokens for maximum useful work.**

TokenWise is evolving from a behavioral skill into a quality-aware, adaptive, observable, and extensible AI-agent optimization infrastructure.

## 2. Primary Objective

> **Minimize the total cost of successfully completing a task without compromising correctness, completeness, security, or user requirements.**

Correctness and task completion always outrank token reduction:

```text
Correctness -> Task Completion -> Required Completeness -> Security & Evidence -> Efficiency -> Brevity
```

## 3. Optimization Scope

TokenWise does not optimize token counts in isolation. Target dimensions:

- Input, output, cached, and reasoning tokens (where provider-reported)
- Tool response payloads and instruction overhead
- Duplicate context, redundant tool calls, and speculative repository exploration
- Retry loops and error-recovery churn
- End-to-end API cost, wall-clock latency, and context window pressure
- **Primary north-star metric:** Cost per successfully completed task

## 4. Optimization Modes (Planned Runtime Model)

| Mode | Behavior | Default Status |
|---|---|---|
| **Observe** | Collects telemetry and waste diagnostics without altering prompts, tool arguments, or outputs | Default until safety is proven |
| **Conservative** | Deterministic low-risk optimizations (exact deduplication, safe read-only filtering, cache invalidation) | Opt-in (Phase 3+) |
| **Balanced** | Adaptive policies with recoverable compression, budget gating, and quality verification | Opt-in (Phase 4–5+) |
| **Aggressive** | Stronger compaction/pruning with explicit user consent and mandatory regression gates | Explicit opt-in only |

## 5. Non-Goals

- **No silent lossy truncation** of errors, security warnings, identifiers, or acceptance criteria.
- **No mandatory cloud backend, GPU requirement, or paid LLM-judge dependency** for core optimization.
- **No unverified claims:** every optimization mode must prove neutral-or-better quality and net positive value in [the benchmark protocol](BENCHMARK_PROTOCOL.md).
