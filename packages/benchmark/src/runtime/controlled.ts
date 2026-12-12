import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { z } from "zod";
import { assertNoPrototypePollution, resolveSafeSubpath } from "../security/guards.js";
import { Output, PolicyConfig, ReferenceRuntime, referenceTool, snapshotVersion } from "./runtime.js";

export const ControlledRequest = z.object({
  schema_version: z.literal("runtime.controlled.v1"),
  operation: z.enum(["read_text", "read_json"]),
  resource: z.string().min(1).max(220),
  timeout_ms: z.number().int().positive().max(30_000).default(3000),
  benefit_tokens: z.number().int().nonnegative().max(1_000_000).optional(),
  overhead_tokens: z.number().int().nonnegative().max(1_000_000).optional(),
}).strict();
type Request = z.infer<typeof ControlledRequest>;
type Records = z.infer<typeof Output>;
type Executor = (request: Request, read: () => Promise<string>, signal: AbortSignal) => Promise<Records>;
type Strategy = (output: Records) => unknown;
const MAX_BYTES = 4096;
const MAX_ACTIVE_OPERATIONS = 32;

const executeRead: Executor = async (request, read) => {
  const text = await read();
  if (request.operation === "read_json") {
    const data: unknown = JSON.parse(text);
    assertNoPrototypePollution(data);
    return [{ severity: "data", text: JSON.stringify(data) }];
  }
  return [{ severity: "data", text }];
};

export class ControlledRuntime {
  private readonly runtime: ReferenceRuntime;
  private active = 0;
  private operations = 0;
  private elapsed = 0;
  private failed = 0;
  private readonly failures = new Map<string, number>();
  private readonly history: Array<{ operation_id: string; decision_id: string; outcome: string; elapsed_ms: number }> = [];

  constructor(
    private readonly root: string,
    private readonly authorize: (operation: Request["operation"], resource: string) => boolean,
    config: z.input<typeof PolicyConfig>,
    private readonly executor: Executor = executeRead,
    private readonly strategy?: Strategy,
  ) {
    this.root = path.resolve(root);
    this.runtime = new ReferenceRuntime(config);
  }

  private prepare(input: z.input<typeof ControlledRequest>, callerSignal?: AbortSignal) {
    const request = ControlledRequest.parse(input);
    const signal = AbortSignal.any([AbortSignal.timeout(request.timeout_ms), ...(callerSignal ? [callerSignal] : [])]);
    const check = () => {
      signal.throwIfAborted();
      if (!this.authorize(request.operation, request.resource)) throw new Error("Controlled operation denied");
      return resolveSafeSubpath(this.root, request.resource);
    };
    const read = async () => {
      const file = check();
      const before = await fs.lstat(file, { bigint: true });
      if (!before.isFile() || before.size > BigInt(MAX_BYTES)) throw new Error("Expected regular file of at most 4096 bytes");
      const handle = await fs.open(file, "r");
      try {
        const matches = (entry: typeof before) => entry.dev === before.dev && entry.ino === before.ino &&
          entry.size === before.size && entry.mtimeNs === before.mtimeNs && entry.ctimeNs === before.ctimeNs;
        if (!matches(await handle.stat({ bigint: true })) || check() !== file) throw new Error("Resource changed before read");
        const bytes = Buffer.alloc(MAX_BYTES + 1);
        let offset = 0;
        while (offset < bytes.length) {
          signal.throwIfAborted();
          const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset, offset);
          if (!bytesRead) break;
          offset += bytesRead;
        }
        if (offset > MAX_BYTES || BigInt(offset) !== before.size ||
            !matches(await handle.stat({ bigint: true })) || check() !== file ||
            !matches(await fs.lstat(file, { bigint: true }))) throw new Error("Resource changed during read");
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(0, offset));
      } finally {
        await handle.close();
      }
    };
    return { request, signal, check, read };
  }

  private beginOperation() {
    if (this.active >= MAX_ACTIVE_OPERATIONS) throw new Error("Controlled operation concurrency limit reached");
    this.active++;
  }

  async executeDirect(input: z.input<typeof ControlledRequest>, callerSignal?: AbortSignal) {
    const { request, signal, check, read } = this.prepare(input, callerSignal);
    check();
    this.beginOperation();
    try {
      const output = Output.parse(await this.executor(request, read, signal));
      check();
      check();
      return output;
    } finally {
      this.active--;
    }
  }

  async execute(input: z.input<typeof ControlledRequest>, callerSignal?: AbortSignal, timing?: {
    executor_ms?: number; policy_cache_ms?: number; fallback_ms?: number;
  }) {
    const { request, signal, check, read } = this.prepare(input, callerSignal);
    const start = performance.now();
    const key = JSON.stringify([request.operation, request.resource]);
    check();
    const operation_id = randomUUID();
    this.beginOperation();
    this.operations++;
    try {
      let segment = timing ? performance.now() : 0;
      const original = Output.parse(await this.executor(request, read, signal));
      if (timing) timing.executor_ms = performance.now() - segment;
      check();
      const previousFailures = this.failures.get(key) ?? 0;
      if (timing) segment = performance.now();
      const snapshot = this.runtime.execute({
        schema_version: "runtime.operation.v1", tool: referenceTool,
        resource: snapshotVersion([{ severity: "data", text: key }]),
        version: snapshotVersion(original),
        ...(request.benefit_tokens === undefined ? {} : { benefit_tokens: request.benefit_tokens }),
        ...(request.overhead_tokens === undefined ? {} : { overhead_tokens: request.overhead_tokens }),
      }, original, previousFailures);
      if (timing) timing.policy_cache_ms = performance.now() - segment;
      let outcome: string = snapshot.event.outcome;
      let output = snapshot.output;
      let fallback_reason: string | null = null;
      if (timing) segment = performance.now();
      if (snapshot.event.outcome === "reused" && this.strategy) {
        try {
          const candidate = Output.parse(this.strategy(structuredClone(output)));
          if (JSON.stringify(candidate) !== JSON.stringify(original)) throw new Error("Result mismatch");
          output = candidate;
        } catch {
          output = original;
          outcome = "restored";
          fallback_reason = "Cached result failed strategy validation";
        }
      }
      if (timing && outcome === "restored") timing.fallback_ms = performance.now() - segment;
      check();
      const observation = { operation_id, prior_failures: previousFailures, decision_id: snapshot.decision.id, outcome, elapsed_ms: performance.now() - start };
      if (this.history.length >= 128) this.history.shift();
      this.history.push(observation);
      this.failures.delete(key);
      return { ...observation, decision: snapshot.decision, output, fallback_reason };
    } catch (error) {
      this.failed++;
      if (this.failures.size >= 128 && !this.failures.has(key)) this.failures.delete(this.failures.keys().next().value!);
      this.failures.set(key, Math.min(1000, (this.failures.get(key) ?? 0) + 1));
      throw error;
    } finally {
      this.active--;
      this.elapsed += performance.now() - start;
    }
  }

  budgetStatus() {
    return { ...this.runtime.budgetStatus(), tool_operations: this.operations,
      failed_operations: this.failed, operation_duration_sum_ms: this.elapsed };
  }

  explain(decisionId: string) {
    return this.history.filter(entry => entry.decision_id === decisionId).map(entry => ({ ...entry }));
  }
}
