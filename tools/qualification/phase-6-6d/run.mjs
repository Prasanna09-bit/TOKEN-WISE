import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import os from 'node:os';
import { performance } from 'node:perf_hooks';
import { createHost, schema } from './adapter.mjs';
import { assess } from './oracle.mjs';

const root = new URL('../../../', import.meta.url);
const docs = 'docs/research/phase-6-6d/';
const tools = 'tools/qualification/phase-6-6d/';
const read = path => readFileSync(new URL(path, root));
const json = path => JSON.parse(read(path));
const hash = data => createHash('sha256').update(data).digest('hex');
const artifacts = [
  ...['EXPERIMENT_PROTOCOL.md', 'corpus.json', 'oracle.json'].map(file => docs + file),
  ...['adapter.mjs', 'oracle.mjs', 'run.mjs'].map(file => tools + file),
  'packages/benchmark/src/runtime/runtime.ts',
  'tools/tokenwise.mjs',
];
const provenance = Object.fromEntries(artifacts.map(file => [file, hash(read(file).toString().replace(/\r\n/g, '\n'))]));
const revision = '1fe0ecb9c2e5c36715e2332ec92f1b6aecea2a49';
const [partition, ...extra] = process.argv.slice(2);
assert.equal(extra.length, 0);
if (partition === 'freeze') {
  console.log(JSON.stringify({ revision, provenance }, null, 2));
} else {
  assert(['dev', 'held'].includes(partition));
  if (partition === 'held') assert.deepEqual(json(docs + 'freeze.json'), { revision, provenance });
  const corpus = json(docs + 'corpus.json').cases.filter(item => item.partition === partition);
  const oracle = json(docs + 'oracle.json');
  assert(corpus.length > 0);
  assert.equal(new Set(corpus.map(item => item.id)).size, corpus.length);
  const inputs = corpus.map(item => {
    const raw = item.raw ?? JSON.stringify(item.records);
    return { schema, budget: 4096, ...item, raw, version: hash(raw) };
  });
  const host = createHost(inputs);
  function run(item, arm) {
    let wire = null;
    const details = oracle[item.id];
    const result = host(item, item.invalidStrategy ? 'invalid' : arm, details.fault, value => {
      assert.equal(wire, null);
      wire = value;
    });
    const before = performance.now();
    const quality = assess(result, wire, details[arm]);
    result.timing.validation = performance.now() - before;
    result.timing.total = result.elapsed + result.timing.validation;
    return { ...result, arm, eligible: item.eligible, quality, released: wire !== null,
      grossBytes: result.payloadBytes === null ? null : result.originalBytes - result.payloadBytes };
  }

  function sweep(index) {
    const order = index % 2 ? ['B', 'A'] : ['A', 'B'];
    return inputs.flatMap(item => order.map(arm => run(item, arm)));
  }
  const attempts = sweep(0);
  const timings = [];
  if (partition === 'held') {
    for (let i = 0; i < 5; i++) sweep(i);
    for (let i = 0; i < 30; i++) timings.push(...sweep(i));
  }
  // Each timed sample retains full byte and outcome accounting.
  const all = [...attempts, ...timings];
  console.log(JSON.stringify({
    revision, partition, environment: { node: process.version, os: os.platform(), release: os.release(), cpu: os.cpus()[0].model },
    provenance, attempts, timings, validationFailures: all.filter(row => row.quality !== 'PASS').length,
  }, null, 2));
  if (all.some(row => row.quality !== 'PASS')) process.exitCode = 1;
}
