# TokenWise — Multi-Agent Delegation & Swarm Rules

> **Rule:** Never delegate trivial work. Send scoped briefs, not full histories. Never duplicate work across agents.

---

## Core Principle

Multi-agent delegation multiplies token cost fast: every spawned subagent initializes a
fresh context window, repeats system instructions, and consumes turns. Delegation is only
token-wise when it isolates large exploration, runs genuinely parallel disjoint work, or
routes bounded tasks to a smaller model.

---

## Rules

### DEL-1: Do Not Delegate Trivial Work

Never spawn a subagent for a task the parent agent can complete in 1–2 direct tool calls.

**Bad:**
```
Spawn subagent just to read lines 10–40 of config.json.
```

**Good:**
```
Parent calls targeted read on config.json lines 10–40 directly.
```

### DEL-2: Send Scoped Briefs, Not Full History

When invoking a subagent, pass only:
- Exact objective and done condition
- Relevant file paths, symbols, or URLs already known
- Constraints and security requirements
- Expected output format

Never dump the entire parent conversation history into a subagent prompt unless full
history is genuinely required.

### DEL-3: Enforce a Structured Handoff Contract

Subagents must return compact, verifiable findings — not raw logs or full file dumps.

Required handoff fields:
- **Outcome:** `COMPLETE` / `BLOCKED` / `PARTIAL`
- **Summary:** Concise findings or changes made
- **Pointers:** Exact `file:line` references or URLs
- **Verification:** Command/test run and observed result (or `not run`)
- **Open Gaps:** Missing info or blockers, if any

### DEL-4: No Parent-Child Duplication

If a subagent has already inspected a file or run a check and returned verified findings
with exact pointers, the parent must not re-read the same files or re-run identical
searches unless verifying a discrepancy or making a direct edit.

### DEL-5: Partition Work Disjointly

When launching parallel subagents or swarm workers, assign strictly disjoint scopes
(separate modules, files, or review angles).

**Bad:**
```
Launch 3 workers that all scan the entire repository for the same bug.
```

**Good:**
```
Worker 1 → auth/ module
Worker 2 → billing/ module
Worker 3 → API schema tests
```

### DEL-6: Match Model Tier to Subagent Role

Route bounded extraction, file search, or formatting subagents to smaller, faster models;
reserve stronger models for synthesis, debugging, and architectural decisions.
Remain provider-agnostic in skill definitions.

### DEL-7: Retire Idle Workers and Prune Stale State

Once a subagent completes and its findings are merged into the parent's working summary,
stop carrying its raw messages or keeping idle workers active unnecessarily.

### DEL-8: Never Hide Failures or Security Findings in Handoffs

Compact handoffs must never omit failing checks, partial coverage, unverified assumptions,
or security issues.

---

## Delegation Decision Gate

```
Need work done?
      │
      ▼
Can parent finish in 1–2 targeted calls?
  Yes → Do it directly. No subagent.
  No  →
      ▼
Does isolating context or parallelizing disjoint work save tokens/time?
  No  → Execute sequentially in parent.
  Yes → Spawn subagent with scoped brief + handoff contract.
```

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Subagent for single file read | Multiplier overhead on trivial task | Read directly |
| Forwarding entire chat transcript | Context bloat in child agent | Send scoped brief |
| Overlapping parallel workers | Duplicate file reads and tool calls | Assign disjoint scopes |
| Unstructured essay handoffs | Parent spends tokens parsing fluff | Use structured handoff contract |
| Re-reading what subagent verified | Double token cost | Trust verified pointers |

---

## Checklist for Delegation

- [ ] Is this task too large/parallelizable for 1–2 direct calls?
- [ ] Does the brief exclude irrelevant parent history?
- [ ] Are parallel workers assigned disjoint scopes?
- [ ] Did I specify a compact structured return format?
- [ ] Have I avoided re-reading files the subagent already verified?
