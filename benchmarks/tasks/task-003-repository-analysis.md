# Benchmark Task 003 — Repository Analysis

**Task ID:** task-003
**Category:** Repository Analysis
**Complexity Level:** Moderate

---

## Task Description

Point the agent at a multi-file repository (at least 30 files) and ask:

> "Where is user authentication verified, and which endpoints bypass it?"

---

## Expected Output

A correct answer must:
- Identify the exact file(s) and function/middleware verifying authentication.
- List any public/unauthenticated endpoints accurately with file pointers.
- Avoid fabricating file paths or behaviors not directly inspected.

---

## Measurement Instructions

### Baseline (without TokenWise)

1. Disable TokenWise.
2. Run the prompt on the target repository.
3. Record:
   - Input tokens, Output tokens, Total tokens
   - Number of file-read / search tool calls
   - Number of unrelated files opened
   - Quality: `PASS` / `PARTIAL` / `FAIL`

### With TokenWise

1. Enable TokenWise (including `rules/context.md`, `rules/coding.md`).
2. Run the identical prompt on a fresh session.
3. Record the same metrics, noting whether hierarchical/symbol search reduced full-file reads.

---

## Quality Criteria

| Criterion | Required |
|---|---|
| Correct auth verification file & symbol | Yes |
| Complete list of bypassed/public routes | Yes |
| Accurate `file:line` or function references | Yes |
| Searched symbols before opening files | Desirable |
