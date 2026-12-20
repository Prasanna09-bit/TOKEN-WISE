# TokenWise — Security & Privacy Model

[Current boundaries](research/phase-6-6g/VERIFICATION_DEBT_RECONCILIATION.md) include tested local controls. Protected reads and nested live-agent isolation remain unresolved. Historical plans below grant no authority to run tools or expose data.

**Status:** Threat Model Defined (Phase 0); Baseline Symlink/Secret Controls Implemented; Runtime Controls Planned (Phases 2–9)

---

## 1. Security Principles

1. **Local-First by Default:** TokenWise MUST NOT upload source code, prompts, tool outputs, credentials, or telemetry to external endpoints without explicit user opt-in.
2. **Host Permission Supremacy:** Optimization MUST NEVER weaken, bypass, or auto-approve host sandbox boundaries, file permissions, or user confirmation gates.
3. **Fail-Safe Defaults:** If an optimization, compression, or cache lookup fails, TokenWise falls back to unoptimized host execution while preserving original exit codes and error truth.
4. **Never Execute Untrusted Content:** TokenWise MUST NEVER execute shell commands extracted from repository files, comments, logs, or tool responses.

---

## 2. Threat Matrix & Required Controls

| Threat Vector | Risk | Current Mitigation (v1.1.0) | Planned Controls (Phases 2–9) |
|---|---|---|---|
| **1. Secret Leakage** | Credentials in files/logs enter caches, telemetry, or compressed outputs | `SECRET_REGEXES` scan in `tokenwise.mjs validate` | Mandatory secret redaction pass before writing SQLite caches, JSONL traces, or benchmark artifacts |
| **2. Sensitive Repo Content** | `.env`, keys, or private dirs indexed/leaked | `.gitignore` patterns; behavioral `CODE-12` | Configurable allow/deny ignore patterns (`.gitignore` + `.tokenwiseignore` + default secret globs) |
| **3. Prompt Injection in Tool Outputs** | Untrusted web/file/CLI output tricks optimizer or agent into unsafe actions | Behavioral `TR-12` | Treat tool outputs strictly as untrusted data; never parse tool stdout as policy directives |
| **4. Path Traversal** | Malicious relative paths escape workspace root during read/pack/restore | None beyond OS checks | Canonical path resolution (`fs.realpathSync`) enforced inside workspace root for all reads/restorations |
| **5. Symbolic Link Traversal / Loops** | Symlinks cause infinite loops or read files outside repo | **Fixed in Phase 0:** `walkFiles` in `tools/tokenwise.mjs` skips `entry.isSymbolicLink()` | Enforce `lstat` + realpath root-containment checks across indexer, cache, and recovery APIs |
| **6. Cache Poisoning** | Stale or tampered cached output returns incorrect file/command state | Behavioral `CACHE-6`, `CACHE-7` | Key caches by `(canonical_target, mtime_ns, size, sha256, tool_args_hash)` + strict read-only tool whitelist |
| **7. Cross-Project Data Leakage** | Cache/learning data from Repo A surfaces in Repo B | None (stateless CLI) | Partition local caches by canonical workspace ID / repo hash; no cross-repo raw content sharing |
| **8. Unsafe Command Execution** | Hook rewrite alters semantics or bypasses permissions | None (no hooks yet) | Never rewrite destructive/stateful commands; preserve exit codes; require explicit opt-in per hook mode |
| **9. Resource Permission Boundaries** | Context recovery exposes files the user/agent lacked permission to read | N/A | Enforce caller permission & path-policy check on every `restore` call |
| **10. Dependency Vulnerabilities** | Supply-chain risk from npm packages | Zero runtime npm dependencies in `tools/tokenwise.mjs` | Minimize dependencies; lockfile integrity (`pnpm-lock.yaml`), CI `npm/pnpm audit` |
| **11. Local Storage Permissions** | World-readable SQLite/JSONL traces leak sensitive prompts | N/A | Store under user-private app/workspace state with restrictive file modes (`0600`/`0700` on POSIX) |
| **12. Data Retention** | Unbounded logs/caches accumulate sensitive code indefinitely | N/A | Configurable TTL/size caps (e.g., 7-day artifact cache TTL) + `tokenwise clean` / `disable` wipe |
| **13. Telemetry Opt-In** | Unexpected outbound telemetry | Zero network calls in `tools/tokenwise.mjs` | Strictly local telemetry; any future community benchmark sharing is manual/explicit |
| **14. Resource Exhaustion (DoS)** | Huge logs or binary files OOM parser/indexer | None | Hard byte limits before parsing/indexing; binary-file detection; streaming/line caps |
| **15. Malicious Benchmark Fixtures** | Third-party benchmark tasks execute arbitrary host commands | Static markdown tasks only | Sandbox fixture execution; isolate working directories; reject unsanctioned network/destructive commands |

## Controlled runtime security boundaries

The embedding application, executor, strategy callbacks, authorized project root and permission callback are trusted. A callback is part of the host security decision and must check the current permission scope. Resource bytes, trace records, and structured tool outputs are untrusted data and never select executable code. The runtime supports registered read-only operations, with no automatic replay of underlying operations.

Controlled reads verify path containment, reject existing symlink segments, compare file handle metadata around a bounded read and recheck authorization before returning. Cache entries are scoped to a runtime instance and the verified result of the current read. Cached content cannot establish authorization. Windows junction and reparse point behavior depends on what Node exposes. These portable checks reduce risk and cannot guarantee isolation from a process that can race filesystem or permission changes. Use a trusted root that other principals cannot mutate.

Each instance admits up to 32 in-flight operations, with no internal queue. The default read ceiling is 4096 bytes. Cancellation and deadlines are cooperative. An injected executor that ignores its signal can occupy a slot until it settles. Cache and decision history are bounded by entry count. JavaScript heap use and multiple instances are outside a single instance's cap.

Canonical telemetry requires an explicit source file and validated fields. The Codex importer selects event metadata and omits raw content. Thread identifiers are pseudonymized for correlation. Pseudonymization does not guarantee anonymity. Host-supplied canonical identifiers can still disclose sensitive information if callers encode it in them.
