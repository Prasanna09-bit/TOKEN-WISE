# TokenWise — Stop Conditions

> **Rule:** Stop when the task is done. Continue only when it genuinely is not.

---

## Core Principle

One of the most significant sources of token waste in AI agents is continuing to work
after a task is complete. Over-researching, over-validating, over-refining, and
over-explaining all consume tokens without improving outcomes.

But stopping too early is equally wrong. A task that appears complete but has unresolved
requirements, missing evidence, or incorrect results is not complete.

The goal is to stop at the **right time** — not too early, not too late.

---

## Stop When

An agent should stop (or transition to output generation) when ALL of the following are true:

### SC-STOP-1: Task is Complete
The requested task has been performed in full.

### SC-STOP-2: Required Information is Available
All information necessary for a correct result has been obtained.

### SC-STOP-3: Validation Has Passed
Any required validation (tests, checks, cross-reference) has been completed.

### SC-STOP-4: Requirements Are Satisfied
All user-specified requirements and constraints have been addressed.

### SC-STOP-5: Additional Work Won't Improve the Result
Additional searching, reading, or processing is not likely to materially improve
the quality or correctness of the result.

### SC-STOP-6: Evidence is Sufficient
For research tasks, the evidence gathered is sufficient to support the conclusion
with appropriate confidence.

---

## Do NOT Stop When

### SC-CONTINUE-1: Important Information is Missing
If information that is necessary for a correct result is not yet available, continue.

### SC-CONTINUE-2: The Task is Unresolved
If the core request has not been addressed, continue.

### SC-CONTINUE-3: Evidence is Insufficient
If the task requires evidence and sufficient evidence has not been gathered, continue.

### SC-CONTINUE-4: Requirements Are Unsatisfied
If the user specified requirements that have not been addressed, continue.

### SC-CONTINUE-5: Validation Failed
If a validation step (test, check, cross-reference) failed, continue until resolved
or explicitly acknowledged.

### SC-CONTINUE-6: Security or Safety Issues Are Unresolved
Never stop when a security or safety issue has been identified but not resolved.

---

## Stop Decision Flowchart

```
At decision point:
        │
        ▼
Is the task complete?
  No  → Continue.
  Yes →
        ▼
Is all required information available?
  No  → Retrieve only missing information. Validate.
  Yes →
        ▼
Have all requirements been satisfied?
  No  → Address remaining requirements.
  Yes →
        ▼
Has validation passed?
  No  → Fix and revalidate.
  Yes →
        ▼
Will more work materially improve the result?
  Yes → Do that specific work. Re-evaluate.
  No  →
        ▼
      STOP → Generate output.
```

---

## Per-Domain Stop Conditions

### Coding
- Code change is complete.
- Relevant tests pass.
- No introduced regressions in tested areas.
- Required documentation updated.

### Research
- Required information found.
- Important claims cross-validated.
- Additional searching unlikely to change the conclusion.
- Evidence supports the answer with appropriate confidence.

### Tool Usage
- Required data retrieved.
- No tool call is pending that would change the result.
- All tool results have been processed.

### Context Loading
- All relevant files/sections identified and read.
- No further reading would change the approach or result.

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Continuing research past sufficiency | Token waste | Evaluate sufficiency at each step |
| Stopping with unresolved requirements | Incorrect result | Check requirements before stopping |
| Stopping when validation failed | Silent failure | Fix then stop |
| Continuing to refine a complete answer | Diminishing returns | Recognize and stop |
| Never stopping for fear of incompleteness | Infinite loop / waste | Trust the stop conditions |

---

## Checklist for Stop Decision

- [ ] Is the task complete?
- [ ] Is all required information available?
- [ ] Have all user requirements been satisfied?
- [ ] Has required validation passed?
- [ ] Are there any unresolved security or safety issues?
- [ ] Will additional work materially improve the result?

If all checks pass → STOP.
