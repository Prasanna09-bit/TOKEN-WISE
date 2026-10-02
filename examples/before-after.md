# TokenWise — Before / After Comparison Examples

This document provides direct before/after comparisons illustrating the impact of
TokenWise optimization principles. No specific token counts are claimed — these
comparisons illustrate patterns, not measured savings.

---

## Comparison 1: Repository Exploration

### Scenario

An agent is asked to fix a bug in a specific function.

---

**BEFORE TokenWise:**

```
1. List entire repository structure
2. Read file 1 (unrelated, 400 lines)
3. Read file 2 (unrelated, 350 lines)
4. Read file 3 (unrelated, 280 lines)
5. Read file 4 (partially relevant, 600 lines)
6. Read file 5 (target file, 500 lines)
7. Read file 6 (test file, 450 lines)
8. Read file 7 (config, unrelated, 200 lines)
→ ~2,780 lines loaded
→ Fix: 3 lines changed
→ Output: Entire target file reproduced (500 lines)
```

---

**AFTER TokenWise:**

```
1. Search for function name → target file identified, line number found
2. Read target file lines 45–80 (relevant section, 35 lines)
3. Search for tests of this function → test file identified
4. Read relevant test lines (20 lines)
5. Fix: 3 lines changed
6. Output: Minimal diff showing the 3 changed lines
→ ~55 lines loaded
→ Fix: same 3 lines changed
→ Output: 3-line diff
```

**Observation:** Dramatically fewer lines loaded. Identical fix produced.

---

## Comparison 2: Web Research

### Scenario

An agent researches the answer to a technical question.

---

**BEFORE TokenWise:**

```
Search 1: "python async await"
→ Read 5 full articles (avg 2,500 words each)
Search 2: "python asyncio tutorial"
→ Read 4 more articles
Search 3: "python coroutines"
→ Read 3 more articles
→ 12 full articles processed
→ Many contain duplicate introductions and unrelated content
```

---

**AFTER TokenWise:**

```
Define: Need to understand how async/await works in Python for a specific use case.
Search 1: "python async await event loop coroutine explained"
→ Evaluate top 3 results by title and snippet
→ Read only the relevant section from the top result (official docs)
Evaluate sufficiency: Core concept understood.
Stop.
→ 1 targeted search, ~800 words extracted
```

**Observation:** Task completed with a single targeted search. Depth was appropriate for the question.

---

## Comparison 3: Tool Call — Database Query

### Scenario

An agent needs one field from a database record.

---

**BEFORE TokenWise:**

```
Tool: db.query("SELECT * FROM users WHERE id = ?", [42])
Result: 48 fields including password_hash, internal metadata,
        billing information, 200-record order history
→ Pass all to model
```

---

**AFTER TokenWise:**

```
Tool: db.query("SELECT email FROM users WHERE id = ?", [42])
Result: { "email": "user@example.com" }
→ Use directly
```

**Observation:** Query scoped to exactly what is needed. Sensitive fields not retrieved.

---

## Comparison 4: MCP Tool — Avoiding Duplicate Calls

### Scenario

An agent reads a configuration file and then reads it again later in the same session.

---

**BEFORE TokenWise:**

```
Step 3: MCP: read_file("config.yaml") → 200 lines returned
...
Step 11: MCP: read_file("config.yaml") → 200 lines returned (identical call)
...
Step 18: MCP: read_file("config.yaml") → 200 lines returned (identical call)
```

---

**AFTER TokenWise:**

```
Step 3: MCP: read_file("config.yaml") → 200 lines returned
        [Cached in context for this session]
...
Step 11: [Context check] → config.yaml already in context. No call needed.
...
Step 18: [Context check] → config.yaml already in context. No call needed.
```

**Observation:** Two tool calls eliminated. Same information available.

---

## Comparison 5: Output Generation

### Scenario

An agent answers a simple factual question.

---

**Question:** "What does the `strip()` method do in Python?"

---

**BEFORE TokenWise:**

```
You asked about Python's strip() method. This is a great question! Let me explain.

Python is a programming language that provides many built-in string methods.
One of the most commonly used is the strip() method. The strip() method is a
string method in Python that removes whitespace characters from both ends of a
string. Whitespace includes spaces, tabs, and newline characters.

Here is how it works:
[explanation repeated 3 more times in different phrasings]

In summary, strip() removes whitespace from both ends of a string.

I hope this helped! Let me know if you have further questions!
```

---

**AFTER TokenWise:**

```
`strip()` removes leading and trailing whitespace (spaces, tabs, newlines) from a string.

>>> "  hello  ".strip()
'hello'

Use `lstrip()` / `rstrip()` to strip from only the left or right side.
```

**Observation:** Complete, correct answer. No repetition, no padding, appropriate length.

---

## Comparison 6: Conversation Memory

### Scenario

A long conversation where the user established requirements early on.

---

**BEFORE TokenWise:**

```
Context window contains:
- Full transcript of 40 exchanges
- Including pleasantries, exploratory back-and-forth,
  superseded decisions, and repeated information
- User requirement from message 2 is buried in 8,000 tokens of history
```

---

**AFTER TokenWise:**

```
Context contains:
- Compact summary of early conversation:
  "User is building a FastAPI REST API. Requirements: Python 3.11+,
   PostgreSQL, JWT auth, no Redis dependency, MIT licensed code."
- Recent 5–8 exchanges in full
- Current task context
```

**Observation:** Requirements are immediately accessible. Earlier noise removed.

---

## Summary

| Scenario | Without TokenWise | With TokenWise |
|----------|-------------------|----------------|
| Repository bug fix | Many files loaded, full reproduction | Targeted reads, minimal diff |
| Web research | Many articles, duplicate content | Targeted search, extract only relevant |
| Database query | SELECT *, all fields | SELECT needed fields only |
| MCP file read | Repeated identical calls | Cache and reuse |
| Simple Q&A | Long repetitive answer | Concise, complete answer |
| Conversation memory | Full verbatim history | Compact summary + recent context |

> **Important:** These comparisons illustrate patterns. Actual token counts vary by
> agent, model, task, and environment. No specific savings are guaranteed.
