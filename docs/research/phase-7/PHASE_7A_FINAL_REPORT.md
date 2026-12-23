# Phase 7A final report — reconciled

## Baseline and scope

Owner terminal evidence: PR #6 merged, main and dedicated branch at f77cc52abb2ca9b8c3ce113a5e31b5d291e0c96a, CI 50649060230 successful. Supplied git archive comment matches that commit; no .git metadata, remote access or independent ancestry verification. AGENTS.md absent in archive. Reviewed project and Phase 4–6/6.6G documentation and relevant source. No live working tree access; no branch creation, commit or push. Existing $cleanDir/ not included or touched.

## Findings and decision

[Feasibility](EXISTING_IMPLEMENTATION_FEASIBILITY.md): B, minimal bounded research corrections required. Existing lexical algorithm is line overlap, not structural rank. A valid identity baseline needs same complete-envelope cap and explicit admission; C whole-file term overlap is distinct. [Protocol](PHASE_7_EXPERIMENT_PROTOCOL.md) proposes 30% aggregate byte reduction, zero critical omissions and no lost baseline passes; feasibility of threshold not yet measured. [Corpus](CORPUS_AND_ORACLE_SPECIFICATION.md) proposes 30 tasks, five projects, 12 development/18 held out, separate range and outcome contracts. Independent authorship/custody not confirmed. No final held-out corpus or evaluation. No threshold lowered. Additional proposed anti-vacuity gate and resource ceilings require owner approval.

## Regression and integrity

Environment Linux Node 22.16.0, no pnpm/pnpm.cmd, no installed benchmark zod or compiled dist. Required Windows commands `pnpm.cmd run benchmark:typecheck` and `pnpm.cmd run benchmark:test` unavailable; no dependency installation or network attempts. Existing lexical/context TypeScript tests not executed. `node --test tests/tokenwise.test.mjs`: exit 0, 9 passed, 0 failed, 0 skipped. `node tools/tokenwise.mjs validate . --repo`: exit 0, 17 passed, 0 failed, 0 warnings (initial archive 166 Markdown files checked). Archive file count differs from historical local 250-file scan; no assumption of equivalent local untracked content.

Read-only Node SHA-256 verification: A–E payload/document hashes 5/5 match (A empty, B separator+Lite 1614 bytes, C 453, D 569, E document 701); Lite profile hash matches. Phase 6.6D provenance 8/8 and F0 source files 10/10 match normalized-LF hashes. `node tools/qualification/phase-6-6f0/freeze.mjs` exit 1, missing compiled runtime.js; full regenerated manifest comparison unavailable (subsequent JSON parse failed because output empty). Not a fingerprint mismatch. No historical replay or held-out experiment executed. No frozen artifacts modified.

## Owner Windows verification reconciliation

Owner-supplied terminal evidence, not commands executed by this reconciliation agent:

| Check | Reported result |
|---|---|
| `pnpm.cmd run benchmark:typecheck` | Successful |
| `pnpm.cmd run benchmark:test` | 46 passed, 0 failed, 0 skipped |
| `node --test tests/tokenwise.test.mjs` | 8 passed, 0 failed, 1 Windows symlink skip |
| `node tools/tokenwise.mjs validate . --repo` | 17 passed, 0 failed, 0 warnings; relative links across 254 Markdown files; 101 unique rule IDs |
| Full F0 manifest regeneration | Successful; parsed manifest exactly matched stored manifest; F0 FREEZE PASS reported twice |
| Branch and HEAD | feat/phase-7-bounded-lexical-delivery; f77cc52abb2ca9b8c3ce113a5e31b5d291e0c96a |
| Four Phase 7A documents | Present |

No uncaptured exit codes inferred. Earlier Linux observations above remain historical. Owner regression and historical integrity verification complete within reported scope. Technical feasibility B accepted. No new implementation audit or benchmark replay.

## Proposed protocol amendments

Proposed final acceptance requirements, pending owner approval (not achieved results): 30 tasks across five distinct projects, 12 development and 18 held-out; all 18 held-out identity deliveries valid and within the shared envelope ceiling; at least 15 of 18 held-out baseline outcomes independently pass, with at least one baseline-passing held-out outcome per project; at least 30% aggregate complete delivered-byte reduction for B versus A across the entire held-out population; 100% critical evidence preservation; no lost baseline-passing outcomes; zero unauthorized reads, oracle leakage, frozen artifact modifications, experimental model requests and new dependencies; complete attempt accounting, deterministic reproducibility and measured preparation overhead. Treatment rejection, missing accounting or empty invalid delivery cannot qualify as successful optimization. Arm B remains primary; C is separately reported and cannot replace B post hoc. If any held-out identity delivery is invalid or exceeds the ceiling, qualification fails; report the noncomparable stratum without counting it as a win. No threshold relaxation after holdout. Unavailable outcomes are not passes. The 30% target is not established feasible; development-only evidence may justify an explicit owner-approved pre-freeze amendment or stopping, not selecting favorable tasks.

Independent scoring logic means evaluation logic separate from selection; held-out evaluation means tasks withheld from development; independent corpus authorship means authors separate from selector developers; independent replication means a separate team reproduces the experiment. None implies the others. Independent authorship and replication are not established. Oracle custody is a Phase 7B prerequisite. Application-level authorization does not establish OS isolation. The proposed supervised deadline remains conditional on actual enforcement capability; do not reopen historical live-agent isolation investigation.

## Reconciliation agent final checks

`node tools/tokenwise.mjs validate . --repo` exited 0: 17 passed, 0 failed, 0 warnings; 170 Markdown files and 101 unique rules. `git diff --check` could not run because the archive has no Git metadata. Actual staged diff inspection remains an owner publication gate.

## Next stage and publication

Phase 7B: corpus preparation, independent oracle specification, custody arrangement and population freeze preparation. Phase 7C: minimal lexical adapter, shared admission and serialization, complete accounting, comparator and evaluator implementation. Phase 7D: frozen comparative evaluation. Phase 7E: security and reproducibility qualification. Phase 7F: final decision. Each stage requires separate authorization; none has been initiated.

Owner decisions: approve amended gates and resource limits; authorize 7B separately; establish corpus authorship and oracle custody. Publication requires owner applying the five-file package and reviewing the actual staged diff. This archive has no Git metadata; branch writes, commit and push cannot be performed here. Commit `docs(research): define bounded lexical delivery experiment protocol`; push dedicated branch only. No merge. Preserve $cleanDir/.

VD-001 BLOCKED; VD-007 and VD-008 PARTIAL. C3, V2 and F1 retain prior blocked/closed limitations. Historical intermittent failure remains unresolved. No debt promotion. Actual provider tokens, cost, AI quality and adaptive advantage unavailable. Experimental model requests 0; authentication operations 0; external inference expenditure 0; production modifications 0. No subsequent phase executed.

PHASE 7A COMPLETE — PUBLICATION REQUIRES OWNER ACTION
