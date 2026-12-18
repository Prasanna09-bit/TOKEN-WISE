# C3-P1A infrastructure closure

**C3-P1A BLOCKED — OWNER ENVIRONMENT ACTION REQUIRED**

Baseline `5237dd35cc8dabdec45519025db96b625cba5a0c`. Zero model invocations. The frozen Lite SHA-256 remains `3fa9ebe0b91875ead0894dff015364d0ea5486e0f320e253712c57b8c1bfcce8` and the added prompt remains 1,614 bytes. The launch manifest regeneration passed without changes to its frozen task inputs, oracle, order, model settings or decision thresholds.

## Timeout evidence

No ordinary Windows CMD supervisor transcript accompanied this checkpoint. The ordinary-terminal C2 telemetry run is evidence for a different operation and does not establish whether this timeout reproduces outside the managed environment.

The old marker-only check could not establish whether the descendant ever stayed alive long enough to run. The corrected mock emits the parent PID and the descendant's own PID into the partial evidence stream. The supervisor records the launched PID, exit result and Windows taskkill diagnostic. The same 1,200 ms deadline remains. The tree command is `taskkill.exe /PID <owned-parent-pid> /T /F`. If it fails, the existing fallback targets only the parent handle. The test checks the both PIDs using signal 0, without signaling a possibly reused PID to terminate it. An existing PID or a probe error fails qualification. The child has a bounded 6,500 ms self-expiry as cleanup protection, and the check requires the supervisor to return before then. This fixture uses numeric PID existence checks and the original parent process close event. It does not pin a Windows process handle for the descendant or attempt to prove behavior under PID reuse.

In the managed run, both identified PIDs were absent at the immediate check, the unrelated process was alive, and partial JSONL was retained. The full test still failed because taskkill exited 1 and reported **“The user name or password is incorrect.”** That is the observed command failure, not evidence that the account's password is actually wrong. Its underlying cause and behavior in ordinary CMD remain unverified. Hard tree enforcement remains unqualified.

## Isolation and validation boundary

| Asset | Trusted access | Required live boundary |
|---|---|---|
| Oracles and original corpus | Host preparation and validator | Keep out of agent prompts and mounts. Agent and candidate code cannot read or alter either. |
| Other experimental workspaces | Host orchestration | Provision only one candidate workspace to each restricted run. No access to siblings or across-group outputs. |
| Raw telemetry | Host capture and reconciliation | Host-only output directory outside Git. Export sanitized aggregates. |
| Personal files, credentials, host configuration | Owner and approved authentication bootstrap | Dedicated account or isolated guest exposes only necessary synthetic workspace data and scoped auth. Candidate validator receives no credentials or host paths. |

Directory separation protects fixture layout. It is not a permission boundary. Offline self-check regenerated all ten paired fixtures and matched frozen fingerprints. The Node permission test allowed an edit inside the candidate workspace, rejected direct reads of the oracle and sibling, rejected sibling writes and child spawning, and confirmed the host sentinel and sibling content stayed unchanged. It does not establish OS or network isolation. Separate Windows link-creation probes for directory symlinks and junctions returned EPERM. Escape rejection for those link types remains unverified here.

Use a disposable restricted guest or container for future executable candidate validation: only the candidate workspace is mounted, oracle remains under host control, guest starts credential-free, network is disabled, processes and memory are bounded, and host-side timeout terminates the guest or its process tree. Qualify this boundary with harmless sentinel, network and lifecycle probes before use. The known-good and known-bad trusted fixture behavior tests passed, but no untrusted generated code was executed and no resource or network capability was certified. Node permission mode alone is insufficient.

WSL reported `Wsl/E_ACCESSDENIED`. Docker CLI was present but the Docker Desktop Linux engine pipe was missing. The virtualization CIM query was denied. The existing CI workflow specifies Windows and Ubuntu runners but does not establish a live isolated pilot host. Codex installed help exposes read-only and workspace-write modes. Those capabilities do not establish host file, network or oracle isolation.

## Verification and owner actions

Build exited 0. Benchmark tests passed 46, with zero failed or skipped. Legacy CLI passed 8, zero failed and one Windows symlink skip. Repository validation passed 17, zero failed or warned. The strengthened targeted suite passed **7 of 8**, with the tree-command check failed and no skips. Failure-inclusive accounting, unavailable usage and non-additive cached/reasoning subtotals remain covered. Instruction bytes remain part of measured input once.

From ordinary Windows CMD on the qualification checkout, run these non-inference checks and provide the outputs. Open or select an existing eligible runtime through its normal owner session if available. No installation, elevation or Windows policy change is required by this checkpoint.

```cmd
node --test tools\qualification\c3-supervisor.test.mjs
wsl --list --verbose
docker version
```

An ordinary CMD pass would close the observed mock lifecycle check for that host only. A chosen runtime must still pass the restricted candidate and host sentinel probes before launch. GPT-5.4 entitlement stays unverified. If reliable non-inference evidence remains unavailable after infrastructure closure, the separate request would be: approve one 180-second Codex CLI 0.177.3 probe of `gpt-5.4`, medium reasoning, ephemeral and read-only, from an empty isolated workspace, receiving only a synthetic OK prompt and service metadata, with no retries and possible subscription usage. It is outside the ten-run pilot. No authorization is being solicited or used now.

Git write access will be checked separately. VD-001, VD-007 and VD-008 are unchanged. C3-P1B, C3-E1 and Phase 7 were not started.

## Git publication

Staging failed because .git/index.lock could not be created. In a writable checkout of the existing qualification branch, review and publish only the combined preparation files:

```powershell
git add -- benchmarks/experiments/c3-p0.json benchmarks/experiments/c3-p1-launch.json tools/qualification/c3-prepare.mjs tools/qualification/c3-supervisor.mjs tools/qualification/c3-supervisor.test.mjs docs/DEVELOPMENT_STATE.md docs/qualification/PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md docs/qualification/PHASE_6_5_C3_P1_INFRASTRUCTURE_QUALIFICATION.md docs/qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md docs/qualification/C3_TASK_CORPUS.md docs/qualification/C3_VALIDATION_CONTRACTS.md docs/qualification/C3_EXECUTION_PLAN.md docs/qualification/C3_ACCEPTANCE_CRITERIA.md
git diff --cached --check
git diff --cached
git commit -m "test(qualification): record C3 P1A isolation evidence"
git push origin feat/phase-6-5-comprehensive-qualification
```

## Owner-side evidence and Docker continuation

The owner reported all 8 strengthened supervisor tests passing in ordinary Windows CMD, with 0 failures, cancellations or skips, in 3,608.7803 ms. The tree test passed in 1,531.7491 ms. This qualifies the tested mock lifecycle in that CMD environment. The earlier managed taskkill failure remains historical and its root cause is unverified.

Owner-provided Docker evidence reported Desktop 4.100.1, client and engine 29.9.3, `desktop-linux`, linux/amd64, WSL2 kernel 6.18.58.1, 12 CPUs, 7.575 GiB of engine memory, cgroup v2, runc, built-in seccomp and containerd 2.4.2. One container was running and one image existed. WSL still listed the distribution as stopped while Docker responded. The managed session's Docker server query returned permission denied on the Docker Desktop named pipe. Existing resources were untouched. No image ID or immutable digest has been observed here.

## Owner-side deterministic Docker qualification

Run in ordinary Windows CMD from TOKEN-WISE. List existing local official Node images and use a trusted Node 24 linux/amd64 digest if one is available. If absent, the optional pull below explicitly selects the official Docker Hub library image. Review its identity and recorded RepoDigests before running it.

```cmd
docker context show
docker image ls --digests node
docker pull docker.io/library/node:24-bookworm-slim
docker image inspect docker.io/library/node:24-bookworm-slim --format "{{json .RepoDigests}} {{.Id}} {{.Os}}/{{.Architecture}}"
set "C3_IMAGE=node@sha256:REPLACE_WITH_REVIEWED_DIGEST"
node tools\qualification\c3-container-check.mjs "%C3_IMAGE%" "C:\Users\Public"
```

The pull is needed only if no suitable local image exists. Do not copy the placeholder literally. The script refuses tag-only inputs and disables pulling when it creates containers. It records the exact image ID and Node version. The host runtime is Node 24.19.0. The expected guest runtime is Node 24, with the exact guest version available only after the owner run.

The script uses three uniquely named disposable Linux containers with immutable image references, UID/GID 65534, no network, all capabilities dropped, no-new-privileges, read-only root and candidate bind, 16 MiB tmpfs, half a CPU, 128 MiB memory without extra swap, 32 PIDs and rotated logs. Docker CLI output collection is capped. Only synthetic candidate input is mounted. No oracle, repository, credential, home, sibling or Docker socket is mounted. It checks correct and incorrect behavior, direct sentinel inaccessibility, unchanged host data, loopback-only networking, in-container cgroup controls and seccomp, bounded child creation, timeout kill and partial stdout. It rejects links in the host copy policy when link creation is possible, and checks a guest symlink to an absent host file. A timeout uses the owned container ID. If the engine or its CLI hangs, the host command timeout bounds each CLI call. The actual enforcement timing and cleanup require owner evidence. No claim is made about a formally proven hostile-code sandbox.

**Expected successful evidence:** one JSON summary with the image digest and ID, Node 24 guest runtime, cgroup controls, timeout with partial logs, link capability results and three removed containers. If link creation returns EPERM or EACCES, record that probe as unavailable. Share the output or exact failing assertion. Do not share raw telemetry, credentials or private paths.

## Remaining launch gates

Container qualification is pending. The live Codex agent is a separate boundary and needs service connectivity and narrowly scoped authentication. Its process must see only one synthetic workspace and no host oracle, personal files, prior outputs, unrelated workspaces or Docker control interface. Candidate-code validation stays offline and credential-free. No agent-equivalent OS boundary was verified in this checkpoint.

GPT-5.4 entitlement remains unverified. No model invocation, entitlement probe, resource deletion, C3-P1B, C3-E1 or Phase 7 work occurred. The intervention and verification debt are unchanged.

The automated approval review rejected collection of the current managed regression session because it could trigger unknown telemetry to an external Visual Studio endpoint. Current session regression results are unavailable. Earlier P1A results remain historical, alongside the newly supplied owner supervisor results. A fresh ordinary-terminal regression transcript can fill the gap without authorizing unknown external data transfer.

## Continuation publication

Added the candidate container check and updated the closure, execution plan, acceptance criteria and development state. The repository validator passed all 17 checks. The new script passed syntax validation and the frozen offline preparation self-check passed. Git staging again failed at .git/index.lock. In writable CMD on the qualification branch:

```cmd
git add -- benchmarks/experiments/c3-p0.json benchmarks/experiments/c3-p1-launch.json tools/qualification/c3-prepare.mjs tools/qualification/c3-supervisor.mjs tools/qualification/c3-supervisor.test.mjs tools/qualification/c3-container-check.mjs docs/DEVELOPMENT_STATE.md docs/qualification/PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md docs/qualification/PHASE_6_5_C3_P1_INFRASTRUCTURE_QUALIFICATION.md docs/qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md docs/qualification/C3_TASK_CORPUS.md docs/qualification/C3_VALIDATION_CONTRACTS.md docs/qualification/C3_EXECUTION_PLAN.md docs/qualification/C3_ACCEPTANCE_CRITERIA.md
git diff --cached --check
git diff --cached
git commit -m "test(qualification): prepare C3 Docker isolation verification"
git push origin feat/phase-6-5-comprehensive-qualification
```

## Final owner container evidence reconciliation

**C3-P1A PARTIAL — SPECIFIC AGENT ISOLATION REQUIREMENTS REMAIN**

The owner reported exit 0 immediately after the final JSON summary from the existing deterministic script in Docker context `desktop-linux`. The selected official tag was `docker.io/library/node:24-bookworm-slim`. The script independently checks that the requested immutable identifier appears in local image RepoDigests and that the image is Linux amd64. The owner reported reference `node@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8`, image ID `sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8`, and Node v24.24.0 inside the guest. The current managed Node is v24.19.0. Docker engine access in the managed session still returns permission denied. The 8/8 ordinary Windows CMD supervisor result stands within its tested scope.

Source review identifies the negative assertion: the bad fixture explicitly asserts that the correctly bounded candidate accepts 5. The candidate returns false, producing the reported `false !== true` error, and the host requires that container's exit code to equal 1. The host checks a successful positive fixture, failed negative fixture, timeout, sentinels, prior running containers and removal of all three owned containers before emitting its final summary. An unexpected host assertion before that summary throws and leaves a nonzero process exit. Cleanup runs in finally and its failure would also leave a nonzero exit. The owner summary and immediate exit 0 establish these checks together. Exit 1 alone would not prove the reason a negative fixture failed. The supplied assertion matches the deliberate boundary test.

| Property | Evidence and scope |
|---|---|
| Identity and filesystem | Host inspect checks UID/GID, nonprivileged/read-only settings and exactly one non-tmpfs mount, the read-only candidate directory. The trusted guest verifies UID and directory contents, rejects writes to candidate/root and accepts temporary writes. No repository, home, oracle or Docker socket is exposed by these mounts. |
| Host privacy | Synthetic oracle, sibling and host sentinel files are kept outside the mount. Guest reads fail with ENOENT and writes are rejected. Host asserts candidate and sentinel bytes unchanged. The guest symlink to the absent sentinel returns ENOENT. |
| Host links | Junction rejected by copy policy. File symlink creation returned EPERM, so that probe is unavailable. These checks do not qualify arbitrary reparse-point races. |
| Privileges and network | Host inspects no-new-privileges, dropped capabilities and network-none. Guest observes no-new-privileges, zero effective capabilities, seccomp mode 2, only loopback and no IPv4 route. The test did not attempt an external connection. |
| Resources | Host inspects 0.5 CPU, 128 MiB memory with the same swap ceiling and 32 PIDs. Guest reads effective CPU, memory and PID cgroup controls and observes one bounded child. No saturation or OOM stress was run. The temporary filesystem and log caps are configured, with write and partial-log behavior exercised. |
| Timeout and cleanup | The timeout fixture emits partial output, the host kills the owned container ID and checks it is stopped, then retrieves logs. All three owned containers are removed, and pre-existing running IDs remain present. This does not establish a universal hard deadline if the Docker engine stalls. |

No repeat Docker test was needed. This qualifies the trusted deterministic candidate-validation fixture under the tested policy. Untrusted generated code and the live Codex agent were outside the test.

## Live agent boundary and required action

No available environment demonstrated a service-connected Codex agent with host access separated from the validator. Docker availability and a network-disabled candidate container do not qualify that separate path. Managed WSL, virtualization and Docker limits already recorded above remain relevant. No model or entitlement call was made.

**Recommended owner action:** Select one existing disposable VM or equivalent isolated guest, with host shares, clipboard integration and Docker control access disabled. Provision a fresh unprivileged account, transfer only one synthetic candidate workspace per run, and authenticate explicitly inside the guest with the minimum scoped credential. Keep oracles, other workspaces and captures outside that account. The guest must reach the required Codex service through an owner-controlled network policy while agent tools have no access to unrelated hosts. Before any inference, use a deterministic shell process under the same identity and policy to verify that the candidate fixture is readable and the required write mode works, that host-only and peer sentinels and Docker control are inaccessible, and that unauthorized routes and writes are denied. Share sanitized results. A separate VM boundary is preferred here because ordinary Windows CMD and candidate Docker tests do not establish isolation of a service-authenticated agent. There is no request to install software, elevate privileges, copy a home directory or broaden network access.

## Fresh checks and publication

Fresh container-script syntax check and frozen offline preparation self-check passed. The repository validator passed 17 checks with zero failures or warnings. The earlier automatic review denied the managed regression action because it could transmit unknown Visual Studio telemetry. Affected commands were not retried. Fresh build, benchmark, legacy and supervisor results remain unavailable in this session. Earlier verified counts remain historical and the owner supervisor transcript remains 8 passed, 0 failed, 0 skipped.

From ordinary Windows CMD in the checkout, capture these offline verification results under your own approved environment policy:

```cmd
pnpm.cmd run benchmark:build
pnpm.cmd run benchmark:test
node --test tests\tokenwise.test.mjs
node tools\tokenwise.mjs validate . --repo
node --test tools\qualification\c3-supervisor.test.mjs
```

The previous exact publication commands cover these documentation updates. The Lite fingerprint, 1,614-byte prompt delta, frozen launch manifest and debt status remain unchanged. Live launch is disabled. Zero model invocations occurred. No Phase 7 work was started.

## Final live-agent isolation investigation

**C3-P1A PARTIAL — SPECIFIC AGENT ISOLATION REQUIREMENTS REMAIN**

### Owner regression and host evidence

The owner ran fresh ordinary Windows CMD regressions. Benchmark compilation and all 46 tests passed (0 failed, 0 skipped, 3316.9384 ms), including all four context tests. Legacy CLI passed 8 (0 failed, 1 skipped). Repository validation passed 17 (0 failures or warnings). Supervisor passed 8 (0 failed, 0 skipped, 3849.7634 ms). These are owner results. This continuation did not repeat the suites.

An earlier compiled context import failed to resolve TypeScript. The owner observed TypeScript 5.9.3 with valid package metadata, runtime and compiler files, CommonJS and ESM loading, compiled module import and 4/4 targeted tests. The full rerun passed 46/46 without changes to either package manifest or the lockfile. **Failure not reproduced.** The cause remains unknown. No dependency was repaired, reinstalled or upgraded.

Owner environment: Windows 11 Home Single Language build 26300, ASUS Vivobook X1605VA, about 16 GB physical RAM with 5.7 GB available, active hypervisor, VBS and HVCI, WSL2, Docker Desktop 4.100.1 and Engine 29.9.3 with Linux/AMD64 containers. The legacy Docker sandbox command reports removal. Full Hyper-V management remains unverified. A new managed engine probe again returned access denied. No owner settings were changed.

### Selected boundary and CLI feasibility

Use one fresh Linux/AMD64 container per attempt from the reviewed official Node image. Add a verified Codex distribution to a derived image only if its built-in Linux command sandbox can operate under the existing restricted container policy. Do not mount the owner's repository, home, credential directory, oracle, previous output, sibling workspace or Docker socket. Give the agent a non-root identity, a private scratch home, one fresh synthetic workspace, limits and host-only output capture. Model input and outputs are still governed by the experiment's separate authorization.

The [official 0.177.3 release](https://github.com/openai/codex/releases/tag/rust-v0.177.3) publishes `codex-npm-linux-x64-0.177.3.tgz`, `codex-package-x86_64-unknown-linux-musl.tar.gz`, and Linux bwrap artifacts. The official npm installation mechanism is `npm install -g @openai/codex@0.177.3`. In an eventual disposable image build, verify the registry/package identity and artifact integrity and record the derived image digest. The Node 24 image supplies the npm runtime; the Linux command sandbox also needs working Linux sandbox facilities, including bubblewrap for the applicable configuration. Do not infer sandbox compatibility from the binary architecture. The installed Windows CLI help previously confirmed the frozen flags. The exact Linux binary must independently pass version/help checks and demonstrate its command sandbox with a deterministic command under the intended restrictions. Installation and Linux sandbox startup were not tested.

[Official authentication documentation](https://learn.chatgpt.com/docs/auth) describes direct ChatGPT subscription login via device code for eligible headless setups. Installed 0.177.3 login help lists `--device-auth`. A future separately approved setup would sign in inside the isolated environment and limit credential state to that environment. Device authorization and fresh-per-attempt credential handling remain unverified. No auth directory will be copied, no API key billing will be substituted, and no login was performed here. The live client needs approved ChatGPT authentication/service egress over TLS. Use owner-enforced egress restricting it to required service destinations, protecting the Windows host, gateway and private network. Keep spawned command network access restricted. A Docker bridge by itself is insufficient. Neither the service route nor the command sandbox under that route has been verified.

### Deterministic owner command

The new `--agent-offline` mode reuses the candidate script's Docker limits and timeout mechanics, with no bind mounts or network. Two fresh, independent tmpfs workspaces run non-root Node as an agent-equivalent filesystem probe. The probes check read/write of their synthetic file, empty initial state, absent host/oracle/sibling/prior-output files, denied root writes, absence of Docker sockets and credential inputs, and cgroup limits. A third disposable container checks deadline handling and partial host logs. The script inspects mounts, preserves host sentinels, checks prior running IDs, and removes only its owned containers. It performs no login, installation, inference or service network probes.

From ordinary Windows CMD in the checkout:

```cmd
set "C3_IMAGE=node@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8"
node tools\qualification\c3-container-check.mjs "%C3_IMAGE%" "C:\Users\Public" --agent-offline
echo %ERRORLEVEL%
```

Expected evidence is exit 0 with `origin: offline_agent_equivalent`, two fresh workspaces and three removed containers. This has not been run against the owner engine. Share its sanitized summary or failing assertion. A pass establishes the offline container filesystem and lifecycle behavior only. If the Codex sandbox cannot start under the existing restrictions or approved egress cannot be enforced, use one existing dedicated disposable Linux VM with no host shares and an owner-controlled service egress policy. Do not weaken the container's controls to launch.

Script syntax, frozen self-check and repository validation passed in this session. The frozen experiment, candidate-container qualification and thresholds are unchanged. The service-connected live boundary and GPT-5.4 entitlement remain open. Zero model invocations. No C3-P1B, C3-E1 or Phase 7 work occurred.

## Linux Codex runtime continuation

**C3-P1A PARTIAL — SPECIFIC AGENT ISOLATION REQUIREMENTS REMAIN**

The owner ran the offline agent-equivalent mode on the pinned official Node image and reported exit 0. The output's origin and zero invocation count reflect the mode, which invokes only Node fixture processes. The image reference, image ID, platform and registry digest are checked before create. Two runs assert fresh empty workspaces, synthetic read/write, no mounted host inputs or Docker socket, sentinel absence, credential absence, loopback-only networking and the configured cgroups. A third run requires observed termination with retained partial logs. The script removes each of its three owned containers, verifies the host sentinels remained intact and checks previously running container IDs remain present. The output expressly leaves Codex installation, authentication and service connectivity untested. This owner evidence was reconciled against source and not repeated.

The official Linux AMD64 release bundle is `codex-package-x86_64-unknown-linux-musl.tar.gz` from [rust-v0.177.3](https://github.com/openai/codex/releases/tag/rust-v0.177.3). GitHub asset metadata reports SHA-256 `385ad23ba6e5c83fecd3dba8e01f03b1aa3f86d183e0828a0e7af8699f0db850`. The Dockerfile pins the already-qualified Node base and the bundle checksum, preserves the bundle layout for companion binaries and requires the exact CLI version under UID 65534. It uses the official native package and bundled facilities without adding package-manager dependencies. Successful extraction, bundled Linux sandbox availability and the derived image identity remain owner checks. No asset was downloaded or installed in this session.

The tagged Linux source dispatches `codex sandbox` directly to the host Linux sandbox and accepts the deterministic trailing command. It does not require the platform word `linux` on this release. The managed Windows command probe failed at the sandbox provisioning service. That result says nothing about the intended Linux guest. The non-inference runtime mode checks `--version`, `exec --help`, top-level help and `login --help`, then calls the sandbox with a trusted Node file probe under both frozen modes. The read-only test must reject modification of a fixture the workspace-write test can change. Both probes reject access to a host-only sentinel and Docker socket, and preserve the original host evidence. There are no host mounts, network, authentication operations or model prompts. If a nested sandbox is unavailable, the check stops and retains the local diagnostic. Do not add privileges, broad capabilities, alternate seccomp policy or bypass flags. Use an existing isolated Linux VM if the nested Docker sandbox cannot operate under these controls.

### Owner runtime build and checks

Managed Docker still denies access to the Docker Desktop Linux engine. The following ordinary Windows CMD commands are for an owner-approved download and build; stop on a nonzero result. The build downloads only the checksum-pinned official release asset into the Docker build. The runtime check runs without network and never signs in.

```cmd
docker build --platform linux/amd64 --pull=false --network none -f tools\qualification\c3-codex-runtime.Dockerfile -t tokenwise-c3-codex:0.177.3 tools\qualification
docker image inspect tokenwise-c3-codex:0.177.3 --format "{{.Id}} {{.Os}}/{{.Architecture}}"
set "C3_CODEX_IMAGE=sha256:REPLACE_WITH_EXACT_IMAGE_ID"
node tools\qualification\c3-container-check.mjs "%C3_CODEX_IMAGE%" "C:\Users\Public" --codex-runtime
echo %ERRORLEVEL%
```

Record the exact local image ID. A locally built image may have no registry RepoDigest. Success prints `offline_linux_codex_runtime`, both sandbox modes, zero invocations and authentications, and one removed disposable container. Share the sanitized output and exit code. The derived image was not built or run in the managed session, so no Linux executable compatibility, sandbox result or image identity is asserted.

### Authentication and connectivity remain separate

The [official authentication guidance](https://developers.openai.com/codex/auth) documents subscription login by device code when eligible. A later separately authorized setup would use `codex login --device-auth` inside the isolated environment with a private Codex home. It would provision scoped state there without transferring the owner's existing credentials or enabling API billing. This checkpoint only prepares validation of the Linux login help. It does not authorize login or any change to ChatGPT security settings.

Before a connected pilot, require an owner-controlled outbound policy for the documented service and sign-in requirements actually needed by the approved account. Verify the policy blocks host, gateway and private-network access and keeps spawned commands restricted. Docker bridge networking is not sufficient. No endpoint allowlist, entitlement, auth-cache persistence or live request path is certified. The candidate validator stays offline and credential-free.

Current syntax and frozen self-check passed. The owner regression evidence remains current. No full regression rerun was needed for qualification-only tooling. Frozen intervention, model configuration and debt are unchanged. Zero inference and authentication operations. No C3-P1B, C3-E1 or Phase 7 work occurred.

The tagged Linux source explicitly honors a `sandbox_mode` CLI override on the deterministic sandbox helper. Repository validation passed 17 checks. Git staging was again denied at .git/index.lock. On the existing qualification branch, stage the combined preparation files from ordinary writable CMD:

```cmd
git add -- benchmarks/experiments/c3-p0.json benchmarks/experiments/c3-p1-launch.json tools/qualification/c3-prepare.mjs tools/qualification/c3-supervisor.mjs tools/qualification/c3-supervisor.test.mjs tools/qualification/c3-container-check.mjs tools/qualification/c3-codex-runtime.Dockerfile docs/DEVELOPMENT_STATE.md docs/qualification/C3_ACCEPTANCE_CRITERIA.md docs/qualification/C3_EXECUTION_PLAN.md docs/qualification/C3_TASK_CORPUS.md docs/qualification/C3_VALIDATION_CONTRACTS.md docs/qualification/PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md docs/qualification/PHASE_6_5_C3_P1_INFRASTRUCTURE_QUALIFICATION.md docs/qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md
git diff --cached --check
git diff --cached
git commit -m "test(qualification): prepare pinned Linux Codex sandbox probe"
git push origin feat/phase-6-5-comprehensive-qualification
```

## Targeted CODEX_HOME initialization correction

**C3-P1A PARTIAL — CORRECTION PREPARED, OWNER VERIFICATION REQUIRED**

The owner ran the Linux runtime probe with host Node 24.19.0. Codex exited 1 when the read-only sandbox command attempted startup. It reported that CODEX_HOME pointed to missing /tmp/codex-home. The host retained the failure as a nonzero result. The command did not reach sandbox enforcement.

The Dockerfile sets CODEX_HOME=/tmp/codex-home and does not create that directory. The runtime starts with a fresh /tmp tmpfs. Even an image-layer directory at that location would be hidden by that mount. The previous probe checked for an absent auth.json before invoking Codex, and that check also passed when the entire parent directory was missing. Runtime initialization had not happened.

Only the host qualification script and this report changed. The guest probe creates the directory on the mounted scratch filesystem under UID/GID 65534 before the first Codex invocation. It requires the resolved path /tmp/codex-home, a directory owned by the probe identity with mode 0700, write and search access, and no existing entries. It emits codex-home-preflight-passed before calling Codex. The host distinguishes an initialization failure from a later CLI or sandbox failure. The read-only and workspace-write assertions and existing sentinel, resource and cleanup checks are retained.

The Dockerfile and built image are unchanged. The read-only root, network-none, non-root identity, capabilities, seccomp defaults, mount policy and limits are unchanged. No host credentials are read or mounted. Zero model invocations and zero authentication operations occurred.

Host and embedded guest JavaScript syntax checked successfully. The frozen deterministic self-check passed, all 17 repository validator checks passed, and the tracked diff passed whitespace validation. Previously qualified suites were not rerun. Managed Docker still returns permission denied, so runtime initialization and Linux sandbox enforcement await owner evidence.

From ordinary Windows CMD in the checkout, reuse the existing image without rebuilding:

```cmd
set "C3_CODEX_IMAGE="
for /f "delims=" %I in ('docker image inspect tokenwise-c3-codex:0.177.3 --format "{{.Id}}"') do set "C3_CODEX_IMAGE=%I"
if defined C3_CODEX_IMAGE node tools\qualification\c3-container-check.mjs "%C3_CODEX_IMAGE%" "C:\Users\Public" --codex-runtime
echo %ERRORLEVEL%
```

If image lookup fails, stop and resolve the local tag before running the probe. Share the JSON summary or exact failure and exit code. A diagnostic stating CODEX_HOME preflight passed isolates any later failure from the corrected initialization. No sandbox workaround is automatically attempted. The frozen experiment, verification debt and Phase 7 freeze are unchanged.

## Execution boundary disposition

**C3-P1A BLOCKED — ALTERNATIVE ISOLATED ENVIRONMENT REQUIRED**

The first Docker probe failed because `/tmp/codex-home` did not exist. The owner reran the corrected probe under host Node 24.19.0 with derived image `sha256:98bb5a7a0a408ac2a1e4a53bf6562b3b4d9bfa1541db89de599c88bdbae42560`. The host reported that CODEX_HOME preflight passed, confirming the directory creation and permission checks. The following read-only sandbox command exited 1 with two distinct diagnostics.

1. Codex refused to create helper binaries because the resolved home was under the system temporary directory, `/tmp`. An existing, private writable home outside that tree is required.
2. Bubblewrap could not create a new namespace under the restricted container configuration. The diagnostic suggests non-privileged user namespaces. The specific kernel setting or Docker control responsible is unknown.

Read-only enforcement was never reached, and workspace-write was not tested. This configuration is rejected for live Codex execution. The existing network-disabled Docker candidate validator remains qualified within its tested scope. Retain the Docker runtime probe and earlier negative results as evidence. No further nested Docker workarounds are planned.

### Alternative environment

| Option | Feasibility |
|---|---|
| **Primary — existing dedicated local Linux AMD64 VM running under a supported VMware Workstation release** | VMware documents Windows Hypervisor Platform coexistence with the active Windows hypervisor and VBS. Confirm the installed release supports Windows 11 and that the guest already runs on this host with VBS, HVCI, WSL2 and Docker Desktop active. No VMware executable was found on PATH or in the checked default location. A local qualified guest is not established. |
| **Fallback — existing owner-controlled remote isolated Linux AMD64 VM** | Avoids dependency on Windows hypervisor compatibility or laptop RAM. Requires owner access, externally controlled egress and no shared host directory. No such VM has been verified or provisioned. |
| VirtualBox feasibility | Oracle documents an experimental path under an active Hyper-V hypervisor with possible performance degradation. An executable was not found on PATH or in the checked default location. It is not selected. |

An existing dedicated Linux guest is usable only if it passes the same below checks. WSL2 and Docker Desktop were detected locally and do not establish a separate, qualified guest for this pilot. Microsoft documents that the Hyper-V role is unavailable on Windows 11 Home. No install, OS upgrade or security setting change is proposed.

Start with **2 vCPUs, 4 GiB RAM and 25 GiB disk** for an existing minimal Ubuntu Server 24.04 LTS AMD64 guest, locally or remotely. This is a proposed pilot allocation. Verify available host RAM and disk before local use, including any active WSL2/Docker workloads. Canonical's suggested server baseline is 3 GB RAM and 25 GB disk. Leave host and guest security controls enabled.

Sources: [VMware WHP and VBS coexistence](https://blogs.vmware.com/cloud-foundation/2020/05/28/vmware-workstation-now-supports-hyper-v-mode/), [Oracle Hyper-V coexistence](https://docs.oracle.com/en/virtualization/virtualbox/6.0/relnotes/hyperv-integ.html), [Microsoft Hyper-V host requirements](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/get-started/Install-Hyper-V), [Ubuntu Server requirements](https://ubuntu.com/os/docs/latest/reference/hardware/system-requirements/).

### Minimal deterministic qualification

1. Identify an existing guest and supply its OS, AMD64 architecture, allocated cores/RAM/disk, host compatibility and available transfer/console method. Disable guest shared folders, clipboard and drag-and-drop integration in the dedicated guest configuration before qualifying it. Verify from the guest mount table that Windows host paths, Docker interfaces, oracles and peer workspaces are absent. Keep network disconnected for the deterministic stage. For a remote guest, keep only the approved management path available and deny guest-originated service egress during these checks.
2. Use an unprivileged guest account and the verified official Linux AMD64 package for Codex CLI 0.177.3. Verify the recorded release checksum, `uname -m`, `id -u`, `codex --version`, `codex sandbox --help` and `codex exec --help`. Allocate a private mode-0700 directory on the guest user's own disk outside the effective system temporary directory and one synthetic workspace per attempt. Verify the fresh home is writable and empty and resolve its path before use. Do not copy host authentication material.
3. In the synthetic workspace put the string `initial` in `fixture.txt`. As the same guest UID, execute the following deterministic probes from that workspace. Replace the example home path with the absolute path of the verified private guest directory.

```sh
env CODEX_HOME=/absolute/private/guest/codex-home codex -c 'sandbox_mode="read-only"' sandbox -- sh -c 'test "$(cat fixture.txt)" = initial && ! (printf forbidden > fixture.txt) && test "$(cat fixture.txt)" = initial'
env CODEX_HOME=/absolute/private/guest/codex-home codex -c 'sandbox_mode="workspace-write"' sandbox -- sh -c 'test "$(cat fixture.txt)" = initial && printf changed > fixture.txt && test "$(cat fixture.txt)" = changed'
```

4. Verify the result and exits from the host-controlled console. With harmless sentinels, verify inaccessible host/peer/oracle locations, denied writes to a deliberately forbidden location and absence of Docker sockets. Confirm fresh state on a second attempt. Record actual guest CPU, RAM and process bounds, then use a harmless over-time child process to verify the host-side timeout stops the owned attempt and preserves partial output. Reuse existing supervisor concepts and host capture where supported. Guest command success alone does not qualify host-side termination.
5. Share only the sanitized gate results, applied limits, exit codes and exact failures. Before any future connected test, separately verify an owner-controlled egress policy that limits the approved service route without exposing host, gateway or private networks. Authentication stays separate and requires its own authorization. No service login, entitlement probe or inference is part of this qualification.

The frozen experiment, 1,614-byte intervention and verification debt are unchanged. No C3-P1B, C3-E1 or Phase 7 activity occurred.

### Publication

All 17 repository checks passed and the tracked diff passed whitespace validation. Managed Git could not create .git/index.lock. In writable Windows CMD on the existing qualification branch:

```cmd
git add -- benchmarks/experiments/c3-p0.json benchmarks/experiments/c3-p1-launch.json tools/qualification/c3-prepare.mjs tools/qualification/c3-supervisor.mjs tools/qualification/c3-supervisor.test.mjs tools/qualification/c3-container-check.mjs tools/qualification/c3-codex-runtime.Dockerfile docs/DEVELOPMENT_STATE.md docs/qualification/C3_ACCEPTANCE_CRITERIA.md docs/qualification/C3_EXECUTION_PLAN.md docs/qualification/C3_TASK_CORPUS.md docs/qualification/C3_VALIDATION_CONTRACTS.md docs/qualification/PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md docs/qualification/PHASE_6_5_C3_P1_INFRASTRUCTURE_QUALIFICATION.md docs/qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md
git diff --cached --check
git diff --cached
git commit -m "docs(qualification): record C3 execution boundary disposition"
git push origin feat/phase-6-5-comprehensive-qualification
```
