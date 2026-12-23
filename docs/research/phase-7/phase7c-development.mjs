
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { admit, hash, limits, prepareDelivery, Rejection, serialize, version } from './phase7c-delivery.mjs';
import { evaluateDelivery, verifyAccounting } from './phase7c-evaluator.mjs';

const home = fileURLToPath(new URL('.', import.meta.url));
const corpus = path.join(home, 'corpus');
const script = fileURLToPath(import.meta.url);
const read = filename => JSON.parse(fs.readFileSync(filename, 'utf8'));
const configuration = {
  version, evaluator: 'phase7c-path-aware-v1',
  A: 'identity', B: 'ascii-overlap-2-neighbors-20-lines-greedy-path', C: 'distinct-term-overlap-greedy-whole-file',
  limits, order: ['ABC', 'BCA', 'CAB'],
};
const configurationSha256 = hash(JSON.stringify(configuration));

export function runAttempt({ run, task, project, oracle, arm }, deadline = performance.now() + limits.deadlineMs) {
  const started = performance.now();
  const row = {
    experiment: 'phase7c-development', run, id: run + '/' + task.id + '/' + arm, task: task.id, project: project.id, arm,
    strategyVersion: version, configurationSha256, sourceSha256: project.sourceManifestSha256,
    admission: 'not_started', selection: 'not_started', delivery: 'not_delivered', evaluation: null, failure: null,
    deliveredBytes: 0, selectedBytes: null, sourceBytesRead: 0, envelopeSha256: null, ranges: [],
    prepareMs: null, serializationMs: null, evaluationMs: null, totalMs: null,
  };
  const grant = {
    project: project.id, root: path.join(corpus, 'projects', project.id),
    permits: (identity, filename) => identity === project.id && project.files.some(file => file.path === filename),
  };
  let stage = 'admission';
  try {
    const snapshot = admit(grant, project, row, deadline);
    row.admission = 'admitted';
    stage = 'selection';
    const selected = prepareDelivery({ id: task.id, project: task.project, query: task.query, output: task.output },
      project.id, snapshot.sources, arm);
    row.selection = 'selected';
    stage = 'revalidation';
    snapshot.revalidate();
    row.prepareMs = performance.now() - started;
    stage = 'serialization';
    const serialStart = performance.now();
    const delivery = serialize(selected);
    row.serializationMs = performance.now() - serialStart;
    if (performance.now() >= deadline) throw new Rejection('deadline');
    row.delivery = 'delivered';
    row.deliveredBytes = delivery.bytes;
    row.envelopeSha256 = delivery.sha256;
    row.selectedBytes = selected.envelope.segments.reduce((sum, item) => sum + Buffer.byteLength(item.text), 0);
    row.ranges = selected.envelope.segments.map(({ path, start, end }) => ({ path, start, end }));
    stage = 'evaluation';
    const evalStart = performance.now();
    row.evaluation = evaluateDelivery(JSON.parse(delivery.wire.toString('utf8')),
      { sha256: project.sourceManifestSha256, sources: snapshot.sources }, oracle);
    row.evaluationMs = performance.now() - evalStart;
    row.failure = row.evaluation.reason;
  } catch (error) {
    row.failure = error instanceof Rejection ? error.message : stage + '_error';
    if (stage === 'admission' || stage === 'revalidation') row.admission = 'rejected';
    if (stage === 'selection') row.selection = 'rejected';
    if (row.delivery === 'delivered') row.evaluation = { status: 'UNAVAILABLE', reason: row.failure };
    else row.delivery = 'rejected';
    row.prepareMs ??= performance.now() - started;
  }
  row.totalMs = performance.now() - started;
  row.accountingComplete = verifyAccounting(row);
  return row;
}

export function supervised(args, input, timeout = limits.deadlineMs) {
  const start = performance.now();
  const child = spawnSync(process.execPath, [script, ...args], {
    input: JSON.stringify(input), encoding: 'utf8', timeout, killSignal: 'SIGKILL', maxBuffer: 128 * 1024,
    windowsHide: true, env: process.platform === 'win32' ? { SystemRoot: process.env.SystemRoot } : {},
  });
  return { child, elapsedMs: performance.now() - start };
}

function attempt(input) {
  const { child, elapsedMs } = supervised(['--attempt'], input);
  if (child.error || child.status !== 0) {
    return {
      experiment: 'phase7c-development', run: input.run, id: input.run + '/' + input.task.id + '/' + input.arm,
      task: input.task.id, project: input.project.id, arm: input.arm, strategyVersion: version, configurationSha256,
      sourceSha256: input.project.sourceManifestSha256, admission: 'unknown', selection: 'unknown',
      delivery: 'unknown', execution: 'failed', evaluation: null, failure: child.error?.code === 'ETIMEDOUT' ? 'supervisor_timeout' : 'worker_failure',
      deliveredBytes: null, selectedBytes: null, sourceBytesRead: null, envelopeSha256: null, ranges: null,
      prepareMs: null, serializationMs: null, evaluationMs: null, totalMs: elapsedMs, accountingComplete: false,
    };
  }
  return { ...JSON.parse(child.stdout), supervisedMs: elapsedMs };
}

function projectDevelopment() {
  const publicPopulation = read(path.join(corpus, 'population.json'));
  const development = read(path.join(corpus, 'development-oracle.json'));
  const tasks = publicPopulation.tasks.filter(task => task.partition === 'development')
    .map(({ id, project, partition, difficulty, categories, query, output }) =>
      ({ id, project, partition, difficulty, categories, query, output }));
  assert.equal(publicPopulation.tasks.length, 30);
  assert.equal(publicPopulation.tasks.filter(task => task.partition === 'candidate-held-out').length, 18);
  assert.equal(tasks.length, 12);
  assert.deepEqual(tasks.map(task => task.id), development.records.map(record => record.id));
  assert.equal(development.schema, 'phase7b-development-oracle-v1');
  assert.deepEqual(publicPopulation.limits, Object.fromEntries(Object.keys(publicPopulation.limits).map(key => [key, limits[key]])));
  const projection = { limits: publicPopulation.limits, projects: publicPopulation.projects,
    candidateOracleCommitment: publicPopulation.candidateOracleCommitment, tasks };
  return { projection, oracle: development.records, populationCommitment: publicPopulation.taskRecordsSha256 };
}

const sum = (rows, key) => rows.some(row => row[key] === null) ? null : rows.reduce((value, row) => value + row[key], 0);
function quantiles(numbers) {
  const sorted = numbers.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return { median: null, p95: null };
  return { median: (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2,
    p95: sorted[Math.ceil(sorted.length * 0.95) - 1] };
}
function summarize(rows, oracle) {
  const criticalTotal = oracle.reduce((sum, item) => sum + item.ranges.filter(range => range.critical).length, 0);
  return Object.fromEntries(['A', 'B', 'C'].map(arm => {
    const attempts = rows.filter(row => row.arm === arm);
    const completed = attempts.filter(row => row.delivery === 'delivered');
    const passes = completed.filter(row => row.evaluation?.status === 'PASS').length;
    const evalCount = status => completed.filter(row => row.evaluation?.status === status).length;
    const pairs = attempts.map(row => [rows.find(base => base.task === row.task && base.arm === 'A'), row]);
    const comparable = pairs.filter(([base, row]) => base.delivery === 'delivered' && row.delivery === 'delivered');
    const baselineBytes = comparable.reduce((total, [base]) => total + base.deliveredBytes, 0);
    const treatmentBytes = comparable.reduce((total, [, row]) => total + row.deliveredBytes, 0);
    const bytes = sum(attempts, 'deliveredBytes');
    return [arm, {
      scheduled: attempts.length, delivered: completed.length, rejected: attempts.filter(row => row.delivery === 'rejected').length,
      failures: attempts.filter(row => row.delivery === 'unknown').length + evalCount('FAIL'),
      passes, inconclusive: evalCount('INCONCLUSIVE'), unavailable: evalCount('UNAVAILABLE'),
      criticalCovered: completed.reduce((total, row) => total + (row.evaluation?.criticalCovered ?? 0), 0), criticalTotal,
      completeEvidenceTasks: completed.filter(row => row.evaluation?.required > 0 && row.evaluation.covered === row.evaluation.required).length,
      bytes, bytesPerPass: passes && bytes !== null ? bytes / passes : null,
      deliveredBytes: quantiles(completed.map(row => row.deliveredBytes)),
      timing: Object.fromEntries(['prepareMs', 'serializationMs', 'evaluationMs', 'totalMs', 'supervisedMs']
        .map(key => [key, quantiles(attempts.map(row => row[key]))])),
      paired: {
        comparable: comparable.length, completeReduction: comparable.length === attempts.length ? 1 - treatmentBytes / baselineBytes : null,
        worstExpansionBytes: comparable.length ? Math.max(...comparable.map(([base, row]) => row.deliveredBytes - base.deliveredBytes)) : null,
        lostBaselinePasses: pairs.filter(([base, row]) => base.evaluation?.status === 'PASS' && row.evaluation?.status !== 'PASS').length,
        rows: pairs.map(([base, row]) => ({ task: row.task, baseline: base.evaluation?.status ?? base.delivery,
          outcome: row.evaluation?.status ?? row.delivery, difference: base.delivery === 'delivered' && row.delivery === 'delivered'
            ? row.deliveredBytes - base.deliveredBytes : null })),
      },
    }];
  }));
}

function stable(row) {
  const { run, id, prepareMs, serializationMs, evaluationMs, totalMs, supervisedMs, ...content } = row;
  return content;
}
function main(output, run) {
  assert(output && /^[a-z0-9-]+$/.test(run));
  const { projection, oracle, populationCommitment } = projectDevelopment();
  const schedule = projection.tasks.flatMap((task, index) => [...configuration.order[index % 3]].map(arm => ({
    task, arm, project: projection.projects.find(project => project.id === task.project), oracle: oracle[index],
  })));
  assert.equal(schedule.length, 36);
  const descriptor = fs.openSync(output, 'wx');
  const primary = [];
  try {
    // Reserve the run and full schedule before attempting any primary operation.
    fs.writeSync(descriptor, JSON.stringify({ kind: 'schedule', run, attempts: schedule.map(({ task, arm }) =>
      ({ task: task.id, arm })) }) + '\n');
    for (const input of schedule) {
      const row = attempt({ ...input, run });
      primary.push(row);
      fs.writeSync(descriptor, JSON.stringify({ kind: 'primary', ...row }) + '\n');
    }
    const repeats = Array.from({ length: 5 }, (_, index) => {
      const repeat = schedule.map(input => attempt({ ...input, run: run + '-repeat-' + (index + 1) }));
      const mismatches = repeat.filter((row, i) => JSON.stringify(stable(row)) !== JSON.stringify(stable(primary[i])))
        .map(row => row.id);
      return { index: index + 1, attempted: repeat.length, mismatches };
    });
    fs.writeSync(descriptor, JSON.stringify({ kind: 'summary', arms: summarize(primary, oracle), repeats }) + '\n');
  } finally {
    fs.closeSync(descriptor);
  }
  const implementation = ['phase7c-delivery.mjs', 'phase7c-evaluator.mjs', 'phase7c-development.mjs']
    .map(name => ({ name, sha256: hash(fs.readFileSync(path.join(home, name), 'utf8').replace(/\r\n/g, '\n')) }));
  return {
    schema: 'phase7c-commitment-v1', classification: 'transparent internal exploratory offline research',
    configuration, configurationSha256, implementation, implementationHashEncoding: 'UTF-8 with LF line endings',
    populationCommitment,
    candidateOracleCommitment: projection.candidateOracleCommitment,
    projectionSha256: hash(JSON.stringify(projection)), sources: projection.projects.map(project => ({
      id: project.id, sha256: project.sourceManifestSha256,
    })),
    toolchain: { node: process.version, v8: process.versions.v8, platform: process.platform, arch: process.arch },
    acceptance: { projects: 5, total: 30, development: 12, candidates: 18, validCandidateIdentity: 18,
      minBaselinePasses: 15, minPassesPerProject: 1, minBReduction: 0.30, criticalRetention: 1,
      lostBaselinePasses: 0, unauthorizedReads: 0, oracleLeakage: 0, completeAccounting: true,
      deterministicReproducibility: true, measuredPreparationOverhead: true },
    candidateActive: false,
  };
}
if (process.argv[1] && path.resolve(process.argv[1]) === script) {
  const [mode, output, run, commitment] = process.argv.slice(2);
  if (mode === '--attempt') process.stdout.write(JSON.stringify(runAttempt(JSON.parse(fs.readFileSync(0, 'utf8')))));
  else if (mode === '--synthetic-timeout') for (;;) { /* deliberate CPU-bound synthetic probe */ }
  else if (mode === '--development' && commitment) {
    fs.writeFileSync(commitment, JSON.stringify(main(output, run), null, 2) + '\n', { flag: 'wx' });
  } else throw new Error('Expected --development <new-ledger.jsonl> <run-id> <new-commitment.json>');
}
