import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { cleanupIsolatedWorkspace, createIsolatedWorkspace } from "../security/guards.js";
import { ControlledRuntime } from "./controlled.js";
import { ReferenceRuntime, snapshotVersion } from "./runtime.js";

const modes = ["direct", "observe", "conservative", "balanced"] as const;
const workloads = ["cold_read", "unchanged_read", "modified_read", "json_transform", "failed_strategy", "mixed_reads"] as const;
const config = { schema_version: "policy.config.v1" } as const;

function summarize(values: number[]) {
  if (!values.length) return null;
  const sorted = values.toSorted((a,b) => a-b);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const mid = Math.floor(values.length / 2);
  return { n: values.length, mean, median: values.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2,
    min: sorted[0]!, max: sorted.at(-1)!, p95: sorted[Math.ceil(values.length * 0.95) - 1]!,
    sd: Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length) };
}

export async function qualify(repetitions = 30, warmup = 4) {
  if (!Number.isInteger(repetitions) || repetitions < 1 || repetitions > 100 ||
      !Number.isInteger(warmup) || warmup < 0 || warmup > 20) throw new Error("Invalid benchmark iteration count");
  const root = createIsolatedWorkspace();
  const resource = "fixture.json";
  const file = path.join(root, resource);
  const output = [{ severity: "data", text: "result-1" }, { severity: "debug", text: "fixture diagnostics" },
    { severity: "warning", text: "retain warning" }, { severity: "error", text: "retain error" }] as const;
  const required = [output[0], output[2], output[3]];
  const report = [];
  try {
    for (const workload of workloads) {
      const create = (mode: typeof modes[number]) => new ControlledRuntime(root, (_op,r) => r === resource,
        { ...config, mode: mode === "direct" ? "observe" : mode }, undefined,
        workload === "failed_strategy" ? () => [] : undefined);
      const runtimes = modes.map(create);
      const samples = modes.map(() => [] as Array<{
        elapsed: number; executor_ms?: number; policy_cache_ms?: number; fallback_ms?: number;
        outcome: string; decision: string | null; operation: string | null; bytes: number;
      }>);
      let priorText: string | undefined;
      for (let iteration = 0; iteration < repetitions + warmup; iteration++) {
        const version = workload === "modified_read" ? iteration : workload === "mixed_reads" ? Math.floor(iteration / 3) : 0;
        const text = workload === "json_transform"
          ? JSON.stringify(Array.from({ length: 25 }, (_, id) => ({ id, label: "fixture" })), null, 2)
          : JSON.stringify({ version });
        if (priorText !== text) {
          fs.writeFileSync(file, text);
          priorText = text;
        }
        for (let offset = 0; offset < modes.length; offset++) {
          const index = (iteration + offset) % modes.length;
          const mode = modes[index]!;
          const runtime = workload === "cold_read" ? create(mode) : runtimes[index]!;
          const request = { schema_version: "runtime.controlled.v1" as const, resource,
            operation: workload === "json_transform" ? "read_json" as const : "read_text" as const,
            benefit_tokens: 5, overhead_tokens: 1 };
          const timing = {};
          const start = performance.now();
          const result = mode === "direct" ? null : await runtime.execute(request, undefined, timing);
          const returned = result?.output ?? await runtime.executeDirect(request);
          const elapsed = performance.now() - start;
          const expected = workload === "json_transform" ? JSON.stringify(JSON.parse(text)) : text;
          if (JSON.stringify(returned) !== JSON.stringify([{ severity: "data", text: expected }])) {
            throw new Error("Controlled output failed independent validation");
          }
          if (iteration >= warmup) samples[index]!.push({ elapsed, ...timing, outcome: result?.outcome ?? "direct",
            decision: result?.decision_id ?? null, operation: result?.operation_id ?? null, bytes: Buffer.byteLength(expected) });
        }
      }
      const direct = summarize(samples[0]!.map(sample => sample.elapsed))!;
      for (const [index, mode] of modes.entries()) {
        const rows = samples[index]!;
        const elapsed = summarize(rows.map(sample => sample.elapsed))!;
        report.push({ workload, mode, correctness: "passed", elapsed_ms: elapsed,
          net_median_ms: direct.median - elapsed.median, verified_reads: rows.length,
          reuse: rows.filter(r => r.outcome === "reused" || r.outcome === "restored").length,
          fallback: rows.filter(r => r.outcome === "restored").length,
          changed_fixture_inputs: rows.length > 0 && workload === "modified_read" ? rows.length : null,
          output_bytes: rows.reduce((sum, row) => sum + row.bytes, 0),
          executor_ms: summarize(rows.flatMap(r => r.executor_ms === undefined ? [] : [r.executor_ms])),
          policy_cache_ms: summarize(rows.flatMap(r => r.policy_cache_ms === undefined ? [] : [r.policy_cache_ms])),
          fallback_ms: summarize(rows.flatMap(r => r.fallback_ms === undefined ? [] : [r.fallback_ms])),
          operation_refs: rows.flatMap(r => r.operation ? [{ operation_id: r.operation, decision_id: r.decision }] : []),
        });
      }
    }
    const runtime = new ReferenceRuntime({ ...config, mode: "balanced" });
    const operation = { schema_version: "runtime.operation.v1" as const, tool: "fixture.snapshot", resource: "fixture",
      version: snapshotVersion([...output]), allow_filter: true, benefit_tokens: 5, overhead_tokens: 1 };
    const filtered = runtime.execute(operation, [...output]);
    const bypass = runtime.execute({ ...operation, tool: "unsupported" }, [...output]);
    if (JSON.stringify(filtered.output) !== JSON.stringify(required) || bypass.decision.action !== "bypass" ||
        JSON.stringify(bypass.output) !== JSON.stringify(output)) throw new Error("Filtering or bypass invariant failed");
    return { schema_version: "runtime.qualification.v1", origin: "real_local",
      environment: { node: process.version, platform: os.platform(), release: os.release(), cpu: os.cpus()[0]?.model ?? null },
      repetitions, warmup, ordering: "rotating mode order", model_usage: null, report,
      filtering: { input_bytes: Buffer.byteLength(JSON.stringify(output)),
        output_bytes: Buffer.byteLength(JSON.stringify(filtered.output)), correctness: "passed" },
      unsupported_bypass: "passed",
    };
  } finally { cleanupIsolatedWorkspace(root); }
}
