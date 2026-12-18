# Phase 6.6C final report

## Decision

Advance one research hypothesis for owner review: measure a deterministic filter at the boundary where a cooperating host releases one registered structured tool result. Compare it with identity delivery to an offline recording sink. Preserve the original mission of quality-aware adaptive token optimization. Qualified deterministic effects and independently verified quality are prerequisites to adaptive strategy selection.

The current system can construct local context payloads, filter eligible local structured output and reconcile selected Codex telemetry. It has no integrated authority to change an external agent's internal model requests. Official interface descriptions support specific supplied turn inputs, host-owned tool outputs and event observation. They do not establish arbitrary interception. Exact behavior for optional hooks on the installed build remains unverified. C3 and V2 remain blocked by the existing read-isolation and nested-sandbox failures. No experimental inference, paid API calls or authentication operations occurred.

## Baseline and deliverables

Local and live remote branch `research/phase-6-6a-architecture-audit` matched `01859f70fa751a52d87822a1dc5a5b9efca6e48f`. Local and live remote main matched `b730fcb590b724b2055021430499e32490c61584`. There were no initial tracked changes. The untracked `$cleanDir/` was untouched. Both prior reports were read and their research artifacts preserved. Phase 6.6B recorded 138 instruction units and 101 numbered rules. Frozen Lite is 1,614 bytes including separator; C and D are 453 and 569 bytes and remain experimental.

| Acceptance area | Result and evidence |
|---|---|
| Input ownership and lifecycle | Mapped from system/developer instructions and authorized source through harness, provider and telemetry. [Lifecycle](MODEL_INPUT_LIFECYCLE.md) |
| Evidence-backed interfaces and unsupported paths | Assessed seven approaches and named Codex, generic API and TokenWise interfaces. Unsupported and unverified scopes explicit. [Integration matrix](INTEGRATION_FEASIBILITY_MATRIX.md) |
| Eight mechanisms and negative evidence | Assessed M1–M8, preserved comparator results and replayed existing fixture studies. [Mechanism matrix](PROGRAMMATIC_OPTIMIZATION_MATRIX.md) |
| Minimal boundary | Versioned host-owned contract, examples, diagram and pseudocode. [Boundary](MINIMAL_HOST_BOUNDARY.md) |
| Security and correctness | Admission precedence, restricted fallback and independent quality requirements. [Threat model](OPTIMIZATION_THREAT_MODEL.md) |
| Four alternatives | Existing advisory, minimal advisory, deterministic host-owned and hybrid compared. C selected. [Architecture](ARCHITECTURE_COMPARISON.md) |
| Research prioritization | Three hypotheses in order: schema-bound filtering, bounded lexical delivery, exact deduplication. Advance only filtering initially; defer adaptive control and other mechanisms. [Ranking](HYPOTHESIS_RANKING.md) |
| Experiment | Offline identity vs filter with matched authorization, serialized byte accounting and independent gates; separate live extension requires authorization. [Protocol](PROGRAMMATIC_EXPERIMENT_PROTOCOL.md) |
| Complexity | At most one research adapter, one schema, no new service, dependencies or durable state. [Budget](COMPLEXITY_BUDGET.md) |
| Regressions and artifact validation | Existing offline checks and readback recorded below. |
| Mission and execution restrictions | Documentation only. Production features, profiles, frozen treatments and debts preserved. Experimental model invocations 0; authentication operations 0. |

## Deterministic results

| Command | Exit | Result |
|---|---:|---|
| `pnpm.cmd run benchmark:typecheck` | 0 | Typecheck passed. |
| `pnpm.cmd run benchmark:test` | 0 | 46 passes, 0 failures, 0 skips. |
| `node --test tests/tokenwise.test.mjs` | 0 | 8 passes, 0 failures, 1 managed Windows symlink skip. |
| `node tools/tokenwise.mjs validate . --repo` | 0 | 17 checks passed. |
| `node tools/qualification/c3-prepare.mjs --selfcheck` | 0 | 10 synthetic workspaces, 1,614-byte frozen intervention, profile digest matched. |
| `node --input-type=module` (inline manifest assertion) | 0 | Parsed fingerprint manifest; verified A, C and D fenced payloads, B packed Lite plus frozen separator, E document, profile digest, bytes and heuristic counts where present. |
| `node tools/tokenwise.mjs benchmark context --json` | 0 | Held-out 900-byte complete cases: lexical 12/12, structural 9/12, compact 11/12. Median bytes 479, 487.5 and 551. Development at 400 bytes favored structural versus lexical, 11/12 vs 8/12; held-out ranking reversed. |
| `node tools/tokenwise.mjs benchmark quality --json` | 0 | Lexical 5/6 at 640 bytes, structural 5/6 at 651, compact 3/6 at 1,210, compact recovery 4/6 at 1,301. |
| `node tools/tokenwise.mjs benchmark adaptive --json` | 0 | Held-out fixed lexical and adaptive advice both 9/16 verified, two unavailable each, 2,848 bytes each. Compact recovery 10/16 at 5,918 bytes. |
| `node tools/tokenwise.mjs runtime qualify` | 0 | Existing controlled workload replay. Filtering 179 → 129 bytes with correctness checks passed and unsupported-envelope bypass passed. Historical cache results show no repeatable performance advantage. |

The historical managed process-tree failure remains open in its own scope. No C3/V2 runs were attempted. Automatic approval review rejected a mixed invocation with local CLI inspection because it could send unverified external telemetry. The independent repository-only commands above ran separately. Installed hook runtime behavior remains unqualified; interface claims use official documentation. No agent command was retried to bypass the rejection.

The research documents were reopened from disk in small batches. The first content comparison failed during readback, so both files were reopened and their persisted structure and end sections reviewed before continuing. Repository validation checks Markdown links; the fingerprint check parses and validates the existing JSON. Candidate policies remain research-only.

## Publication and handoff

Technical research and artifact validation are complete. Scoped staging exited 128 because the managed checkout denied creation of `.git/index.lock`. No commit or push occurred. The tracked diff contained only the development-state update, and the new research directory contained ten Markdown files. In ordinary Windows CMD, verify the branch and cached diff before publishing:

```cmd
cd /d "C:\Users\PRASANNA B BAKALE\OneDrive\Desktop\TOKEN-WISE"
git status --short --branch
git branch --show-current
git add -- docs/DEVELOPMENT_STATE.md docs/research/phase-6-6c
git diff --cached --check
git diff --cached
git commit -m "docs(research): evaluate enforceable programmatic optimization boundaries"
git push origin research/phase-6-6a-architecture-audit
git ls-remote origin refs/heads/research/phase-6-6a-architecture-audit
```

The next owner decision is whether to authorize an offline experiment for one host-owned tool-result contract. A favorable offline result would establish only scoped byte reduction and fixture quality. Live token savings, integration qualification and adaptive effectiveness remain unverified.
