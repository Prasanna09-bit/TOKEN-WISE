
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const limits = Object.freeze({
  deliveryBytes: 65536, sourceBytes: 65536, fileBytes: 32768, files: 24,
  depth: 8, queryCodeUnits: 512, attemptsPerArm: 1, retries: 0, fallbacks: 0,
  deadlineMs: 15000, scanMs: 5000, scanEntries: 8192,
});
export const version = 'phase7c-delivery-v1';
export const hash = input => createHash('sha256').update(input).digest('hex');
const ordinal = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const words = value => new Set(value.toLowerCase().match(/[a-z0-9_$]+/g) ?? []);
const eligible = /^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:ts|tsx|js|jsx|mjs|cjs|md|json)$/;
const prohibited = /(?:^|\/)(?:node_modules|dist|build|coverage|tmp|temp|vendor|credentials?|secrets?|oracle|.*-oracle|package-lock|pnpm-lock|yarn-lock)(?:[/.]|$)/i;

export class Rejection extends Error {}
export function requireCondition(ok, reason) {
  if (!ok) throw new Rejection(reason);
}

export function admit(grant, project, audit, deadline = Infinity) {
  const start = performance.now();
  const check = () => requireCondition(performance.now() < Math.min(deadline, start + limits.scanMs), 'admission_deadline');
  requireCondition(grant.project === project.id && /^[a-z0-9-]+$/.test(project.id), 'wrong_project');
  requireCondition(project.files.length > 0 && project.files.length <= limits.files, 'file_count');
  const files = [...project.files].sort((a, b) => ordinal(a.path, b.path));
  requireCondition(hash(JSON.stringify(files)) === project.sourceManifestSha256, 'manifest_fingerprint');
  const paths = files.map(file => file.path);
  requireCondition(new Set(paths).size === files.length, 'duplicate_path');
  const authorized = name => requireCondition(grant.permits(project.id, name) === true, 'unauthorized');
  let declaredBytes = 0;
  for (const file of files) {
    requireCondition(eligible.test(file.path) && !prohibited.test(file.path), 'ineligible_path');
    requireCondition(file.path.split('/').length <= limits.depth, 'depth');
    requireCondition(Number.isInteger(file.bytes) && file.bytes > 0 && file.bytes <= limits.fileBytes, 'file_bytes');
    requireCondition(/^[a-f0-9]{64}$/.test(file.sha256), 'file_fingerprint');
    authorized(file.path);
    declaredBytes += file.bytes;
  }
  requireCondition(declaredBytes <= limits.sourceBytes, 'aggregate_bytes');
  const root = path.resolve(grant.root);
  requireCondition(fs.lstatSync(root).isDirectory() && fs.realpathSync(root) === fs.realpathSync(path.dirname(root)) + path.sep + path.basename(root), 'linked_root');

  function inventory() {
    let count = 0;
    const found = [];
    function visit(directory, prefix) {
      check();
      const entries = fs.opendirSync(directory);
      try {
        for (let entry; (entry = entries.readSync()) !== null;) {
          check();
          requireCondition(++count <= limits.scanEntries, 'scan_entries');
          const name = prefix + entry.name;
          const filename = path.join(directory, entry.name);
          requireCondition(!entry.isSymbolicLink(), 'linked_entry');
          if (entry.isDirectory()) {
            requireCondition(paths.some(file => file.startsWith(name + '/')), 'unexpected_directory');
            visit(filename, name + '/');
          } else {
            requireCondition(paths.includes(name), 'unexpected_file');
            requireCondition(entry.isFile(), 'nonregular_file');
            found.push(name);
          }
        }
      } finally {
        entries.closeSync();
      }
    }
    visit(root, '');
    requireCondition(found.sort(ordinal).join('\0') === paths.join('\0'), 'missing_file');
  }

  function read(file) {
    check();
    authorized(file.path);
    const filename = path.join(root, file.path);
    requireCondition(fs.realpathSync(filename) === filename, 'linked_entry');
    const stat = fs.lstatSync(filename, { bigint: true });
    requireCondition(stat.isFile() && stat.nlink === 1n, 'nonregular_or_hardlink');
    requireCondition(stat.size <= BigInt(limits.fileBytes), 'file_bytes');
    requireCondition(stat.size === BigInt(file.bytes), 'stale_source');
    const same = next => ['dev', 'ino', 'size', 'mtimeNs', 'ctimeNs', 'nlink'].every(key => stat[key] === next[key]);
    const fd = fs.openSync(filename, 'r');
    const buffer = Buffer.alloc(file.bytes + 1);
    let offset = 0;
    try {
      requireCondition(same(fs.fstatSync(fd, { bigint: true })), 'stale_source');
      while (offset < buffer.length) {
        check();
        authorized(file.path);
        const count = fs.readSync(fd, buffer, offset, buffer.length - offset, offset);
        if (!count) break;
        offset += count;
        audit.sourceBytesRead += count;
      }
      requireCondition(offset === file.bytes && same(fs.fstatSync(fd, { bigint: true })) &&
        same(fs.lstatSync(filename, { bigint: true })) && fs.realpathSync(filename) === filename, 'stale_source');
    } finally {
      fs.closeSync(fd);
    }
    const raw = buffer.subarray(0, offset);
    requireCondition(hash(raw) === file.sha256, 'stale_source');
    let text;
    try { text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(raw); }
    catch { throw new Rejection('invalid_utf8'); }
    requireCondition(!text.includes('\0'), 'invalid_utf8');
    return { path: file.path, text, sha256: file.sha256 };
  }
  inventory();
  return {
    sources: files.map(read),
    revalidate() {
      inventory();
      for (const file of files) read(file);
      for (const file of files) authorized(file.path);
    },
  };
}

export function lineIndices(source, query) {
  const terms = words(query);
  const selected = new Set();
  const lines = source.split(/\r?\n/);
  for (const [i, line] of lines.entries()) {
    if (![...words(line)].some(term => terms.has(term))) continue;
    for (let j = Math.max(0, i - 2); j <= Math.min(lines.length - 1, i + 2); j++) {
      if (selected.size < 20) selected.add(j);
    }
  }
  return [...selected].sort((a, b) => a - b);
}

const segment = (file, start, end) => ({ path: file.path, start, end, text: file.text.slice(start, end) });
function snippets(file, query) {
  const starts = [0, ...Array.from(file.text.matchAll(/\n/g), match => match.index + 1)];
  const spans = [];
  for (const line of lineIndices(file.text, query)) {
    const start = starts[line];
    const end = starts[line + 1] ?? file.text.length;
    if (start === end) continue;
    if (spans.at(-1)?.end === start) spans.at(-1).end = end;
    else spans.push({ start, end });
  }
  return spans.map(({ start, end }) => segment(file, start, end));
}

export function prepareDelivery(task, project, sources, arm, ceiling = limits.deliveryBytes) {
  requireCondition(task.project === project && /^[a-z0-9-]+$/.test(task.id), 'invalid_task');
  requireCondition(typeof task.query === 'string' && task.query.length > 0 && task.query.length <= limits.queryCodeUnits, 'invalid_query');
  requireCondition(task.output?.executor === 'phase7b-path-aware-v1' && ['boolean', 'number', 'string'].includes(task.output.type), 'invalid_contract');
  requireCondition(['A', 'B', 'C'].includes(arm), 'invalid_arm');
  requireCondition(Number.isInteger(ceiling) && ceiling > 0 && ceiling <= limits.deliveryBytes, 'invalid_ceiling');
  const envelope = { schema: version, task: { id: task.id, query: task.query,
    output: { type: task.output.type, executor: task.output.executor } }, project, segments: [] };
  const terms = words(task.query);
  const ordered = [...sources].sort((a, b) => ordinal(a.path, b.path));
  const ranked = arm === 'C' ? ordered.map(file => {
    const found = words(file.text);
    return { file, overlap: [...terms].filter(term => found.has(term)).length };
  }).filter(item => item.overlap > 0).sort((a, b) => b.overlap - a.overlap || ordinal(a.file.path, b.file.path))
    .map(item => item.file) : ordered;
  let bytes = Buffer.byteLength(JSON.stringify(envelope));
  requireCondition(bytes <= ceiling, 'envelope_ceiling');
  for (const file of ranked) {
    const group = arm === 'B' ? snippets(file, task.query) : [segment(file, 0, file.text.length)];
    if (!group.length) continue;
    const extra = group.reduce((sum, item) => sum + Buffer.byteLength(JSON.stringify(item)), 0) +
      group.length - (envelope.segments.length === 0 ? 1 : 0);
    if (bytes + extra > ceiling) {
      requireCondition(arm !== 'A', 'envelope_ceiling');
      continue;
    }
    envelope.segments.push(...group);
    bytes += extra;
  }
  requireCondition(envelope.segments.length > 0, 'empty_delivery');
  return { envelope, bytes };
}

export function serialize({ envelope, bytes }) {
  const wire = Buffer.from(JSON.stringify(envelope), 'utf8');
  assert.equal(wire.length, bytes);
  return { wire, bytes, sha256: hash(wire) };
}
