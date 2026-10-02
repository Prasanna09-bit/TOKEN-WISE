# TokenWise — Coding Agent Optimization Rules

> **Rule:** Read only what you need. Change only what is required. Validate. Stop.

---

## Core Principle

Coding tasks have a clear scope: a specific bug, feature, or refactor. An efficient coding
agent reads only relevant files, makes only required changes, and validates without
over-engineering.

---

## Workflow

```
Coding Task
      ↓
Understand requirements precisely
      ↓
Identify relevant files / symbols
      ↓
Search for specific functions / classes
      ↓
Read targeted sections
      ↓
Make minimum required changes
      ↓
Validate (run tests if available)
      ↓
Stop
```

---

## Rules

### CODE-1: Understand Before Reading

Before reading any file, understand what the task requires. Identify:
- What file(s) are likely involved?
- What function(s) or class(es) are involved?
- What is the exact change required?

Do not start reading files speculatively.

### CODE-2: Identify Relevant Files First

Use directory structure, file names, and symbol search to identify relevant files
before reading them.

**Bad:**
```
Read all 200 files in the repository to find where the bug might be.
```

**Good:**
```
Search for the error message → identifies 2 files → read those 2 files.
```

### CODE-3: Search for Symbols, Not Files

When looking for a specific function, class, or variable, search by symbol name
rather than reading entire files.

### CODE-4: Read Targeted Sections

When a file is large, read only the relevant function, class, or section.
Do not load entire files into context unless genuinely required.

### CODE-5: Avoid Rereading Unchanged Files

If you have already read a file in this session and it has not changed, reuse the
content from context. Do not read it again.

### CODE-6: Minimum Required Changes

Make only the changes required to complete the task. Do not:
- Refactor unrelated code.
- Rename unrelated variables.
- Reorganize unrelated files.
- "Improve" code that is not part of the task.

Unrelated changes introduce risk and consume context tokens.

### CODE-7: Minimal Diffs

When outputting code changes, prefer showing minimal diffs over reproducing entire files.

If only 3 lines change in a 500-line file, do not reproduce the entire file.

### CODE-8: Avoid Unnecessary Terminal Output

When running terminal commands, capture only the output relevant to the task.
Do not display entire logs when only the error message matters.

### CODE-9: Validate After Change

After making a code change:
- Run relevant tests if available.
- Check for obvious errors.
- Validate that requirements are satisfied.

Do not stop before validation is complete.

### CODE-10: Do Not Over-Test

Run tests relevant to the change. Do not run the entire test suite for a one-line
bug fix unless coverage of unrelated tests is required by the project's standards.

### CODE-11: Preserve Existing Comments and Documentation

Do not remove comments, docstrings, or documentation that are unrelated to the change.
Only modify documentation directly related to the code being changed.

### CODE-12: Security and Error Handling Are Never Optional

Do not remove error handling, input validation, or security checks for brevity.

If a code change touches security-sensitive code, that context must be read and
understood, regardless of token cost.

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Reading entire repository | Massive context waste | Symbol search + targeted reads |
| Reproducing entire files in output | Token waste | Minimal diffs |
| Rereading unchanged files | Wasted reads | Cache in session |
| Unrelated refactoring | Scope creep, risk | Minimum required changes |
| Skipping validation | Silent breakage | Always validate |
| Excessive test running | Unnecessary token/time | Run relevant tests only |

---

## Checklist for Coding Tasks

- [ ] Do I understand the exact change required?
- [ ] Have I identified relevant files without reading everything?
- [ ] Am I reading only the relevant sections?
- [ ] Are my changes limited to what is required?
- [ ] Have I avoided rereading unchanged files?
- [ ] Is my output a minimal diff, not a full reproduction?
- [ ] Have I run relevant tests or validation?
- [ ] Have I preserved unrelated comments and documentation?
- [ ] Have I preserved all security and error handling?
