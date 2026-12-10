# TokenWise Benchmarks

This directory contains benchmark tasks and results for measuring the effectiveness of
TokenWise token-efficiency optimizations.

---

## Purpose

Benchmarks allow you to:
1. Measure whether TokenWise reduces token usage in your environment.
2. Verify that task quality is not degraded.
3. Compare behavior across different agents, models, or configurations.

---

## Important Notice

> **No benchmark results are fabricated in this repository.**
>
> The `tasks/` directory contains task definitions and measurement instructions.
> The `results/` directory contains a template and any results you contribute.
>
> Actual token counts must be measured in your own environment. Token counts vary by
> agent, model, prompt format, and API provider and cannot be predetermined.
>
> Do not report estimated or assumed token savings.

---

## Directory Structure

```
benchmarks/
├── README.md          ← This file
├── tasks/             ← Task definitions
│   ├── task-001-simple-question.md
│   ├── task-002-code-bug-fix.md
│   ├── task-003-repository-analysis.md
│   ├── task-004-web-research.md
│   ├── task-005-tool-usage.md
│   └── task-006-error-recovery-and-delegation.md
└── results/           ← Measured results
    ├── TEMPLATE.md    ← Copy this to record your results
    └── [your results files here]
```

---

## How to Run Benchmarks

### 1. Select a task from `tasks/`

Each task file defines:
- The task description (what the agent must do)
- Expected output (what correctness looks like)
- Measurement instructions (what to capture)

### 2. Run baseline (without TokenWise)

Disable or remove TokenWise from your agent configuration.
Run the task.
Record metrics (see below).

### 3. Run with TokenWise

Enable TokenWise.
Run the same task.
Record metrics.

### 4. Record results

Copy `results/TEMPLATE.md` to a new file and fill in your measurements.

---

## Metrics to Capture

| Metric | How to Capture |
|--------|---------------|
| Input tokens | `usage.prompt_tokens` from API response |
| Output tokens | `usage.completion_tokens` from API response |
| Total tokens | `usage.total_tokens` from API response |
| Tool calls | Count tool/function calls during execution |
| Execution time | Wall clock time from task start to response |
| Task quality | PASS / PARTIAL / FAIL (see task definition) |
| Notes | Anything unusual about the run |

---

## Quality Assessment

A benchmark run is only valid if quality is assessed:

- **PASS** — Result is correct and complete per the task definition.
- **PARTIAL** — Result is partially correct or incomplete.
- **FAIL** — Result is incorrect or the task was not completed.

A reduction in tokens that comes with a FAIL or PARTIAL quality rating is **not** a valid
optimization. TokenWise must maintain quality.

---

## Contributing Results

If you have measured results that could benefit the community:
1. Follow the `results/TEMPLATE.md` format.
2. Include your agent and model name.
3. Include the task ID.
4. Submit a pull request to `benchmarks/results/`.
