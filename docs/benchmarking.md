# TokenWise — Benchmarking Guide

This document explains how to measure the effectiveness of TokenWise on your AI agent.

---

## What to Measure

TokenWise targets efficiency across four dimensions:

| Dimension | Metrics |
|-----------|---------|
| Input efficiency | Input tokens, context size |
| Output efficiency | Output tokens |
| Tool efficiency | Number of tool calls |
| Quality | Task success, correctness, completeness |

---

## Important Caveat

> **Token counts cannot be measured within a skill file.** They require access to the
> agent's API response metadata (e.g., `usage.prompt_tokens`, `usage.completion_tokens`).
>
> No specific token savings are claimed in this documentation. All benchmark tasks in
> `benchmarks/tasks/` are templates. You must run them in your environment to get
> actual numbers.
>
> Do not fabricate or estimate benchmark results.

---

## Benchmark Structure

```
benchmarks/
├── README.md         ← This file
├── tasks/            ← Task definitions
│   ├── task-001.md
│   ├── task-002.md
│   └── ...
└── results/          ← Measured results
    ├── TEMPLATE.md
    └── [your results here]
```

---

## How to Run a Benchmark

### Step 1: Select a Task

Choose a task from `benchmarks/tasks/`. Each task defines:
- A task description (what the agent must do)
- Expected outputs (what a correct result looks like)
- Measurement instructions (what to capture)

### Step 2: Run Without TokenWise (Baseline)

Run your agent on the task with TokenWise **disabled** or not loaded.

Capture:
- Input token count (from API response metadata)
- Output token count
- Number of tool calls
- Time to completion
- Result quality (correct / incorrect / partial)

Record in the results template.

### Step 3: Run With TokenWise

Run the same agent on the same task with TokenWise **enabled**.

Capture the same metrics.

### Step 4: Compare

Calculate the difference between baseline and TokenWise runs manually or via the CLI
log comparator:

```bash
node tools/tokenwise.mjs eval-log --baseline baseline.json --tokenwise tokenwise.json
```

```
Baseline input tokens: X
TokenWise input tokens: Y
Reduction: X - Y tokens (or X - Y / X %)

Baseline tool calls: A
TokenWise tool calls: B
Reduction: A - B calls

Baseline quality: PASS / FAIL / PARTIAL
TokenWise quality: PASS / FAIL / PARTIAL
```

Quality must not degrade. If it does, the optimization has gone too far.

### Step 5: Record Results

Save results in `benchmarks/results/` using the provided template.

---

## Benchmark Metrics Reference

### Input Tokens

Available from most LLM API responses:
```json
{
  "usage": {
    "prompt_tokens": 1234,
    "completion_tokens": 567,
    "total_tokens": 1801
  }
}
```

### Output Tokens

Also from `usage.completion_tokens`.

### Tool Calls

Count the number of tool/function calls made during the task.

### Context Size

If your agent exposes context window usage, record it. Otherwise, use input token count as a proxy.

### Task Success

Evaluate the result against the expected output defined in the task file:
- **PASS** — Result is correct and complete.
- **PARTIAL** — Result is partially correct or incomplete.
- **FAIL** — Result is incorrect or task was not completed.

---

## Quality Must Not Degrade

A benchmark result is only valid if quality is maintained.

| Scenario | Valid? |
|----------|--------|
| Fewer tokens, PASS quality | Valid improvement |
| Fewer tokens, PARTIAL quality | Invalid — quality degraded |
| Fewer tokens, FAIL quality | Invalid — TokenWise went too far |
| Same tokens, PASS quality | Neutral — no improvement |
| More tokens, FAIL quality | Invalid on both dimensions |

---

## Result Template

See `benchmarks/results/TEMPLATE.md` for the standard result format.

---

## Limitations

- Results depend on the specific agent, model, and environment.
- The same task may produce different token counts across runs due to model sampling.
- Run each task multiple times and average if possible.
- Token counts from different providers are not directly comparable.
- Quality assessment may require human review for complex tasks.
