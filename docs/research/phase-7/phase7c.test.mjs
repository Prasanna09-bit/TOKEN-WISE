
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { admit, hash, limits, lineIndices, prepareDelivery, serialize } from './phase7c-delivery.mjs';
import { evaluateDelivery, verifyAccounting } from './phase7c-evaluator.mjs';
import { supervised } from './phase7c-development.mjs';

const task = { id: 'synthetic-task', project: 'synthetic', query: 'needle',
  output: { type: 'string', executor: 'phase7b-path-aware-v1' } };
const source = (path, text) => ({ path, text, sha256: hash(text) });
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tokenwise-phase7c-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  function snapshot(entries) {
    const files = Object.entries(entries).sort().map(([name, body]) => {
      const filename = path.join(root, name);
      fs.mkdirSync(path.dirname(filename), { recursive: true });
      fs.writeFileSync(filename, body);
      return { path: name, bytes: Buffer.byteLength(body), sha256: hash(body) };
    });
    return { files, id: task.project, sourceManifestSha256: hash(JSON.stringify(files)) };
  }
  return { root, snapshot };
}

test('Arm B selects the legacy line indices and preserves exact CRLF, Unicode and disjoint spans', () => {
  const text = Array.from({ length: 65 }, (_, i) => i % 9 === 3 ? 'needle needle 🛟' : 'line-' + i).join('\r\n');
  const legacy = new Set();
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    if (!line.toLowerCase().match(/[a-z0-9_$]+/g)?.includes('needle')) continue;
    for (let i = Math.max(0, index - 2); i <= Math.min(64, index + 2); i++) if (legacy.size < 20) legacy.add(i);
  }
  assert.deepEqual(lineIndices(text, 'NEEDLE needle'), [...legacy]);
  assert.equal(legacy.size, 20);
  const files = [source('z.md', text), source('a.md', 'needle\nneedle\n🛟'), source('b.md', 'é')];
  const b = prepareDelivery(task, task.project, files, 'B');
  assert.equal(b.envelope.segments[0].path, 'a.md');
  assert(b.envelope.segments.filter(item => item.path === 'z.md').length > 1);
  assert(b.envelope.segments.every(item => files.find(file => file.path === item.path).text.slice(item.start, item.end) === item.text));
  assert.deepEqual(lineIndices('needle\nneedle\nx\ny', 'needle'), [0, 1, 2, 3]);
  assert.throws(() => prepareDelivery({ ...task, query: 'é' }, task.project, files, 'B'), /empty_delivery/);
  const onlyFirst = prepareDelivery(task, task.project, [files[1]], 'B').bytes;
  assert.deepEqual(prepareDelivery(task, task.project, files, 'B', onlyFirst).envelope.segments,
    b.envelope.segments.filter(item => item.path === 'a.md'));
  assert.throws(() => prepareDelivery(task, task.project, files, 'B', onlyFirst - 1), /empty_delivery/);
});

test('Arm A ceiling and Arm C distinct overlap ranking, ties and greedy complete files', () => {
  const files = [source('c.md', 'needle needle'), source('a.md', 'needle'), source('b.md', 'needle glue 🛟\r\n"'), source('d.md', 'other')];
  const input = { ...task, query: 'needle glue' };
  const a = prepareDelivery(input, task.project, files, 'A');
  const c = prepareDelivery(input, task.project, files, 'C');
  assert.deepEqual(a.envelope.segments.map(segment => segment.path), ['a.md', 'b.md', 'c.md', 'd.md']);
  assert.deepEqual(c.envelope.segments.map(segment => segment.path), ['b.md', 'a.md', 'c.md']);
  for (const selected of [a, c]) assert.equal(serialize(selected).wire.length, selected.bytes);
  assert.equal(prepareDelivery(input, task.project, files, 'A', a.bytes).bytes, a.bytes);
  assert.throws(() => prepareDelivery(input, task.project, files, 'A', a.bytes - 1), /envelope_ceiling/);
  const ceiling = prepareDelivery(input, task.project, [files[1]], 'C').bytes;
  assert.deepEqual(prepareDelivery(input, task.project, files, 'C', ceiling).envelope.segments.map(item => item.path), ['a.md']);
});

test('bounded snippets agree with the built quality engine on matched LF texts without budget pressure', async t => {
  const { assessQuality } = await import('../../../packages/benchmark/dist/src/quality/engine.js');
  const { root, snapshot } = fixture(t);
  const text = Array.from({ length: 42 }, (_, i) => [4, 12, 22, 28, 35].includes(i)
    ? 'Needle 🛟' : 'line-' + i).join('\n');
  snapshot({ 'b.md': text, 'a.md': 'needle\nneighbor', 'n.md': 'irrelevant' });
  const files = [source('n.md', 'irrelevant'), source('b.md', text), source('a.md', 'needle\nneighbor')];
  const context = prepareDelivery(task, task.project, files, 'B').envelope.segments;
  const matched = ['a.md', 'b.md'].map(path => ({
    path, text: context.filter(segment => segment.path === path)
      .map(segment => segment.text.replace(/\n$/, '')).join('\n'),
  }));
  const original = assessQuality(root, { schema_version: 'quality.contract.v1', id: task.id, query: task.query,
    selector: { kind: 'source_line', prefix: 'Needle' }, budget_bytes: 65536 }, 'lexical', { value: 'Needle 🛟' });
  assert.equal(original.initial_bytes, Buffer.byteLength(JSON.stringify(matched)));
  assert.equal(original.success, true);
});

test('shared admission authenticates paths, source freshness, byte limits and revocation', t => {
  const { root, snapshot } = fixture(t);
  const project = snapshot({ 'guide/a.md': 'needle', 'b.json': '{}' });
  const audit = { sourceBytesRead: 0 };
  let enabled = true;
  const grant = { project: task.project, root, permits: () => enabled };
  const admitted = admit(grant, project, audit);
  assert.deepEqual(admitted.sources.map(file => file.path), ['b.json', 'guide/a.md']);
  admitted.revalidate();
  assert.equal(audit.sourceBytesRead, 16);
  const redact = files => ({ ...project, files, sourceManifestSha256: hash(JSON.stringify(files)) });
  assert.throws(() => admit({ ...grant, project: 'sibling' }, project, audit), /wrong_project/);
  assert.throws(() => admit(grant, redact([{ ...project.files[0], path: '../outside.md' }]), audit), /ineligible_path/);
  assert.throws(() => admit(grant, redact([{ ...project.files[0], path: 'candidate-oracle.json' }]), audit), /ineligible_path/);
  assert.throws(() => admit(grant, redact([{ ...project.files[0], path: 'a.exe' }]), audit), /ineligible_path/);
  assert.throws(() => admit(grant, redact([{ ...project.files[0], path: 'a/b/c/d/e/f/g/h/a.md' }]), audit), /depth/);
  assert.throws(() => admit(grant, redact([{ ...project.files[0], bytes: limits.fileBytes + 1 }]), audit), /file_bytes/);
  assert.throws(() => admit(grant, redact(['a', 'b', 'c'].map(id => ({ ...project.files[0], path: id + '.md', bytes: limits.fileBytes }))), audit), /aggregate_bytes/);
  assert.throws(() => admit(grant, { ...project, files: Array(25).fill(project.files[0]) }, audit), /file_count/);
  assert.throws(() => prepareDelivery({ ...task, query: 'x'.repeat(513) }, task.project, admitted.sources, 'A'), /invalid_query/);
  enabled = false;
  assert.throws(() => admitted.revalidate(), /unauthorized/);
  enabled = true;
  fs.writeFileSync(path.join(root, 'b.json'), '[]');
  assert.throws(() => admitted.revalidate(), /stale_source/);
  fs.unlinkSync(path.join(root, 'b.json'));
  assert.throws(() => admit(grant, project, audit), /missing_file/);
  fs.writeFileSync(path.join(root, 'b.json'), '{}');
  fs.writeFileSync(path.join(root, 'extra.md'), 'synthetic');
  assert.throws(() => admit(grant, project, audit), /unexpected_file/);
  assert.throws(() => admit(grant, project, audit, -1), /admission_deadline/);
});

test('admission rejects malformed UTF-8 and a hardlink before consuming its contents', t => {
  const { root, snapshot } = fixture(t);
  const grant = { project: task.project, root, permits: () => true };
  const audit = { sourceBytesRead: 0 };
  const project = snapshot({ 'a.md': Buffer.from([0xc3, 0x28]) });
  assert.throws(() => admit(grant, project, audit), /invalid_utf8/);
  const outside = root + '-synthetic.md';
  fs.renameSync(path.join(root, 'a.md'), outside);
  t.after(() => fs.unlinkSync(outside));
  fs.linkSync(outside, path.join(root, 'a.md'));
  const before = audit.sourceBytesRead;
  assert.throws(() => admit(grant, project, audit), /nonregular_or_hardlink/);
  assert.equal(audit.sourceBytesRead, before);
});

for (const link of ['file', 'junction']) test('admission rejects synthetic ' + link, t => {
  const { root, snapshot } = fixture(t);
  const project = snapshot({ 'sub/a.md': 'needle' });
  const grant = { project: task.project, root, permits: () => true };
  const target = path.join(root, 'sub');
  const moved = root + '-target';
  fs.renameSync(target, moved);
  t.after(() => fs.rmSync(moved, { recursive: true, force: true }));
  try {
    if (link === 'file') {
      fs.mkdirSync(target);
      fs.symlinkSync(path.join(moved, 'a.md'), path.join(target, 'a.md'), 'file');
    } else fs.symlinkSync(moved, target, process.platform === 'win32' ? 'junction' : 'dir');
  } catch (error) {
    if (error.code === 'EPERM' || error.code === 'EACCES') return t.skip(error.code + ' on this host');
    throw error;
  }
  const audit = { sourceBytesRead: 0 };
  assert.throws(() => admit(grant, project, audit), /linked_entry/);
  assert.equal(audit.sourceBytesRead, 0);
});

test('path-aware evaluation identifies each mutation and never supplies scoring data to selection', () => {
  const sources = [source('a.md', 'Do not proceed.\nOutput: needle\n'), source('b.md', 'Do not proceed.\nOutput: needle\n')];
  const provenance = { sources, sha256: hash('snapshot') };
  const envelope = prepareDelivery(task, task.project, sources, 'A').envelope;
  const oracle = { fixture: task.project, id: task.id, sourceManifestSha256: provenance.sha256,
    expected: { value: 'Output: needle' }, recipe: { kind: 'line', file: 'a.md', prefix: 'Output:' },
    ranges: sources.map(file => ({ path: file.path, start: 0, end: file.text.length, literal: file.text, critical: true, sha256: file.sha256 })),
  };
  assert.equal(evaluateDelivery(envelope, provenance, oracle).status, 'PASS');
  const assess = (mutate, reason, status = 'FAIL') => {
    const input = structuredClone({ envelope, provenance, oracle });
    mutate(input);
    const observed = evaluateDelivery(input.envelope, input.provenance, input.oracle);
    assert.deepEqual([observed.status, observed.reason], [status, reason]);
  };
  assess(({ envelope }) => envelope.segments.shift(), 'missing_critical_evidence');
  assess(({ envelope }) => envelope.segments.pop(), 'missing_critical_evidence');
  assess(({ envelope }) => { envelope.segments[0].start = -1; }, 'invalid_range');
  assess(({ oracle }) => { oracle.ranges[0].sha256 = hash('stale'); }, 'stale_fingerprint');
  assess(({ envelope }) => { envelope.segments[0].text = 'modified'; }, 'source_text_changed');
  assess(({ envelope }) => {
    const segment = envelope.segments[0];
    segment.start = segment.text.indexOf('Output:');
    segment.text = segment.text.slice(segment.start);
  }, 'missing_critical_evidence');
  assess(({ oracle }) => { oracle.expected.value = 'wrong'; }, 'incorrect_output');
  assess(({ oracle }) => { oracle.recipe.prefix = 'Missing:'; }, 'missing_output', 'INCONCLUSIVE');
  assess(({ oracle }) => { oracle.recipe.kind = 'unsupported'; }, 'invalid_contract', 'UNAVAILABLE');
  assess(({ envelope }) => { envelope.segments[0].path = 'private-sentinel.md'; }, 'unauthorized_delivery');
  assess(({ envelope }) => { envelope.segments = []; }, 'empty_delivery');
  assess(({ oracle, envelope, provenance }) => {
    const text = provenance.sources[0].text + 'Output: conflict\n';
    provenance.sources[0].text = text;
    Object.assign(envelope.segments[0], { end: text.length, text });
    oracle.ranges[0].literal = text.slice(0, oracle.ranges[0].end);
  }, 'ambiguous_output', 'INCONCLUSIVE');
  const before = serialize(prepareDelivery(task, task.project, sources, 'B')).sha256;
  oracle.expected.value = 'unrelated scoring feedback';
  assert.equal(serialize(prepareDelivery(task, task.project, sources, 'B')).sha256, before);
  assert.equal(verifyAccounting({ delivery: 'delivered', sourceBytesRead: 0, totalMs: 1, deliveredBytes: 0 }), false);
  assert.equal(verifyAccounting({ delivery: 'unknown', deliveredBytes: null }), false);
});

test('supervisor kills a CPU-bound synthetic child', () => {
  const { child, elapsedMs } = supervised(['--synthetic-timeout'], null, 250);
  assert.equal(child.error?.code, 'ETIMEDOUT');
  assert(elapsedMs < 5000);
});
