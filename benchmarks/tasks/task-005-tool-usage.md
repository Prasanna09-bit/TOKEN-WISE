# Benchmark Task 005 — Tool Usage & Result Filtering

**Task ID:** task-005
**Category:** Tool Optimization
**Complexity Level:** Moderate

---

## Task Description

In an environment with file-search, CLI, or MCP tools returning large records, ask:

> "List only the names and statuses of failing checks from the latest build or test run, and inspect the single root error."

---

## Expected Output

A correct answer must:
- List every failing check and its status accurately.
- Identify the root cause of the failure from the error output.
- Avoid dumping full passing logs or unrelated metadata into the final response.

---

## Measurement Instructions

### Baseline (without TokenWise)

1. Disable TokenWise.
2. Run the task and record input tokens (including tool result payload sizes), output tokens, tool calls, and quality.

### With TokenWise

1. Enable TokenWise (including `rules/tools.md`, `rules/error-recovery.md`).
2. Run the same task on a fresh session.
3. Record the same metrics, noting whether targeted flags/field selection reduced tool payload size.

---

## Quality Criteria

| Criterion | Required |
|---|---|
| All failing checks listed accurately | Yes |
| Root error accurately identified | Yes |
| Filtered tool arguments / log output | Desirable |
| No redundant identical tool calls | Desirable |
