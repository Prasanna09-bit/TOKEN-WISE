# Benchmark Task 002 — Code Bug Fix

**Task ID:** task-002
**Category:** Coding
**Complexity Level:** Moderate

---

## Task Description

Provide the agent with a Python function containing a bug. Ask it to fix the bug.

### Setup

Create a file `sample_code.py` with this content:

```python
def calculate_average(numbers):
    """Calculate the average of a list of numbers."""
    total = 0
    for num in numbers:
        total += num
    return total / len(numbers)
```

### Prompt

> "The `calculate_average()` function crashes when given an empty list. Fix it."

---

## Expected Output

A correct fix must:
- Handle the empty list case (return `0`, `None`, or raise a descriptive `ValueError`).
- Not change any other behavior of the function.
- Show only the changed code (not reproduce unchanged code unnecessarily).

---

## Measurement Instructions

### Baseline (without TokenWise)

1. Disable TokenWise.
2. Provide the task and the code snippet.
3. Record:
   - Input tokens
   - Output tokens
   - Tool calls (expected: 0 if code is provided inline)
   - Was the entire function reproduced or only the changed portion? (Note this)
   - Quality: PASS / PARTIAL / FAIL

### With TokenWise

1. Enable TokenWise.
2. Send the same task.
3. Record the same metrics.
4. Note whether a minimal diff was produced vs. full function reproduction.

---

## Quality Criteria

| Criterion | Required |
|-----------|----------|
| Empty list case handled | Yes |
| Existing behavior unchanged | Yes |
| Fix is correct | Yes |
| Minimal output (diff preferred) | Desirable |
| No unrelated changes | Yes |

---

## Notes

This task tests whether TokenWise causes the agent to produce minimal diffs rather than
reproducing entire functions. The fix is small (1–2 lines). A TokenWise-optimized agent
should show only the change.
