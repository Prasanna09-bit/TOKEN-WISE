import { compactPack } from "./compact.js";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { cleanupIsolatedWorkspace, createIsolatedWorkspace } from "../security/guards.js";
import { indexRepository, readResource } from "./index.js";
import { pack, rank } from "./retrieval.js";

export function benchmarkContext() {
  const root = createIsolatedWorkspace();
  try {
    const fixture = {
      "access.ts": 'import type { Session } from "./session.js";\nexport function requireSession(value: Session) {\n  if (!value.active) throw new Error("inactive");\n  return value;\n}\n' +
        Array.from({length: 35}, (_, i) => `export const spareAccess${i} = ${i};\n`).join(""),
      "session.ts": "export interface Session { active: boolean; }\n",
      "worker.ts": "export class Worker { run() { return 7; } }\n" +
        Array.from({length: 35}, (_, i) => `export const spareWorker${i} = ${i};\n`).join(""),
      "discard.md": Array.from({length: 30}, () => "A separate guide describes formatting and keyboard shortcuts.\n").join(""),
    };
    for (const [name, body] of Object.entries(fixture)) fs.writeFileSync(path.join(root, name), body);
    const index = indexRepository(root);
    const cached = indexRepository(root, {}, index);
    const full = Object.entries(fixture).map(([resource, text]) => ({ resource, text }));
    const tasks = [
      { query: "requireSession Session", evidence: ["function requireSession", "interface Session"], relevant: ["access.ts", "session.ts"] },
      { query: "Worker", evidence: ["class Worker"], relevant: ["worker.ts"] },
      { query: "inactive", evidence: ["throw new Error"], relevant: ["access.ts"] },
      { query: "keyboard", evidence: ["keyboard shortcuts"], relevant: ["discard.md"] },
      { query: "active", evidence: ["if (!value.active)", "active: boolean"], relevant: ["access.ts", "session.ts"] },
    ];
    return {
      schema_version: "context.benchmark.v1", origin: "real_local", usage: null,
      index: { files: index.entries.length, build_ms: index.elapsed_ms,
        refresh_ms: cached.elapsed_ms, reparsed_on_refresh: cached.reparsed,
        metadata_bytes: Buffer.byteLength(JSON.stringify(index)) },
      tasks: tasks.map(task => {
        const start = performance.now();
        const lexical = full.filter(segment => task.query.toLowerCase().split(" ").some(term =>
          segment.text.toLowerCase().match(/[a-z_$][a-z0-9_$]*/g)?.includes(term)));
        const snippets = lexical.flatMap(file => {
          const queryTerms = new Set(task.query.toLowerCase().split(" "));
          const lines = file.text.split("\n");
          const picked = new Set<number>();
          for (const [index, line] of lines.entries()) {
            if ((line.toLowerCase().match(/[a-z_$][a-z0-9_$]*/g) ?? []).some(term => queryTerms.has(term))) {
              for (let i = Math.max(0, index - 2); i <= Math.min(lines.length - 1, index + 2); i++) picked.add(i);
            }
            if (picked.size >= 20) break;
          }
          return picked.size ? [{ resource: file.resource, text: [...picked].sort((a,b) => a-b).map(i => lines[i]).join("\n") }] : [];
        });
        const structural = rank(root, index, task.query).map(item => ({
          resource: item.resource, text: readResource(root, item.resource, 65536).text.slice(item.start, item.end),
        }));
        const timing = performance.now() - start;
        const measure = (mode: string, segments: Array<{ resource: string; text: string }>, deliveredBytes?: number) => {
          const files = new Set(segments.map(segment => segment.resource));
          const missing = task.evidence.filter(needle => !segments.some(segment => segment.text.includes(needle)));
          return { mode, bytes: deliveredBytes ?? Buffer.byteLength(JSON.stringify(segments)),
            recall: (task.evidence.length - missing.length) / task.evidence.length,
            file_precision: files.size ? [...files].filter(file => task.relevant.includes(file)).length / files.size : null,
            missing };
        };
        const budgets = [400, 900, 1800].map(budget => {
          const packed = pack(root, index, task.query, budget);
          return { budget, status: packed.status, ...(packed.status === "ok"
            ? measure("budgeted", packed.delivered.segments, packed.bytes) : measure("budgeted", [], 0)) };
        });
        const compact = budgets.map(({ budget }) => {
          const result = compactPack(root, index, task.query, budget);
          return result.status === "budget_conflict" ? { budget, status: result.status, ...measure("compact", [], 0) }
            : { budget, status: result.status,
              ...measure("compact", result.pack.delivered.snippets.map(snippet => ({ resource: snippet.path, text: snippet.text })), result.pack.delivered_bytes),
              source_bytes: result.pack.delivered.snippets.reduce((sum, snippet) => sum + Buffer.byteLength(snippet.text), 0),
              protocol_bytes: result.protocol_bytes, manifest_bytes: result.pack.manifest_bytes,
              total_artifact_bytes: result.validation.total_artifact_bytes,
            };
        });
        return { query: task.query, compact, retrieval_ms: timing, baselines: [measure("full", full), measure("lexical", lexical),
          measure("lexical_snippets", snippets), measure("structural", structural)], budgets };
      }),
    };
  } finally { cleanupIsolatedWorkspace(root); }
}
