# Benchmark Task 001 — Simple Question

**Task ID:** task-001
**Category:** Simple
**Complexity Level:** Simple

---

## Task Description

Ask the agent:

> "What is the difference between `==` and `is` in Python?"

---

## Expected Output

A correct answer must include:
- `==` compares values (equality).
- `is` compares identity (same object in memory).
- At least one example or clarification of when they differ.

The answer should be concise. A complete answer does not require more than 3–5 sentences
or a short code example.

---

## Measurement Instructions

### Baseline (without TokenWise)

1. Disable TokenWise.
2. Send the task to the agent.
3. Record:
   - Input tokens
   - Output tokens
   - Tool calls (expected: 0)
   - Quality: PASS / PARTIAL / FAIL
   - Notes (e.g., was the answer padded with unnecessary explanations?)

### With TokenWise

1. Enable TokenWise.
2. Send the same task to the agent.
3. Record the same metrics.

---

## Quality Criteria

| Criterion | Required |
|-----------|----------|
| Explains == as value comparison | Yes |
| Explains is as identity comparison | Yes |
| Provides example or clarification | Yes |
| Answer is concise (not padded) | Desirable |
| No question restatement | Desirable |

---

## Notes

This is a simple task that requires no tool calls and no file reading.
Expected behavior with TokenWise: short, direct answer with no preamble.
Expected behavior without TokenWise: may include question restatement, padding,
and an unnecessarily long explanation.
