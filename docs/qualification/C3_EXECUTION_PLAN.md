# C3 execution plan

Run order is T01 A/B, T02 B/A, T03 A/B, T04 B/A, T05 A/B. There are five runs in each arm, ten maximum, zero retry and zero extra recovery calls. With five pairs one arm necessarily runs first three times. Start a fresh ephemeral session for every run. Provider caching cannot be isolated here. Report cached and uncached usage separately, and preserve the order variable.

Pin Codex 0.177.3, proposed explicit `gpt-5.4` and `model_reasoning_effort=medium`, ChatGPT auth, the same tools and available resources, no project/user configuration, and equal matching sandboxes per pair. CLI help confirms the selectors. Model entitlement and the ability to attest applied configuration remain unverified. A substitution requires a newly frozen comparison and approval. Record configured identity separately from provider-reported model identity.

## Offline preparation

```cmd
node tools\qualification\c3-prepare.mjs --selfcheck
node tools\qualification\c3-prepare.mjs --prepare C:\Users\Public
```

The second command creates ten new fixture directories plus host-only prompt and command files. It prints the root. This generates commands as text without invoking Codex. Keep the manifest and test oracle behind an OS or VM boundary; sibling folders alone do not establish read isolation. Copy only one fixture at a time under the isolated account and keep prompt/trace redirection on the trusted host side. Configure equal sandbox restrictions and disable additional tools or plugins for both groups. Require a separately verified host supervisor with a 180-second wall timeout, process-tree termination and no retry. Without those controls, stop before invocation.

## Command template for a separately approved run

Set `C3_ROOT` to the isolated fixture parent and `C3_HOST` to the host-only I/O directory. The generated commands use Windows CMD native redirection and stdin for literal UTF-8 prompts. Review each command and invoke only through the qualified supervisor. Example for the first row:

```cmd
codex.cmd --ask-for-approval never exec --cd "%C3_ROOT%\T01-A" --json --sandbox read-only --skip-git-repo-check --ephemeral --ignore-user-config --model gpt-5.4 -c model_reasoning_effort=medium - < "%C3_HOST%\T01-A.prompt.txt" > "%C3_HOST%\T01-A.jsonl" 2> "%C3_HOST%\T01-A.stderr.txt"
echo Codex exit code: %ERRORLEVEL%
```

T04/T05 use workspace-write under the additional outer boundary. Capture native exit, wall time, applied configuration evidence and any stop decision. Keep prompt/trace files outside Git. Use existing `tokenwise inspect` with the Codex adapter for each actual trace. Compare raw and normalized turn sums; share only sanitized summaries. Stop the experiment on critical security events, inability to enforce limits or model/setting mismatch. A failed task counts as an attempt. No automatic retry.

## Owner authorization request for a later checkpoint

After the model, isolation, timeout and independent code-validator gates are verified, approve up to ten Codex CLI 0.177.3 invocations using ChatGPT authentication, explicit gpt-5.4 and medium reasoning. This covers five baseline and five Lite-guided runs, each with at most 180 seconds, zero retries and zero model recovery calls. The provider would receive the synthetic task prompt, eligible fixture content during tool use, the Lite profile for B and service metadata. ChatGPT allowance may be consumed. Actual monetary cost is unavailable. Source code outside the fixture, credentials, and validation oracles are outside the authorized data scope. Group C needs separate approval. This preparation checkpoint requests no execution now.

## P1 infrastructure commands

Run in Windows CMD from the repository. These commands are offline:

```cmd
node --test tools\qualification\c3-supervisor.test.mjs
node tools\qualification\c3-prepare.mjs --selfcheck
node tools\qualification\c3-prepare.mjs --freeze
```

The frozen manifest has launch disabled, and the supervisor deliberately refuses `node tools\qualification\c3-supervisor.mjs --launch`. There is no qualified live executor to run yet. The CMD templates above remain historical preparation guidance and cannot substitute for a verified supervisor or explicit authorization. Launch gates are documented in [P1 qualification](PHASE_6_5_C3_P1_INFRASTRUCTURE_QUALIFICATION.md).

Future post-execution reconciliation, once a separately authorized capture exists, uses the existing `node tools\tokenwise.mjs inspect "%C3_HOST%\T01-A.jsonl" --adapter codex --format json`. Keep the raw JSONL and reports outside Git. Apply the existing host contract with `node tools\qualification\c3-prepare.mjs --validate T01 "%C3_ROOT%\T01-A" "%C3_HOST%\T01-A.result.json"`. The result JSON must come from the trusted host extractor. For write tasks, the host also needs actual hidden case results from the verified isolated validator.

## P1A environment gate

The [P1A closure report](PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md) records stronger process lifecycle and direct Node permission probes. Live launch remains disabled pending an ordinary Windows lifecycle result, verified OS isolation and separate model entitlement handling.

## P1A owner-side continuation

Ordinary Windows CMD passed the targeted lifecycle suite in the owner's report. The [P1A closure](PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md#owner-side-deterministic-docker-qualification) contains the owner-run candidate container check. Live launch remains disabled pending candidate and agent isolation evidence and later entitlement handling.

## Final P1A evidence

The owner-reported deterministic candidate-container run passed. The [source reconciliation and agent boundary](PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md#final-owner-container-evidence-reconciliation) record its scope. Live launch stays disabled pending a service-connected isolated agent environment, agent-equivalent sentinel probes, and later model entitlement handling.

## Live-agent investigation update

The [P1A live-agent section](PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md#final-live-agent-isolation-investigation) records the exact offline owner probe. It does not activate Codex. Launch still requires successful Linux Codex command-sandbox checks, separately approved isolated ChatGPT authentication and verified service egress that preserves the host boundary.

The owner passed the offline agent-equivalent check. The [Linux runtime continuation](PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md#linux-codex-runtime-continuation) has the checksum-pinned owner build and non-inference sandbox check. Live launch remains disabled.

## Execution boundary disposition

The nested Docker live-agent route is rejected after the owner runtime failure. The candidate Docker validator remains qualified. The [VM feasibility and deterministic gate](PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md#execution-boundary-disposition) supersedes the earlier Docker runtime commands for live execution. Live launch remains disabled.
