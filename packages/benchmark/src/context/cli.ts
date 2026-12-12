import { readJsonFileSafely } from "../security/guards.js";
import { compactPack, validateCompact } from "./compact.js";
import { benchmarkContext } from "./benchmark.js";
import path from "node:path";
import { indexRepository } from "./index.js";
import { pack, rank, recover } from "./retrieval.js";

export async function runContext(args: string[], cwd: string) {
  const [command, target, ...rest] = args;
  if (!command || command === "--help") {
    console.log("Usage: tokenwise context <index|status|query|pack|compact|recover> PATH [--query QUERY] [--budget N] [--pin FILE] [--reference REF] | tokenwise context validate PACK [--root PATH] | tokenwise context benchmark");
    return;
  }
  if (command === "benchmark" && args.length === 1) {
    console.log(JSON.stringify(benchmarkContext(), null, 2));
    return;
  }
  if (command === "validate" && target && (!rest.length || (rest.length === 2 && rest[0] === "--root" && rest[1]))) {
    const raw = readJsonFileSafely(cwd, target, 1024 * 1024);
    const root = rest[1] ? path.resolve(cwd, rest[1]) : undefined;
    console.log(JSON.stringify(validateCompact(raw, root ? { root, repository: indexRepository(root) } : undefined), null, 2));
    return;
  }
  if (!target || !["index", "status", "query", "pack", "compact", "recover"].includes(command)) throw new Error("Explicit context project path required");
  const permitted = command === "query" ? ["--query", "--pin"] : (command === "pack" || command === "compact") ? ["--query", "--budget", "--pin"]
    : command === "recover" ? ["--reference"] : [];
  const values = new Map<string, string[]>();
  for (let i = 0; i < rest.length; i += 2) {
    const key = rest[i]!;
    const value = rest[i + 1];
    if (!permitted.includes(key) || !value || (key !== "--pin" && values.has(key))) throw new Error("Invalid context options");
    values.set(key, [...(values.get(key) ?? []), value]);
  }
  const root = path.resolve(cwd, target);
  const index = indexRepository(root);
  const query = values.get("--query")?.[0] ?? "";
  const pins = values.get("--pin") ?? [];
  const result = command === "status" ? { project: index.project, generation: index.generation, files: index.entries.length, skipped: index.skipped }
    : command === "query" ? rank(root, index, query, pins)
    : command === "compact" ? compactPack(root, index, query, Number(values.get("--budget")?.[0]), pins)
    : command === "pack" ? pack(root, index, query, Number(values.get("--budget")?.[0]), pins)
    : command === "recover" ? recover(root, index, values.get("--reference")?.[0] ?? "")
    : index;
  console.log(JSON.stringify(result, null, 2));
}
