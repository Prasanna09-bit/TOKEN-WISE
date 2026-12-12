# Offline benchmarks

Phase 1 replays versioned fixtures across native baseline, TokenWise Lite and TokenWise Full. The default experiment uses the same reference scenario for each profile. Repetitions verify the replay pipeline. Synthetic usage and replayed answers provide no live performance evidence.

## Reproduce

Use Node.js 24 and pnpm 12.8.1. On Windows PowerShell, substitute pnpm.cmd for pnpm.

~~~text
pnpm install --frozen-lockfile
pnpm run benchmark:typecheck
pnpm run benchmark:build
pnpm run benchmark:test
node tools/tokenwise.mjs benchmark list
node tools/tokenwise.mjs benchmark validate
node tools/tokenwise.mjs benchmark run --mode fixture
node tools/tokenwise.mjs benchmark run --mode fixture --task task-001
node tools/tokenwise.mjs benchmark compare --report benchmarks/results/offline-baseline-vs-lite-and-full.offline.report.json
node tools/tokenwise.mjs benchmark report --report benchmarks/results/offline-baseline-vs-lite-and-full.offline.report.json
~~~

The four versioned schemas are benchmark.task.v1, benchmark.experiment.v1, benchmark.run.v1 and benchmark.report.v1. The default run writes JSON and Markdown to results. Use --out-dir tmp/replay to write another report without replacing the previous one. Compare runs by fixture hash, configuration fingerprint and functional digest. Timestamps and validator timings can vary.

| Task | Workload | Quality check |
|---|---|---|
| task-001 | Python equality and identity overhead control | Required concepts, example and length |
| task-002 | Localized empty-list fix | Exact resulting source |
| task-003 | Repository authentication analysis | Structured middleware and route checks |
| task-004 | License synthesis from offline inputs | Structured comparison checks |
| task-005 | Filter captured tool output | Required and forbidden output |
| task-006 | Failure recovery and verification replay | Structured recovery and exact source |
| task-007 | Pagination feature | Structured output and exact source |

See the [benchmark protocol](../docs/BENCHMARK_PROTOCOL.md) for accounting and statistical definitions.

Historical manual benchmark prompts remain in [tasks](tasks/). For a future controlled agent study, see [benchmarking](../docs/benchmarking.md) and the [results template](results/TEMPLATE.md).
