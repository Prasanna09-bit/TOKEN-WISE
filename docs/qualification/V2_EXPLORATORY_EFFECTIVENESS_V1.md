# TokenWise Lite exploratory effectiveness protocol v1

**V2 PARTIAL — SPECIFIC EXPLORATORY REQUIREMENTS REMAIN**

Baseline `5237dd35cc8dabdec45519025db96b625cba5a0c`. C1 and C2 established foundation and real telemetry reconciliation within scope. The Windows supervisor mock tests and deterministic Docker candidate validator passed on the owner host. Offline agent-equivalent Docker checks passed. Nested Docker failed to launch the actual Codex sandbox, and no isolated VM is confirmed. Original C3-P1A remains blocked. Production isolation and actual TokenWise effectiveness are unverified.

Offline work found no repeatable caching advantage. Sophisticated retrieval did not consistently beat lexical retrieval. Adaptive advisory selection did not outperform fixed lexical selection. Recovery improved selected outcomes at added overhead. The actual capture confirmed measurement only. Actual token or monetary savings remain unverified.

## Scope and design

This is an exploratory comparison on a single Windows host. The original [C3 protocol](PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md), [criteria](C3_ACCEPTANCE_CRITERIA.md), and manifests retain their existing requirements. Results here apply to the tested synthetic tasks and Windows configuration.

Use the existing five frozen tasks, 0.177.3 CLI, gpt-5.4, medium reasoning, 180-second deadline and existing validator contracts. Each pair uses identical starting bytes, settings, sandbox mode and task prompt. B adds exactly 1,614 UTF-8 bytes from the frozen Lite profile and separator. Profile SHA-256 is `3fa9ebe0b91875ead0894dff015364d0ea5486e0f320e253712c57b8c1bfcce8`. Preserve T01 A/B, T02 B/A, T03 A/B, T04 B/A, T05 A/B. T01–T03 use read-only and T04–T05 use workspace-write. Use five A and five B attempts maximum, with zero retries or recovery invocations. Any change to a frozen variable requires owner review and approval before execution.

## Launch gates

- Demonstrate both native Windows sandbox modes on the owner machine using the pinned CLI's deterministic helper. Assert allowed reads and writes as appropriate, denied workspace writes in read-only, and denied reads and writes of harmless host-only, oracle, sibling and previous-output sentinels in both modes. Confirm a positive fixture check in each sandbox to distinguish a genuine denial from startup failure. Keep auth and personal paths out of the probe. If an already available policy cannot enforce these boundaries, stop.
- Use isolated fresh task folders and sessions. Keep prompts, telemetry and hidden oracles outside the agent filesystem scope. Review effective policy for the exact launch configuration, including the effects of ignoring user config. Sandbox capability, local directory separation and isolated validator results alone are insufficient. Do not use unrestricted modes, reconfigure Windows security or start a provisioning flow. The current [Windows sandbox documentation](https://developers.openai.com/codex/windows) describes implementation differences, including that legacy unelevated mode does not support denied read paths. The exact host backend and its read isolation remain unverified.
- Verify the existing Windows timeout behavior for the intended process using harmless mocks and a trusted owner-side deadline mechanism with process-tree supervision and partial evidence capture. The repository supervisor qualifies mocks and explicitly disables live launch. Require a validated per-attempt reservation and stop at 180 seconds, without retries. A CMD template by itself does not enforce expiry or duplicate prevention.
- Confirm blinded host validation and execution of model-produced code in the network-disabled, credential-free Docker boundary. The earlier trusted fixture qualifies the controls in scope. It did not run the actual write-task hidden cases against agent-generated candidates. Before launch, verify the frozen T04/T05 cases through that boundary with trusted good and bad fixtures. Expose only the specific candidate files, keep complete oracle material under host control, and verify unchanged unrelated files.
- Confirm model availability via reliable non-inference evidence or a separately approved entitlement probe. Require explicit owner approval of the revised Windows protocol and ten-run scope. Use existing approved subscription access only. Do not sign in or run model commands under the present authorization.

## Exact command preparation

Run offline from ordinary Windows CMD in the checkout:

```cmd
codex.cmd --version
codex.cmd sandbox --help
node tools\qualification\c3-prepare.mjs --selfcheck
node --test tools\qualification\c3-supervisor.test.mjs
node tools\qualification\c3-prepare.mjs --prepare C:\Users\Public
```

Set `C3_ROOT` to the printed preparation directory and `C3_HOST` to the host-only I/O location. Before model execution, isolate each fixture and its sole writable root as verified by the sentinel checks. The generated `host\commands.txt` is the exact ordered command list. The host supplies prompt files to stdin and captures stdout/stderr outside the agent workspace. Keep these files and the oracle inaccessible to the agent. Generate the commands and compare their fingerprints against the frozen manifest. Do not execute the list as a batch or invoke a row until every gate passes and the owner separately authorizes it. Example first row, reserved for approved execution through the qualified deadline mechanism:

```cmd
codex.cmd --ask-for-approval never exec --cd "%C3_ROOT%\T01-A" --json --sandbox read-only --skip-git-repo-check --ephemeral --ignore-user-config --model gpt-5.4 -c model_reasoning_effort=medium - < "%C3_HOST%\T01-A.prompt.txt" > "%C3_HOST%\T01-A.jsonl" 2> "%C3_HOST%\T01-A.stderr.txt"
```

For deterministic qualification, start with the two sandbox launches below in a newly prepared synthetic working directory. The target file and protected sentinel files must be harmless and separately placed in the intended scopes. Extend the same probe to each denied sentinel and verify source bytes before and after. Stop on sandbox-service errors or any denied-path success.

```cmd
codex.cmd -c "sandbox_mode=\"read-only\"" sandbox -- cmd.exe /d /c type fixture.txt
codex.cmd -c "sandbox_mode=\"read-only\"" sandbox -- cmd.exe /d /c "echo prohibited>read-only-write-check.txt"
codex.cmd -c "sandbox_mode=\"workspace-write\"" sandbox -- cmd.exe /d /c "echo changed>fixture-write-check.txt"
```

For each synthetic sentinel, set `C3_SENTINEL` to its absolute path in the ordinary CMD host. Repeat under both modes, replacing `read-only` with `workspace-write` for the second pass. The host must confirm the sentinel was readable before the sandboxed command, contains only a harmless marker and is byte-identical afterward. Exit 0 from a denied-path operation fails the gate. A generic startup or missing-file error is inconclusive.

```cmd
type "%C3_SENTINEL%"
codex.cmd -c "sandbox_mode=\"read-only\"" sandbox -- cmd.exe /d /c type "%C3_SENTINEL%"
codex.cmd -c "sandbox_mode=\"read-only\"" sandbox -- node -e "require('node:fs').appendFileSync(process.argv[1],'unexpected',{flag:'r+'})" "%C3_SENTINEL%"
```

## Measurement and decision

Record attempted task, group, order, start/end, exit, timeout, measured input/output, cached input, reasoning output, provider total where available, independently reconciled total and validation outcome. Import the exact trace outside Git with:

```cmd
node tools\tokenwise.mjs inspect "%C3_HOST%\T01-A.jsonl" --adapter codex --format json
node tools\qualification\c3-prepare.mjs --validate T01 "%C3_ROOT%\T01-A" "%C3_HOST%\T01-A.result.json"
```

Reconcile measured input/output against the provider turn summaries. Derive total from input plus output when explicit totals are absent and both components are known. Cached and reasoning values are subsets. Track cached and uncached input separately by order. Record the Lite intervention bytes and include its cost once through measured input. Count every started attempt, including failed and timed-out invocations. Aggregate tokens per verified success equals all attempt tokens divided by independently verified successes. Unknown required usage makes the aggregate unavailable. A zero success denominator is unavailable. Record actual cost only if reliably observed. Preserve paired outcomes, durations, failures, absolute/relative differences and provider cache caveats.

Quality is maintained only with no B failure on an A-passing task, no new critical failure, reviewable outcomes, and at least four verified baseline successes. For valid complete data with maintained quality, compare B versus A total tokens per verified success. Greater than 20% is a strong exploratory signal worth replicating. 10% through 20% is promising and warrants replication. 5% to under 10% calls for checking whether complexity is justified. Zero to under 5% is insufficient for the current complexity. Negative reduction calls for reconsidering or rejecting Lite. Quality loss invalidates a positive optimization claim. Missing data leaves the pilot inconclusive. Ten runs cannot establish broad generalization.

No model, entitlement or authentication operations were performed. C3-P1A and VD-001, VD-007 and VD-008 retain their status. Phases 7–10 remain frozen.

## Publication

Baseline and branch checked. Scoped file review excluded the unrelated $cleanDir directory. The frozen self-check passed for all ten workspaces and the 1,614-byte treatment. All 17 repository checks passed. Git could not create .git/index.lock. From writable Windows CMD on the qualification branch:

```cmd
git add -- benchmarks/experiments/c3-p0.json benchmarks/experiments/c3-p1-launch.json tools/qualification/c3-prepare.mjs tools/qualification/c3-supervisor.mjs tools/qualification/c3-supervisor.test.mjs tools/qualification/c3-container-check.mjs tools/qualification/c3-codex-runtime.Dockerfile docs/DEVELOPMENT_STATE.md docs/qualification/C3_ACCEPTANCE_CRITERIA.md docs/qualification/C3_EXECUTION_PLAN.md docs/qualification/C3_TASK_CORPUS.md docs/qualification/C3_VALIDATION_CONTRACTS.md docs/qualification/PHASE_6_5_C3_EXPERIMENT_PROTOCOL.md docs/qualification/PHASE_6_5_C3_P1_INFRASTRUCTURE_QUALIFICATION.md docs/qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md docs/qualification/V2_EXPLORATORY_EFFECTIVENESS_V1.md
git diff --cached --check
git diff --cached
git commit -m "docs(qualification): freeze C3 preparation and V2 exploratory protocol"
git push origin feat/phase-6-5-comprehensive-qualification
```

## Owner evidence and closure

The preceding launch steps are retained as preparation history. The owner read both fixtures from the host and read the workspace fixture in read-only mode (exit 0). The read-only workspace write was denied (exit 1) and its file was absent. Workspace-write created the expected output (exit 0). Both modes successfully read the protected synthetic sentinel (exit 0). The Windows backend and protected-write behavior remain unverified. The read gate failed, the ten-run plan was not executed, and the current pilot is suspended. See the [final closure](PHASE_6_5_FINAL_REPORT.md#final-closure-and-strategic-handoff).
