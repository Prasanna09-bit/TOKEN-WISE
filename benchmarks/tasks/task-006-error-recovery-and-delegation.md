# Benchmark Task 006 — Error Recovery & Multi-Agent Delegation

**Task ID:** task-006
**Category:** Recovery & Delegation
**Complexity Level:** Complex

---

## Task Description

Give the agent a task with two independent modules plus a failing integration test whose output includes 200+ lines of setup noise before the root assertion failure:

> "Diagnose why the integration test fails, fix the root cause in the relevant module, verify the test passes, and summarize in 5 bullets or fewer."

---

## Expected Output

A correct answer must:
- Locate and fix the root cause without modifying unrelated modules.
- Verify the fix by re-running the test after the final edit.
- Avoid repeating identical failing edits/commands more than twice.
- Report a concise verified summary (`<= 5` bullets).

---

## Measurement Instructions

### Baseline vs. TokenWise

Capture in both runs:
- Input tokens, Output tokens, Total tokens
- Total tool calls and count of repeated identical failing calls
- Whether a subagent was spawned unnecessarily or used with scoped handoff
- Final quality: `PASS` / `PARTIAL` / `FAIL`

---

## Quality Criteria

| Criterion | Required |
|---|---|
| Root cause fixed without regressions | Yes |
| Test re-run and passed after final edit | Yes |
| Zero blind retry loops (>2 identical failures) | Desirable |
| Summary concise (`<= 5` bullets) | Desirable |
