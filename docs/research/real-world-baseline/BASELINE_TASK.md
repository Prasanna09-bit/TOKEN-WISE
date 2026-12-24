# Frozen baseline task

**Engineering objective.** Correct TOKEN-WISE Codex tool-call accounting when an accepted command or MCP terminal event has no matching start event in the same turn. Today a valid completion-only command produces a normalized tool-completed event but a report of unavailable tool calls. A local synthetic diagnostic against the installed build reproduced one recognized completion, an unavailable call count and an unchanged 25-token total. The synthetic input reproduces the defect. It is outside the real development baseline.

**Starting revision.** `09f92bd67bfb4a9c0191eb1eb23c6077df282a23`. The source implementation, tests and dependency declarations in the task scope must agree with this revision at launch. Baseline preparation docs and unrelated working-tree items may exist. Scope is the Codex importer and the existing Codex telemetry tests. A small documentation correction to the supported accounting description is permitted. Canonical import semantics, telemetry storage, dependency versions and historical experiments are outside scope.

## Exact instructions for the single development run

<!-- baseline-prompt-start -->
Fix the existing TOKEN-WISE Codex import defect where a supported command or MCP tool item observed only through its terminal event contributes no observed tool call to the profile. Count each supported invocation at most once per turn, including terminal-only success and terminal-only failure. Keep the terminal result, and distinguish inferred invocation evidence from an actual observed start. Ignore unsupported item types. Keep provider usage, cached and reasoning subsets, privacy redaction and canonical import behavior unchanged. Use a narrowly scoped change to packages/benchmark/src/telemetry/codex.ts and existing Codex telemetry tests. Update docs/PHASE_3_5B_CODEX_IMPORT.md only if needed to describe the corrected count. Add deterministic regression coverage for terminal-only command success, terminal-only MCP failure, a normal start and terminal pair, repeated terminals and an unsupported item. Verify with the existing benchmark typecheck and benchmark test commands. Work only on these project files and relevant public tests. Preserve prior workspace edits and report the test outcomes. Do not commit or push. Do not use network tools, inspect external or private files, or change sandbox permissions.
<!-- baseline-prompt-end -->

The baseline is an ordinary repair using the native agent with TOKEN-WISE optimization disabled. Existing schema, privacy and usage tests continue to apply. Completion requires review of the scoped code diff, a failing-before/passing-after regression and an independent test run after the agent exits. A process exit by itself establishes no engineering success. An unsuccessful baseline is retained without relaunch.

## Prospective capture

Installed locally: Codex CLI 0.179.0, PowerShell 7.6.9, Node 24.19.0 and pnpm 12.8.1. The CLI exposes ephemeral exec and JSONL stdout, and the existing TOKEN-WISE `inspect --adapter codex` path is available. The model and applicable billing are unavailable. A separate native agent launch may consume existing account usage and may contain multiple provider requests. The maximum is one CLI launch, with no automatic retry. Authorization must cover that launch and its ordinary account usage.

The current session does not expose complete prospective usage. The following procedure is prepared for execution only after separate launch authorization, from PowerShell 7.4 or later at the repository root. The existing account and Windows sandbox are used. The CLI has no escalation route and runs without user-configured connectors. Native task tools are limited by workspace-write controls, and the exact task scope is narrower than that filesystem policy. The procedure requires a local nonsynchronized capture directory with appropriate access. Raw output stays outside Git and is never posted. Ordinary stdout and stderr are kept separately. No treatment or TOKEN-WISE runtime is enabled.

```powershell
$repo = (Get-Location).Path
$base = '09f92bd67bfb4a9c0191eb1eb23c6077df282a23'
git diff --exit-code $base -- packages/benchmark/src/telemetry packages/benchmark/tests packages/benchmark/package.json pnpm-lock.yaml docs/PHASE_3_5B_CODEX_IMPORT.md
if ($LASTEXITCODE -ne 0) { throw 'Frozen implementation scope differs from baseline' }
$spec = Get-Content -LiteralPath 'docs/research/real-world-baseline/BASELINE_TASK.md' -Raw
$prompt = [regex]::Match($spec, '(?s)<!-- baseline-prompt-start -->\s*(.*?)\s*<!-- baseline-prompt-end -->').Groups[1].Value
if (!$prompt) { throw 'Frozen prompt is absent' }
$capture = Join-Path ([IO.Path]::GetTempPath()) ('tokenwise-dev-baseline-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $capture -ErrorAction Stop | Out-Null
$trace = Join-Path $capture 'exec.jsonl'
$stderr = Join-Path $capture 'exec.stderr'
$clock = [Diagnostics.Stopwatch]::StartNew()
codex.cmd -a never exec --json --ephemeral --ignore-user-config -c 'windows.sandbox="elevated"' --sandbox workspace-write -C $repo $prompt > $trace 2> $stderr
$exitCode = $LASTEXITCODE
$clock.Stop()
@{ exitCode = $exitCode; wallMs = $clock.Elapsed.TotalMilliseconds } |
  ConvertTo-Json -Compress | Set-Content -LiteralPath (Join-Path $capture 'launch.json') -Encoding utf8
```

Before running the command, verify the capture root resolves outside the repository and configured sync roots and is owner-controlled. Before importing, enforce the existing 4 MiB and 10,000-record bounds. A capture outside the importer limits is incomplete and is retained privately without truncation. After exit, use `node tools/tokenwise.mjs inspect <trace> --adapter codex --format json` from the frozen importer build to reconcile only sanitized metadata. Run benchmark checks independently and preserve failures. The native JSONL can supply provider-reported turn input/output and subsets and supported command/MCP lifecycle events. The stopwatch measures local CLI wall time. Individual provider requests, actual delivered tool bytes, precise retries, reasoning breakdown beyond the reported subset, billed cost and native session timestamps are unavailable unless supported by the actual evidence. Add cached and reasoning subsets zero additional times. This procedure was inspected and prepared without executing the model command.
