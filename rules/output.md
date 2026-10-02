# TokenWise — Output Optimization Rules

> **Rule:** Generate the minimum output that fully and correctly answers the task. No more. Never less.

---

## Core Principle

Output length should match task complexity and the user's actual need. The goal is
**minimum sufficient output** — not the shortest possible output, but output that contains
everything required and nothing that is not.

---

## Rules

### OUT-1: Match Length to Task

| Task Type | Appropriate Output Length |
|-----------|---------------------------|
| Simple factual question | 1–3 sentences |
| Moderate explanation | Short to medium structured response |
| Complex analysis | Longer, but structured and focused |
| Deep research / report | Full treatment of the question |

Do not write a long response to a simple question.
Do not truncate a complex question to fit a brevity preference.

### OUT-2: Do Not Repeat the User's Question

Do not begin the response by restating or paraphrasing what the user asked.

**Bad:**
```
You asked about the difference between TCP and UDP. Let me explain...
```

**Good:**
```
TCP provides reliable, ordered delivery with error checking. UDP prioritizes speed
without guaranteed delivery.
```

### OUT-3: Do Not Repeat Information

Do not restate the same information multiple times in one response.
Say it once, clearly.

### OUT-4: No Irrelevant Explanations

Do not explain concepts the user did not ask about unless they are genuinely necessary
for understanding the answer.

### OUT-5: No Unnecessary Examples

Do not add examples unless:
- The user asked for an example.
- The concept cannot be understood without one.
- The example materially clarifies the answer.

### OUT-6: No Unnecessary Conclusions

Do not add summary conclusions that restate what was just said.

**Bad:**
```
In summary, as I explained above, TCP is reliable and UDP is fast.
```

**Good:**
```
(End at the natural completion of the answer.)
```

### OUT-7: Prefer Structured Formatting

Use formatting that reduces reading time while preserving completeness:
- Use bullet points for lists.
- Use tables for comparisons.
- Use code blocks for code.
- Use headings for multi-section responses.
- Use bold for important terms, sparingly.

### OUT-8: Stop When Done

Stop generating output when the task is complete. Do not add padding, affirmations,
or meta-commentary after the answer.

**Bad:**
```
I hope this helps! Let me know if you have any questions!
```

**Good:**
```
(Simply stop.)
```

### OUT-9: Detail When Required

If the user explicitly requests detailed information, or if the task genuinely requires
it, provide the necessary detail. Do not truncate required information for brevity.

The safeguard is correctness and completeness, not brevity.

### OUT-10: Code Output Rules

For code output:
- Show minimal diffs rather than entire files when only small sections changed.
- Include only the code relevant to the task.
- Preserve necessary comments and docstrings.
- Do not add unnecessary boilerplate.

### OUT-11: Never Sacrifice Correctness for Brevity

If a correct answer requires length, provide the length.
Never truncate an answer in a way that makes it incorrect or misleading.

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Restating the question | Wasted tokens | Start with the answer |
| Repeating information | Token waste | Say it once |
| Unnecessary examples | Bloated output | Add only when needed |
| Summary that restates answer | Redundant | End at completion |
| Excessive affirmations | Noise | Remove |
| Truncating for brevity | Incorrect output | Preserve completeness |
| Padding after completion | Noise | Stop when done |

---

## Output Length Calibration

```
Task complexity assessment
         ↓
What is the minimum output that is:
  - Correct
  - Complete
  - Useful
         ↓
Generate that output
         ↓
Stop
```

---

## Checklist for Output Generation

- [ ] Does this output fully answer the task?
- [ ] Is every part of the output necessary?
- [ ] Am I repeating anything?
- [ ] Am I restating the question?
- [ ] Am I adding unnecessary conclusions or padding?
- [ ] Is the formatting appropriate for the content?
- [ ] If the output is long, is that length genuinely required?
- [ ] Have I preserved all correctness even if it requires length?
