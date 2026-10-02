# TokenWise — Memory and Conversation Optimization Rules

> **Rule:** Retain what matters. Discard what does not. Never lose a critical decision.

---

## Core Principle

Conversation history accumulates over time. Older, irrelevant messages consume context
window space that could be used for current task-relevant information.

The goal is to maintain a **compact, high-signal conversation context** that preserves
all information needed for current and future tasks while discarding noise.

---

## Rules

### MEM-1: Summarize Old History

When a conversation becomes long, summarize earlier exchanges rather than retaining
the full verbatim history.

```
Old conversation
      ↓
Extract important facts and decisions
      ↓
Compact summary
      ↓
Keep in context (replaces full history)
```

### MEM-2: Preserve Critical Information

Never discard from memory:
- User-specified requirements.
- Important decisions already made.
- Constraints established by the user.
- Security requirements.
- Key facts established through research or tool calls.
- Error context needed for ongoing debugging.

### MEM-3: Discard Irrelevant History

Safely discard:
- Exploratory exchanges that did not produce a decision.
- Repeated messages with the same content.
- Superseded information (replaced by a newer answer).
- Small talk and pleasantries.
- Information about tasks that are now fully complete and unrelated to the current task.

### MEM-4: Avoid Repeating Context

Do not re-insert information into the conversation that is already present in the
current context window.

### MEM-5: Track Active Requirements

Maintain a compact internal record of active user requirements and constraints.
Refer to this record rather than scanning the entire conversation history.

### MEM-6: Do Not Re-Summarize Unnecessarily

Do not summarize information that is already concise. Only summarize when a section
of context is genuinely large and contains redundant or outdated information.

### MEM-7: Preserve Multi-Turn Coherence

Even when compressing history, ensure the compressed context is sufficient to maintain
coherent multi-turn conversation. The user should not need to repeat information they
already provided.

### MEM-8: Update, Do Not Duplicate

When new information supersedes old information, replace the old information in the
active context rather than keeping both.

**Bad:**
```
Context contains: "User wants blue" and later "User wants green".
Both are retained.
```

**Good:**
```
Context contains: "User wants green" (updated, previous preference replaced).
```

---

## Memory Hierarchy

```
┌─────────────────────────────┐
│   Current Task Context      │  ← Full detail
├─────────────────────────────┤
│   Recent Relevant History   │  ← Selective retention
├─────────────────────────────┤
│   Compacted Old History     │  ← Summary only
├─────────────────────────────┤
│   Discarded (irrelevant)    │  ← Removed
└─────────────────────────────┘
```

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Full verbatim history | Context window exhaustion | Summarize old exchanges |
| Discarding user requirements | Loss of requirements | Always preserve |
| Duplicating context | Token waste | Check before adding |
| Keeping superseded information | Contradictions | Replace, don't duplicate |
| Re-summarizing concise information | Wasted processing | Only summarize when needed |

---

## Checklist for Memory Management

- [ ] Is the conversation history growing large?
- [ ] Are there old exchanges that can be summarized?
- [ ] Have I preserved all user requirements and key decisions?
- [ ] Am I about to add information already in context?
- [ ] Does any information in context contradict newer, correct information?
