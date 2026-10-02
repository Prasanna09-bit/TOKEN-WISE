# TokenWise Examples — Research Optimization

This document shows how a TokenWise-aware agent handles research tasks efficiently.

---

## Example 1: Simple Factual Question

### Task

> "What is the default timeout for HTTP keep-alive connections in Nginx?"

---

### Without TokenWise

```
Search 1: "Nginx HTTP keep-alive timeout"
→ Read 5 full blog posts (avg 2,000 words each)
→ Pass all content to model
Search 2: "Nginx configuration keep-alive"
→ Read Nginx docs page (full, 4,000 words)
→ Pass all content to model
Search 3: "Nginx keepalive_timeout directive"
→ Read 3 more sources
```

Total: ~8 searches, ~18,000 words processed, correct answer found in first result.

---

### With TokenWise

```
Define: Need the default value of keepalive_timeout in Nginx.
Query: "Nginx keepalive_timeout default value"
→ Result 1: Nginx official docs → keepalive_timeout default is 75 seconds
Evaluate sufficiency: Official source, specific answer found.
Stop.
```

**Answer:** The default `keepalive_timeout` in Nginx is **75 seconds**.

Total: 1 targeted search, official documentation extracted.

---

## Example 2: Moderate Analysis — Library Comparison

### Task

> "Compare FastAPI and Flask for building a REST API — focus on performance,
> async support, and developer experience."

---

### Without TokenWise

```
Search: "FastAPI vs Flask"
→ Read 10 full comparison articles (avg 3,000 words)
→ Search: "FastAPI performance benchmarks"
→ Read 5 benchmark pages
→ Search: "Flask async support"
→ Read 4 more articles
→ Pass all 19 articles fully to model
```

---

### With TokenWise

```
Define: Need comparison on performance, async support, developer experience.
Query 1: "FastAPI vs Flask performance async developer experience comparison"
→ Read top 3 results, extract only relevant sections on the 3 criteria
Evaluate: Performance and async sections clear. Developer experience needs more.
Query 2: "FastAPI developer experience production usage"
→ Extract relevant section from 2 sources
Evaluate sufficiency: 3 criteria covered with multiple sources. Stop.
Synthesize answer.
```

**Output:** Structured comparison table covering the 3 requested dimensions.
No additional searching needed.

---

## Example 3: Deep Research — Security Vulnerability Assessment

### Task

> "Research CVE-2021-44228 (Log4Shell). What is it, how does it work, and what
> are the recommended mitigations?"

---

### With TokenWise

```
Define requirements:
  1. What is CVE-2021-44228?
  2. Technical mechanism of the exploit
  3. Recommended mitigations

Query 1: "CVE-2021-44228 Log4Shell explanation"
→ Official NIST NVD entry — extract: affected versions, CVSS score
→ Apache security advisory — extract: technical description

Query 2: "Log4Shell exploit mechanism JNDI lookup"
→ Extract technical explanation from security research source
→ Cross-validate with second source

Query 3: "Log4Shell mitigation remediation"
→ Apache official mitigation guidance — extract recommended versions + config changes
→ CISA guidance — extract additional mitigations
Cross-validate: Both sources agree on mitigations.

Evaluate sufficiency: All 3 requirements met with authoritative sources.
Stop.
```

**Result:** Complete, evidence-based answer with authoritative citations.
Depth matched the security-critical nature of the task.

---

## Key Principles Demonstrated

1. **Define before searching** — know what you need before you look.
2. **Targeted queries** — specific questions return specific answers.
3. **Extract, don't reproduce** — pull relevant sections only.
4. **Evaluate sufficiency** — stop when the question is answered.
5. **Match depth to task** — simple questions get shallow research, security questions get deep research.
6. **Cross-validate** — important claims verified with multiple sources.
7. **No fixed source count** — stop when sufficient, not when a number is reached.
