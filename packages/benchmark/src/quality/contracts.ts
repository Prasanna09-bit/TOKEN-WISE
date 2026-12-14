import { z } from "zod";
import { evaluateQualityValidators } from "../validators/qualityValidators.js";

export const TaskContract = z.object({
  schema_version: z.literal("quality.contract.v1"),
  id: z.string().regex(/^[a-z0-9][a-z0-9_-]{0,63}$/),
  query: z.string().min(1).max(512),
  selector: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("json_field"), key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,63}$/) }).strict(),
    z.object({ kind: z.literal("source_line"), prefix: z.string().min(1).max(120) }).strict(),
  ]),
  budget_bytes: z.number().int().min(1).max(65536),
  recovery_bytes: z.number().int().min(0).max(65536).default(0),
  max_attempts: z.number().int().min(1).max(3).default(1),
  timeout_ms: z.number().int().min(1).max(15000).default(3000),
}).strict();

export const TaskOutput = z.object({ value: z.union([z.string().max(4096), z.number().finite(), z.boolean()]) }).strict();
type Contract = z.infer<typeof TaskContract>;
export type Validation = {
  validator_id: string; version: 1; dimension: "expected_output";
  status: "passed" | "failed" | "unavailable" | "inconclusive";
  failure: "incorrect_value" | "invalid_structure" | "missing_context" | "ambiguous_context" | null;
  duration_ms: number;
};

export function executeDeterministic(selector: Contract["selector"], sources: readonly string[]) {
  const values: Array<z.infer<typeof TaskOutput>["value"]> = [];
  for (const source of sources) {
    if (selector.kind === "source_line") {
      for (const line of source.split(/\r?\n/)) {
        const candidate = line.trim();
        if (candidate.startsWith(selector.prefix)) values.push(candidate);
      }
    } else {
      try {
        const object = JSON.parse(source);
        if (object && typeof object === "object" && !Array.isArray(object) && Object.hasOwn(object, selector.key)) {
          const parsed = TaskOutput.safeParse({ value: object[selector.key] });
          if (parsed.success) values.push(parsed.data.value);
        }
      } catch { /* A source snippet may not be a complete JSON object. */ }
    }
  }
  const distinct = [...new Set(values)];
  return distinct.length === 1 ? { output: { value: distinct[0]! }, ambiguity: false }
    : { output: null, ambiguity: distinct.length > 1 };
}

export function verifyOutput(root: string, result: unknown, expected: unknown, ambiguity = false): Validation {
  const start = performance.now();
  const finish = (status: Validation["status"], failure: Validation["failure"]): Validation => ({
    validator_id: "independent-exact-output", version: 1, dimension: "expected_output",
    status, failure, duration_ms: performance.now() - start,
  });
  if (expected === undefined) return finish("unavailable", null);
  if (result === null) return finish("inconclusive", ambiguity ? "ambiguous_context" : "missing_context");
  if (!TaskOutput.safeParse(result).success) return finish("failed", "invalid_structure");
  const oracle = TaskOutput.parse(expected);
  const evaluated = evaluateQualityValidators([
    { id: "exact-value", type: "exact_output", criticality: "critical", expected: JSON.stringify(oracle), trim: false },
  ], { workspaceDir: root, outputText: JSON.stringify(result), exitCode: 0, satisfiedCriteriaIds: [], maxOutputBytes: 8192 });
  return evaluated.critical_passed ? finish("passed", null) : finish("failed", "incorrect_value");
}
