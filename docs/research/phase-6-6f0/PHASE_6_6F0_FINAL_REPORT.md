# Phase 6.6F0 final report

Offline qualification finished for one internally authored producer and the existing Phase 6.6D filter. **F1 remains blocked.** Local and remote research branch matched published Phase 6.6E at 248e1cebcf9531081b589ca7d9aeb71965b2feca. Remote main matched b730fcb590b724b2055021430499e32490c61584. The only initial worktree item was the untouched untracked $cleanDir directory.

| Pair | Identity bytes | Filter bytes | Offline result |
|---|---:|---:|---|
| T01 | 606 | 527 | Optional debug removed |
| T02 | 821 | 759 | Ordered warnings and errors preserved |
| T03 | 644 | 644 | Required debug preserved by bypass |
| T04 | 570 | 665 | Mandated notice increased delivery by 95 bytes |

These are exact complete mock request bytes. Only the diagnostic envelope changes; T03 matches byte-for-byte. None was transmitted. Seven F0 tests exercised admission, faults, oracle mutation, synthetic usage, resource controls and filesystem sentinel reads. The sentinel check confirms local Node restrictions for five synthetic paths. Live host, egress and credential/oracle custody remain unqualified. Synthetic receipt totals 800 input, 160 output, 960 total are readiness evidence only.

[Readiness matrix](F1_READINESS_MATRIX.md) · [Offline freeze](EXPERIMENT_FREEZE_MANIFEST.md) · [Owner decisions](OWNER_DECISION_SHEET.md). Required live fields include model snapshot/settings, entitlement, isolated host, egress, privacy/retention, spend and explicit F1 authorization. The 5% provider-token threshold and independent task-quality gates remain unchanged. No H3 activation, C3/V2 execution or production implementation occurred.

| Command | Result |
|---|---|
| pnpm.cmd run benchmark:typecheck | 0, passed |
| pnpm.cmd run benchmark:test | 0, 46 passed |
| node --test tests/tokenwise.test.mjs tools/qualification/phase-6-6d/oracle.test.mjs | 0, 11 passed, one managed Windows symlink skip |
| node tools/qualification/c3-prepare.mjs --selfcheck | 0, frozen Lite 1,614 bytes and profile hash match |
| node --input-type=module (inline Phase 6.6B manifest assertions) | 0, A–E fingerprints and applicable counts match |
| node tools/qualification/phase-6-6d/run.mjs dev | 0, six outcomes match |
| node tools/qualification/phase-6-6d/run.mjs held | Initial exit 1 with one failed validation and primary mismatch; exact failing row was not retained. Diagnostic rerun exit 0, zero failures and matching primary outcomes. Cause unverified. Original Phase 6.6D fixtures and evidence unchanged. |
| node --test tools/qualification/phase-6-6f0/f0.test.mjs | 0, seven passes including independent oracle, synthetic accounting, resource and sentinel assertions |
| node tools/qualification/phase-6-6f0/freeze.mjs | 0, source and request fingerprints regenerated and compared |
| node tools/tokenwise.mjs validate . --repo | 0, 17 passes |

Next review the existing host option and owner decision sheet. No new infrastructure was installed. Actual model requests 0. Authentication operations 0. External inference expenditure 0.

## Publication

Managed Git staging exited 128 because it could not create `.git/index.lock`. No commit or push occurred. In ordinary Windows CMD:

```cmd
cd /d "C:\Users\PRASANNA B BAKALE\OneDrive\Desktop\TOKEN-WISE"
git status --short --branch
git add -- docs/DEVELOPMENT_STATE.md docs/research/phase-6-6f0 tools/qualification/phase-6-6f0
git diff --cached --check
git diff --cached --stat
git diff --cached
git commit -m "test(research): qualify deterministic effectiveness experiment readiness"
git push origin research/phase-6-6a-architecture-audit
git ls-remote origin refs/heads/research/phase-6-6a-architecture-audit
```

Before committing, confirm the existing research branch and review the staged F0 files. Keep the owner-created untracked directory out of the staged set.
