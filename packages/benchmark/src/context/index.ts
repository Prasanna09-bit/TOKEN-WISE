import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import ts from "typescript";
import { z } from "zod";
import { computeSha256, resolveSafeSubpath } from "../security/guards.js";

const version = "context.index.v1";
const extensions = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".md", ".json"]);
const excluded = /^(?:\.|node_modules$|dist$|build$|coverage$|tmp$|temp$|vendor$|credentials?(?:\.|$)|secrets?(?:\.|$)|.*\.(?:pem|key|pfx|lock)$|(?:package-lock|pnpm-lock|yarn\.lock))/i;
function compare(a: string, b: string) { return a < b ? -1 : a > b ? 1 : 0; }

export const IndexLimits = z.object({
  files: z.number().int().min(1).max(512).default(256),
  fileBytes: z.number().int().min(1).max(64 * 1024).default(32 * 1024),
  totalBytes: z.number().int().min(1).max(4 * 1024 * 1024).default(1024 * 1024),
  depth: z.number().int().min(0).max(16).default(8),
  durationMs: z.number().int().min(1).max(30_000).default(5000),
  exclude: z.array(z.string().min(1).max(128)).max(64).default([]),
}).strict();

export function readResource(root: string, resource: string, max: number) {
  const filename = resolveSafeSubpath(root, resource);
  const before = fs.lstatSync(filename, { bigint: true });
  if (!before.isFile() || before.size > BigInt(max)) throw new Error("Resource is not an eligible bounded file");
  const fd = fs.openSync(filename, "r");
  try {
    const matches = (after: typeof before) => before.ino === after.ino && before.dev === after.dev &&
      before.size === after.size && before.mtimeNs === after.mtimeNs && before.ctimeNs === after.ctimeNs;
    if (!matches(fs.fstatSync(fd, { bigint: true }))) throw new Error("Resource changed before read");
    const buffer = Buffer.alloc(Number(before.size) + 1);
    let offset = 0;
    while (offset < buffer.length) {
      const read = fs.readSync(fd, buffer, offset, buffer.length - offset, offset);
      if (!read) break;
      offset += read;
    }
    if (offset !== Number(before.size) || !matches(fs.fstatSync(fd, { bigint: true })) ||
        resolveSafeSubpath(root, resource) !== filename || !matches(fs.lstatSync(filename, { bigint: true }))) {
      throw new Error("Resource changed during read");
    }
    const bytes = buffer.subarray(0, offset);
    const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    if (text.includes("\0")) throw new Error("Binary resource rejected");
    return { text, bytes: offset, fingerprint: computeSha256(bytes) };
  } finally { fs.closeSync(fd); }
}

function syntax(resource: string, text: string) {
  const symbols: Array<{ name: string; kind: string; start: number; end: number; parent: string | null }> = [];
  const imports: Array<{ specifier: string; start: number; end: number }> = [];
  if (!/\.[cm]?[jt]sx?$/.test(resource)) return { symbols, imports, diagnostics: 0 };
  const ast = ts.createSourceFile(resource, text, ts.ScriptTarget.Latest, true);
  const diagnostics = (ast as ts.SourceFile & { parseDiagnostics: readonly ts.Diagnostic[] }).parseDiagnostics.length;
  if (diagnostics) return { symbols, imports, diagnostics };
  function visit(node: ts.Node, parent: string | null = null) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) imports.push({
        specifier: node.moduleSpecifier.text, start: node.getStart(ast), end: node.end,
      });
    }
    let name: ts.DeclarationName | undefined;
    let span = node;
    if (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node) ||
        ts.isTypeAliasDeclaration(node) || ts.isMethodDeclaration(node)) name = node.name;
    if (ts.isVariableDeclaration(node) && ts.isVariableStatement(node.parent.parent) &&
        node.parent.parent.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
      name = node.name;
      span = node.parent.parent;
    }
    if (name && ts.isIdentifier(name)) {
      symbols.push({ name: name.text, kind: ts.SyntaxKind[node.kind], start: span.getStart(ast), end: span.end, parent });
      parent = name.text;
    }
    ts.forEachChild(node, child => visit(child, parent));
  }
  visit(ast);
  return { symbols, imports, diagnostics };
}

type Entry = Omit<ReturnType<typeof readResource>, "text"> & ReturnType<typeof syntax> & { resource: string; language: string };
export type RepositoryIndex = {
  schema_version: typeof version; project: string; config: string; generation: string; parser: string;
  entries: Entry[]; skipped: Record<string, number>; reparsed: number; elapsed_ms: number;
};

export function indexRepository(authorisedRoot: string, options: z.input<typeof IndexLimits> = {}, previous?: RepositoryIndex) {
  const root = fs.realpathSync(authorisedRoot);
  const project = computeSha256(root);
  const limits = IndexLimits.parse(options);
  const config = computeSha256(JSON.stringify(limits));
  const old = previous?.project === project && previous.schema_version === version &&
    previous.parser === ts.version && previous.config === config ? new Map(previous.entries.map(entry => [entry.resource, entry])) : new Map<string, Entry>();
  const entries: Entry[] = [];
  const skipped: Record<string, number> = {};
  const skip = (key: string) => { skipped[key] = (skipped[key] ?? 0) + 1; };
  const start = performance.now();
  let total = 0;
  let scanned = 0;
  let reparsed = 0;
  function exhausted() {
    return entries.length >= limits.files || scanned >= 8192 || total >= limits.totalBytes ||
      performance.now() - start >= limits.durationMs;
  }
  function scan(dir: string, depth: number) {
    if (exhausted()) { skip("scan_limit"); return; }
    const opened = fs.opendirSync(resolveSafeSubpath(root, dir));
    try {
      const children: fs.Dirent[] = [];
      for (let entry = opened.readSync(); entry; entry = opened.readSync()) {
        if (children.length >= 8192 || performance.now() - start >= limits.durationMs) {
          skip("directory_enumeration_limit");
          return;
        }
        children.push(entry);
      }
      children.sort((a,b) => compare(a.name,b.name));
      for (const entry of children) {
        if (exhausted()) { skip("scan_limit"); break; }
        scanned++;
        const relative = path.posix.join(dir, entry.name);
        if (excluded.test(entry.name) || limits.exclude.some(p => relative === p || relative.startsWith(p + "/"))) {
          skip("excluded"); continue;
        }
        if (entry.isSymbolicLink()) { skip("link"); continue; }
        if (entry.isDirectory()) {
          if (depth < limits.depth) scan(relative, depth + 1);
          else skip("depth_limit");
          continue;
        }
        const language = path.extname(relative).toLowerCase();
        if (!entry.isFile() || !extensions.has(language)) { skip("unsupported"); continue; }
        try {
          const { text, ...content } = readResource(root, relative, Math.min(limits.fileBytes, limits.totalBytes - total));
          total += content.bytes;
          const prior = old.get(relative);
          if (prior?.fingerprint === content.fingerprint) entries.push(prior);
          else {
            entries.push({ resource: relative, language, ...content, ...syntax(relative, text) });
            reparsed++;
          }
        } catch { skip("unreadable_or_oversized"); }
      }
    } finally { opened.closeSync(); }
  }
  scan(".", 0);
  entries.sort((a,b) => compare(a.resource,b.resource));
  return {
    schema_version: version, project, config, parser: ts.version,
    generation: computeSha256(JSON.stringify([config, ts.version, entries.map(e => [e.resource, e.fingerprint])])),
    entries, skipped, reparsed, elapsed_ms: performance.now() - start,
  } satisfies RepositoryIndex;
}
