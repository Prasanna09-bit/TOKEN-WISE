# Phase 6.5 C1 environment, publication and reproducibility closure

**C1 BLOCKED — ENVIRONMENT OR AUTHORIZATION REQUIRED**

## Preflight and worktree

The workspace is TOKEN-WISE on Windows NT 10.0.26300.0. The starting branch was `feat/phase-6-adaptive-learning` at `643e0e93b6c045acad52d2055ef82c5be0440b23`. The index had no staged files. There were 11 edited tracked files and 24 untracked qualification documents or JSON evidence files. Inventory, diff summary, whitespace checks, candidate secret patterns and telemetry field markers were reviewed. The prompt-field match was an ellipsis placeholder in the benchmark protocol. The pattern review yielded no credential or raw trace candidates. Existing files were preserved.

Node v24.19.0, pnpm 12.8.1 and Codex CLI 0.177.3 were observed. Codex printed temporary directory access warnings on the version probe. No model request was made. WSL returned `Wsl/E_ACCESSDENIED` and no Linux runner was available in this session.

`git branch feat/phase-6-5-comprehensive-qualification` exited 128. Windows refused creation of the Git ref lock. This managed session has no sandbox escalation for Git metadata writes. The configured fetch and push URL is [the authorized repository](https://github.com/Prasanna09-bit/TOKEN-WISE). `git ls-remote origin HEAD` failed GitHub DNS resolution. `gh auth status` failed its API DNS lookup, so authentication could not be verified. `curl.exe --head --connect-timeout 8 https://registry.npmjs.org/` returned 6, host resolution failure.

The root and benchmark package manifests, workspace lockfile and CI were inspected. The unchanged lockfile pins TypeScript 5.9.3, Zod 3.25.76, Node types 22.20.8 and undici-types 6.21.0 with recorded integrity values.

## Windows regression run with installed dependencies

| Command | Exit | Observed result |
|---|---:|---|
| `pnpm.cmd run benchmark:build` | 0 | TypeScript build completed |
| `pnpm.cmd run benchmark:test` | 0 | 46 passed, zero failed or skipped |
| `node --test tests/tokenwise.test.mjs` | 0 | 8 passed, zero failed, one Windows symlink test skipped for privileges |
| `node tools/tokenwise.mjs validate . --repo` | 0 | 17 passed, zero failed or warned |

This run exercised the edited qualification worktree over the starting revision. It used existing workspace dependencies and is evidence only for that Windows worktree.

## Isolated frozen installation

The qualification changes are uncommitted, so an exact qualification commit does not yet exist. A control install used a fresh temporary archive of committed baseline `643e0e93b6c045acad52d2055ef82c5be0440b23`. Both workspace and benchmark node_modules were absent. The first command variant used an unsupported `--fetch-retries` option and exited 2 before installing. The corrected run used `pnpm.cmd install --frozen-lockfile --store-dir <fresh-temp-directory>/isolated-store`. All four locked package fetches encountered registry DNS failures. The process exited 1 with ERR_PNPM_META_FETCH_FAIL and ERR_PNPM_RESOLVING_NPM_RESOLVER_NETWORK_ERROR. pnpm reported the lockfile was up to date and registry metadata resolution failed with DNS error 11001. The clean qualification build and tests remain unavailable on both platforms.

## Publication and remote CI

No qualification commit, push, PR or workflow run was created. Workflow **Validate TokenWise** triggers on pushes to main and PRs targeting main. Its benchmark matrix uses Windows and Ubuntu and runs a frozen install, TypeScript typecheck, CLI validation and tests, benchmark tests with TypeScript compilation, and fixture commands. The separate Ubuntu validate job runs the Bash skill validator and repository checks.

Run ID, PR head SHA, checkout SHA, job results, build and test outcomes, skips and check links are unavailable. A cached upstream reference does not establish a published revision.

| Debt | Status | Evidence still required |
|---|---|---|
| VD-003 | Blocked | Fresh frozen install and mandatory commands on the committed qualification revision, with separate Windows and Linux evidence |
| VD-004 | Blocked | Published SHA and the required Windows and Linux CI jobs tied to that revision |

The historical matrix retains its existing statuses. Phase 7 remains frozen.

## Owner commands

Run these from the TOKEN-WISE checkout in an ordinary PowerShell session with writable Git metadata and network access. Stop on a failed command. Check the two connectivity probes and authenticate GitHub CLI if needed.

```powershell
git status --short --branch
git remote get-url origin
curl.exe --head --connect-timeout 8 https://registry.npmjs.org/
git ls-remote origin HEAD
gh auth status --hostname github.com
# Only if the online auth check fails:
# gh auth login --hostname github.com --web --git-protocol https

git switch -c feat/phase-6-5-comprehensive-qualification
git add -- README.md SKILL.md docs/BENCHMARK_PROTOCOL.md docs/DEVELOPMENT_STATE.md docs/ROADMAP.md docs/qualification packages/benchmark/src/learning/policy.ts packages/benchmark/src/runners/adaptiveFixtures.ts packages/benchmark/src/usage/normalizer.ts packages/benchmark/tests/benchmark.test.ts packages/benchmark/tests/foundation.test.ts packages/benchmark/tests/learning.test.ts
git diff --cached --check
git diff --cached
git commit -m "test(qualification): audit and verify phase 0 through phase 6 foundations"
$sha = git rev-parse HEAD
$cleanDir = Join-Path ([IO.Path]::GetTempPath()) ('tokenwise-c1-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $cleanDir
$archive = Join-Path $cleanDir 'source.tar'
git archive --format=tar --output=$archive $sha
tar.exe -xf $archive -C $cleanDir

Push-Location $cleanDir
try {
  Write-Output "Testing $sha"
  pnpm.cmd install --frozen-lockfile
  if ($LASTEXITCODE -ne 0) { throw 'Frozen install failed' }
  pnpm.cmd run benchmark:build
  if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
  pnpm.cmd run benchmark:test
  if ($LASTEXITCODE -ne 0) { throw 'Benchmark tests failed' }
  node --test tests/tokenwise.test.mjs
  if ($LASTEXITCODE -ne 0) { throw 'Legacy CLI tests failed' }
  node tools/tokenwise.mjs validate . --repo
  if ($LASTEXITCODE -ne 0) { throw 'Repository validation failed' }
} finally { Pop-Location }

$branch = 'feat/phase-6-5-comprehensive-qualification'
git push -u origin $branch
$remote = git ls-remote origin "refs/heads/$branch"
if ($LASTEXITCODE -ne 0 -or -not $remote -or ($remote -split '\s+')[0] -ne $sha) {
  throw 'Remote SHA could not be matched'
}
gh pr create --base main --head $branch --title 'Phase 6.5 foundation qualification' --body 'Run the Windows and Linux qualification workflow for the reviewed Phase 6.5 changes.'
gh pr view $branch --json url,baseRefName,headRefOid
gh pr checks $branch --watch
gh run list --workflow validate.yml --branch $branch --event pull_request --limit 10 --json databaseId,headSha,status,conclusion,url
```

Use the matching run ID in `gh run view <run-id> --json headSha,event,jobs,conclusion,url` and `gh run view <run-id> --log`. Save the recorded checkout SHA from the job logs as well as the PR head SHA. A PR workflow can test a merge ref. If the workflow checked out a merge commit, record it as such and obtain a separate clean run on the exact published SHA where required. Record test counts and skipped tests per OS from the logs. Do not merge the PR as part of this checkpoint.

For an additional exact-SHA Linux run if the PR job uses a merge ref, use a trusted Linux machine with Node 24 and pnpm 12.8.1. Set the SHA to the published value verified above. The clean clone has no installed workspace dependencies.

```bash
set -e
sha='<published-qualification-sha>'
clean_dir="$(mktemp -d)"
git clone https://github.com/Prasanna09-bit/TOKEN-WISE.git "$clean_dir"
cd "$clean_dir"
git switch --detach "$sha"
git rev-parse HEAD
pnpm install --frozen-lockfile
pnpm run benchmark:build
pnpm run benchmark:test
node --test tests/tokenwise.test.mjs
node tools/tokenwise.mjs validate . --repo
```

## C2 preflight update

C2 recheck verified the published head, main-targeted PR 5 and all three job conclusions on run 49289548023. The published head and PR merge commit have identical tree 846eaaebbd2d9cbfcaacb9b7b9753bc04a9be12f. Log access returned HTTP 403. Two clean Windows archives of the exact head reached npm, passed lockfile checks, and exited 1 during package import with access denied. The earlier owner transcript installed in the main checkout. Final clean-install evidence remains open.

## Explicit copy-mode continuation

Two fresh archives of exact commit `ffc675748d5bd3a28ff15e189d1b060635f18855` had no root or benchmark workspace node_modules. Each used its own empty package store. pnpm 12.8.1 reached the registry, passed supply-chain checks for four locked entries, and reported the lockfile up to date. The archive lockfile SHA-256 was `3161b66add7e688bbdcaeb8c43ec3ce88e3c6136c30322b9290a68938249549a` before and after each attempt.

| Configuration | Exit | Exact failing operation |
|---|---:|---|
| `pnpm.cmd install --frozen-lockfile --store-dir <isolated-store> --package-import-method=copy` | 1 | Windows error 5 creating the link at `checkout/node_modules/.pnpm/@types+node@22.20.8/node_modules/undici-types` to `checkout/node_modules/.pnpm/undici-types@6.21.0/node_modules/undici-types` |
| Same flags plus `--node-linker=hoisted` | 1 | Windows error 5 creating the link at `checkout/node_modules/@tokenwise/benchmark` to `checkout/packages/benchmark` |

pnpm confirmed copy mode was active. Neither install completed, so the clean build and test commands did not run. The previous installed-dependency and CI results remain valid in their original scope. No new owner transcript or CI job logs accompanied this continuation. Run 49289548023, its three successful jobs, PR head and the identical PR merge tree remain documented above. The actual job checkout SHA and step-level log evidence remain unavailable. VD-003 and VD-004 remain blocked. Provide the Windows clean-install transcript from a session that permits those link operations and the Windows and Ubuntu Actions job logs, including checkout and test summaries.

## Final C1 evidence closure

**C1 VERIFIED — READY FOR C2**

The local qualification head and published head are `ffc675748d5bd3a28ff15e189d1b060635f18855`. For [PR #5](https://github.com/Prasanna09-bit/TOKEN-WISE/pull/5), [run 49289548023](https://github.com/Prasanna09-bit/TOKEN-WISE/actions/runs/49289548023) tested merge commit `eda2284d37afc33e64cefb205acfd3196e63c3d0` with base `4855958888f9bf552df23029b4788c759ee13355`. Local Git confirms both parents, tree `846eaaebbd2d9cbfcaacb9b7b9753bc04a9be12f` on both revisions, and an empty tracked diff. The two commit identities differ.

The supplied Ubuntu job log was reviewed. Windows counts and environment details come from the owner's supplied summary. The earlier session independently verified all three successful job conclusions, the published head and PR metadata. The earlier direct job-log request returned HTTP 403. No raw Windows log was independently retrieved or reviewed here.

| Check | Windows | Ubuntu |
|---|---|---|
| Runner | Windows Server 2025 | Ubuntu 26.04.1 LTS |
| Node / pnpm | 24.23.0 / 12.8.1 | 24.22.3 / 12.8.1 |
| Fresh frozen install | Passed, 4 downloaded and 0 reused | Passed, supply-chain policy passed, 4 downloaded and 0 reused |
| Typecheck and compilation | Passed | Passed |
| Repository / legacy / benchmark | 17 / 9 / 46 passed | 17 / 9 / 46 passed |
| Failures / skips | 0 / 0, symlink passed | 0 / 0, symlink passed |
| Offline fixture executions | 42 | 42 |

The hosted Windows and Ubuntu jobs establish clean-install reproducibility for this tracked tree. The earlier managed Windows symlink and package import failures remain valid observations for that environment. No claims about real-agent outcomes follow from the fixture runs. The recorded offline token reduction remains 0%.

VD-003 and VD-004 move from BLOCKED to VERIFIED. The debt distribution moves from 2 verified, 4 partial, and 5 blocked to 4 verified, 4 partial, and 3 blocked. Historical traceability moves from 124 verified, 198 partial, 23 blocked, and 2 not implemented to 126 verified, 198 partial, 21 blocked, and 2 not implemented. Only the two explicit installation criteria changed. Phase-specific publication criteria require their own supporting evidence.

Changed records cover this report, the final report, reproducibility report, final and historical matrices, debt register, development state, C2 prerequisite status and associated JSON records. Repository validator passed 17 checks and the diff passed whitespace checks. This checkpoint makes no runtime or dependency changes. No model execution, PR merge or Phase 7 work occurred.

Documentation commit pending. The focused staging command exited 128 because the managed session could not create .git/index.lock. In a writable PowerShell checkout, run:

```powershell
git add -- docs/DEVELOPMENT_STATE.md docs/qualification/FINAL_VERIFICATION_MATRIX.md docs/qualification/PHASE_0_TO_6_TRACEABILITY.md docs/qualification/PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md docs/qualification/PHASE_6_5_FINAL_REPORT.md docs/qualification/REPRODUCIBILITY_REPORT.md docs/qualification/VERIFICATION_DEBT_REGISTER.md docs/qualification/phase-0-to-6-traceability.json docs/qualification/verification-debt.json docs/qualification/PHASE_6_5_C2_REAL_TELEMETRY.md docs/qualification/c2-reconciliation.json
git diff --cached --check
git diff --cached
git commit -m "docs(qualification): close C1 reproducibility and CI evidence"
```
