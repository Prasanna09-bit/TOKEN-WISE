# Verification debt register

Severity runs from P0 for critical correctness, security, or product-claim blockers to P3 for maintenance. A verified corrective item stays in the record.

## VD-001 Central claim: quality-preserving token optimization in a real agent

P0 · BLOCKED · Phases 2,3.5B,4,5,6

- Existing evidence. Offline fixture usage, byte recall and deterministic output tests
- Missing evidence. Matched real-agent execution, independent task correctness and provider-reported usage
- Technical impact. Token and cost benefits cannot be established; no authorization escape observed
- Security impact. No independent security claim is closed by this item.
- Product impact. Token and cost benefits cannot be established; no authorization escape observed
- Closure. Run paired authorized tasks with the same model, budget, task and validators; retain failed attempts and raw measurement provenance
- Authorization. Explicit scope and usage allowance
- Dependencies. VD-002, VD-007

## VD-002 Codex trace compatibility in a supported real capture

P1 · BLOCKED · Phases 2,3.5B

- Existing evidence. Documented subset and sanitized synthetic CLI fixture
- Missing evidence. Actual authorized Codex exec JSONL sample
- Technical impact. Adapter coverage remains synthetic; private contents must remain local
- Security impact. No independent security claim is closed by this item.
- Product impact. Adapter coverage remains synthetic; private contents must remain local
- Closure. Supply one authorized existing capture and independently reconcile turn totals and filtered fields
- Authorization. Explicit trace file authorization
- Dependencies. None

## VD-003 Fresh dependency installation and platform reproducibility

P1 · BLOCKED · Phases 0–6

- Existing evidence. Installed Windows build, tests; isolated committed archive
- Missing evidence. Frozen install blocked by missing @types/node mirror metadata
- Technical impact. Release/install reproducibility and Linux behavior remain unverified
- Security impact. No independent security claim is closed by this item.
- Product impact. Release/install reproducibility and Linux behavior remain unverified
- Closure. Install from trusted reachable registry with frozen lockfile in a clean checkout, then run Windows and Linux CI
- Authorization. Reachable approved package source
- Dependencies. None

## VD-004 Publication and remote CI

P1 · BLOCKED · Phases 0–6

- Existing evidence. Local branch and cached upstream both at 643e0e9
- Missing evidence. GitHub DNS prevented remote ref and CI verification; managed index read-only
- Technical impact. Publication and external CI status unknown
- Security impact. No independent security claim is closed by this item.
- Product impact. Publication and external CI status unknown
- Closure. Verify exact remote SHA and matching workflow jobs; publish audit in writable checkout
- Authorization. Git metadata and authorized remote access
- Dependencies. VD-003

## VD-005 Conflicting usage event identities

P1 · VERIFIED · Phases 1,2,3.5C

- Existing evidence. Before: conflicting totals silently retained first event
- Missing evidence. Resolved locally by rejecting conflicts while deduplicating equal payloads
- Technical impact. Silent accounting corruption in duplicate streams
- Security impact. No independent security claim is closed by this item.
- Product impact. Silent accounting corruption in duplicate streams
- Closure. Keep collision regression in mandatory suite
- Authorization. None
- Dependencies. None

## VD-006 Portable filesystem/cancellation guarantees within trusted process

P1 · PARTIAL · Phases 3,3.5D,3.5E,4,5

- Existing evidence. Bounded reads, stale checks, concurrency tests and legacy Windows symlink skip
- Missing evidence. Independent Linux execution and wider platform/race coverage
- Technical impact. Host isolation is still required; noncooperative callbacks and adversarial file races excluded
- Security impact. Host and trusted root remain necessary; portable checks do not eliminate races.
- Product impact. Host isolation is still required; noncooperative callbacks and adversarial file races excluded
- Closure. Run cross-platform negative tests against isolated fixtures and document trusted boundaries
- Authorization. Supported Windows symlink privileges and Linux runner
- Dependencies. VD-003

## VD-007 Independent generalization and fair quality/efficiency baselines

P1 · PARTIAL · Phases 4,4.5,5,6

- Existing evidence. Self-authored retrieval and quality fixtures with internal holdouts
- Missing evidence. External corpus, production-like workloads and semantic outcome evaluation
- Technical impact. No demonstrated universal lexical, compact or adaptive superiority
- Security impact. No independent security claim is closed by this item.
- Product impact. No demonstrated universal lexical, compact or adaptive superiority
- Closure. Freeze independent evaluation tasks with matched constraints; report recall, quality, all attempts and actual effort
- Authorization. Independent evidence author or supplied evaluation corpus
- Dependencies. None

## VD-008 Meaningful latency or adaptive benefit

P2 · PARTIAL · Phases 3,3.5D,6

- Existing evidence. Grouped timing and advisory-only fixture replay
- Missing evidence. Independent repetitions and evidence of improvement with equivalent quality
- Technical impact. Cache/learning should not be marketed as performance benefit
- Security impact. No independent security claim is closed by this item.
- Product impact. Cache/learning should not be marketed as performance benefit
- Closure. Repeat paired benchmarks with randomized order and frozen policy; report uncertainty and negative outcomes
- Authorization. None
- Dependencies. VD-007

## VD-009 Historical partial capabilities

P2 · PARTIAL · Phases 3,4,5,6

- Existing evidence. Packed recovery, scoped contexts and advisory APIs
- Missing evidence. Documented native interception, durable index/decision history, broad dependency analysis and snapshot rollback remain absent or partial
- Technical impact. Limits release scope; adding functionality is frozen
- Security impact. No independent security claim is closed by this item.
- Product impact. Limits release scope; adding functionality is frozen
- Closure. Owner reviews historical criteria and explicitly sets supported release scope before qualification
- Authorization. Owner scope decision if excluding original requirements
- Dependencies. None

## VD-010 Recover exact original criteria for foundation and Git milestone

P3 · BLOCKED · Phases 0,3.5A

- Existing evidence. Technical audit, development notes and commit history
- Missing evidence. No standalone criterion list recovered
- Technical impact. Prevents exact criterion-to-evidence mapping for these milestones
- Security impact. No independent security claim is closed by this item.
- Product impact. Prevents exact criterion-to-evidence mapping for these milestones
- Closure. Use authoritative original phase criteria if available; retain unavailable marker
- Authorization. Owner may provide original criteria
- Dependencies. None

## VD-011 Public compatibility and stale development status

P3 · VERIFIED · Phases 0–6

- Existing evidence. README and SKILL advertised broad compatibility; development state still pointed to Phase 0
- Missing evidence. Corrected scope and current audit marker locally
- Technical impact. Readers could mistake neutral instructions for verified host integration
- Security impact. No independent security claim is closed by this item.
- Product impact. Readers could mistake neutral instructions for verified host integration
- Closure. Keep README claim scope aligned with verification
- Authorization. None
- Dependencies. None

Machine-readable record [verification-debt.json](verification-debt.json).

## Stage 2 evidence updates

No open debt item was closed in Stage 2. VD-005 remains verified after the regression rerun. VD-001 and VD-002 remain blocked on authorized real-agent evidence, with a procedure in [telemetry qualification](TELEMETRY_QUALIFICATION.md). VD-006 gains local controlled-concurrency evidence and the stress fixture deadline correction; OS isolation and wider platform verification remain outside the evidence. VD-007 and VD-008 remain partial after the repeated retrieval, recovery, runtime and advisory comparisons. VD-009 now has bounded in-memory rollback evidence; persistent rollback and broader capabilities remain open. VD-003, VD-004 and VD-010 keep their previous status.

## Stage 3 evidence update

The final qualification is blocked. VD-001, VD-002, VD-003, VD-004 and VD-010 remain blocked. VD-006 through VD-009 remain partial. VD-005 and VD-011 remain verified. See [the final report](PHASE_6_5_FINAL_REPORT.md) for the local rerun and external dependencies.

## C2 preflight update

VD-002 remains blocked on the C1 clean-install prerequisite and explicit approval for one Codex execution. See [C2 qualification](PHASE_6_5_C2_REAL_TELEMETRY.md).

## C1/C2 continuation

VD-003 remains blocked on completing an isolated install and its downstream mandatory checks; explicit copy mode reached a symlink access denial. VD-004 retains verified publication and three successful workflow conclusions; job-level checkout and log evidence remains open. VD-002 remains blocked. No execution was authorized or attempted.

## C1 final debt status

VD-003 and VD-004 are VERIFIED for the [C1 qualification tree](PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md). VD-005 and VD-011 remain VERIFIED. Four items remain PARTIAL and three remain BLOCKED. Prior observations above retain their historical scope.

## C2 execution result

VD-002 remains BLOCKED. The authorized CLI invocation failed before emitting telemetry. No other debt status changed. See [C2 execution](PHASE_6_5_C2_REAL_TELEMETRY.md).

## C2 final debt status

VD-002 is VERIFIED based on the [authorized actual reconciliation](ACTUAL_TELEMETRY_RECONCILIATION.md). Distribution is 5 VERIFIED, 4 PARTIAL, 2 BLOCKED. All other debt statuses are retained.
