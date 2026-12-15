# Reproducibility report

## Environment

Audit baseline 643e0e9. Microsoft Windows NT 10.0.26300.0, x64, Node v24.19.0, pnpm 12.8.1, and Codex CLI 0.177.3. Codex version inspection produced local temporary-directory permission warnings and made no model request. Locked TypeScript 5.9.3, Zod 3.25.76 and Node types 22.20.8. There was no Linux or actual-agent verification.

| Artifact | SHA-256 |
|---|---|
| pnpm-lock.yaml | 6c4894c6e41a2ef1a360fc48c75af8f47092ba6bbf7d3734aacf4ad199783bcf |
| Context corpus file | 22ce5e3c50a150c8632603648244a6ea8e8dc82de56abefafa7d5a39fbd85cbe |
| Adaptive corpus file | 39b6492acdf2e278fc2fdccfb4e14a4127884372ab3f3c23ec8d3297f617cf93 |

The context experiment hashes parsed configuration to d5ad3747b706d5a4cb1d5f023a0426d2bf08d8178dfd6979f810a5a97dff90d2. The adaptive evaluation fingerprint is 73714327c4f58ad10a799eb1f652cadacb934d2a5d004fd996b1c959b284bad8. These are distinct from file hashes.

## Local commands

| Command | Exit | Wall ms | Outcome |
|---|---:|---:|---|
| pnpm.cmd run benchmark:build | 0 | Not recorded separately | Installed toolchain built |
| pnpm.cmd run benchmark:test | 0 | 15222 | 45 passed, 0 failed, 0 skipped |
| node --test tests/tokenwise.test.mjs | 0 | 456 | 8 passed, 0 failed, 1 Windows symlink skip |
| node tools/tokenwise.mjs validate . --repo | 0 | 186 | 17 passed, 0 failed, 0 warnings |
| node tools/tokenwise.mjs benchmark context --json | 0 | 13300 | 24 tasks, 384 shared runs |
| node tools/tokenwise.mjs benchmark quality --json | 0 | 2456 | 30 shared runs |
| node tools/tokenwise.mjs benchmark adaptive --json | 0 | 18247 | 32 tasks, 80 frozen development observations |
| node tools/tokenwise.mjs benchmark run --mode fixture --out-dir tmp/audit-6-5/replay | 0 | 2322 | Existing fixture replay generated |
| node tools/tokenwise.mjs inspect benchmarks/telemetry/codex-exec.synthetic.jsonl --adapter codex --synthetic --format json | 0 | 263 | Synthetic 260-token total |
| node tools/tokenwise.mjs runtime accounting | 0 | 706 | Two successful fixture attempts, exact synthetic tariff |
| node tools/tokenwise.mjs runtime qualify | 0 | 19784 | 720 timed reads and functional checks |

After the conflicting-event correction, pnpm.cmd run benchmark:test passed all 45 tests again. Wall times vary and were recorded for this Windows run only.

## Fresh installation

A new OS temporary directory received a Git archive of the exact committed HEAD. It did not reuse workspace node_modules. After archive extraction, pnpm.cmd install --offline --frozen-lockfile returned exit 1 with ERR_PNPM_META_FETCH_FAIL and ERR_PNPM_NO_OFFLINE_META for @types/node in the npm metadata mirror. Dependency resolution reported the lockfile was up to date. The registry DNS probe was denied by this environment, so a network-backed fresh build and downstream tests were not verified. No dependency files were changed and existing dependencies were not removed.

To reproduce in a trusted network-enabled environment, archive and extract the audited revision into a new directory, run pnpm.cmd install --frozen-lockfile, then run the table commands. Use CI's Windows and Linux workflow for separate platform evidence.

## Benchmark reconciliation

- Phase 3.5B's synthetic Codex total remained 260. One duplicate and one unsupported source record were counted. This is not a live capture.
- Phase 3.5C's synthetic API-equivalent cost stayed USD 0.000153 per verified fixture success. Both attempts entered the numerator. Real billing remains unavailable.
- Phase 3.5D's unchanged-read direct median was 34.669 ms and conservative median was 35.395 ms with 30 reuses. The historical 18.144 and 17.841 ms timings differ as expected for local wall clocks. The current sign is negative for conservative. Required reads still occur, so there is no reproducible latency advantage established. Filtering retained invariants and reduced the measured fixture envelope from 179 to 129 bytes.
- Capped held-out lexical retrieval retained all 12 context tasks at 479 median bytes. Compact at 900 retained 11 at 551 median bytes. This matches the expected local evidence trend.
- Quality fixture lexical passed 5/6 at 640 bytes. Compact recovery passed 4/6 at 1301 bytes versus 3/6 at 1210 compact without recovery. One no-oracle fixture remains in attempted and byte totals; it is unavailable for verified quality.
- Adaptive held-out lexical and advisory each passed 9/14 evaluable tasks at 2848 bytes over 16 attempts. Compact recovery passed 10/14 at 5918 bytes. Two unavailable-oracle tasks remain in attempted and resource totals. The frozen development records were not updated on held-out runs.

Historical files were preserved. Scratch command captures are under tmp/audit-6-5 and are outside tracked artifacts. Local timings, synthetic usage and real provider measurements are separate evidence categories.

## Stage 3 debt closure attempt

The observed checkout remained on 643e0e9 with an edited worktree. The registry DNS probe produced no usable result. The previous isolated frozen offline install failure was retained and the same unavailable offline route was not repeated. The GitHub remote query failed DNS. Linux execution is unavailable here. The installed Windows suite is separate evidence from clean installation.

## C1 copy-mode continuation

Exact-revision archive, isolated store and frozen lockfile checks succeeded through resolution. Explicit copy mode and the hoisted-linker variant each stopped at a Windows symlink creation error (OS error 5). See the [C1 record](PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md) for paths, exit codes and lockfile hash.

## C1 final evidence

Clean hosted Windows and Ubuntu frozen installs and tests passed on the merge revision with a tree matching the published qualification commit. See [C1 closure](PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md) for exact versions, outcomes and provenance. Managed-session install failures remain recorded above.
