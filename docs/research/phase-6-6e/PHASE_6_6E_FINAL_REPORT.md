# Phase 6.6E final report

Select **H1, schema-bound structured output filtering**, for F0 consideration. It has the clearest controlled input boundary and the smallest test with independent quality gates. Retain **H3, bounded lexical context delivery**, as the only fallback. H3 leads under transfer-heavy weighting, which makes the choice conditional on the current priority of a narrow attributable test.

Local and live remote `research/phase-6-6a-architecture-audit` matched `2aaba2fc71820bb24e5e74b918f9ca11aa025000`, with the expected Phase 6.6D commit message, all eight research reports, five data artifacts and five research tools. Live remote main matched `b730fcb590b724b2055021430499e32490c61584`. Initial worktree contained only the untouched untracked `$cleanDir/`.

| Acceptance | Evidence |
|---|---|
| Recomputed metrics and frozen integrity | [Phase 6.6D reconciliation](PHASE_6_6D_EVIDENCE_RECONCILIATION.md). 1,000 → 852 eligible bytes (14.8%), 1,270 → 1,122 all-attempt bytes, 158.75 → 140.25 bytes per verified delivery. One pair increased by 102 bytes; eligible median local time rose from 0.0368 to 0.1611 ms. |
| All seven hypotheses, hard gates and scoped maturity | [Maturity matrix](EVIDENCE_MATURITY_MATRIX.md). H1 and H3 reach Level 3 within offline scope; no mechanism reaches live integration or actual token qualification. |
| Scoring and sensitivity | [Comparison](HYPOTHESIS_COMPARISON.md). H1 leads base and cost-oriented scores; H3 leads transfer-heavy ranking. |
| All-attempt accounting and break-even | [Break-even](BREAK_EVEN_ANALYSIS.md). Actual provider usage, monetary savings and model task-quality impact remain unavailable. |
| Exactly one primary and fallback | [Decision](PRIMARY_HYPOTHESIS_DECISION.md). Deferred mechanisms and disabled defaults remain evidence-gated. |
| Minimal proposed experiment and approvals | [F0/F1/F2 protocol](PHASE_6_6F_EXPERIMENT_PROTOCOL.md) and [owner authorization sheet](OWNER_AUTHORIZATION_REQUIREMENTS.md). F0 deterministic only; F1 conditional maximum eight model requests and zero retries; F2 separately proposed. |
| Adaptive readiness and verification debt | [Assessment](ADAPTIVE_READINESS_ASSESSMENT.md). VD-001 blocked; VD-007 and VD-008 partial. No register or count change. |
| Scope | Research docs and machine-readable evidence only. C3/V2 remain blocked; no experimental inference, authentication, F0, F1 or implementation in this phase. |

## Regression and reproducibility

| Command | Result |
|---|---|
| `pnpm.cmd run benchmark:typecheck` | 0, passed |
| `pnpm.cmd run benchmark:test` | 0, 46 passed |
| `node --test tests/tokenwise.test.mjs` | 0, 8 passed, 1 Windows symlink privilege skip |
| `node tools/tokenwise.mjs validate . --repo` | 0, 17 passed |
| `node tools/qualification/c3-prepare.mjs --selfcheck` | 0, 10 offline workspaces and frozen Lite hash/1,614-byte treatment matched |
| `node --input-type=module` (inline direct source and attempt assertions) | 0, verified Phase 6.6B A–E hashes/available estimates, Phase 6.6D freeze hashes, attempt counts, wire accounting and timing/sample reconciliation |
| `node --test tools/qualification/phase-6-6d/oracle.test.mjs` | 0, 3 passed |
| `node tools/qualification/phase-6-6d/run.mjs dev` | 0, 6 fixture outcomes, no failures |
| `node tools/qualification/phase-6-6d/run.mjs held` | 0, 40 primary and 1,200 timed outcomes, no failures. Primary dispositions, bytes, reasons, release flags, validation and receipt sizes reproduced. |

A combined command's output retrieval was blocked by automatic approval review over possible external telemetry. Source inspection confirmed the frozen replay uses local fixtures and file reads with no network or agent entry point. Separate repository-only checks were completed. The original evidence was unchanged. The known managed Windows supervisor/isolation limitations were outside this phase. Research files were reopened in batches and the machine-readable scores and evidence checked against reported results.

## Handoff

Review and authorize F0 separately. Do not execute F1 before qualifying the host, producer/notice contract, exact approved model snapshot, isolated oracle, usage, enforceable limits and owner-approved API access. No phase advances automatically. Experimental model invocations 0. Authentication operations 0.

## Publication

Scoped staging exited 128 because the managed workspace denied creation of `.git/index.lock`. There is no Phase 6.6E commit or push. After reviewing the files in ordinary Windows CMD, use:

```cmd
cd /d "C:\Users\PRASANNA B BAKALE\OneDrive\Desktop\TOKEN-WISE"
git status --short --branch
git add -- docs/DEVELOPMENT_STATE.md docs/research/phase-6-6e
git diff --cached --check
git diff --cached --stat
git diff --cached
git commit -m "docs(research): select evidence-backed optimization hypothesis"
git push origin research/phase-6-6a-architecture-audit
git ls-remote origin refs/heads/research/phase-6-6a-architecture-audit
```

Before committing, verify the current research branch and that the staged set contains only the eleven Phase 6.6E files and the development-state update.
