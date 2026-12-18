# Phase 6.6B final research report

TokenWise's mission remains quality-aware adaptive token optimization. The research baseline is 1de51d29c8b421dfb8c750eee4ba19ce24847c5a, verified locally and on the published research branch. Remote main resolves to b730fcb590b724b2055021430499e32490c61584. The sole initial untracked entry was the untouched owner-created directory. CI YAML targets main pushes and PRs targeting main. An ordinary research-branch push does not meet either trigger.

Core and Full load substantially more static guidance than Lite. The audit identified overlapping behavior and ambiguous precedence, with zero repeated generated rule IDs. Preserve explicit correctness, security, independent validation and diagnostic constraints. Test whether a concise treatment improves quality-adjusted measured usage before changing any active instruction surface.

| Artifact | Bytes | Heuristic tokens |
|---|---:|---:|
| Lite | 1,580 | 392 |
| Core | 28,723 | 7,069 |
| Full | 54,283 | 13,338 |
| Frozen B, separator included | 1,614 | 400 |
| Research C | 453 | 114 |
| Research D | 569 | 143 |

The [inventory](INSTRUCTION_INVENTORY.md) contains 138 units, including 101 numbered rules, 25 kernel, nine Lite and three generated surfaces. The [classification matrix](RULE_CLASSIFICATION_MATRIX.md) preserves a disposition per item. The [conflict audit](REDUNDANCY_AND_CONFLICT_AUDIT.md) identifies freshness vs prefix stability, compression vs evidence and early stopping vs validation. There are zero repeated rule IDs across analyzed bundles. Exact-line duplication in the defined scan was limited to a formatting line. Candidate coverage remains static design judgment. The [enforcement map](ENFORCEMENT_MAPPING.md) records the needed host-owned authorization and delivery boundaries.

The [footprint report](PROFILE_FOOTPRINT_REPORT.md) documents reproducible byte, character, word, line and ID counts. The [break-even model](BREAK_EVEN_ANALYSIS.md) counts all attempts, including failures and added requests. In a hypothetical 4,000-token run with 400 added instruction and 250 additional work tokens, break-even requires 650 gross tokens avoided. Neither estimates nor smaller bytes demonstrate actual savings.

The [candidate comparison](CANDIDATE_POLICY_COMPARISON.md) preserves empty A and frozen Lite B, isolates C and D as research text, and records E as a nonexecutable programmatic reference. The [proposed ablation](ABLATION_EXPERIMENT_PROTOCOL.md) starts with 12 counterbalanced A/B/C attempts on four held-out tasks with independent validation and zero retries. A later expanded replication includes D. No experimental execution is authorized, and the active pilot remains blocked.

## Deterministic evidence recorded before recovery

| Command | Exit | Result |
|---|---:|---|
| `pnpm.cmd run benchmark:typecheck` | 0 | Typecheck passed |
| `pnpm.cmd run benchmark:test` | 0 | 46 passed, 0 failed, 0 skipped |
| `node --test tests/tokenwise.test.mjs` | 0 | 8 passed, 0 failed, 1 Windows symlink skip |
| `node tools/tokenwise.mjs validate . --repo` | 0 | 17 passed, 0 failed, 0 warnings before recovery |
| `node tools/tokenwise.mjs validate profiles/tokenwise-lite.md` | 0 | 15 passed, 0 failed, 0 warnings |
| `node tools/qualification/c3-prepare.mjs --selfcheck` | 0 | Ten synthetic workspaces, preserved fingerprint and 1,614-byte treatment |

The managed Windows supervisor limitation remains documented by 6.6A and was not rerun for this instruction audit. No active profile, production behavior, dependency or security policy was changed. Experimental model invocations **0**. Authentication operations **0**. The recommended next action is owner review of the candidate and experimental gates. Do not start 6.6C or Phase 7 automatically.

## Recovery inventory

All eight supporting Markdown deliverables, the inventory CSV and the candidate files A–E persisted and were valid on inspection. The eight reports, CSV and A/C/D matched their prepared drafts after line-ending normalization. B and E were reopened and checked for their intended reference-only contents. No surviving document required repair. The missing candidate fingerprint manifest and this final report were reconstructed. Development state was updated.

The CSV parses to 138 unique rows, with 101 numbered rule headings matched to their current source lines. Repacking found zero duplicate numbered IDs. The six reported footprints matched independently. A has an empty payload, B retains the frozen 1,614-byte payload with SHA-256 `811fb960741e61b804625d1dbd98798c05cb96893aa5f8a8295aad38ee6c55ec`, C/D hash exact LF payloads, and E has a document hash with no executable payload hash. The manifest gives repository-relative paths, estimator provenance, and status.

The protocol preserves a proposed ceiling of twelve attempts, four tasks and three matched treatments. Its four-task order rotates each arm through each position at least once, with one extra placement per position. The task corpus and hidden validator must still be frozen as a future execution prerequisite. Heuristic instruction estimates do not establish measured savings. C3 and V2 remain blocked.

## Recovery acceptance criteria

| Criterion | Result |
|---|---|
| Inventory and source coverage | Verified. 138 unique units and 101 numbered source rules. |
| Footprint and policy integrity | Verified. Six footprints reproduced and all five candidate records reconstructed from disk. The frozen Lite profile and separator were preserved. |
| Redundancy, conflicts and enforcement | Verified by source review. Narrow reads, validation and stopping overlap behaviorally. The audit records freshness versus cache stability and compression versus diagnostic preservation, with security and correctness mapped to enforcement boundaries. |
| Break-even calculation | Verified. 400 + 250 = 650 hypothetical tokens to avoid, or 16.25% of 4,000. All attempts and incremental work belong in the accounting. |
| Exploratory design | Prepared. Four held-out tasks, three arms, up to 12 attempts and zero retries. The protocol predeclares independent quality and usage gates. Task and oracle freeze, trusted runner qualification and owner authorization remain execution prerequisites. |
| Research-only status | Verified. Candidates are labelled experimental and have no active entry point. Actual savings and task quality remain unmeasured. |

## Fresh recovery checks

| Command | Exit | Result |
|---|---:|---|
| `pnpm.cmd run benchmark:typecheck` | 0 | Typecheck passed |
| `pnpm.cmd run benchmark:test` | 0 | 46 passed, 0 failed, 0 skipped |
| `node --test tests/tokenwise.test.mjs` | 0 | 8 passed, 0 failed, 1 skipped because Windows symlink creation required elevated privileges |
| `node tools/tokenwise.mjs validate . --repo` | 0 | 17 passed, 0 failed, 0 warnings |
| `node tools/tokenwise.mjs validate profiles/tokenwise-lite.md` | 0 | 15 passed, 0 failed, 0 warnings |
| `node tools/qualification/c3-prepare.mjs --selfcheck` | 0 | Ten synthetic workspaces, preserved frozen Lite fingerprint and 1,614-byte treatment |

The Markdown and JSON were reopened from disk. The repository validator checked relative Markdown links, and the CSV, source anchors and candidate payloads were checked separately. `git diff --check` passed. Experimental model invocations and authentication operations both total zero.

## Publication

The scoped staging attempt exited 128 because the managed environment denied creation of `.git/index.lock`. There was no commit or push. In ordinary Windows CMD, verify the branch and staged scope before committing:

```cmd
cd /d "C:\Users\PRASANNA B BAKALE\OneDrive\Desktop\TOKEN-WISE"
git status --short --branch
git branch --show-current
git add -- docs/DEVELOPMENT_STATE.md docs/research/phase-6-6b
git diff --cached --check
git diff --cached --stat
git diff --cached
git commit -m "docs(research): analyze instruction overhead and minimal optimization policies"
git push origin research/phase-6-6a-architecture-audit
```

Proceed with the commit only when the staged diff contains these 16 research artifacts and the development-state update. Leave `$cleanDir/` outside the staged set.
