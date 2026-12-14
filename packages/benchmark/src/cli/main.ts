#!/usr/bin/env node
import { runAdaptiveFixtures } from "../runners/adaptiveFixtures.js";
import { runQualityFixtures } from "../runners/qualityFixtures.js";
import { runContextCorpus } from "../runners/contextCorpus.js";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadTaskRegistry, selectTasksFromRegistry } from "../registry/taskRegistry.js";
import { buildBenchmarkReport, renderReportMarkdown } from "../reporters/reportGenerator.js";
import { runOfflineExperiment, UnsupportedExecutionModeError } from "../runners/fixtureRunner.js";
import {
  BenchmarkExperimentSchema,
  BenchmarkReport,
  BenchmarkReportSchema,
} from "../schemas/benchmark.js";
import { readJsonFileSafely, resolveSafeSubpath } from "../security/guards.js";
import { compareGroups } from "../statistics/aggregator.js";

function parseArgs(argv: string[]): { cmd: string | undefined; flags: Record<string, string | boolean>; positionals: string[] } {
  const [cmd, ...rest] = argv;
  const flags: Record<string, string | boolean> = Object.create(null);
  const positionals: string[] = [];

  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i]!;
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = rest[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positionals.push(arg);
    }
  }

  return { cmd, flags, positionals };
}

function findRepoRoot(startDir: string): string {
  let cursor = path.resolve(startDir);
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(path.join(cursor, "SKILL.md")) && fs.existsSync(path.join(cursor, "benchmarks"))) {
      return cursor;
    }
    const parent = path.dirname(cursor);
    if (parent === cursor) break;
    cursor = parent;
  }
  return path.resolve(startDir);
}

function getRepoRevision(repoRoot: string): string {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], {
      cwd: repoRoot,
      shell: false,
      timeout: 2000,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString("utf8")
      .trim();
  } catch {
    return "local-workspace";
  }
}

function printHelp(): void {
  console.log(`TokenWise Benchmark CLI (Phase 1 — Offline Fixture Infrastructure)

Usage:
  tokenwise benchmark context [--json]
  tokenwise benchmark quality [--json]
  tokenwise benchmark adaptive [--json]
  tokenwise benchmark list [--json]
  tokenwise benchmark validate [--experiment <relpath>] [--json]
  tokenwise benchmark run --mode fixture [--task <task-id>] [--experiment <relpath>] [--out-dir <dir>] [--json]
  tokenwise benchmark compare --report <relpath> [--json]
  tokenwise benchmark report --report <relpath> [--out <relpath>]

Notes:
  - Default and only implemented execution mode in Phase 1 is 'fixture' ('offline_fixture').
  - Live model execution is disabled and returns an explicit unsupported-mode error.`);
}

function normalizeModeFlag(rawMode: string | boolean | undefined): "offline_fixture" | "live_model" {
  if (rawMode === undefined || rawMode === true || rawMode === "fixture" || rawMode === "offline_fixture") {
    return "offline_fixture";
  }
  if (rawMode === "live" || rawMode === "live_model") {
    return "live_model";
  }
  throw new UnsupportedExecutionModeError(
    `Unknown execution mode '${String(rawMode)}'. Supported Phase 1 mode: 'fixture' ('offline_fixture').`
  );
}

export async function runCli(argv: string[], cwd: string = process.cwd()): Promise<number> {
  const { cmd, flags, positionals } = parseArgs(argv);
  if (!cmd || cmd === "-h" || cmd === "--help" || flags.help) {
    printHelp();
    return 0;
  }

  const commandFlags: Record<string, string[]> = {
    adaptive: ["json"], quality: ["json"], context: ["json"], list: ["json"], validate: ["experiment", "json"], run: ["mode", "task", "experiment", "out-dir", "json"],
    compare: ["report", "json"], report: ["report", "out"],
  };
  for (const [flag, value] of Object.entries(flags)) {
    if (![...(Object.hasOwn(commandFlags, cmd) ? commandFlags[cmd]! : []), "root"].includes(flag) ||
        (flag === "json" ? value !== true : typeof value !== "string")) {
      throw new Error(`Invalid option --${flag} for benchmark ${cmd}`);
    }
  }
  if (positionals.length > ((cmd === "compare" || cmd === "report") && !flags.report ? 1 : 0)) {
    throw new Error("Unexpected benchmark argument");
  }

  const repoRoot = findRepoRoot(typeof flags.root === "string" ? flags.root : cwd);
  const defaultExpRel = "benchmarks/experiments/offline-baseline-vs-lite-and-full.json";

  if (cmd === "adaptive") {
    console.log(JSON.stringify(runAdaptiveFixtures(repoRoot), null, 2));
    return 0;
  }

  if (cmd === "quality") {
    console.log(JSON.stringify(runQualityFixtures(), null, 2));
    return 0;
  }

  if (cmd === "context") {
    console.log(JSON.stringify(runContextCorpus(repoRoot), null, 2));
    return 0;
  }

  if (cmd === "list") {
    const registry = loadTaskRegistry(repoRoot);
    const list = Array.from(registry.values()).map((entry) => ({
      task_id: entry.task.task_id,
      name: entry.task.name,
      category: entry.task.category,
      complexity: entry.task.complexity,
      risk_level: entry.task.risk_level,
      control_task: entry.task.control_task,
      revision: entry.task.revision,
      fixture_hash: entry.fixtureHash.slice(0, 16),
      validators: entry.task.validators.map((v) => v.type),
    }));

    if (flags.json) {
      console.log(JSON.stringify({ tasks: list }, null, 2));
    } else {
      console.log(`\nDiscovered ${list.length} benchmark tasks:\n`);
      for (const t of list) {
        console.log(
          `  ${t.task_id.padEnd(14)} [${t.complexity}/${t.risk_level}] ${t.name} (validators: ${t.validators.join(", ")})`
        );
      }
      console.log("");
    }
    return 0;
  }

  if (cmd === "validate") {
    const registry = loadTaskRegistry(repoRoot);
    const expRel = typeof flags.experiment === "string" ? flags.experiment : defaultExpRel;
    const rawExp = readJsonFileSafely(repoRoot, expRel);
    const experiment = BenchmarkExperimentSchema.parse(rawExp);

    selectTasksFromRegistry(registry, experiment.task_ids);
    const payload = {
      valid: true,
      tasks_validated: registry.size,
      experiment_id: experiment.experiment_id,
      execution_mode: experiment.execution_mode,
      groups: experiment.groups.map((g) => g.group_id),
    };

    if (flags.json) {
      console.log(JSON.stringify(payload, null, 2));
    } else {
      console.log(
        `[PASS] Validated ${registry.size} benchmark tasks and experiment '${experiment.experiment_id}' (${experiment.execution_mode}).`
      );
    }
    return 0;
  }

  if (cmd === "run") {
    const mode = normalizeModeFlag(flags.mode);
    if (mode !== "offline_fixture") {
      throw new UnsupportedExecutionModeError(
        "Live model execution ('--mode live') is not implemented or authorized in Phase 1."
      );
    }

    const expRel = typeof flags.experiment === "string" ? flags.experiment : defaultExpRel;
    const rawExp = readJsonFileSafely(repoRoot, expRel);
    const experiment = BenchmarkExperimentSchema.parse(rawExp);
    const taskOverride = typeof flags.task === "string" ? [flags.task] : undefined;

    const result = await runOfflineExperiment({
      repoRoot,
      experiment,
      ...(taskOverride ? { taskIdsOverride: taskOverride } : {}),
      repoRevision: getRepoRevision(repoRoot),
    });

    const repro = [
      `node tools/tokenwise.mjs benchmark run --mode fixture --experiment ${expRel}${
        taskOverride ? ` --task ${taskOverride[0]}` : ""
      }`,
    ];
    const report = buildBenchmarkReport(result, repro);

    const outDirRel = typeof flags["out-dir"] === "string" ? flags["out-dir"] : experiment.output_dir;
    const outDirAbs = resolveSafeSubpath(repoRoot, outDirRel);
    fs.mkdirSync(outDirAbs, { recursive: true });

    const baseName = taskOverride
      ? `${experiment.experiment_id}-${taskOverride[0]}.offline`
      : `${experiment.experiment_id}.offline`;
    const jsonRel = path.join(outDirRel, `${baseName}.report.json`);
    const mdRel = path.join(outDirRel, `${baseName}.report.md`);
    const jsonAbs = resolveSafeSubpath(repoRoot, jsonRel);
    const mdAbs = resolveSafeSubpath(repoRoot, mdRel);

    fs.writeFileSync(jsonAbs, `${JSON.stringify(report, null, 2)}\n`, "utf8");
    fs.writeFileSync(mdAbs, `${renderReportMarkdown(report)}\n`, "utf8");

    if (flags.json) {
      console.log(
        JSON.stringify(
          {
            report_id: report.report_id,
            notice: report.notice,
            json_report: jsonRel.replace(/\\/g, "/"),
            markdown_report: mdRel.replace(/\\/g, "/"),
            runs: report.runs.length,
            group_summaries: report.group_summaries,
          },
          null,
          2
        )
      );
    } else {
      console.log(`\n${report.notice}`);
      console.log(`Executed ${report.runs.length} offline fixture runs.`);
      console.log(`JSON report:     ${jsonRel.replace(/\\/g, "/")}`);
      console.log(`Markdown report: ${mdRel.replace(/\\/g, "/")}\n`);
    }
    return 0;
  }

  if (cmd === "compare") {
    const reportRel = typeof flags.report === "string" ? flags.report : positionals[0];
    if (!reportRel) {
      console.error("Error: --report <path-to-report.json> is required.");
      return 1;
    }
    const raw = readJsonFileSafely(repoRoot, reportRel);
    const report: BenchmarkReport = BenchmarkReportSchema.parse(raw);

    const baselineSummary =
      report.group_summaries.find((g) => g.group_id === "baseline") ?? report.group_summaries[0];
    if (!baselineSummary) {
      console.error("Error: Report contains no group summaries.");
      return 1;
    }

    const comparisons = report.group_summaries
      .filter((s) => s.group_id !== baselineSummary.group_id)
      .map((s) => compareGroups(baselineSummary, s, report.runs));

    if (flags.json) {
      console.log(JSON.stringify({ notice: report.notice, comparisons }, null, 2));
    } else {
      console.log(`\n${report.notice}\n`);
      for (const cmp of comparisons) {
        console.log(
          `${cmp.target_group_id} vs ${cmp.baseline_group_id}: ` +
            `tokens delta=${cmp.total_tokens_delta.absolute_delta ?? "N/A"} ` +
            `(${cmp.total_tokens_delta.percent_delta ?? "N/A"}%), ` +
            `break-even=${cmp.net_overhead_break_even.verdict}`
        );
      }
      console.log("");
    }
    return 0;
  }

  if (cmd === "report") {
    const reportRel = typeof flags.report === "string" ? flags.report : positionals[0];
    if (!reportRel) {
      console.error("Error: --report <path-to-report.json> is required.");
      return 1;
    }
    const raw = readJsonFileSafely(repoRoot, reportRel);
    const report = BenchmarkReportSchema.parse(raw);
    const md = renderReportMarkdown(report);

    if (typeof flags.out === "string") {
      const outAbs = resolveSafeSubpath(repoRoot, flags.out);
      fs.mkdirSync(path.dirname(outAbs), { recursive: true });
      fs.writeFileSync(outAbs, `${md}\n`, "utf8");
      console.log(`Wrote Markdown report -> ${flags.out}`);
    } else {
      process.stdout.write(`${md}\n`);
    }
    return 0;
  }

  console.error(`Unknown benchmark subcommand: ${cmd}`);
  printHelp();
  return 1;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  runCli(process.argv.slice(2))
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error(`Benchmark error: ${err instanceof Error ? err.message : String(err)}`);
      process.exit(1);
    });
}
