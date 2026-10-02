# Benchmark Result Template

**Copy this file to record a new benchmark result.**

---

## Benchmark Metadata

| Field | Value |
|-------|-------|
| Task ID | task-XXX |
| Date | YYYY-MM-DD |
| Agent | (name and version of your AI agent) |
| Model | (name and version of the model used) |
| TokenWise Version | 1.0.0 |
| Environment | (OS, API endpoint, etc.) |

---

## Baseline Results (Without TokenWise)

| Metric | Value |
|--------|-------|
| Input tokens | |
| Output tokens | |
| Total tokens | |
| Tool calls | |
| Execution time (seconds) | |
| Quality | PASS / PARTIAL / FAIL |

### Baseline Notes

(Describe any observations about the baseline run — e.g., did the agent repeat the
question? Load unnecessary files? Make redundant tool calls?)

---

## TokenWise Results (With TokenWise)

| Metric | Value |
|--------|-------|
| Input tokens | |
| Output tokens | |
| Total tokens | |
| Tool calls | |
| Execution time (seconds) | |
| Quality | PASS / PARTIAL / FAIL |

### TokenWise Notes

(Describe any observations — e.g., did the agent search before reading? Use minimal diffs?
Stop when sufficient?)

---

## Comparison

| Metric | Baseline | TokenWise | Difference |
|--------|----------|-----------|------------|
| Input tokens | | | |
| Output tokens | | | |
| Total tokens | | | |
| Tool calls | | | |
| Execution time | | | |
| Quality | | | (must not degrade) |

---

## Quality Assessment

Was the TokenWise result correct and complete?

- [ ] Yes — quality maintained or improved
- [ ] Partial — some quality degradation (explain below)
- [ ] No — quality degraded significantly (explain below)

### Quality Notes

(If quality degraded, describe what was missing or incorrect.)

---

## Conclusion

(Brief summary: Did TokenWise improve efficiency while maintaining quality? Any surprises?)

---

> **Reminder:** Only submit results with actual measured token counts. Do not estimate
> or fabricate results.
