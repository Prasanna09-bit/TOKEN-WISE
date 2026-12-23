import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { admit, hash, limits, prepareDelivery, Rejection, serialize } from './phase7c-delivery.mjs';
import { evaluateDelivery, verifyAccounting } from './phase7c-evaluator.mjs';

const folder = fileURLToPath(new URL('.', import.meta.url));
const script = fileURLToPath(import.meta.url);
const corpus = path.join(folder, 'corpus');
const read = filename => JSON.parse(fs.readFileSync(filename, 'utf8'));
const corpusManifest = path.join(corpus, 'population.json');
const implementationManifest = path.join(folder, 'phase7c-implementation-commitment.json');
const freezePath = path.join(folder, 'phase7d-freeze.json');
const ledgerPath = path.join(folder, 'phase7d-primary.jsonl');
const approvedCommit = '9edf0c81e0fb9e4bd0da948fe08fec087e4dd89c';
const population = () => read(corpusManifest);
const commitment = () => read(implementationManifest);
const candidates = manifest => manifest.tasks.filter(task => task.partition === 'candidate-held-out');
const stableHash = name => hash(fs.readFileSync(path.join(folder, name), 'utf8').replace(/\r\n/g, '\n'));
const shaFile = (name) => hash(fs.readFileSync(name));
const childEnvironment = () => process.platform === 'win32' ? { SystemRoot: process.env.SystemRoot } : {};

function invoke(mode, input, timeout, custody = false) {
  if (timeout < 1) throw new Rejection('supervisor_timeout');
  const env = childEnvironment();
  if (custody) {
    assert(process.env.PHASE7D_PRIVATE_INPUT, 'authorized custody input is missing');
    env.PHASE7D_PRIVATE_INPUT = process.env.PHASE7D_PRIVATE_INPUT;
  }
  const child = spawnSync(process.execPath, [script, mode], {
    env, input: JSON.stringify(input), encoding: 'utf8', timeout: Math.floor(timeout),
    killSignal: 'SIGKILL', maxBuffer: 512 * 1024, windowsHide: true,
  });
  if (child.error?.code === 'ETIMEDOUT') throw new Rejection('supervisor_timeout');
  if (child.error || child.status !== 0) throw new Rejection('worker_failure');
  return JSON.parse(child.stdout);
}

function verifyPublic() {
  const manifest = population();
  const frozen = commitment();
  assert.equal(execGit(['rev-parse', 'HEAD']), approvedCommit);
  assert.equal(execGit(['status', '--porcelain', '--untracked-files=no']), '');
  assert.equal(manifest.status, 'candidate-inactive');
  assert.equal(frozen.candidateActive, false);
  assert.equal(manifest.tasks.length, 30);
  assert.equal(manifest.projects.length, 5);
  assert.equal(candidates(manifest).length, 18);
  assert.equal(manifest.tasks.filter(task => task.partition === 'development').length, 12);
  assert.equal(manifest.projects.reduce((n, project) => n + project.files.length, 0), 23);
  assert.equal(hash(JSON.stringify(manifest.tasks)), manifest.taskRecordsSha256);
  assert.equal(manifest.taskRecordsSha256, frozen.populationCommitment);
  assert.deepEqual(manifest.candidateOracleCommitment, frozen.candidateOracleCommitment);
  assert.deepEqual(frozen.configuration.limits, limits);
  for (const item of frozen.implementation) assert.equal(stableHash(item.name), item.sha256);
  for (const project of manifest.projects) {
    assert.equal(project.root, 'projects/' + project.id);
    assert.equal(project.sourceManifestSha256, hash(JSON.stringify(project.files)));
    assert.equal(project.sourceManifestSha256, frozen.sources.find(item => item.id === project.id).sha256);
  }
  return { manifest, frozen };
}

function execGit(args) {
  const child = spawnSync('git', args, { encoding: 'utf8', windowsHide: true });
  assert.equal(child.status, 0, 'Git baseline verification failed');
  return child.stdout.trim();
}

function candidateSchedule(manifest, configuration) {
  return candidates(manifest).flatMap((task, index) => [...configuration.order[index % 3]]
    .map(arm => ({ task: task.id, project: task.project, arm })));
}

function privateRecords(manifest) {
  const filename = process.env.PHASE7D_PRIVATE_INPUT;
  assert(filename && fs.lstatSync(filename).isFile() && !fs.lstatSync(filename).isSymbolicLink());
  const raw = fs.readFileSync(filename);
  assert.equal(hash(raw), manifest.candidateOracleCommitment.digest);
  const oracle = JSON.parse(raw.toString('utf8'));
  assert.equal(oracle.schema, 'phase7b-candidate-oracle-v1');
  assert(/^[a-f0-9]{64}$/.test(oracle.nonce));
  assert.deepEqual(oracle.records.map(record => record.id), candidates(manifest).map(task => task.id));
  assert.equal(oracle.records.reduce((total, record) => total + record.ranges.length, 0), 42);
  return oracle.records;
}

function publicPick({ task, project, arm }) {
  // This worker is given a public task, project manifest and arm, with no custody input.
  assert.equal(process.env.PHASE7D_PRIVATE_INPUT, undefined);
  const row = { sourceBytesRead: 0, admission: 'not_started', selection: 'not_started', failure: null };
  const start = performance.now();
  const grant = { root: path.join(corpus, 'projects', project.id), project: project.id,
    permits: (id, filename) => id === project.id && project.files.some(file => file.path === filename) };
  const deadline = start + limits.deadlineMs;
  try {
    const snapshot = admit(grant, project, row, deadline);
    row.admission = 'admitted';
    row.admissionMs = performance.now() - start;
    const selectionStart = performance.now();
    const selected = prepareDelivery(task, project.id, snapshot.sources, arm);
    row.selection = 'selected';
    row.selectionMs = performance.now() - selectionStart;
    const revalidationStart = performance.now();
    snapshot.revalidate();
    row.revalidationMs = performance.now() - revalidationStart;
    row.prepareMs = performance.now() - start;
    const serializationStart = performance.now();
    const delivery = serialize(selected);
    row.serializationMs = performance.now() - serializationStart;
    row.selectedBytes = selected.envelope.segments.reduce((total, item) => total + Buffer.byteLength(item.text), 0);
    row.deliveredBytes = delivery.bytes;
    row.envelopeSha256 = delivery.sha256;
    row.delivery = 'delivered';
    row.segmentCount = selected.envelope.segments.length;
    row.rangesSha256 = hash(JSON.stringify(selected.envelope.segments.map(({ path, start, end }) => ({ path, start, end }))));
    try {
      const repeat = serialize(prepareDelivery(task, project.id, snapshot.sources, arm));
      row.selectorReproducible = delivery.wire.equals(repeat.wire);
    } catch {
      row.selectorReproducible = false;
    }
    return { row, wire: delivery.wire.toString('utf8'), sources: snapshot.sources };
  } catch (error) {
    row.failure = error instanceof Rejection ? error.message : 'selector_worker_error';
    row.delivery = 'rejected';
    row.deliveredBytes = 0;
    row.envelopeSha256 = null;
    row.prepareMs = performance.now() - start;
    if (row.admission === 'not_started' || row.selection === 'selected') row.admission = 'rejected';
    else row.selection = 'rejected';
    return { row };
  }
}

function privateEvaluate({ wire, sources, sourceSha256 }) {
  const start = performance.now();
  const manifest = population();
  const envelope = JSON.parse(wire);
  const task = candidates(manifest).find(item => item.id === envelope.task.id);
  assert(task && task.project === envelope.project);
  const oracle = privateRecords(manifest).find(item => item.id === task.id);
  const evaluation = evaluateDelivery(envelope, { sha256: sourceSha256, sources }, oracle);
  const evaluationMs = performance.now() - start;
  const repeat = evaluateDelivery(envelope, { sha256: sourceSha256, sources }, oracle);
  return { evaluation, evaluationMs, evaluatorReproducible: JSON.stringify(evaluation) === JSON.stringify(repeat) };
}

function freeze() {
  const { manifest, frozen } = verifyPublic();
  const custody = invoke('--private-check', null, limits.deadlineMs, true);
  assert.deepEqual(custody, { commitmentVerified: true, records: 18, ranges: 42 });
  const validation = [];
  for (const task of candidates(manifest)) {
    const project = manifest.projects.find(project => project.id === task.project);
    const snapshot = admit({ root: path.join(corpus, project.root), project: project.id,
      permits: (id, name) => id === project.id && project.files.some(file => file.path === name) },
    project, { sourceBytesRead: 0 });
    validation.push(serialize(prepareDelivery(task, project.id, snapshot.sources, 'A')).bytes);
  }
  const schedule = candidateSchedule(manifest, frozen.configuration);
  assert.equal(schedule.length, 54);
  const record = {
    schema: 'phase7d-final-freeze-v1', frozenAt: new Date().toISOString(), implementationCommit: approvedCommit,
    classification: 'transparent internally authored controlled offline exploratory research',
    publicPopulationSha256: manifest.taskRecordsSha256, oracleCommitment: manifest.candidateOracleCommitment,
    custody, phase7cConfigurationSha256: frozen.configurationSha256, implementation: frozen.implementation,
    phase7dCoordinatorSha256: stableHash(path.basename(script)), sources: frozen.sources, configuration: frozen.configuration,
    acceptance: frozen.acceptance, runtime: { node: process.version, v8: process.versions.v8, platform: process.platform, arch: process.arch },
    schedule, identityFitPreflight: { count: validation.length, minBytes: Math.min(...validation), maxBytes: Math.max(...validation) },
    measurements: {
      bytes: 'complete exact UTF-8 JSON wire; selected UTF-8 source recorded separately',
      reads: 'admitted source bytes including successful revalidation reads',
      timing: 'monotonic measured admission, selection, revalidation, serialization, evaluation, and total elapsed milliseconds',
      diagnostics: 'repeat selection and serialization on the same in-memory snapshot and repeat evaluation on the same delivered envelope; no extra primary delivery',
      deadline: 'direct supervised selector and evaluator children share one 15000 ms wall-clock budget per primary attempt',
      pairing: 'all 18 projected pairs required for aggregate reduction; rejected/unknown delivery invalidates primary comparison',
    },
  };
  fs.writeFileSync(freezePath, JSON.stringify(record, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify({ freezeSha256: shaFile(freezePath), ...record.identityFitPreflight, custody }));
}

function run() {
  const { manifest, frozen } = verifyPublic();
  const record = read(freezePath);
  assert.equal(record.implementationCommit, approvedCommit);
  assert.equal(record.phase7dCoordinatorSha256, stableHash(path.basename(script)));
  assert.equal(record.publicPopulationSha256, manifest.taskRecordsSha256);
  assert.deepEqual(record.oracleCommitment, manifest.candidateOracleCommitment);
  assert.deepEqual(record.acceptance, frozen.acceptance);
  assert.deepEqual(record.configuration, frozen.configuration);
  assert.deepEqual(record.schedule, candidateSchedule(manifest, frozen.configuration));
  assert.equal(record.runtime.node, process.version);
  assert.deepEqual(invoke('--private-check', null, limits.deadlineMs, true), record.custody);
  const fd = fs.openSync(ledgerPath, 'wx');
  let stop = null;
  const log = row => fs.writeSync(fd, JSON.stringify(row) + '\n');
  try {
    log({ kind: 'schedule', freezeSha256: shaFile(freezePath), attempts: record.schedule });
    for (const [index, item] of record.schedule.entries()) {
      const start = performance.now();
      const remaining = () => limits.deadlineMs - (performance.now() - start);
      const task = candidates(manifest).find(task => task.id === item.task);
      const project = manifest.projects.find(project => project.id === item.project);
      const row = { kind: 'primary', attempt: index + 1, ...item, sourceSha256: project.sourceManifestSha256,
        configurationSha256: frozen.configurationSha256, delivery: 'not_run', evaluation: null, failure: stop,
        sourceBytesRead: null, deliveredBytes: null, selectedBytes: null };
      if (!stop) {
        try {
          const delivery = invoke('--select', { task, project, arm: item.arm }, remaining());
          Object.assign(row, delivery.row);
          if (row.delivery === 'delivered') {
            assert.equal(hash(delivery.wire), row.envelopeSha256);
            assert.equal(Buffer.byteLength(delivery.wire), row.deliveredBytes);
            const result = invoke('--evaluate', { wire: delivery.wire, sources: delivery.sources,
              sourceSha256: project.sourceManifestSha256 }, remaining(), true);
            Object.assign(row, result, { failure: result.evaluation.reason });
            if (!row.selectorReproducible || !row.evaluatorReproducible) stop = 'reproducibility_failure';
            if (['unauthorized_delivery', 'stale_fingerprint', 'invalid_oracle_range',
              'source_text_changed', 'invalid_range'].includes(row.failure)) stop = row.failure;
          } else if (!['empty_delivery', 'envelope_ceiling'].includes(row.failure)) stop = row.failure;
        } catch (error) {
          row.failure = error instanceof Rejection ? error.message : 'integrity_failure';
          if (row.delivery !== 'delivered') row.delivery = 'unknown';
          stop = row.failure;
        }
        row.totalMs = performance.now() - start;
        row.accountingComplete = verifyAccounting({ ...row, ranges: row.segmentCount ? [row.rangesSha256] : [] });
      } else {
        row.totalMs = null;
        row.accountingComplete = false;
      }
      log(row);
    }
    log({ kind: 'completion', stop });
  } finally {
    fs.closeSync(fd);
  }
  console.log(JSON.stringify({ scheduled: record.schedule.length, stop }));
}

try {
  const mode = process.argv[2];
  if (mode === '--freeze') freeze();
  else if (mode === '--run') run();
  else if (mode === '--private-check') {
    const records = privateRecords(population());
    console.log(JSON.stringify({ commitmentVerified: true, records: records.length, ranges: records.reduce((n, record) => n + record.ranges.length, 0) }));
  } else if (mode === '--select' || mode === '--evaluate') {
    const input = JSON.parse(fs.readFileSync(0, 'utf8'));
    const result = mode === '--select' ? publicPick(input) : privateEvaluate(input);
    process.stdout.write(JSON.stringify(result));
  } else throw new Error('unknown operation');
} catch {
  // Private child assertions must never emit their values or personal paths.
  console.error('Phase 7D command failed its integrity or custody preflight.');
  process.exitCode = 1;
}
