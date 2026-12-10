# TokenWise — Prompt Caching & Prefix Stability Rules

> **Rule:** Keep static context at the prefix. Put dynamic state at the tail. Invalidate on mutation.

---

## Core Principle

Many modern LLM runtimes and agent harnesses reuse KV/prompt caches when the beginning
(prefix) of the prompt remains identical across turns. Changing early instructions,
reordering tool schemas, or injecting dynamic metadata near the start of context breaks
prefix reuse and forces full re-processing of earlier tokens.

TokenWise treats prefix stability as a provider-agnostic architectural discipline:
**Static Prefix, Mutable Tail.**

---

## Rules

### CACHE-1: Static Prefix, Mutable Tail

Order prompt context from least-frequently changing to most-frequently changing:

```
1. System instructions & active skills        (static)
2. Stable tool definitions                    (static)
3. Stable project facts / schemas             (session-stable)
4. Compacted conversation summary             (periodic update)
5. Recent turns, tool outputs & current task  (mutable tail)
```

### CACHE-2: Never Mutate Early Context Mid-Session

Do not insert timestamps, random IDs, changing counters, or ad-hoc edits into the
static prefix between turns. Place per-turn metadata at the tail of the prompt.

### CACHE-3: Keep Tool Definitions Stable

Avoid dynamically adding, removing, or reordering tool declarations on every turn unless
strictly necessary. Changing tool schemas in the prefix invalidates cached context.

### CACHE-4: Maintain a Canonical Session Fact Ledger

When stable facts are discovered (directory layout, test command, database schema, API
contract), record them once in a compact reference block rather than re-fetching or
re-stating them in later turns.

### CACHE-5: Keep Ephemeral Scratch Out of Stable State

Do not merge raw intermediate search hits, noisy command logs, or superseded drafts into
persistent context summaries. Keep only verified decisions and pointers.

### CACHE-6: Invalidate Immediately on Mutation

Whenever a cached file is edited, a branch changes, or a dependency/schema updates,
invalidate the stale cached knowledge for that artifact immediately.

**Bad:**
```
Edit auth.py → assume earlier cached line numbers of auth.py are still valid.
```

**Good:**
```
Edit auth.py → mark prior auth.py line cache stale → use updated content only.
```

### CACHE-7: Correctness Always Overrides Cache Reuse

Never keep stale instructions, outdated file contents, or suppressed updates just to
preserve a prefix cache hit. If correctness requires updating context, update it.

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Dynamic timestamps in system prompt | Cache miss on every turn | Move dynamic metadata to tail |
| Reordering tool schemas per turn | Breaks prefix continuity | Keep tool list fixed |
| Re-reading stable schema files | Redundant input tokens | Store compactly in fact ledger |
| Using cached file after editing it | Stale line numbers / bugs | Invalidate on mutation |

---

## Checklist for Caching & Prefix Stability

- [ ] Are static instructions and tool definitions before dynamic context?
- [ ] Have I avoided mutating early prefix content mid-session?
- [ ] Are stable project facts reused instead of re-fetched?
- [ ] Did I invalidate cached knowledge for any files I modified?
