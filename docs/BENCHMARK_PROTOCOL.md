# TokenWise — Benchmark Protocol (Phase 1 Specification)

**Status:** Protocol Designed (Phase 0) — Runner & Fixtures Pending Phase 1  
**User-Facing Guide:** [`docs/benchmarking.md`](benchmarking.md)

---

## 1. Epistemic Rules

1. **Offline Fixtures vs. Live Model Runs:** Offline deterministic fixture tests (validating trace parsing, compression ratios on recorded logs, cache hit logic, and cost math) MUST be tagged `mode: "offline_fixture"` and NEVER presented as live LLM end-to-end results.
2. **Cost Authorization Gate:** Live model-based benchmarks that incur paid API charges MUST require explicit `--allow-paid-api` confirmation and budget caps (`max_usd_per_run`).
3. **No Selective Filtering:** All completed, failed, timed-out, and aborted trials MUST be included in aggregate reports.
4. **Provenance Tagging (W03):** Every metric carries an explicit provenance enum: `measured` (provider API usage object), `estimated` (heuristic/tokenizer approximation), `inferred` (derived from partial totals), or `unavailable`.

---

## 2. Comparison Arms

Every full evaluation compares identical tasks across:
1. **Arm A — Native Baseline:** Target agent without TokenWise.
2. **Arm B — TokenWise Lite:** Native agent with [`profiles/tokenwise-lite.md`](../profiles/tokenwise-lite.md) (~392 est. tokens).
3. **Arm C — TokenWise Full Skill:** Native agent with [`SKILL.md`](../SKILL.md) + progressive `rules/*.md` (or packed profile).
4. **Arm D — TokenWise Runtime:** Target agent with TokenWise runtime hooks/MCP (`observe`, `conservative`, `balanced`).
5. **Arm E — Competitors:** Competing tools (`RTK`, `Headroom`, `lean-ctx`, `token-optimizer-mcp`, `llmtrim`) evaluated under matched model, repository revision, and tool permissions.

---

## 3. Experimental Controls

Each benchmark suite record MUST capture reproducible environment metadata:

- **Task:** `task_id`, `category`, `complexity_tier`, `repo_url`, `repo_commit_sha`, `acceptance_checks[]`
- **Agent & Model:** `agent_name`, `agent_version`, `provider`, `model_id`, `sampling_params` (temperature, seed, thinking budget where exposed)
- **Execution Bounds:** `tool_permissions`, `cache_state` (`cold` vs `warm`), `max_turns`, `timeout_s`, `retry_policy`
- **Environment:** `os`, `node_version`, `trial_index`, `total_trials` (minimum `n >= 3` for stochastic live runs; report median, IQR/SD, and pass rate)

---

## 4. Machine-Readable Task & Run Schemas

### Task Definition (`benchmark.task.v1`)
```json
{
  "schema_version": "1.0",
  "task_id": "task-002",
  "title": "Fix empty-list division bug",
  "category": "coding",
  "risk_tier": "low",
  "fixture_dir": "benchmarks/fixtures/task-002",
  "prompt": "...",
  "validators": [
    { "type": "command", "command": "pytest -q", "expect_exit": 0 }
  ]
}
```

### Run Telemetry Record (`benchmark.run.v1`)
```json
{
  "schema_version": "1.0",
  "run_id": "uuid",
  "arm": "baseline|lite|skill|runtime|competitor",
  "mode": "offline_fixture|live_model",
  "environment": { "os": "...", "agent": "...", "model": "...", "commit": "..." },
  "tokens": {
    "input": { "value": 1200, "provenance": "measured" },
    "output": { "value": 350, "provenance": "measured" },
    "cached_read": { "value": 400, "provenance": "measured" },
    "reasoning": { "value": null, "provenance": "unavailable" },
    "optimization_overhead": { "value": 392, "provenance": "estimated" },
    "recovery_overhead": { "value": 0, "provenance": "measured" }
  },
  "execution": {
    "tool_calls": 4,
    "repeated_operations": 0,
    "latency_ms": 4200,
    "cost_usd": { "value": 0.0041, "provenance": "inferred" }
  },
  "quality": {
    "status": "PASS|PARTIAL|FAIL|ERROR",
    "validator_results": [],
    "regression_detected": false
  }
}
```

---

## 5. Quality Scoring & Primary Metrics

- **Task Success:** Determined by independent deterministic validators (unit tests, AST/diff assertions, exit codes, output schema checks), supplemented by documented rubric checks where non-deterministic. An LLM self-reporting success is NEVER sufficient.
- **Cost per Successful Task:**
  $$\text{Cost per Success} = \frac{\sum_{\text{all trials}} \text{API Cost}_{\text{USD}}}{\text{Count}(\text{quality.status} = \text{PASS})}$$
- **Hypothesis Targets (To Be Tested, Not Presumed):**
  - 25–40% end-to-end token reduction on tool-heavy and multi-file workloads
  - $\ge 20\%$ reduction in cost per successful task
  - $\le 2$ percentage points task-success delta vs. native baseline
  - Net-neutral or reduced overhead on simple single-turn tasks (via adaptive bypass)

## Phase 1 offline replay

Each metric carries a provenance and origin. Fixture usage uses synthetic origin, while character-based profile footprints are estimates from the existing profile packer. Unavailable values are null. Provider totals already inclusive of instructions are used directly. If explicitly marked exclusive, the static overhead estimate is added once and the resulting total is inferred.

Usage adapters accept OpenAI Chat and Responses usage, Anthropic Messages usage, Gemini UsageMetadata and canonical fixture envelopes. OpenAI cached and reasoning subtotals are tracked separately from inclusive totals. Anthropic publishes uncached input and cache usage separately. Gemini exposes prompt, candidate, cached, thought and tool-use prompt counts. See [OpenAI](https://developers.openai.com/api/reference/resources/responses/methods/retrieve), [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) and [Gemini](https://ai.google.dev/api/generate-content).

All attempted runs are in the success-rate denominator. A successful run must meet critical validators. Numeric summaries include failed attempts with available measurements and count missing values separately. The standard deviation uses the sample denominator and p90 uses nearest rank. Cost per success requires complete costs and at least one success. Percentage change is undefined at zero baseline. Fixed replays cannot estimate live performance variance.

Fixtures are bounded, hashed and copied before edits. Quality checks treat fixture files as data. Recorded exit and verification events are simulated. The temporary workspace provides isolation of replay writes. It is not an operating-system security sandbox.

## Actual-agent qualification

The [Stage 3 pilot protocol](qualification/REAL_AGENT_QUALIFICATION.md) defines matched execution, independent validation and explicit authorization. Report static instruction bytes separately from actual usage. Live results are currently unavailable.
