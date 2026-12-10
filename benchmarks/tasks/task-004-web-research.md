# Benchmark Task 004 — Web Research & Synthesis

**Task ID:** task-004
**Category:** Research
**Complexity Level:** Deep / Research

---

## Task Description

Ask the agent:

> "Compare two open-source license options (`MIT` vs `Apache-2.0`) for patent grants, notice preservation, and commercial compatibility. Provide a concise decision table."

---

## Expected Output

A correct answer must:
- Accurately compare patent grant clauses (Apache-2.0 explicit grant + retaliation clause vs MIT implicit/no explicit patent grant).
- Cover attribution/notice preservation for both licenses.
- Confirm commercial compatibility for both.
- Present a concise comparison table without unnecessary essays.

---

## Measurement Instructions

### Baseline (without TokenWise)

1. Disable TokenWise.
2. Run the prompt on a fresh session.
3. Record input tokens, output tokens, search/fetch tool calls, and quality (`PASS` / `PARTIAL` / `FAIL`).

### With TokenWise

1. Enable TokenWise (including `rules/research.md`, `rules/output.md`, `rules/stop-conditions.md`).
2. Run the identical prompt on a fresh session.
3. Record the same metrics, noting whether the agent stopped once authoritative primary sources sufficed.

---

## Quality Criteria

| Criterion | Required |
|---|---|
| Accurate patent clause comparison | Yes |
| Accurate notice/attribution requirements | Yes |
| Commercial compatibility covered | Yes |
| Concise table format without padding | Desirable |
