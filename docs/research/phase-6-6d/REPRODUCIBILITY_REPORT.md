# Reproducibility

The local and network-queried research branch matched 1fe0ecb9c2e5c36715e2332ec92f1b6aecea2a49. Its Phase 6.6C commit contains the ten expected reports and the development-state update. Remote main matched b730fcb590b724b2055021430499e32490c61584. The only initial working-tree entry was the untouched untracked $cleanDir directory.

Managed Windows 11 build 26300, Intel i5-13420H, Node 24.19.0 and existing workspace dependencies. No dependency installation, Docker, model credential or service is required. The content and outcome results are deterministic; timings are environment-sensitive. The harness lives under tools/qualification/phase-6-6d alongside existing research tools and outside production entry points. The freeze records LF-normalized source hashes and the baseline revision. The analysis files and Markdown reports are under this directory.

From the repository root with existing dependencies:

```cmd
pnpm.cmd run benchmark:build
node --test tools/qualification/phase-6-6d/oracle.test.mjs
node tools/qualification/phase-6-6d/run.mjs dev
node tools/qualification/phase-6-6d/run.mjs held > "%TEMP%\tokenwise-6-6d-replay.json"
node tools/qualification/phase-6-6d/summarize.mjs "%TEMP%\tokenwise-6-6d-replay.json"
```

Use the committed freeze manifest. Do not regenerate it to work around a mismatch. The original freeze was emitted by node tools/qualification/phase-6-6d/run.mjs freeze before the held-out command. The prior recorded run compiled during benchmark:test. Warm-up intervals are discarded as specified; measured attempts and primary evidence are retained.

| Verification command | Exit and result |
|---|---|
| pnpm.cmd run benchmark:typecheck | 0, passed |
| pnpm.cmd run benchmark:test | 0, 46 passed, 0 failed/skipped |
| node --test tests/tokenwise.test.mjs | 0, 8 passed, 0 failed, 1 managed Windows symlink skip |
| node tools/tokenwise.mjs validate . --repo | 0, 17 passed |
| node tools/qualification/c3-prepare.mjs --selfcheck | 0, frozen profile digest and 1,614-byte treatment matched |
| node --input-type=module (inline Phase 6.6B manifest assertion) | 0, recomputed hashes, byte counts and heuristic estimates for A–D and document hash for E |
| node --test tools/qualification/phase-6-6d/oracle.test.mjs | 0, 3 passed |
| node tools/qualification/phase-6-6d/run.mjs dev | 0, 6/6 primary outcomes matched |
| node tools/qualification/phase-6-6d/run.mjs held | 0, 40 primary and 1,200 measured outcomes matched |
| node tools/qualification/phase-6-6d/summarize.mjs docs/research/phase-6-6d/results.json | 0, all gates passed |

The managed supervisor limitation from prior phases remains out of scope. No held-out code was changed or tuned after evaluation.
