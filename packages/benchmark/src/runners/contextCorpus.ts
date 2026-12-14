import { sharedOfflineReport } from "../reporters/offlineEvaluation.js";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { z } from "zod";
import { cleanupIsolatedWorkspace, computeSha256, createIsolatedWorkspace, readJsonFileSafely, resolveSafeSubpath } from "../security/guards.js";
import { compactPack, validateCompact } from "../context/compact.js";
import { indexRepository, readResource } from "../context/index.js";
import { pack, rank } from "../context/retrieval.js";

const definition = z.object({
  schema_version: z.literal("context.corpus.v1"),
  budgets: z.array(z.number().int().min(128).max(65536)).min(1).max(4),
  repositories: z.array(z.object({
    id: z.string().regex(/^[a-z-]+$/), files: z.record(z.string().max(16000)),
    tasks: z.array(z.object({
      id: z.string().regex(/^[a-z0-9-]+$/), split: z.enum(["development", "held_out"]),
      query: z.string().min(1).max(512),
      evidence: z.array(z.object({ file: z.string().min(1).max(150), literal: z.string().min(1).max(250) }).strict()).min(1).max(8),
    }).strict()).min(1).max(12),
  }).strict()).min(1).max(8),
}).strict();
type Segment = { resource: string; text: string };
const size = (value: unknown) => Buffer.byteLength(JSON.stringify(value));
function words(text: string) { return text.toLowerCase().match(/[a-z0-9_$]+/g) ?? []; }

export function runContextCorpus(repositoryRoot: string) {
  const input = readJsonFileSafely(repositoryRoot, "benchmarks/context/corpus.json", 256 * 1024);
  const corpus = definition.parse(input);
  const fingerprint = computeSha256(JSON.stringify(corpus));
  const experiment_id = `context-${fingerprint.slice(0, 16)}`;
  const allIds = new Set<string>();
  const tasks = corpus.repositories.flatMap(project => {
    if (Object.keys(project.files).length > 24) throw new Error("Too many corpus files in a project");
    const root = createIsolatedWorkspace();
    try {
      for (const [file, text] of Object.entries(project.files)) {
        const destination = resolveSafeSubpath(root, file);
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.writeFileSync(destination, text, { flag: "wx" });
      }
      const index = indexRepository(root);
      const full = index.entries.map(row => ({ resource: row.resource, text: readResource(root, row.resource, row.bytes).text }));
      return project.tasks.map(task => {
        if (allIds.has(task.id)) throw new Error("Duplicate corpus task identifier");
        allIds.add(task.id);
        const relevant = new Set(task.evidence.map(anchor => anchor.file));
        const missing = (rows: Segment[]) => task.evidence.filter(anchor => !rows.some(row =>
          row.resource === anchor.file && row.text.includes(anchor.literal)));
        if (missing(full).length) throw new Error("Corpus evidence is absent from eligible source");
        function measure(mode: string, run: () => { rows: Segment[]; delivered?: number; manifest?: number;
          artifact?: number; protocol?: number; budget?: number; verified?: boolean; conflict?: boolean }) {
          const start = performance.now();
          const value = run();
          const duration_ms = performance.now() - start;
          const validationStart = performance.now();
          const misses = missing(value.rows);
          const validation_ms = performance.now() - validationStart;
          const files = new Set(value.rows.map(row => row.resource));
          const delivered = value.delivered ?? size(value.rows);
          return {
            run_id: `${experiment_id}-${task.id}-${mode}`, mode, duration_ms, validation_ms,
            recall: (task.evidence.length - misses.length) / task.evidence.length,
            required: task.evidence.length, missing: misses, complete: misses.length === 0,
            precision: files.size ? [...files].filter(file => relevant.has(file)).length / files.size : null,
            delivered, source_bytes: value.rows.reduce((sum, row) => sum + Buffer.byteLength(row.text), 0),
            manifest_bytes: value.manifest ?? null, total_artifact_bytes: value.artifact ?? delivered,
            protocol_bytes: value.protocol ?? null, budget: value.budget ?? null,
            budget_compliant: value.budget === undefined ? null : delivered <= value.budget,
            budget_conflict: value.conflict ?? false, source_verified: value.verified ?? null,
          };
        }
        const queryWords = new Set(words(task.query));
        const matches = (text: string) => words(text).some(word => queryWords.has(word));
        let lexicalSnippets: Segment[] = [];
        let structuralRanges: Segment[] = [];
        const result = [
          measure("full", () => ({ rows: full })),
          measure("lexical_files", () => ({ rows: full.filter(row => matches(row.text)) })),
          measure("lexical_snippets", () => ({ rows: lexicalSnippets = full.flatMap(row => {
            const lines = row.text.split("\n");
            const indices = new Set<number>();
            for (const [line, text] of lines.entries()) {
              if (!matches(text)) continue;
              for (let i = Math.max(line - 2, 0); i <= Math.min(line + 2, lines.length - 1); i++) {
                if (indices.size < 20) indices.add(i);
              }
            }
            const blocks: string[][] = [];
            let prior = -2;
            for (const i of [...indices].sort((a,b) => a-b)) {
              if (i !== prior + 1) blocks.push([]);
              blocks.at(-1)!.push(lines[i]!);
              prior = i;
            }
            return blocks.map(block => ({ resource: row.resource, text: block.join("\n") }));
          }) })),
          measure("structural", () => ({ rows: structuralRanges = rank(root, index, task.query).map(candidate => {
            const source = full.find(row => row.resource === candidate.resource)!;
            return { resource: candidate.resource, text: source.text.slice(candidate.start, candidate.end) };
          }) })),
        ];
        for (const budget of corpus.budgets) {
          for (const [mode, candidates] of [["lexical-bounded", lexicalSnippets], ["structural-bounded", structuralRanges]] as const) {
            result.push(measure(mode + "-" + budget, () => {
              const rows: Segment[] = [];
              for (const candidate of candidates) if (size([...rows, candidate]) <= budget) rows.push(candidate);
              return { rows, budget };
            }));
          }
          result.push(measure(`legacy-${budget}`, () => {
            const old = pack(root, index, task.query, budget);
            return old.status === "ok" ? { rows: old.delivered.segments, delivered: old.bytes, budget }
              : { rows: [], delivered: 0, budget, conflict: true };
          }));
          result.push(measure(`compact-${budget}`, () => {
            const next = compactPack(root, index, task.query, budget);
            if (next.status !== "ok") return { rows: [], delivered: 0, budget, conflict: true };
            const verified = validateCompact(next.pack, { root, repository: index });
            return { rows: next.pack.delivered.snippets.map(row => ({ resource: row.path, text: row.text })),
              delivered: next.pack.delivered_bytes, manifest: next.pack.manifest_bytes, protocol: next.protocol_bytes,
              artifact: verified.total_artifact_bytes, budget, verified: true };
          }));
        }
        const comparisons = result.filter(row => row.mode.startsWith("compact-")).flatMap(candidate =>
          result.filter(base => ["full", "lexical_files", "lexical_snippets", "structural", candidate.mode.replace("compact", "legacy"), candidate.mode.replace("compact", "lexical-bounded"), candidate.mode.replace("compact", "structural-bounded")].includes(base.mode))
            .map(base => ({ candidate: candidate.mode, baseline: base.mode,
              byte_delta: candidate.delivered - base.delivered, recall_delta: candidate.recall - base.recall,
              complete_evidence_preserved: candidate.complete && base.complete,
              verdict: candidate.delivered < base.delivered
                ? (candidate.recall >= base.recall ? "smaller_equal_or_better_evidence" : "smaller_degraded_evidence")
                : candidate.delivered > base.delivered
                  ? (candidate.recall > base.recall ? "larger_improved_evidence" : "larger_without_improvement")
                  : (candidate.recall === base.recall ? "equivalent" : "equal_size_different_evidence"),
            })));
        return { id: task.id, repository: project.id, split: task.split, query: task.query, result, comparisons };
      });
    } finally { cleanupIsolatedWorkspace(root); }
  });
  const aggregate = ["development", "held_out"].map(split => {
    const subset = tasks.filter(task => task.split === split);
    const groups = new Map<string, typeof subset[number]["result"]>();
    for (const task of subset) for (const row of task.result) groups.set(row.mode, [...(groups.get(row.mode) ?? []), row]);
    return { split, tasks: subset.length, strategies: [...groups].map(([mode, rows]) => {
      const durations = rows.map(row => row.duration_ms).sort((a,b) => a-b);
      const context = rows.map(row => row.delivered).sort((a,b) => a-b);
      const precisions = rows.flatMap(row => row.precision === null ? [] : [row.precision]);
      const median = (samples: number[]) => (samples[Math.floor((samples.length-1)/2)]! + samples[Math.floor(samples.length/2)]!)/2;
      return { mode, complete: rows.filter(row => row.complete).length,
        micro_recall: 1 - rows.reduce((sum,row) => sum + row.missing.length,0) / rows.reduce((sum,row) => sum + row.required,0),
        macro_recall: rows.reduce((sum,row) => sum + row.recall,0)/rows.length,
        macro_precision: precisions.length ? precisions.reduce((a,b) => a+b,0)/precisions.length : null,
        worst_recall: Math.min(...rows.map(row => row.recall)),
        median_ms: median(durations), bytes: { min: context[0], median: median(context), max: context.at(-1) },
        budget_conflicts: rows.filter(row => row.budget_conflict).length,
        budget_violations: rows.filter(row => row.budget_compliant === false).length };
    }) };
  });
  return { schema_version: "benchmark.context_qualification.v1", experiment_id, fingerprint,
    data_origin: "real_local", model_usage: null, billing: null, tasks, aggregate,
    benchmark: sharedOfflineReport(experiment_id, fingerprint, "Context evidence qualification",
      tasks.flatMap(task => task.result.map(row => ({
        task_id: task.id, group_id: row.mode, run_id: row.run_id, duration_ms: row.duration_ms, validation_ms: row.validation_ms,
        passed: row.complete, score: row.recall, evidence: (row.required - row.missing.length) + "/" + row.required + " evidence anchors retained",
      }))), "node tools/tokenwise.mjs benchmark context --json", "retrieval evidence"),
  };
}
