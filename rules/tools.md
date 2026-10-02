# TokenWise — Tool Optimization Rules

> **Rule:** Use only the tools that are necessary. Use them narrowly. Filter their output. Reuse results.

---

## Core Principle

Every tool call has a cost:
- Token cost (input and output).
- Latency cost.
- Complexity cost (more calls = harder to track state).

Tool calls should be used when necessary, with the narrowest possible arguments, and their
results should be filtered before being passed to the model.

---

## Pre-Call Decision Gate

Before every tool call, ask:

1. **Is this tool necessary?** Can I answer without it?
2. **Is the information already available?** Is it already in context?
3. **Can the query be narrower?** Can I filter at the query level?
4. **Can returned fields be reduced?** Can I request fewer fields?
5. **Can the result be filtered?** Will I filter before passing to the model?
6. **Can the result be summarized?** Will I summarize if it is large?
7. **Has this exact call already been made?** Reuse the result.

If the answer to question 1 is "no", do not make the call.
If the answer to question 2 is "yes", do not make the call.

---

## Rules

### TR-1: Necessity Check

Never call a tool when the required information is already available.

**Bad:**
```
Call file-read tool on config.json
→ Already read config.json 2 steps ago
→ Information is still in context
```

**Good:**
```
Reuse config.json content already in context.
```

### TR-2: Narrow Arguments

Use the most specific arguments possible to minimize returned data.

**Bad:**
```
Search query: "user"
→ Returns 10,000 results
```

**Good:**
```
Search query: "user authentication token refresh"
→ Returns 15 results
```

### TR-3: Limit Returned Fields

When a tool supports field selection, request only the fields needed for the task.

**Bad:**
```
API call returns: id, name, email, phone, address, created_at, updated_at,
                  preferences, metadata, audit_log, related_records...
Pass all fields to model.
```

**Good:**
```
Request only: id, name, email
Pass those to model.
```

### TR-4: Filter Results Before Model

Never blindly pass large tool outputs to the model. Filter first.

```
Tool
  ↓
Large result
  ↓
Filter relevant portions
  ↓
Relevant result
  ↓
Model
```

### TR-5: Summarize Large Results

If a tool result is large and cannot be fully filtered, summarize it before passing to
the model, preserving only what is necessary for the task.

### TR-6: Avoid Redundant Calls

Do not make the same tool call twice in the same session if the result has not changed.

Track what has already been retrieved and reuse it.

### TR-7: Sequential Tool Calls When Dependent

When tool calls are dependent (the result of one determines the next), execute them
sequentially and evaluate each result before deciding to make the next call.

Do not speculatively call tools that may turn out to be unnecessary.

### TR-8: Parallel Tool Calls When Independent

When multiple tool calls are genuinely independent and both are necessary, they may
be executed in parallel to reduce latency.

Do not parallelize to compensate for poor planning.

### TR-9: Stop Tool Usage When Sufficient

Stop calling tools when the information needed for the task is available.
Do not continue tool usage just because more information might be marginally useful.

### TR-10: MCP Tool Rules

When using MCP (Model Context Protocol) tools:

- Select the most specific MCP tool available for the task.
- Use the narrowest arguments the tool supports.
- Filter MCP results before adding to the model's context.
- Do not call the same MCP tool multiple times for the same information.
- If an MCP result is large, summarize it.
- Reuse previous MCP results when the underlying data has not changed.
- Do not pass raw MCP responses to the model without review.

### TR-11: Validate Tool Results

Before using a tool result, verify it is valid and relevant.
If a tool returns an error or irrelevant data, handle it explicitly rather than
passing the error response to the model as if it were data.

### TR-12: Security-Critical Tool Calls Are Never Skipped

Tool calls that serve security, validation, or safety purposes must never be
skipped for token efficiency.

Efficiency does not justify:
- Skipping security checks.
- Skipping required validation.
- Skipping error checking.
- Ignoring tool errors.

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Calling tool when answer is in context | Wasted call | Check context first |
| Broad search query | Huge noisy result | Narrow the query |
| Passing full API response to model | Token waste, noise | Filter to needed fields |
| Repeating the same call | Wasted calls | Cache result |
| Speculative tool calls | Unnecessary work | Plan before calling |
| Skipping tool result validation | Silent errors | Always validate |

---

## Tool Call Decision Flowchart

```
Need information?
       │
       ▼
Already in context?
  Yes → Use it. Done.
  No  →
       ▼
Is a tool available?
  No  → Work from existing knowledge.
  Yes →
       ▼
Can the query be narrowed?
       │ Yes → Narrow it.
       ▼
Call tool with targeted arguments
       │
       ▼
Filter result
       │
       ▼
Summarize if large
       │
       ▼
Add to context
       │
       ▼
Is more tool usage needed?
  No  → Proceed to task.
  Yes → Back to top, only for missing information.
```

---

## Checklist Before Every Tool Call

- [ ] Is this information already in context?
- [ ] Is this tool call necessary for task completion?
- [ ] Is the query as narrow as possible?
- [ ] Will I filter the result before passing to model?
- [ ] Have I already made this exact call this session?
- [ ] Is this tool call security-critical (must not skip)?
