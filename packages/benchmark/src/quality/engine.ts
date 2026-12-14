import { performance } from "node:perf_hooks";
import { z } from "zod";
import { indexRepository } from "../context/index.js";
import { current, rank, recover } from "../context/retrieval.js";
import { compactPack, validateCompact } from "../context/compact.js";
import { executeDeterministic, TaskContract, verifyOutput } from "./contracts.js";

export const QualityStrategy = z.enum(["full", "lexical", "structural", "compact", "compact_recovery"]);
type Strategy = z.infer<typeof QualityStrategy>;
const size = (value: unknown) => Buffer.byteLength(JSON.stringify(value));
const words = (value: string) => new Set(value.toLowerCase().match(/[a-z0-9_$]+/g) ?? []);

export function assessQuality(root: string, raw: unknown, strategy: Strategy, expected: unknown,
  authorized: () => boolean = () => true) {
  const task = TaskContract.parse(raw);
  const start = performance.now();
  const attempts = [];
  const recovery = [];
  let stop = "inconclusive";
  let delivered = 0;
  let recoveredBytes = 0;
  function check() {
    if (!authorized()) throw new Error("Quality project authorization revoked");
    if (performance.now() - start >= task.timeout_ms) throw new Error("Quality operation deadline exceeded");
  }

  check();
  const index = indexRepository(root);
  check();
  let sources: string[] = [];
  let manifest: Array<{ id: number; reference: string; omitted: string | null }> = [];
  if (strategy === "compact" || strategy === "compact_recovery") {
    const result = compactPack(root, index, task.query, task.budget_bytes);
    if (result.status === "ok") {
      validateCompact(result.pack, { root, repository: index });
      sources = result.pack.delivered.snippets.map(snippet => snippet.text);
      delivered = result.pack.delivered_bytes;
      manifest = result.pack.manifest.entries.filter(row => row.omitted !== null);
    } else stop = "budget_conflict";
  } else {
    const terms = words(task.query);
    const candidates = strategy === "structural"
      ? rank(root, index, task.query).map(candidate => ({
        path: candidate.resource, text: current(root, index, candidate.resource).text.slice(candidate.start, candidate.end),
      }))
      : index.entries.flatMap(row => {
        check();
        const text = current(root, index, row.resource).text;
        if (strategy === "full") return [{ path: row.resource, text }];
        const lines = text.split(/\r?\n/);
        const selected = new Set<number>();
        for (const [i, line] of lines.entries()) {
          if (![...words(line)].some(word => terms.has(word))) continue;
          for (let j = Math.max(0, i - 2); j <= Math.min(lines.length - 1, i + 2); j++) {
            if (selected.size < 20) selected.add(j);
          }
        }
        return selected.size ? [{ path: row.resource, text: [...selected].sort((a,b) => a-b).map(i => lines[i]).join("\n") }] : [];
      });
    const chosen: typeof candidates = [];
    for (const row of candidates) {
      if (strategy === "full" || size([...chosen, row]) <= task.budget_bytes) chosen.push(row);
    }
    if (strategy === "full" && size(chosen) > task.budget_bytes) stop = "budget_conflict";
    else {
      sources = chosen.map(row => row.text);
      delivered = size(chosen);
    }
  }

  const initial_bytes = delivered;
  if (stop !== "budget_conflict") {
    for (let number = 1; number <= task.max_attempts; number++) {
      check();
      const result = executeDeterministic(task.selector, sources);
      const validation = verifyOutput(root, result.output, expected, result.ambiguity);
      attempts.push({ number, validation, delivered_bytes: number === 1 ? initial_bytes : size(sources) });
      stop = validation.status;
      if (validation.status !== "inconclusive" || validation.failure !== "missing_context" ||
          strategy !== "compact_recovery") break;
      if (number === task.max_attempts) { stop = "retry_limit"; break; }
      if (!manifest.length) { stop = "no_recovery_candidate"; break; }
      check();
      const action = manifest.shift()!;
      const recoveryStart = performance.now();
      const source = recover(root, index, action.reference);
      check();
      const addition = Buffer.byteLength(source.text);
      const next = [...sources, source.text];
      if (recoveredBytes + addition > task.recovery_bytes ||
          delivered + size(next) > task.budget_bytes + task.recovery_bytes) {
        stop = "recovery_budget";
        recovery.push({ action: "recover_omitted", id: action.id, trigger: validation.failure,
          bytes: 0, duration_ms: performance.now() - recoveryStart, status: "budget_rejected" });
        break;
      }
      if (sources.includes(source.text)) { stop = "repeated_context"; break; }
      sources = next;
      recoveredBytes += addition;
      delivered += size(next);
      recovery.push({ action: "recover_omitted", id: action.id, trigger: validation.failure,
        bytes: addition, duration_ms: performance.now() - recoveryStart, status: "applied" });
    }
  }
  check();
  return { schema_version: "quality.evaluation.v1", task_id: task.id, strategy,
    evidence_origin: "deterministic_fixture_executor", attempts, recovery, outcome: stop,
    success: stop === "passed", inferred_cause: null, initial_bytes, total_delivered_bytes: delivered,
    recovered_bytes: recoveredBytes, duration_ms: performance.now() - start,
    model_usage: null, cost: null };
}
