import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const DEFAULT_MAX_FILE_BYTES = 5 * 1024 * 1024;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const WORKSPACE_PREFIX = "tokenwise-bench-";
const ownedWorkspaces = new Set<string>();

const REDACTION_PATTERNS: Array<{ pattern: RegExp; replacement: string }> = [
  { pattern: /\bsk-[A-Za-z0-9_-]{12,}/g, replacement: "[REDACTED_API_KEY]" },
  { pattern: /\bAKIA[0-9A-Z]{16}\b/g, replacement: "[REDACTED_AWS_KEY]" },
  { pattern: /\bBearer\s+[A-Za-z0-9._\-]{10,}/gi, replacement: "Bearer [REDACTED_TOKEN]" },
  {
    pattern: /(\b(?:api_key|secret_key|password|token|authorization)\b\s*[:=]\s*["']?)[^\s"',}]+(["']?)/gi,
    replacement: "$1[REDACTED]$2",
  },
  {
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
    replacement: "[REDACTED_PRIVATE_KEY]",
  },
];

export class SecurityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SecurityError";
  }
}

/** Reject prototype-pollution keys anywhere inside parsed JSON values. */
export function assertNoPrototypePollution(value: unknown, trail = "root"): void {
  if (value === null || typeof value !== "object") {
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      assertNoPrototypePollution(value[i], `${trail}[${i}]`);
    }
    return;
  }
  const obj = value as Record<string, unknown>;
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_KEYS.has(key)) {
      throw new SecurityError(`Disallowed key '${key}' detected at ${trail}`);
    }
    assertNoPrototypePollution(obj[key], `${trail}.${key}`);
  }
}

/**
 * Resolve a relative path strictly inside baseDir, rejecting traversal,
 * null bytes, absolute paths, and symbolic links anywhere along the path.
 */
export function resolveSafeSubpath(baseDir: string, relativeTarget: string): string {
  if (!relativeTarget || relativeTarget.includes("\0")) {
    throw new SecurityError("Invalid empty or null-byte path");
  }
  if (path.posix.isAbsolute(relativeTarget) || path.win32.isAbsolute(relativeTarget) ||
      relativeTarget.includes(":") || relativeTarget.split(/[\\/]/).includes("..")) {
    throw new SecurityError(`Absolute paths are not allowed: ${relativeTarget}`);
  }

  const canonicalBase = fs.realpathSync(path.resolve(baseDir));
  const candidate = path.resolve(canonicalBase, relativeTarget);
  const rel = path.relative(canonicalBase, candidate);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new SecurityError(`Path traversal rejected: ${relativeTarget}`);
  }

  // Check every existing segment between base and target for symlinks.
  const segments = rel ? rel.split(path.sep).filter(Boolean) : [];
  let cursor = canonicalBase;
  for (const seg of segments) {
    cursor = path.join(cursor, seg);
    let lst: fs.Stats;
    try {
      lst = fs.lstatSync(cursor);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") break;
      throw error;
    }
    if (lst.isSymbolicLink()) {
      throw new SecurityError(`Symbolic link rejected inside benchmark path: ${relativeTarget}`);
    }
  }

  if (fs.existsSync(candidate)) {
    const resolvedReal = fs.realpathSync(candidate);
    const realRel = path.relative(canonicalBase, resolvedReal);
    if (realRel.startsWith("..") || path.isAbsolute(realRel)) {
      throw new SecurityError(`Resolved path escapes base directory: ${relativeTarget}`);
    }
  }

  return candidate;
}

/** Read and parse a JSON file safely with size bounds, symlink checks, and prototype checks. */
export function readJsonFileSafely(
  baseDir: string,
  relativePath: string,
  maxBytes: number = DEFAULT_MAX_FILE_BYTES
): unknown {
  const safePath = resolveSafeSubpath(baseDir, relativePath);
  const lst = fs.lstatSync(safePath);
  if (lst.isSymbolicLink() || !lst.isFile()) {
    throw new SecurityError(`Target must be a regular non-symlink file: ${relativePath}`);
  }
  if (lst.size > maxBytes) {
    throw new SecurityError(`File exceeds size limit (${lst.size} > ${maxBytes} bytes): ${relativePath}`);
  }
  const raw = fs.readFileSync(safePath, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Invalid JSON in ${relativePath}: ${msg}`);
  }
  assertNoPrototypePollution(parsed);
  return parsed;
}

export function readTextFileBounded(
  baseDir: string,
  relativePath: string,
  maxBytes: number = DEFAULT_MAX_FILE_BYTES
): string {
  const safePath = resolveSafeSubpath(baseDir, relativePath);
  const lst = fs.lstatSync(safePath);
  if (lst.isSymbolicLink() || !lst.isFile()) {
    throw new SecurityError(`Target must be a regular non-symlink file: ${relativePath}`);
  }
  if (lst.size > maxBytes) {
    throw new SecurityError(`File exceeds size limit (${lst.size} > ${maxBytes} bytes): ${relativePath}`);
  }
  return fs.readFileSync(safePath, "utf8");
}

export function computeSha256(content: string | Buffer): string {
  return crypto.createHash("sha256").update(content).digest("hex");
}

/** Compute deterministic SHA-256 hash of a directory's regular files (rejecting symlinks & oversized files). */
export function hashDirectorySafely(dirPath: string, maxFileBytes: number = DEFAULT_MAX_FILE_BYTES): {
  hash: string;
  totalBytes: number;
  fileCount: number;
} {
  const canonicalRoot = fs.realpathSync(path.resolve(dirPath));
  const files: string[] = [];
  let scannedBytes = 0;

  const walk = (current: string): void => {
    const entries = fs.readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name === ".git" || entry.name === "node_modules") {
        continue;
      }
      const full = path.join(current, entry.name);
      const lst = fs.lstatSync(full);
      if (lst.isSymbolicLink()) {
        throw new SecurityError(`Symbolic link rejected in fixture directory: ${path.relative(canonicalRoot, full)}`);
      }
      if (lst.isDirectory()) {
        walk(full);
      } else if (lst.isFile()) {
        if (lst.size > maxFileBytes) {
          throw new SecurityError(
            `Fixture file exceeds byte limit (${lst.size} > ${maxFileBytes}): ${path.relative(canonicalRoot, full)}`
          );
        }
        scannedBytes += lst.size;
        if (scannedBytes > maxFileBytes || files.length >= 4096) {
          throw new SecurityError("Fixture exceeds aggregate byte or file count limits");
        }
        files.push(full);
      }
    }
  };

  walk(canonicalRoot);
  const hasher = crypto.createHash("sha256");
  let totalBytes = 0;

  for (const file of files) {
    const rel = path.relative(canonicalRoot, file).replace(/\\/g, "/");
    const buf = fs.readFileSync(file);
    totalBytes += buf.byteLength;
    hasher.update(rel);
    hasher.update("\0");
    hasher.update(buf);
    hasher.update("\0");
  }

  return { hash: hasher.digest("hex"), totalBytes, fileCount: files.length };
}

/** Copy regular files from a verified fixture directory into an isolated workspace directory. */
export function copyDirectorySafely(
  sourceDir: string,
  destDir: string,
  maxFileBytes: number = DEFAULT_MAX_FILE_BYTES
): void {
  const canonicalSrc = fs.realpathSync(path.resolve(sourceDir));
  const canonicalDest = fs.realpathSync(path.resolve(destDir));

  const walkCopy = (srcCurrent: string, destCurrent: string): void => {
    const entries = fs.readdirSync(srcCurrent, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name === ".git" || entry.name === "node_modules") {
        continue;
      }
      const srcPath = path.join(srcCurrent, entry.name);
      const destPath = path.join(destCurrent, entry.name);
      const lst = fs.lstatSync(srcPath);
      if (lst.isSymbolicLink()) {
        throw new SecurityError(`Refusing to copy symbolic link: ${entry.name}`);
      }
      if (lst.isDirectory()) {
        fs.mkdirSync(destPath, { recursive: true });
        walkCopy(srcPath, destPath);
      } else if (lst.isFile()) {
        if (lst.size > maxFileBytes) {
          throw new SecurityError(`Fixture file exceeds max bytes (${lst.size} > ${maxFileBytes}): ${entry.name}`);
        }
        const relDest = path.relative(canonicalDest, destPath);
        if (relDest.startsWith("..") || path.isAbsolute(relDest)) {
          throw new SecurityError(`Destination escape blocked: ${destPath}`);
        }
        fs.copyFileSync(srcPath, destPath);
      }
    }
  };

  walkCopy(canonicalSrc, canonicalDest);
}

/** Create an isolated temporary benchmark workspace strictly under os.tmpdir(). */
export function createIsolatedWorkspace(): string {
  const tmpBase = fs.realpathSync(os.tmpdir());
  const workspace = fs.mkdtempSync(path.join(tmpBase, WORKSPACE_PREFIX));
  ownedWorkspaces.add(workspace);
  return workspace;
}

/** Delete only workspaces explicitly created by createIsolatedWorkspace(). */
export function cleanupIsolatedWorkspace(workspaceDir: string): void {
  if (!workspaceDir) return;
  const tmpBase = fs.realpathSync(os.tmpdir());
  const resolved = path.resolve(workspaceDir);
  const baseName = path.basename(resolved);
  if (!ownedWorkspaces.has(resolved) || path.dirname(resolved) !== tmpBase || !baseName.startsWith(WORKSPACE_PREFIX)) {
    throw new SecurityError(`Refusing unsafe cleanup outside isolated benchmark temp directory: ${workspaceDir}`);
  }
  fs.rmSync(resolved, { recursive: true, force: true });
  ownedWorkspaces.delete(resolved);
}

/** Redact potential secrets and user home paths from text artifacts/reports. */
export function redactSensitiveText(input: string): string {
  let text = input;
  for (const { pattern, replacement } of REDACTION_PATTERNS) {
    text = text.replace(pattern, replacement);
  }
  const home = os.homedir();
  if (home && home.length > 3) {
    const escapedHome = home.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    text = text.replace(new RegExp(escapedHome, "gi"), "~");
  }
  return text;
}

/** Redact sensitive strings recursively without mutating input objects. */
export function redactSensitiveValue(value: unknown): unknown {
  if (typeof value === "string") {
    return redactSensitiveText(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveValue(item));
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (/^(api_?key|secret|password|token|authorization)$/i.test(k)) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redactSensitiveValue(v);
      }
    }
    return out;
  }
  return value;
}
