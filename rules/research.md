# TokenWise — Research Optimization Rules

> **Rule:** Search for what you need. Stop when you have it. Never research beyond sufficiency.

---

## Core Principle

Research tasks require gathering information from external sources. Efficient research:
- Defines what information is needed before searching.
- Uses targeted queries.
- Evaluates relevance before consuming sources.
- Stops when sufficient evidence is gathered.
- Does not repeat searches unnecessarily.

Research depth must match task complexity. Do not use a fixed number of sources.

---

## Workflow

```
Research Question
        ↓
Define required information
        ↓
Formulate targeted query
        ↓
Search
        ↓
Evaluate results
        ↓
Filter relevant sources
        ↓
Extract relevant information
        ↓
Evaluate sufficiency:
  Sufficient → Synthesize → Stop
  Insufficient → Identify gap → Targeted follow-up search
```

---

## Rules

### RES-1: Define Requirements Before Searching

Before making any search, define:
- What specific information is needed?
- What would constitute a sufficient answer?
- What sources are likely authoritative?

Do not start searching without knowing what you are looking for.

### RES-2: Use Targeted Queries

Formulate the most specific query that will return the needed information.

**Bad:**
```
Query: "machine learning"
→ Billions of results, almost all irrelevant.
```

**Good:**
```
Query: "transformer attention mechanism computational complexity comparison 2023"
→ Targeted, relevant results.
```

### RES-3: Evaluate Before Reading

Before reading a full source, evaluate its title, description, and metadata.
Only read sources that are likely to contain the required information.

### RES-4: Extract, Do Not Reproduce

When reading a source, extract only the relevant information.
Do not pass entire webpages or documents to the model.

```
Webpage (large)
      ↓
Extract relevant section
      ↓
Model
```

### RES-5: Evaluate Sufficiency After Each Retrieval

After each search or source read, ask:
- Is the required information now available?
- Is the evidence sufficient for the task?
- Is additional searching likely to change the result?

If the answer to the last question is "no", stop.

### RES-6: Do Not Repeat Searches

Do not run the same or equivalent search query more than once.
Track what has been searched and what was found.

### RES-7: Do Not Research Irrelevant Information

Do not research information that will not affect the final answer.

Ask: "Will this information change my response?" If no, do not retrieve it.

### RES-8: Match Depth to Task Complexity

| Task Type | Research Approach |
|-----------|------------------|
| Simple factual question | 1–2 targeted sources |
| Moderate analysis | Multiple sources, cross-validated |
| Complex research | Broad search, filtered, evidence-based |
| Deep literature review | Systematic search, exhaustive within scope |

Do not use a deep research approach for simple questions.
Do not use a shallow approach for questions requiring evidence.

### RES-9: Cross-Validate Important Claims

For factual claims that are important to the task's correctness, verify with more than
one source where possible.

Do not accept a single source as authoritative for critical facts.

### RES-10: Stop When Sufficient

Stop researching when:
- The required information has been found.
- The answer can be given with sufficient confidence.
- Additional searching is unlikely to materially improve the answer.

Do not continue searching out of thoroughness when sufficiency has been reached.

### RES-11: Security and Accuracy Are Not Optional

Do not skip research that is required for security or accuracy. If a task requires
verifying a fact, validating a claim, or confirming current behavior, that research
must be done regardless of token cost.

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Searching without a defined goal | Aimless, expensive | Define requirements first |
| Broad, generic queries | Too many irrelevant results | Targeted queries |
| Reading full webpages | Token waste | Extract relevant sections |
| Endless searching | Never stops | Evaluate sufficiency after each step |
| Researching irrelevant information | Context noise | Ask "Will this change the answer?" |
| Repeating searches | Wasted calls | Track searches made |

---

## Checklist for Research Tasks

- [ ] Have I defined what information I need before searching?
- [ ] Is my query as targeted as possible?
- [ ] Have I evaluated source relevance before reading?
- [ ] Am I extracting, not reproducing, from sources?
- [ ] Have I evaluated sufficiency after each retrieval?
- [ ] Have I avoided repeating searches?
- [ ] Is additional research genuinely necessary, or am I being over-thorough?
- [ ] Have I cross-validated important factual claims?
