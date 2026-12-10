# TokenWise — Delegation, Error Recovery, and Caching Examples

Concrete examples applying [`rules/delegation.md`](../rules/delegation.md),
[`rules/error-recovery.md`](../rules/error-recovery.md), and
[`rules/caching.md`](../rules/caching.md).

---

## Example 1: Subagent Delegation (Scoped Brief vs. Full History)

**Task:** Check whether `src/auth/jwt.ts` validates token expiration (`exp`) and issuer (`iss`).

### Without TokenWise

```
Parent agent spawns subagent
  → Passes entire 25-turn parent conversation history
  → Subagent writes a 400-word essay covering every function in src/auth/
  → Parent re-reads src/auth/jwt.ts anyway to double-check
```

### With TokenWise (`DEL-1`, `DEL-2`, `DEL-3`, `DEL-4`)

```
Parent checks complexity: only 1 file needs inspection
  → Does NOT spawn a subagent at all (DEL-1)
  → Reads lines 35–80 of src/auth/jwt.ts directly
  → Answers in 3 lines with file:line citations
```

When a repository genuinely requires multi-module exploration (`auth/`, `billing/`, `webhooks/`):

```
Parent spawns 3 disjoint subagents (DEL-5):
  Brief: "Inspect billing/ for webhook signature checks. Return ONLY: Outcome, file:line, check status."
  → Subagent returns 4-line structured handoff (DEL-3)
  → Parent synthesizes without re-reading billing/ files (DEL-4)
```

---

## Example 2: Build / Test Error Recovery

**Task:** Fix a failing unit test in a project with a 400-line test log.

### Without TokenWise

```
Run full test suite → captures all 400 lines into context
Edit file blindly → run full test suite again → same 400-line failure
Edit file blindly again → run full test suite a 3rd time → still failing
```

### With TokenWise (`ERR-1`, `ERR-2`, `ERR-3`, `ERR-4`)

```
Run failing test file only with short traceback flag
  → Extract failing assertion + file:line (12 lines total)
  → Read ±30 lines around the failing line
  → Form hypothesis, apply targeted 2-line fix
  → Re-run single test (PASS) → run required suite once (PASS)
```

---

## Example 3: Prompt Cache & Prefix Stability

**Task:** Multi-turn coding session working on a TypeScript API repository.

### Without TokenWise

```
Turn 1: System prompt (with current timestamp) + 15 tools + user query
Turn 2: Reorder tools + insert discovery notes at top of system prompt + user query
  → Prefix invalidated on every turn; full prefix re-processed repeatedly
```

### With TokenWise (`CACHE-1`, `CACHE-2`, `CACHE-3`, `CACHE-6`)

```
Prefix (static across turns):
  1. TokenWise skill + stable tool schemas (fixed order)
  2. Canonical session fact ledger (schema, test command)
Mutable Tail:
  3. Recent turns + latest filtered command output + current request
On file edit:
  → Invalidate stale line cache for edited file only (CACHE-6)
```

---

> **Note:** No specific percentage token savings are claimed here. Measure impact in your
> own environment using [`docs/benchmarking.md`](../docs/benchmarking.md) and
> `node tools/tokenwise.mjs eval-log`.
