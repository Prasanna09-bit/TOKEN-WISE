# TokenWise Examples — Coding Task Optimization

This document shows how a TokenWise-aware coding agent handles tasks efficiently.

---

## Example 1: Fix a Bug in a Specific Function

### Task

> "The `calculate_discount()` function in our pricing module returns the wrong value
> when the discount is over 100%. Fix it."

---

### Without TokenWise

```
Step 1: List all files in repository (87 files)
Step 2: Read pricing.py (800 lines)
Step 3: Read utils.py (600 lines)
Step 4: Read config.py (200 lines)
Step 5: Read tests/test_pricing.py (400 lines)
Step 6: Read models/product.py (350 lines)
Step 7: Read models/order.py (420 lines)
Step 8: Read api/endpoints.py (550 lines)
→ 3,320 lines read, ~5 files irrelevant
→ Fix: 3 lines changed

Output: Reproduces entire pricing.py with fix inline.
```

**Result:** Correct fix, excessive context loading.

---

### With TokenWise

```
Step 1: Understand task — fix calculate_discount() for >100% discount.
Step 2: Search for "calculate_discount" → found in pricing/discounts.py, line 142
Step 3: Read pricing/discounts.py lines 135–165 (relevant section only)
Step 4: Identify bug: no upper bound check on discount percentage
Step 5: Fix: add clamp to [0, 100] range
Step 6: Search for tests of calculate_discount → test_discounts.py
Step 7: Read relevant test (15 lines)
Step 8: Verify fix passes test logic
Step 9: Output minimal diff
```

**Fix:**
```python
# Before
def calculate_discount(price: float, discount_pct: float) -> float:
    return price * (1 - discount_pct / 100)

# After
def calculate_discount(price: float, discount_pct: float) -> float:
    discount_pct = max(0.0, min(discount_pct, 100.0))  # clamp to valid range
    return price * (1 - discount_pct / 100)
```

**Result:** Correct fix, targeted context only.

---

## Example 2: Add a New API Endpoint

### Task

> "Add a GET /users/{id}/preferences endpoint that returns a user's preferences."

---

### Without TokenWise

```
Step 1: Read entire api/ directory (12 files, 4,200 lines)
Step 2: Read entire models/ directory (8 files, 2,800 lines)
Step 3: Read entire services/ directory (6 files, 1,900 lines)
Step 4: Read entire tests/ directory (15 files, 3,100 lines)
→ ~12,000 lines read before writing a single line
```

---

### With TokenWise

```
Step 1: Understand task — GET /users/{id}/preferences endpoint.
Step 2: Check existing routing pattern — search for existing user endpoints.
         → Found: api/users.py with existing user routes
Step 3: Read api/users.py (existing patterns only, ~80 lines)
Step 4: Search for User model → models/user.py, UserPreferences model
Step 5: Read UserPreferences model definition (~30 lines)
Step 6: Search for existing service pattern for preferences
         → Found: services/user_service.py, get_user() method
Step 7: Read get_user() method (~25 lines)
Step 8: Implement new endpoint following existing patterns
Step 9: Write targeted test for new endpoint
```

**Result:** New endpoint implemented with ~135 lines of targeted context.

---

## Example 3: Refactor to Use a New Utility Function

### Task

> "Replace manual JSON serialization with the new `serialize_response()` utility in
> all API endpoints."

---

### Without TokenWise

```
Search: "json.dumps" across all files
→ 23 occurrences in 8 files
Read all 8 files entirely.
Replace all occurrences.
Output: All 8 files reproduced in full.
```

---

### With TokenWise

```
Search: "json.dumps" across all files
→ 23 occurrences in 8 files
For each file:
  - Read only the lines containing the occurrence and surrounding context
  - Identify if replacement is straightforward
  - Apply minimal diff
Output: 8 minimal diffs, not 8 full file reproductions.
```

---

## Key Principles Demonstrated

1. **Search before reading** — locate the exact location before loading context.
2. **Read sections, not files** — load only the lines needed.
3. **Minimal diffs** — show changes, not full reproductions.
4. **Stop after validation** — do not continue once the fix is verified.
5. **No unrelated changes** — strictly scope to the task.
