import {
  BenchmarkRun,
  DeltaComparisonSchema,
  ExperimentGroup,
  GroupComparison,
  GroupSummary,
  NumericSummary,
} from "../schemas/benchmark.js";
import { MetricValue } from "../schemas/provenance.js";
import { computeEffectiveTotalTokens } from "../usage/overhead.js";

type DeltaComparison = typeof DeltaComparisonSchema._type;

function summarizeNumbers(
  metrics: Array<MetricValue | null | undefined>,
  fallbackLabel: string
): NumericSummary {
  const present: number[] = [];
  const provenances = new Set<string>();
  let missingCount = 0;

  for (const m of metrics) {
    if (!m || m.provenance === "unavailable" || m.value === null) {
      missingCount++;
    } else {
      present.push(m.value);
      provenances.add(`${m.provenance}:${m.origin}`);
    }
  }

  if (present.length === 0) {
    return {
      sample_count: 0,
      missing_count: missingCount,
      mean: null,
      median: null,
      min: null,
      max: null,
      stddev: null,
      p90: null,
      provenance_summary: `unavailable (${fallbackLabel})`,
    };
  }

  const sorted = [...present].sort((a, b) => a - b);
  const n = sorted.length;
  const mean = sorted.reduce((a, b) => a + b, 0) / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
  const min = sorted[0]!;
  const max = sorted[n - 1]!;

  // Sample standard deviation (Bessel-corrected) and p90 only when n >= 2.
  let stddev: number | null = null;
  let p90: number | null = null;
  if (n >= 2) {
    const variance = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1);
    stddev = Number(Math.sqrt(variance).toFixed(4));
    const idx = Math.min(n - 1, Math.ceil(0.9 * n) - 1);
    p90 = sorted[idx]!;
  }

  return {
    sample_count: n,
    missing_count: missingCount,
    mean: Number(mean.toFixed(4)),
    median: Number(median.toFixed(4)),
    min: Number(min.toFixed(4)),
    max: Number(max.toFixed(4)),
    stddev,
    p90,
    provenance_summary: Array.from(provenances).sort().join(", "),
  };
}

function getEffectiveCost(run: BenchmarkRun): number | null {
  if (!run.usage) return null;
  if (run.usage.provider_cost_usd.value !== null) return run.usage.provider_cost_usd.value;
  if (run.usage.estimated_cost_usd.value !== null) return run.usage.estimated_cost_usd.value;
  return null;
}

function getEffectiveTotalMetric(run: BenchmarkRun): MetricValue | null {
  if (!run.usage) return null;
  const eff = computeEffectiveTotalTokens({
    usageTotalTokens: run.usage.total_tokens.value,
    overhead: run.instruction_overhead,
  });
  if (eff.total === null) return null;
  return {
    ...run.usage.total_tokens,
    value: eff.total,
    provenance: run.instruction_overhead.included_in_provider_input
      ? run.usage.total_tokens.provenance
      : "inferred",
  };
}

export function summarizeGroupRuns(group: ExperimentGroup, allRuns: BenchmarkRun[]): GroupSummary {
  const runs = allRuns.filter((r) => r.group_id === group.group_id);
  const statusCounts = {
    success: 0,
    failed: 0,
    timeout: 0,
    skipped: 0,
    blocked: 0,
    cancelled: 0,
  };

  for (const r of runs) {
    statusCounts[r.status]++;
  }

  // Quality pass requires execution success AND critical quality PASS.
  const qualityPassCount = runs.filter((r) => r.status === "success" && r.quality.critical_passed).length;
  const taskSuccessRate = runs.length > 0 ? Number((qualityPassCount / runs.length).toFixed(4)) : null;

  const costs = runs.map(getEffectiveCost).filter((c): c is number => c !== null);
  const totalCostUsd =
    costs.length > 0 && costs.length === runs.length ? Number(costs.reduce((a, b) => a + b, 0).toFixed(8)) : null;
  // When no task succeeds, cost per successful task must be null (undefined), never 0 or Infinity.
  const costPerSuccess =
    totalCostUsd !== null && qualityPassCount > 0
      ? Number((totalCostUsd / qualityPassCount).toFixed(8))
      : null;

  return {
    group_id: group.group_id,
    label: group.label,
    total_runs: runs.length,
    status_counts: statusCounts,
    quality_pass_count: qualityPassCount,
    task_success_rate: taskSuccessRate,
    input_tokens: summarizeNumbers(runs.map((r) => r.usage?.input_tokens), "input_tokens"),
    output_tokens: summarizeNumbers(runs.map((r) => r.usage?.output_tokens), "output_tokens"),
    total_tokens: summarizeNumbers(runs.map(getEffectiveTotalMetric), "total_tokens"),
    instruction_overhead_tokens: summarizeNumbers(
      runs.map((r) => r.instruction_overhead.estimated_instruction_tokens),
      "instruction_overhead"
    ),
    latency_ms: summarizeNumbers(runs.map((r) => r.latency_ms), "latency_ms"),
    tool_calls: summarizeNumbers(runs.map((r) => r.tool_calls), "tool_calls"),
    total_cost_usd: totalCostUsd,
    cost_per_successful_task_usd: costPerSuccess,
  };
}

function computeDelta(baseVal: number | null, targetVal: number | null): DeltaComparison {
  if (baseVal === null || targetVal === null) {
    return {
      baseline_value: baseVal,
      target_value: targetVal,
      absolute_delta: null,
      percent_delta: null,
      status: "unavailable",
    };
  }
  const abs = Number((targetVal - baseVal).toFixed(4));
  if (baseVal === 0) {
    return {
      baseline_value: baseVal,
      target_value: targetVal,
      absolute_delta: abs,
      percent_delta: null,
      status: "undefined_zero_baseline",
    };
  }
  const pct = Number(((abs / baseVal) * 100).toFixed(2));
  return {
    baseline_value: baseVal,
    target_value: targetVal,
    absolute_delta: abs,
    percent_delta: pct,
    status: "computed",
  };
}

function meanOfTaskRuns(runs: BenchmarkRun[], getter: (r: BenchmarkRun) => number | null): number | null {
  const vals = runs.map(getter).filter((v): v is number => v !== null);
  if (vals.length === 0) return null;
  return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(4));
}

export function compareGroups(
  baselineSummary: GroupSummary,
  targetSummary: GroupSummary,
  allRuns: BenchmarkRun[]
): GroupComparison {
  const baseRuns = allRuns.filter((r) => r.group_id === baselineSummary.group_id);
  const targetRuns = allRuns.filter((r) => r.group_id === targetSummary.group_id);

  const taskIds = Array.from(
    new Set([...baseRuns.map((r) => r.task_id), ...targetRuns.map((r) => r.task_id)])
  ).sort();

  const pairedTasks = taskIds
    .filter(
      (tid) =>
        baseRuns.some((r) => r.task_id === tid) && targetRuns.some((r) => r.task_id === tid)
    )
    .map((tid) => {
      const bTaskRuns = baseRuns.filter((r) => r.task_id === tid);
      const tTaskRuns = targetRuns.filter((r) => r.task_id === tid);
      const bTotal = meanOfTaskRuns(bTaskRuns, (r) => getEffectiveTotalMetric(r)?.value ?? null);
      const tTotal = meanOfTaskRuns(tTaskRuns, (r) => getEffectiveTotalMetric(r)?.value ?? null);
      return {
        task_id: tid,
        baseline_total_tokens: bTotal,
        target_total_tokens: tTotal,
        token_delta: computeDelta(bTotal, tTotal),
        baseline_quality: bTaskRuns[0]?.quality.status ?? null,
        target_quality: tTaskRuns[0]?.quality.status ?? null,
      };
    });

  const totalTokensDelta = computeDelta(baselineSummary.total_tokens.mean, targetSummary.total_tokens.mean);
  const successRateDeltaPp =
    baselineSummary.task_success_rate !== null && targetSummary.task_success_rate !== null
      ? Number(((targetSummary.task_success_rate - baselineSummary.task_success_rate) * 100).toFixed(2))
      : null;

  let breakEvenVerdict: GroupComparison["net_overhead_break_even"]["verdict"] = "unavailable";
  let netSavings: number | null = null;
  let notes = "Insufficient total_tokens data to compute net overhead break-even.";

  if (
    baselineSummary.total_tokens.mean !== null &&
    targetSummary.total_tokens.mean !== null
  ) {
    netSavings = Number(
      (baselineSummary.total_tokens.mean - targetSummary.total_tokens.mean).toFixed(4)
    );
    if (netSavings > 0) {
      breakEvenVerdict = "net_savings";
      notes = `Net positive savings of ${netSavings} tokens/run after accounting for instruction overhead once.`;
    } else if (netSavings < 0) {
      breakEvenVerdict = "overhead_exceeds_savings";
      notes = `Instruction/execution overhead exceeded savings by ${Math.abs(netSavings)} tokens/run.`;
    } else {
      breakEvenVerdict = "break_even";
      notes = "Net token consumption broke even with baseline.";
    }
  }

  return {
    baseline_group_id: baselineSummary.group_id,
    target_group_id: targetSummary.group_id,
    paired_task_count: pairedTasks.length,
    total_tokens_delta: totalTokensDelta,
    input_tokens_delta: computeDelta(baselineSummary.input_tokens.mean, targetSummary.input_tokens.mean),
    output_tokens_delta: computeDelta(baselineSummary.output_tokens.mean, targetSummary.output_tokens.mean),
    tool_calls_delta: computeDelta(baselineSummary.tool_calls.mean, targetSummary.tool_calls.mean),
    cost_per_success_delta: computeDelta(
      baselineSummary.cost_per_successful_task_usd,
      targetSummary.cost_per_successful_task_usd
    ),
    success_rate_delta_pp: successRateDeltaPp,
    net_overhead_break_even: {
      net_token_savings: netSavings,
      verdict: breakEvenVerdict,
      notes,
    },
    paired_tasks: pairedTasks,
  };
}
