import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { computeSha256 } from "../security/guards.js";
import { readResource, RepositoryIndex } from "./index.js";

const hash = z.string().regex(/^[a-f0-9]{64}$/);
const reference = z.object({
  schema_version: z.literal("context.reference.v1"), project: hash, resource: z.string().min(1).max(512),
  fingerprint: hash, start: z.number().int().nonnegative().max(65536), end: z.number().int().nonnegative().max(65536),
}).strict().refine(r => r.end >= r.start);
type Reference = z.infer<typeof reference>;
type Candidate = { resource: string; start: number; end: number; pinned: boolean; score: number; reasons: string[] };
export function referenceToken(ref: Reference) {
  const body = Buffer.from(JSON.stringify(ref)).toString("base64url");
  return body + "." + computeSha256(body);
}
const projectId = (root: string) => computeSha256(fs.realpathSync(root));
const terms = (query: string) => new Set(query.toLowerCase().match(/[a-z0-9_$]+/g) ?? []);
const MAX_CANDIDATES = 256;

export function current(root: string, index: RepositoryIndex, resource: string) {
  if (index.project !== projectId(root)) throw new Error("Cross-project index");
  const entry = index.entries.find(e => e.resource === resource);
  if (!entry) throw new Error("Resource is outside the eligible index");
  const content = readResource(root, resource, entry.bytes);
  if (content.fingerprint !== entry.fingerprint) throw new Error("Stale resource fingerprint");
  return { entry, ...content };
}

export function recover(root: string, index: RepositoryIndex, encoded: string) {
  const [body, checksum, extra] = encoded.split(".");
  if (encoded.length > 2048 || !body || extra !== undefined || !/^[a-zA-Z0-9_-]+$/.test(body) ||
      computeSha256(body) !== checksum) throw new Error("Invalid recovery reference");
  const ref = reference.parse(JSON.parse(Buffer.from(body, "base64url").toString("utf8")));
  if (ref.project !== index.project) throw new Error("Cross-project reference");
  const { text, fingerprint } = current(root, index, ref.resource);
  if (fingerprint !== ref.fingerprint || ref.end > text.length) throw new Error("Stale or invalid recovery reference");
  return { resource: ref.resource, start: ref.start, end: ref.end, text: text.slice(ref.start, ref.end) };
}

export function rank(root: string, index: RepositoryIndex, query: string, pins: string[] = [], granular = false) {
  if (query.length > 512 || pins.length > 32) throw new Error("Query or pin limit exceeded");
  const words = terms(query);
  if (!words.size && !pins.length) throw new Error("Empty context query");
  const pool: Candidate[] = [];
  for (const resource of new Set(pins)) {
    const { text } = current(root, index, resource);
    pool.push({ resource, start: 0, end: text.length, pinned: true, score: 1000, reasons: ["explicit pin"] });
  }
  for (const item of index.entries) {
    if (pins.includes(item.resource)) continue;
    const matches = item.symbols.filter(symbol => words.has(symbol.name.toLowerCase())).slice(0, 16);
    if (matches.length) {
      for (const match of matches) pool.push({ resource: item.resource, start: match.start, end: match.end,
        pinned: false, score: 100, reasons: ["exact symbol identifier"] });
      for (const edge of item.imports.slice(0, 8)) {
        pool.push({ resource: item.resource, start: edge.start, end: edge.end,
          pinned: false, score: 45, reasons: ["import declaration beside matched symbol"] });
        if (!edge.specifier.startsWith(".")) continue;
        const base = path.posix.normalize(path.posix.join(path.posix.dirname(item.resource), edge.specifier));
        const options = [base, base + ".ts", base + ".js", base.replace(/\.js$/, ".ts"), base + "/index.ts"];
        const neighbor = index.entries.find(candidate => options.includes(candidate.resource));
        if (!neighbor) continue;
        for (const symbol of neighbor.symbols.slice(0, 3)) pool.push({ resource: neighbor.resource, start: symbol.start,
          end: symbol.end, pinned: false, score: 15, reasons: ["one-hop relative import heuristic"] });
      }
      continue;
    }
    const pathWords = terms(item.resource);
    const pathHits = [...words].filter(word => pathWords.has(word)).length;
    let content: string;
    try { content = current(root, index, item.resource).text; } catch { continue; }
    const sourceWords = terms(content);
    const sourceHits = [...words].filter(word => sourceWords.has(word)).length;
    if (granular && sourceHits) {
      const bounded = item.symbols
        .filter(symbol => symbol.end - symbol.start <= 2048 &&
          [...words].some(word => terms(content.slice(symbol.start, symbol.end)).has(word)))
        .sort((a,b) => (a.end - a.start) - (b.end - b.start))
        .slice(0, 12);
      if (bounded.length) {
        for (const symbol of bounded) pool.push({ resource: item.resource, start: symbol.start, end: symbol.end,
          pinned: false, score: 24 + pathHits * 4, reasons: ["lexical match inside complete declaration"] });
        continue;
      }
      if (item.language === ".md") {
        const blocks = /[^\r\n]+(?:\r?\n(?!\r?\n)[^\r\n]+)*/g;
        let paragraph = 0;
        for (const match of content.matchAll(blocks)) {
          const start = match.index;
          if (match[0].length <= 512 && [...words].some(word => terms(match[0]).has(word))) {
            pool.push({ resource: item.resource, start, end: start + match[0].length,
              pinned: false, score: 12 + pathHits * 4, reasons: ["complete matching documentation paragraph"] });
            if (++paragraph >= 12) break;
          } else if (match[0].length > 512 && !/[`~]{3}/.test(match[0])) {
            for (const line of match[0].matchAll(/[^\r\n]+/g)) {
              if (!/^[A-Z].*[.!?]$/.test(line[0]) || line[0].length > 512 ||
                  ![...words].some(word => terms(line[0]).has(word))) continue;
              const offset = start + line.index;
              pool.push({ resource: item.resource, start: offset, end: offset + line[0].length,
                pinned: false, score: 10 + pathHits * 4, reasons: ["complete prose line in oversized paragraph; recover surrounding context if needed"] });
              if (++paragraph >= 12) break;
            }
            if (paragraph >= 12) break;
          }
        }
        if (paragraph) continue;
      }
    }
    if (pathHits + sourceHits) pool.push({ resource: item.resource, start: 0, end: content.length, pinned: false,
      score: pathHits * 8 + sourceHits * 2, reasons: [pathHits ? "path and lexical overlap" : "exact lexical overlap"] });
  }
  return pool.sort((a,b) => b.score-a.score || (a.resource < b.resource ? -1 : a.resource > b.resource ? 1 : 0) ||
    a.start-b.start || a.end-b.end).slice(0, MAX_CANDIDATES);
}

export function pack(root: string, index: RepositoryIndex, query: string, budget: number, pins: string[] = []) {
  if (!Number.isInteger(budget) || budget < 1 || budget > 256 * 1024) throw new Error("Invalid byte budget");
  const ranked = rank(root, index, query, pins);
  const selected: Array<{ reference: string; resource: string; start: number; end: number; text: string }> = [];
  const omitted: Array<{ reference: string; reason: string }> = [];
  const payload = { schema_version: "context.pack.v1", project: index.project, generation: index.generation, segments: selected };
  const bytes = () => Buffer.byteLength(JSON.stringify(payload));
  if (bytes() > budget) return { status: "budget_conflict", budget, required_bytes: bytes(), delivered: null } as const;
  for (const item of ranked) {
    let content;
    try { content = current(root, index, item.resource); } catch (error) {
      if (item.pinned) throw error;
      continue;
    }
    const { text, fingerprint } = content;
    if (item.end > text.length) throw new Error("Invalid indexed source range");
    const ref = referenceToken({ schema_version: "context.reference.v1", project: index.project, resource: item.resource,
      fingerprint, start: item.start, end: item.end });
    if (selected.some(segment => segment.resource === item.resource && segment.start <= item.start && segment.end >= item.end)) {
      omitted.push({ reference: ref, reason: "range already covered" }); continue;
    }
    const overlap = selected.filter(segment => segment.resource === item.resource && segment.start < item.end && segment.end > item.start);
    if (overlap.length) {
      omitted.push({ reference: ref, reason: "overlapping candidate deferred; recover full range explicitly" }); continue;
    }
    selected.push({ reference: ref, resource: item.resource, start: item.start, end: item.end,
      text: text.slice(item.start, item.end) });
    const size = bytes();
    if (size > budget) {
      selected.pop();
      if (item.pinned) return { status: "budget_conflict", budget, required_bytes: size, delivered: null } as const;
      omitted.push({ reference: ref, reason: "byte budget" });
    }
  }
  return { status: "ok", budget, bytes: bytes(), pack_id: computeSha256(JSON.stringify(payload)),
    delivered: payload, omitted, token_usage: null } as const;
}
