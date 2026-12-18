# Evidence and limitations

Baseline: `b730fcb590b724b2055021430499e32490c61584`. Local `research/phase-6-6a-architecture-audit` matched remote `main`. The working tree initially showed only the owner-created untracked $cleanDir directory. It was untouched. The branch was created by the owner. [Post-merge run 50341419552](https://github.com/Prasanna09-bit/TOKEN-WISE/actions/runs/50341419552) returned that exact head SHA, with validate, Windows benchmark and Ubuntu benchmark jobs successful. This applies to baseline code.

## Current deterministic checks

Windows managed checkout. Node 24.19.0 and pnpm 12.8.1. Existing dependencies, no install, no registry authentication, no model calls. This is a fresh local replay over the baseline, not a fresh dependency installation.

| Exact command | Exit | Result |
|---|---:|---|
| `pnpm.cmd run benchmark:typecheck` | 0 | TypeScript typechecking passed |
| `pnpm.cmd run benchmark:test` | 0 | 46 passed, 0 failed, 0 skipped. Includes compilation |
| `node --test tests/tokenwise.test.mjs` | 0 | 8 passed, 0 failed, 1 Windows symlink privilege skip |
| `node --test tools/qualification/c3-supervisor.test.mjs` | 1 | 7 passed, 1 failed, 0 skipped. Reproduced twice. Managed tree command status 1 with Windows diagnostic “The user name or password is incorrect.” Underlying cause unverified. |
| `node tools/tokenwise.mjs validate . --repo` | 0 | 17 passed, 0 failed, 0 warnings |
| `node tools/tokenwise.mjs benchmark validate` | 0 | Seven tasks and the default offline experiment schema validated |
| `node tools/tokenwise.mjs benchmark run --mode fixture --out-dir tmp/phase-6-6a --json` | 0 | 42 fixture runs, 14 successful and quality-passing per arm. Two synthetic usage samples per arm averaged 100 total tokens with 12 missing. Equal usage is fixture behavior. |
| `node tools/tokenwise.mjs benchmark context --json` | 0 | Internal context corpus completed with local byte and retention summaries |
| `node tools/tokenwise.mjs benchmark quality --json` | 0 | Six fixture tasks. Lexical 5 successes/640 bytes, structural 5/651, compact 3/1210, compact recovery 4/1301 |
| `node tools/tokenwise.mjs benchmark adaptive --json` | 0 | On internal held-out split, advisory and fixed lexical both 9 passes in 16 attempts, 2 unavailable, 2,848 bytes each. Compact recovery 10 passes and 5,918 bytes. |

The managed tree diagnostic matches the earlier P1A pattern. The owner's previous 8/8 ordinary Windows result retains its separate scope. Neither test qualifies actual Codex process timeout or the failed protected-read gate. Generated deterministic benchmark artifacts are git-ignored under `tmp/phase-6-6a`.

## Negative findings and attribution

- [Runtime qualification](../../qualification/RUNTIME_QUALIFICATION.md) shows each reuse rereads and validates. Local cache timings do not establish repeatable advantage. Structured diagnostic filtering reduced one envelope from 179 to 129 bytes, a scoped result.
- [Context qualification](../../qualification/CONTEXT_QUALIFICATION.md) records 12/12 capped lexical versus 11/12 compact and 9/12 structural at the 900-byte setting, with lexical median 479 bytes vs compact 551. Historical fixture retention differs from general correctness.
- The current quality replay confirms one more compact-recovery success for 91 additional delivered bytes. The adaptive replay confirms equality with the fixed lexical comparator and includes unavailable cases. Neither experiment demonstrates model-token changes.
- [C2 actual reconciliation](../../qualification/ACTUAL_TELEMETRY_RECONCILIATION.md) verifies one supported capture with measured inclusive input/output 12,615/5 and derived total 12,620. The raw capture was not needed for this audit. Cost, model identity and request count were unavailable in that record.
- [Frozen C3](../../qualification/PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md) remains unexecuted. Nested Docker actual Codex sandbox and Windows protected-read checks failed their gates. An isolated VM is unconfirmed. Those failures leave the optimization hypothesis untested, with no evidence of general failure.
- Current debt register remains 5 verified, 4 partial and 2 blocked. VD-001 blocked, VD-007 and VD-008 partial. Historical totals remain 129 verified, 196 partial, 20 blocked and 2 not implemented.

Audit scope covered the tracked entry points, runtime, context, normalization, schemas, validators, policy and qualification tooling, packaging, rules, reports and CI. Tests were inspected by suite/contract and exercised where listed. No exhaustive line-by-line verification, independent cross-platform replay, real-agent host probe, private raw telemetry review or dependency vulnerability database scan was performed. Dependencies were reviewed from package manifests and the existing lockfile. Raw CI job logs were not required for the exact-head metadata verification.
