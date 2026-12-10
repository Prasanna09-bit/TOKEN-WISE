# TokenWise — Error Recovery & Retry Optimization Rules

> **Rule:** Never retry blindly. Filter noisy logs to the root signal. Pivot after two failures.

---

## Core Principle

Failed tool calls and build/test errors are one of the largest hidden token drains in
agent loops. Agents often dump hundreds of lines of stack traces into context and repeat
the exact same broken command or speculative edit multiple times.

Token-wise recovery extracts the minimum diagnostic signal, forms a concrete hypothesis,
and changes strategy quickly when an approach fails.

---

## Rules

### ERR-1: Two-Strike Pivot Rule

Never repeat the exact same failing tool call or edit pattern more than twice.
If the same command or fix fails twice:
1. Stop retrying the identical action.
2. Inspect the root cause or missing precondition.
3. Switch strategy, narrow scope, or report the blocker.

### ERR-2: Extract Root Signal from Logs

Never pass raw multi-hundred-line terminal logs, stack traces, or full test suites into
model context when only the failure is needed.

Prefer targeted flags and filters at command execution time:
- Test runners: run single failing test, use short tracebacks, or show failures only
- Search/logs: filter to `ERROR`, `FAIL`, exit code, and ±10 lines around the failure
- Builds: capture first compiler error rather than cascading downstream errors

### ERR-3: Reproduce Narrowly First

When a check fails in a broad command (e.g., full test suite or monorepo build), isolate
and re-run only the failing unit/file during iteration. Run the broader required suite
only once after the fix passes narrowly.

### ERR-4: Read Narrowly Around the Failing Location

Start inspection within ±25–50 lines of the file and line number reported in the error,
plus direct callers or dependencies if needed. Do not read the entire file unless the
scope genuinely requires it.

### ERR-5: Classify Errors Before Acting

Distinguish error classes before spending more tokens:

| Error Class | Examples | Correct Action |
|---|---|---|
| Bad arguments / syntax | Wrong path, invalid flag | Inspect schema/usage once, fix args |
| Missing dependency / env | Command not found, missing package | Check environment once; report if blocked |
| Logic / assertion failure | Test failed, type mismatch | Read failing code + test, fix root cause |
| Permission / auth / network | 401/403, sandbox block, rate limit | Do not retry loop; report exact blocker |

### ERR-6: Form a Hypothesis Before Editing

Never apply speculative trial-and-error edits to see what sticks. State the cause of the
failure concisely internally, verify the assumption on the relevant lines, then edit once.

### ERR-7: Preserve Error Truth

When summarizing or filtering logs for context or final output:
- Never omit the exact error message, failing test name, or non-zero exit status.
- Never claim a fix succeeded without re-running the failing check after the final edit.

### ERR-8: Clean Blocker Escalation

If a task is blocked by external permissions, missing credentials, environment limits, or
ambiguous requirements after targeted investigation, stop and report:
- Exact failing step/command
- Exact error message
- What was already checked

---

## Recovery Flow

```
Tool / Command Fails
        │
        ▼
Extract root error + failing location (filter noise)
        │
        ▼
Classify error (args / env / logic / permission)
        │
        ├── Auth or sandbox block ──→ STOP & report blocker
        │
        ▼
Same failure occurred >= 2 times?
  Yes → STOP identical retry → rethink strategy or escalate
  No  → Read ±25–50 lines around failure → fix root cause → re-run narrow check
```

---

## Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| Dumping 500-line logs into context | Massive input token waste | Filter to error + first frames |
| Retrying identical command 4+ times | Wasted turns and tokens | Pivot after 2 failures |
| Running full test suite per small edit | High latency + noisy output | Reproduce narrowly first |
| Speculative code edits without diagnosis | Multiple broken edit cycles | Verify root cause first |
| Hiding failures in summaries | False confidence / broken output | Always preserve error truth |

---

## Checklist for Error Recovery

- [ ] Did I filter logs to the root error and relevant frames?
- [ ] Did I classify whether the error is retryable or a hard blocker?
- [ ] Have I avoided repeating the same failing action more than twice?
- [ ] Did I reproduce narrowly before re-running broader checks?
- [ ] Did I re-run verification after my final edit?
