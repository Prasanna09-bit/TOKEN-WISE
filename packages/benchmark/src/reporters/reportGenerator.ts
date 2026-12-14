import crypto from "node:crypto";
import os from "node:os";
import {
  BenchmarkReport,
  BenchmarkReportSchema,
  DeltaComparisonSchema,
  GroupComparison,
  GroupSummary,
} from "../schemas/benchmark.js";
import { ExperimentExecutionResult } from "../runners/fixtureRunner.js";
import { redactSensitiveText } from "../security/guards.js";
import { compareGroups, summarizeGroupRuns } from "../statistics/aggregator.js";

export const OFFLINE_NOTICE =
  "OFFLINE FIXTURE VALIDATION — NOT EVIDENCE OF REAL MODEL OR AGENT PERFORMANCE.";

export function buildBenchmarkReport(
  execResult: Omit<ExperimentExecutionResult, "tasks"> & { tasks: Array<{ task: { task_id: string; revision: string }; fixtureHash: string }> },
  reproductionCommands: string[] = [],
  evaluationKind?: string
): BenchmarkReport {
  const { experiment, configFingerprint, tasks, runs } = execResult;

  const groupSummaries: GroupSummary[] = experiment.groups.map((grp) =>
    summarizeGroupRuns(grp, runs)
  );

  const baselineGroup =
    experiment.groups.find((g) => g.kind === "baseline") ?? experiment.groups[0]!;
  const baselineSummary = groupSummaries.find((s) => s.group_id === baselineGroup.group_id)!;

  const comparisons: GroupComparison[] = groupSummaries
    .filter((s) => s.group_id !== baselineSummary.group_id)
    .map((targetSummary) => compareGroups(baselineSummary, targetSummary, runs));

  const missingDataSet = new Set<string>();
  const warningSet = new Set<string>();

  for (const s of groupSummaries) {
    if (s.total_tokens.missing_count > 0) {
      missingDataSet.add(`${s.group_id}: ${s.total_tokens.missing_count} run(s) missing total_tokens`);
    }
    if (s.total_cost_usd === null) {
      missingDataSet.add(`${s.group_id}: cost_usd unavailable (no provider cost or pricing metadata)`);
    }
    if (s.quality_pass_count === 0) {
      missingDataSet.add(`${s.group_id}: cost_per_successful_task_usd undefined (0 successful runs)`);
    }
  }

  for (const r of runs) {
    for (const w of r.warnings) {
      warningSet.add(redactSensitiveText(w));
    }
  }

  const limitations = [
    OFFLINE_NOTICE,
    evaluationKind ? `Success refers only to offline ${evaluationKind} checks.` :
      "Synthetic fixture runs replay predefined outputs and usage payloads to verify benchmark infrastructure.",
    "Static instruction footprint (~4 chars/token) is an estimate and is not equal to provider billing tokenization.",
    ...(experiment.repetitions === 1
      ? ["Single repetition per task/group: standard deviation and p90 require sample_count >= 2."]
      : ["Deterministic fixture repetitions do not constitute independent stochastic live-agent trials."]),
  ];

  const reportCandidate = {
    schema_version: "benchmark.report.v1" as const,
    report_id: `${experiment.experiment_id}-${crypto.randomUUID().slice(0, 8)}`,
    generated_at: new Date().toISOString(),
    experiment_id: experiment.experiment_id,
    experiment_name: experiment.name,
    execution_mode: experiment.execution_mode,
    data_origin: "synthetic_fixture" as const,
    notice: OFFLINE_NOTICE,
    dataset_revisions: tasks.map((t) => ({
      task_id: t.task.task_id,
      revision: t.task.revision,
      fixture_hash: t.fixtureHash,
    })),
    config_fingerprint: configFingerprint,
    environment: {
      os: `${os.platform()} ${os.release()}`,
      arch: os.arch(),
      node_version: process.version,
      repo_revision: runs[0]?.repo_revision ?? "local-workspace",
    },
    groups: experiment.groups,
    runs,
    group_summaries: groupSummaries,
    comparisons,
    missing_data: Array.from(missingDataSet).sort(),
    warnings: Array.from(warningSet).sort(),
    reproduction_commands: reproductionCommands,
    limitations,
  };

  return BenchmarkReportSchema.parse(reportCandidate);
}

function fmtNum(val: number | null, digits = 1): string {
  if (val === null) return "N/A";
  return Number.isInteger(val) ? String(val) : val.toFixed(digits);
}

function fmtDelta(d: typeof DeltaComparisonSchema._type): string {
  if (d.status === "unavailable" || d.absolute_delta === null) return "N/A";
  const sign = d.absolute_delta >= 0 ? "+" : "";
  if (d.status === "undefined_zero_baseline" || d.percent_delta === null) {
    return `${sign}${fmtNum(d.absolute_delta)} (undefined %; zero baseline)`;
  }
  return `${sign}${fmtNum(d.absolute_delta)} (${sign}${d.percent_delta.toFixed(1)}%)`;
}

export function renderReportMarkdown(report: BenchmarkReport): string {
  const lines: string[] = [];

  lines.push(`# TokenWise Benchmark Report — ${report.experiment_name}`);
  lines.push("");
  lines.push(`> **${report.notice}**`);
  lines.push("");
  lines.push("## Metadata");
  lines.push("");
  lines.push("| Field | Value |");
  lines.push("|---|---|");
  lines.push(`| Report ID | \`${report.report_id}\` |`);
  lines.push(`| Experiment ID | \`${report.experiment_id}\` |`);
  lines.push(`| Execution Mode | \`${report.execution_mode}\` |`);
  lines.push(`| Data Origin | \`${report.data_origin}\` |`);
  lines.push(`| Config Fingerprint | \`${report.config_fingerprint}\` |`);
  lines.push(`| Environment | \`${report.environment.os}\` (${report.environment.arch}), Node \`${report.environment.node_version}\` |`);
  lines.push(`| Repo Revision | \`${report.environment.repo_revision}\` |`);
  lines.push(`| Generated At | \`${report.generated_at}\` |`);
  lines.push("");

  lines.push("## Dataset & Fixture Revisions");
  lines.push("");
  lines.push("| Task ID | Revision | Fixture SHA-256 |");
  lines.push("|---|---|---|");
  for (const ds of report.dataset_revisions) {
    lines.push(`| \`${ds.task_id}\` | \`${ds.revision}\` | \`${ds.fixture_hash.slice(0, 16)}\` |`);
  }
  lines.push("");

  lines.push("## Group Summaries");
  lines.push("");
  lines.push(
    "| Group | Runs | Quality Pass | Success Rate | Mean Input | Mean Output | Mean Effective Total | Mean Overhead | Mean Tool Calls | Cost / Success (USD) | Provenance |"
  );
  lines.push("|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|");
  for (const gs of report.group_summaries) {
    const rate = gs.task_success_rate === null ? "N/A" : `${(gs.task_success_rate * 100).toFixed(1)}%`;
    const cps = gs.cost_per_successful_task_usd === null ? "undefined" : `$${gs.cost_per_successful_task_usd.toFixed(6)}`;
    lines.push(
      `| ${gs.label} (\`${gs.group_id}\`) | ${gs.total_runs} | ${gs.quality_pass_count} | ${rate} | ${fmtNum(gs.input_tokens.mean)} | ${fmtNum(gs.output_tokens.mean)} | ${fmtNum(gs.total_tokens.mean)} | ${fmtNum(gs.instruction_overhead_tokens.mean)} | ${fmtNum(gs.tool_calls.mean)} | ${cps} | \`${gs.total_tokens.provenance_summary}\` |`
    );
  }
  lines.push("");

  if (report.comparisons.length > 0) {
    lines.push("## Paired Comparisons vs. Baseline");
    lines.push("");
    for (const cmp of report.comparisons) {
      lines.push(`### \`${cmp.target_group_id}\` vs \`${cmp.baseline_group_id}\``);
      lines.push("");
      lines.push(`- **Paired tasks:** ${cmp.paired_task_count}`);
      lines.push(`- **Total effective tokens delta:** ${fmtDelta(cmp.total_tokens_delta)}`);
      lines.push(`- **Input tokens delta:** ${fmtDelta(cmp.input_tokens_delta)}`);
      lines.push(`- **Output tokens delta:** ${fmtDelta(cmp.output_tokens_delta)}`);
      lines.push(`- **Tool calls delta:** ${fmtDelta(cmp.tool_calls_delta)}`);
      lines.push(
        `- **Success rate delta:** ${cmp.success_rate_delta_pp === null ? "N/A" : `${cmp.success_rate_delta_pp >= 0 ? "+" : ""}${cmp.success_rate_delta_pp} pp`}`
      );
      lines.push(`- **Break-even verdict:** \`${cmp.net_overhead_break_even.verdict}\` — ${cmp.net_overhead_break_even.notes}`);
      lines.push("");
      lines.push("| Task ID | Baseline Tokens | Target Tokens | Delta | Baseline Quality | Target Quality |");
      lines.push("|---|---:|---:|---|---|---|");
      for (const pt of cmp.paired_tasks) {
        lines.push(
          `| \`${pt.task_id}\` | ${fmtNum(pt.baseline_total_tokens)} | ${fmtNum(pt.target_total_tokens)} | ${fmtDelta(pt.token_delta)} | ${pt.baseline_quality ?? "N/A"} | ${pt.target_quality ?? "N/A"} |`
        );
      }
      lines.push("");
    }
  }

  lines.push("## Run Outcomes");
  lines.push("");
  lines.push("| Run ID | Task | Group | Status | Quality | Total Tokens | Overhead (est.) | Functional Digest |");
  lines.push("|---|---|---|---|---|---:|---:|---|");
  for (const r of report.runs) {
    lines.push(
      `| \`${r.run_id}\` | \`${r.task_id}\` | \`${r.group_id}\` | \`${r.status}\` | \`${r.quality.status}\` | ${fmtNum(r.usage?.total_tokens.value ?? null)} | ${fmtNum(r.instruction_overhead.estimated_instruction_tokens.value)} | \`${r.reproducibility.functional_digest}\` |`
    );
  }
  lines.push("");

  if (report.missing_data.length > 0) {
    lines.push("## Missing Data");
    lines.push("");
    for (const m of report.missing_data) {
      lines.push(`- ${m}`);
    }
    lines.push("");
  }

  if (report.warnings.length > 0) {
    lines.push("## Warnings");
    lines.push("");
    for (const w of report.warnings) {
      lines.push(`- ${w}`);
    }
    lines.push("");
  }

  lines.push("## Limitations");
  lines.push("");
  for (const lim of report.limitations) {
    lines.push(`- ${lim}`);
  }
  lines.push("");

  if (report.reproduction_commands.length > 0) {
    lines.push("## Reproduction Commands");
    lines.push("");
    lines.push("```bash");
    for (const cmd of report.reproduction_commands) {
      lines.push(cmd);
    }
    lines.push("```");
    lines.push("");
  }

  return lines.join("\n");
}
