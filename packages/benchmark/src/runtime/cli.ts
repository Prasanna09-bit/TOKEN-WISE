import { qualify } from "./qualification.js";
import { runAccountingBenchmark } from "../reporters/accounting.js";
import { ControlledRequest, ControlledRuntime } from "./controlled.js";
import { z } from "zod";
import { readJsonFileSafely } from "../security/guards.js";
import { evaluate, Operation, Output, PolicyConfig, ReferenceRuntime, snapshotVersion, toTelemetry } from "./runtime.js";

const experiment = z.object({
  schema_version: z.literal("runtime.experiment.v1"),
  config: PolicyConfig,
  cases: z.array(z.object({
    operation: Operation,
    output: Output,
    repetitions: z.number().int().min(1).max(10),
  }).strict()).min(1).max(50),
}).strict();

export async function runRuntime(args: string[], root: string) {
  const [command, arg, ...rest] = args;
  if (!command || command === "--help") {
    console.log("Usage: tokenwise runtime doctor | config show | config validate FILE | evaluate FILE | simulate FILE | benchmark-read FILE | accounting | qualify");
    return;
  }
  if (command === "qualify" && args.length === 1) {
    console.log(JSON.stringify(await qualify(), null, 2));
    return;
  }
  if (command === "accounting" && args.length === 1) {
    console.log(JSON.stringify(await runAccountingBenchmark(root), null, 2));
    return;
  }
  if (command === "doctor" && args.length === 1) {
    console.log("Controlled offline snapshot adapter. Default mode is observe. Native interception is unavailable.");
    return;
  }
  if (command === "config" && arg === "show" && !rest.length) {
    console.log(JSON.stringify(PolicyConfig.parse({ schema_version: "policy.config.v1" }), null, 2));
    return;
  }
  if (command === "config" && arg === "validate" && rest.length === 1) {
    console.log(JSON.stringify(PolicyConfig.parse(readJsonFileSafely(root, rest[0]!)), null, 2));
    return;
  }
  if (command === "evaluate" && arg && !rest.length) {
    const operation = Operation.parse(readJsonFileSafely(root, arg));
    const decision = evaluate({
      schema_version: "policy.context.v1", operation, cache_hit: false, repeated_failures: 0,
    }, { schema_version: "policy.config.v1" });
    console.log(JSON.stringify(decision, null, 2));
    return;
  }
  if (command === "benchmark-read" && arg && !rest.length) {
    const authorization = (_operation: string, resource: string) => resource === arg;
    const measurements = [];
    for (const mode of ["observe", "conservative"] as const) {
      const runtime = new ControlledRuntime(root, authorization, { schema_version: "policy.config.v1", mode });
      const samples = [];
      for (let index = 0; index < 10; index++) {
        const result = await runtime.execute(ControlledRequest.parse({
          schema_version: "runtime.controlled.v1", operation: "read_text", resource: arg,
          benefit_tokens: 1, overhead_tokens: 0,
        }));
        samples.push({ elapsed_ms: result.elapsed_ms, outcome: result.outcome });
      }
      measurements.push({ mode, samples });
    }
    console.log(JSON.stringify({
      notice: "Local fixture I/O timings. Every sample rereads and verifies the file. No agent token measurements.",
      measurements,
    }, null, 2));
    return;
  }
  if (command === "simulate" && arg && !rest.length) {
    const input = experiment.parse(readJsonFileSafely(root, arg));
    const runtime = new ReferenceRuntime(input.config);
    const runs = input.cases.flatMap(({ operation, output, repetitions }) => {
      const controlled = { ...operation, version: operation.version ?? snapshotVersion(output) };
      return Array.from({ length: repetitions }, () => runtime.execute(controlled, output));
    });
    const date = new Date().toISOString();
    console.log(JSON.stringify({
      notice: "SYNTHETIC CONTROLLED RUNTIME EXPERIMENT. No agent or billing measurements.",
      runs: runs.map(({ decision, event, output }, index) => ({
        decision, event, output_records: output.length,
        telemetry: toTelemetry(event, "runtime-simulation", `observation-${index}`, date),
      })),
      cache: runtime.cacheStats(),
      budget: runtime.budgetStatus(),
    }, null, 2));
    return;
  }
  throw new Error("Invalid runtime command. See runtime --help");
}
