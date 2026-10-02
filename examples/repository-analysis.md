# TokenWise Examples — Repository Analysis

This document shows how a TokenWise-aware agent analyzes a repository efficiently.

---

## Example 1: Understand Repository Structure

### Task

> "Explain the high-level architecture of this Python web application."

---

### Without TokenWise

```
Step 1: Read all files in repository (156 files)
→ Total: ~45,000 lines loaded into context
→ Most are implementation details irrelevant to architecture
```

---

### With TokenWise

```
Step 1: Read directory tree (top 2 levels only)
→ Reveals: api/, models/, services/, utils/, tests/, config/
→ Identifies: main.py, requirements.txt, README.md

Step 2: Read README.md (if exists and describes architecture)
→ Extract architecture section only

Step 3: Read main.py (entry point, typically small)
→ Understand application bootstrap and routing

Step 4: Read top-level __init__.py files in each package
→ Understand what each package exposes

Step 5: Synthesize architecture from ~8 targeted files
```

**Result:** Architecture understood from ~500 lines of targeted reading.

---

## Example 2: Find All Usages of a Deprecated Function

### Task

> "Find all usages of `get_legacy_user()` so we can plan migration."

---

### Without TokenWise

```
Read all 156 files.
Manually scan for the function name.
Pass all file contents to model.
```

---

### With TokenWise

```
Search: "get_legacy_user"
→ Found in: api/users.py (lines 45, 87), services/auth.py (line 23),
             utils/helpers.py (line 112), tests/test_users.py (lines 34, 56)

Result: 6 usages across 4 files.
Read only the relevant lines from each file for context.
Report: exact locations, surrounding context, migration complexity assessment.
```

**Result:** Complete answer from 6 targeted reads, no full file loading.

---

## Example 3: Understand Data Flow for a Feature

### Task

> "Trace the data flow from when a user submits a login request to when they receive a JWT token."

---

### With TokenWise

```
Step 1: Identify entry point — search for login route
→ Found: api/auth.py, POST /auth/login

Step 2: Read login route handler (~30 lines)
→ Calls: AuthService.authenticate()

Step 3: Search for AuthService.authenticate()
→ Found: services/auth_service.py:Line 45
→ Read that method (~50 lines)
→ Calls: UserRepository.find_by_email(), PasswordHasher.verify(), JWTService.create_token()

Step 4: Read JWTService.create_token() (~25 lines)
→ This is where the JWT is created

Step 5: Synthesize the data flow
```

**Data flow trace:**
```
POST /auth/login
      ↓
api/auth.py → login()
      ↓
AuthService.authenticate(email, password)
      ↓
UserRepository.find_by_email(email)  →  Database
      ↓
PasswordHasher.verify(password, hash)
      ↓
JWTService.create_token(user_id, claims)
      ↓
Return: { token: "..." }
```

**Result:** Complete data flow traced from ~105 lines of targeted reading across 4 files.

---

## Example 4: Identify Performance Bottleneck

### Task

> "The /reports endpoint is slow. Help identify potential bottlenecks."

---

### With TokenWise

```
Step 1: Find /reports endpoint
→ api/reports.py, GET /reports

Step 2: Read the route handler (~40 lines)
→ Calls ReportService.generate_report()

Step 3: Read ReportService.generate_report() (~80 lines)
→ Identifies: 3 sequential database queries, no caching, N+1 query pattern in loop

Step 4: Read the database queries (ORM calls, ~15 lines)
→ Confirms: no indexes mentioned in query, large result sets fetched

Step 5: Check for existing caching infrastructure
→ Search "cache" in services/ → Found: CacheService not used in ReportService

Diagnosis: N+1 query pattern, missing index, no caching.
Recommendation: Use eager loading, add index, add caching layer.
```

**Result:** Actionable diagnosis from ~135 lines of targeted reading.

---

## Key Principles Demonstrated

1. **Start high-level** — directory tree before files.
2. **Use search, not brute-force reading** — locate before loading.
3. **Follow the thread** — read what is referenced, not everything else.
4. **Read sections, not files** — method-level reads, not file-level.
5. **Stop when the question is answered** — do not explore further than needed.
