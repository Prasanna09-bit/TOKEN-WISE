# TokenWise Examples — Tool Call Optimization

This document shows how a TokenWise-aware agent optimizes tool usage.

---

## Example 1: Database Query Tool

### Task

> "Find the email address of the user with ID 12345."

---

### Without TokenWise

```
Tool: database_query
Query: SELECT * FROM users WHERE id = 12345

Result:
{
  "id": 12345,
  "email": "user@example.com",
  "password_hash": "...",
  "created_at": "2023-01-15",
  "updated_at": "2024-03-20",
  "last_login": "2024-06-01",
  "preferences": { ... 40 fields ... },
  "billing_address": { ... },
  "shipping_addresses": [ ... ],
  "order_history": [ ... 200 records ... ],
  "metadata": { ... }
}

→ Pass entire result to model
```

**Problem:** Sensitive fields included, massive result, only 1 field needed.

---

### With TokenWise

```
Tool: database_query
Query: SELECT email FROM users WHERE id = 12345

Result:
{
  "email": "user@example.com"
}

→ Use directly
```

**Result:** 1 field returned, no sensitive data exposed, task complete.

---

## Example 2: File Search Tool

### Task

> "Find where the UserAuthenticationService class is defined."

---

### Without TokenWise

```
Tool: search_files
Query: "UserAuthentication"
→ Returns 847 results across 234 files
→ Pass list to model
Tool: read_file
→ Read first 10 files in the list entirely
```

---

### With TokenWise

```
Tool: search_files
Query: "class UserAuthenticationService"
→ Returns 1 result: auth/services/user_auth_service.py:Line 23

Done. No file reads needed.
```

**Result:** 1 targeted tool call, exact location found.

---

## Example 3: MCP Tool — Avoiding Redundant Calls

### Task

> "Summarize the last 5 Git commits and explain what changed in the authentication module."

---

### Without TokenWise

```
Tool: git_log(limit=5)
→ Returns commit data
Tool: git_log(limit=5)   ← DUPLICATE CALL
→ Returns same commit data
Tool: git_diff(file="auth/*")
→ Returns large diff for auth module
→ Pass entire diff to model without filtering
```

---

### With TokenWise

```
Tool: git_log(limit=5)
→ Returns commit data (used once, cached)

Evaluate: Need auth module changes specifically.
Tool: git_diff(path="auth/", stat=true)
→ Returns file-level summary of auth changes

Evaluate: Need detail on specific file that changed most.
Tool: git_diff(file="auth/services/user_auth_service.py")
→ Returns targeted diff for that file

No duplicate calls. Results filtered before passing to model.
```

---

## Example 4: API Call Tool — Field Reduction

### Task

> "List the names and statuses of all active deployments."

---

### Without TokenWise

```
Tool: api_call(endpoint="/deployments")
→ Returns 50 deployments, each with 35 fields including:
  logs, metrics, environment variables, configuration,
  build artifacts, deployment history...
→ Pass all 50 × 35 fields to model
```

---

### With TokenWise

```
Tool: api_call(
  endpoint="/deployments",
  params={"status": "active"},
  fields=["name", "status"]
)
→ Returns only name and status for active deployments
→ Pass directly to model
```

**Result:** Query filtered at the API level, only needed fields returned.

---

## Example 5: Web Search Tool — Stop on Sufficiency

### Task

> "What Python version introduced the match statement?"

---

### Without TokenWise

```
Search: "Python match statement"
→ Read 6 results
Search: "Python structural pattern matching"
→ Read 4 results
Search: "Python 3.10 features"
→ Read 3 results
(13 searches total for a fact available in any result)
```

---

### With TokenWise

```
Search: "Python match statement version introduced"
→ Result 1: Python 3.10, PEP 634
Evaluate: Official PEP reference found. Sufficient.
Stop.
```

**Answer:** Python 3.10 (PEP 634).

---

## Key Principles Demonstrated

1. **Narrow queries** — SELECT only needed fields, filter at query level.
2. **No redundant calls** — track and reuse results within a session.
3. **Filter before model** — don't pass raw large results.
4. **Stop on sufficiency** — don't continue tool usage once the answer is found.
5. **MCP tools** — same rules apply: narrow, filter, don't duplicate.
