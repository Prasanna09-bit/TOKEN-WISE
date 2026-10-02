# TokenWise — Context Optimization Rules

> **Rule:** Load only the context required for the task. Never less than necessary, never more than necessary.

---

## Core Principle

Context is the information passed to the model. Unnecessary context:
- Increases input token cost.
- Dilutes relevant information with noise.
- Can cause the model to focus on irrelevant content.
- Increases latency.

But insufficient context produces incorrect results. The goal is **minimum sufficient context**.

---

## Rules

### CR-1: Identify Before Loading

Before reading any file, database, or resource, identify whether it is likely to be relevant.

**Bad:**
```
Read all 500 files in the repository.
```

**Good:**
```
Identify files related to the task by name, path, or symbol search.
Read only those files.
```

### CR-2: Read Targeted Sections

When a file is large, read only the relevant section rather than the entire file.

**Bad:**
```
Read entire 5,000-line file to find one function.
```

**Good:**
```
Search for the function name.
Read only the relevant lines.
```

### CR-3: Avoid Rereading Unchanged Content

If a file has already been read in the current session and has not changed, do not read it again.
Reuse the information already in context.

### CR-4: Avoid Duplicate Context

Do not add information to context that is already present in context.
Check before retrieving.

### CR-5: Summarize Large Results

When a retrieved resource is large and only part of it is relevant, summarize or extract the
relevant portion before adding it to the model's working context.

**Flow:**
```
Large resource retrieved
         ↓
Extract relevant section
         ↓
Summarize if still large
         ↓
Add to context
```

### CR-6: Filter Irrelevant Information

Remove information from context that does not contribute to answering the task.

Examples of irrelevant information:
- Unrelated configuration blocks in large config files.
- Unrelated test cases when only one test is failing.
- Unrelated modules in a large codebase.

### CR-7: Use Targeted Retrieval Queries

When searching documentation, databases, or repositories, use precise, targeted queries.

**Bad:**
```
Search for "authentication"
→ Returns 847 results
→ Pass all to model
```

**Good:**
```
Search for "OAuth2 token refresh flow"
→ Returns 12 targeted results
→ Filter to 3 most relevant
→ Pass to model
```

### CR-8: Prefer Hierarchical Discovery

Explore repositories and knowledge bases hierarchically:
1. Start with high-level structure (directory tree, table of contents).
2. Identify relevant areas.
3. Drill down into those areas only.

Do not explore entire trees unless the task explicitly requires it.

### CR-9: RAG — Retrieve Chunks, Not Entire Knowledge Bases

When working with RAG (Retrieval-Augmented Generation) systems:

```
Knowledge base
      ↓
Query
      ↓
Retrieve relevant chunks
      ↓
Rank / filter
      ↓
Model
```

Never pass an entire knowledge base, documentation set, or database to the model.

### CR-10: Cache Stable Information

If certain information is stable across multiple steps (e.g., a database schema, a configuration
file, a documentation index), retrieve it once and reuse it.

Do not repeatedly retrieve identical stable information.

### CR-11: Scale Context to Complexity

| Task Complexity | Context Approach |
|----------------|------------------|
| Simple | Minimal context — direct answer from existing knowledge |
| Moderate | Relevant files and recent context |
| Complex | Sufficient context including validation information |
| Deep/Research | Broad but filtered context, iterative retrieval |

### CR-12: Preserve Required Context

Never remove from context:
- Information required for correctness.
- Security constraints.
- User-specified requirements.
- Critical decisions already made.
- Error information needed for debugging.

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Full repository dump | Massive irrelevant context | Targeted file identification |
| Repeated file reads | Wasted tokens | Cache in session |
| Unfiltered search results | Noise overwhelms signal | Filter before adding to context |
| Loading entire docs | Huge context, low relevance | RAG / chunk retrieval |
| Duplicate context | Context window waste | Check before adding |

---

## Checklist Before Loading Context

- [ ] Is this file/resource relevant to the current task?
- [ ] Have I already read this content in this session?
- [ ] Can I read only a section rather than the entire resource?
- [ ] Is this information already in my current context?
- [ ] Can I summarize the result before adding it?
- [ ] Will removing this information damage correctness?
