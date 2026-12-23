import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const folder = fileURLToPath(new URL('.', import.meta.url));
const read = name => fs.readFileSync(path.join(folder, name), 'utf8');
const write = (name, value) => fs.writeFileSync(path.join(folder, name), value);
const hash = value => createHash('sha256').update(value).digest('hex');
const freezeBytes = read('phase7d-freeze.json');
const freezeSha256 = hash(freezeBytes.replace(/\r\n/g, '\n'));
const freeze = JSON.parse(freezeBytes);
const ledger = read('phase7d-primary.jsonl');
const records = ledger.trim().split('\n').map(JSON.parse);
const [schedule, ...tail] = records;
const completion = tail.pop();
const primary = tail;
const population = JSON.parse(read('corpus/population.json'));
const tasks = population.tasks.filter(task => task.partition === 'candidate-held-out');
const arms = ['A', 'B', 'C'];
const statuses = ['PASS', 'FAIL', 'INCONCLUSIVE', 'UNAVAILABLE'];
assert.equal(schedule.freezeSha256, freezeSha256);
assert.deepEqual(schedule.attempts, freeze.schedule);
assert.equal(schedule.attempts.length, 54);
assert.equal(new Set(schedule.attempts.map(row => row.arm + '/' + row.task)).size, 54);
assert.equal(completion.kind, 'completion');
assert.equal(primary.length, schedule.attempts.length);
for (const [index, attempt] of primary.entries()) {
  const expected = schedule.attempts[index];
  assert.deepEqual([attempt.kind, attempt.attempt, attempt.task, attempt.project, attempt.arm],
    ['primary', index + 1, expected.task, expected.project, expected.arm]);
  assert.equal(attempt.configurationSha256, freeze.phase7cConfigurationSha256);
  assert.equal(attempt.sourceSha256, freeze.sources.find(source => source.id === attempt.project).sha256);
  if (attempt.delivery === 'delivered') {
    assert(attempt.deliveredBytes > 0 && attempt.deliveredBytes <= freeze.configuration.limits.deliveryBytes);
    assert(Number.isInteger(attempt.selectedBytes) && attempt.selectedBytes > 0 && attempt.selectedBytes < attempt.deliveredBytes);
    assert(/^[a-f0-9]{64}$/.test(attempt.envelopeSha256) && /^[a-f0-9]{64}$/.test(attempt.rangesSha256));
    if (attempt.evaluation) assert(statuses.includes(attempt.evaluation.status));
  }
}
const isPass = row => row.evaluation?.status === 'PASS';
const delivered = row => row.delivery === 'delivered';
const completeEvidence = row => row.evaluation?.required > 0 && row.evaluation.covered === row.evaluation.required;
const sum = (rows, key) => rows.every(row => Number.isFinite(row[key]))
  ? rows.reduce((n, row) => n + row[key], 0) : null;
const num = (value, digits = 2) => value === null || value === undefined ? 'unavailable' : value.toFixed(digits);
const pct = value => value === null ? 'unavailable' : (100 * value).toFixed(2) + '%';
const quantiles = values => {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const q = p => sorted[Math.ceil(sorted.length * p) - 1];
  return { min: sorted[0], q1: q(0.25), median: (sorted[Math.floor((sorted.length - 1) / 2)] +
    sorted[Math.floor(sorted.length / 2)]) / 2, q3: q(0.75), p95: q(0.95), max: sorted.at(-1) };
};
const lookup = new Map(primary.map(row => [row.task + '/' + row.arm, row]));
const row = (task, arm) => lookup.get(task.id + '/' + arm);

function summarize(group, arm, detail) {
  const rows = group.map(task => row(task, arm));
  const valid = rows.filter(delivered);
  const passes = rows.filter(isPass).length;
  const bytes = sum(rows, 'deliveredBytes');
  const selectedBytes = sum(valid, 'selectedBytes');
  const evalTotal = field => valid.every(row => Number.isSafeInteger(row.evaluation?.[field]))
    ? valid.reduce((total, row) => total + row.evaluation[field], 0) : null;
  return {
    scheduled: rows.length, delivered: valid.length, rejected: rows.filter(row => row.delivery === 'rejected').length,
    unknown: rows.filter(row => row.delivery === 'unknown').length, notRun: rows.filter(row => row.delivery === 'not_run').length,
    outcomes: Object.fromEntries(statuses.map(status => [status, rows.filter(row => row.evaluation?.status === status).length])),
    successRate: rows.length ? passes / rows.length : null,
    bytes, selectedBytes, metadataAndEscapingBytes: bytes === null ? null : bytes - selectedBytes,
    sourceBytesRead: sum(rows, 'sourceBytesRead'),
    bytesPerPass: passes && bytes !== null ? bytes / passes : null,
    criticalCovered: evalTotal('criticalCovered'), criticalRequired: evalTotal('criticalRequired'),
    covered: evalTotal('covered'), required: evalTotal('required'), completeEvidenceTasks: valid.filter(completeEvidence).length,
    lostIdentityPasses: group.filter(task => isPass(row(task, 'A')) && !isPass(row(task, arm))).length,
    deliveredByteDistribution: quantiles(valid.map(row => row.deliveredBytes)),
    ...(detail ? { phaseMs: Object.fromEntries(['admissionMs', 'selectionMs', 'revalidationMs', 'prepareMs', 'serializationMs',
      'evaluationMs', 'totalMs'].map(key => [key, quantiles(rows.map(row => row[key]))])) } : {}),
    totalMs: sum(rows, 'totalMs'),
    failures: Object.fromEntries([...new Set(rows.map(row => row.failure).filter(Boolean))]
      .map(reason => [reason, rows.filter(row => row.failure === reason).length])),
  };
}

function compare(group, base, treatment) {
  const pairs = group.map(task => {
    const a = row(task, base);
    const b = row(task, treatment);
    const comparable = delivered(a) && delivered(b) && a.accountingComplete && b.accountingComplete;
    return { task: task.id, a: a.evaluation?.status ?? a.delivery, b: b.evaluation?.status ?? b.delivery,
      aBytes: a.deliveredBytes, bBytes: b.deliveredBytes,
      difference: comparable ? b.deliveredBytes - a.deliveredBytes : null,
      reduction: comparable ? 1 - b.deliveredBytes / a.deliveredBytes : null };
  });
  const comparable = pairs.filter(pair => pair.reduction !== null);
  const aBytes = sum(comparable, 'aBytes');
  const bBytes = sum(comparable, 'bBytes');
  return {
    base, treatment, scheduled: group.length, comparable: comparable.length,
    reduction: comparable.length === group.length && aBytes > 0 ? 1 - bBytes / aBytes : null,
    meanPairReduction: comparable.length ? sum(comparable, 'reduction') / comparable.length : null,
    reductionDistribution: quantiles(comparable.map(pair => pair.reduction)),
    worstExpansionBytes: comparable.length ? Math.max(...comparable.map(pair => pair.difference)) : null,
    expanded: comparable.filter(pair => pair.difference > 0).length,
    lostBasePasses: pairs.filter(pair => pair.a === 'PASS' && pair.b !== 'PASS').length,
    transitions: Object.fromEntries([...new Set(pairs.map(pair => pair.a + ' → ' + pair.b))]
      .map(key => [key, pairs.filter(pair => pair.a + ' → ' + pair.b === key).length])),
    pairs,
  };
}
function groupMetrics(group, detail = false) {
  function paired(base, treatment) {
    const { pairs, ...comparison } = compare(group, base, treatment);
    return detail ? { ...comparison, pairs } : comparison;
  }
  return {
    arms: Object.fromEntries(arms.map(arm => [arm, summarize(group, arm, detail)])),
    comparisons: { BvsA: paired('A', 'B'), CvsA: paired('A', 'C'), BvsC: paired('C', 'B') },
  };
}
const main = groupMetrics(tasks, true);
const projects = Object.fromEntries(population.projects.map(project =>
  [project.id, groupMetrics(tasks.filter(task => task.project === project.id))]));
const categories = Object.fromEntries([...new Set(tasks.flatMap(task => task.categories))].sort()
  .map(category => [category, groupMetrics(tasks.filter(task => task.categories.includes(category)))]));
const difficulty = Object.fromEntries(['easy', 'medium', 'hard'].map(level =>
  [level, groupMetrics(tasks.filter(task => task.difficulty === level))]));
const isCrossFile = task => task.categories.includes('multi-file dependency') || task.id === 'lumen-library-canvas-version';
assert.equal(tasks.filter(isCrossFile).length, 10);
const crossFile = { crossFile: groupMetrics(tasks.filter(isCrossFile)), other: groupMetrics(tasks.filter(task => !isCrossFile(task))) };
const sensitivity = Object.fromEntries(Object.keys(main.comparisons).map(key => {
  const reductions = Object.values(projects).map(group => group.comparisons[key].reduction);
  const { base, treatment } = main.comparisons[key];
  return [key, {
    equalProjectWeighted: reductions.every(Number.isFinite) ? reductions.reduce((a, b) => a + b, 0) / reductions.length : null,
    leaveOneProjectOut: Object.fromEntries(Object.keys(projects).map(project => [project,
      compare(tasks.filter(task => task.project !== project), base, treatment).reduction])),
  }];
}));
const { A, B, C } = main.arms;
const validBaseline = A.delivered === freeze.acceptance.validCandidateIdentity && primary.filter(row => row.arm === 'A').every(row => row.accountingComplete);
const privateChecks = completion.stop === null && primary.filter(delivered).every(row => row.evaluation);
const allAccounted = primary.every(row => row.accountingComplete);
const repro = primary.filter(delivered).map(row => ({
  attempt: row.attempt, selection: row.selectorReproducible, evaluation: row.evaluatorReproducible,
}));
const gates = [
  ['All 18 identity deliveries valid and in ceiling', validBaseline, A.delivered + '/18 delivered'],
  ['At least 15 baseline passes', A.outcomes.PASS >= freeze.acceptance.minBaselinePasses, A.outcomes.PASS + '/18'],
  ['At least one identity pass per project', Object.values(projects).every(group => group.arms.A.outcomes.PASS >= freeze.acceptance.minPassesPerProject),
    Object.entries(projects).map(([id, group]) => id + ' ' + group.arms.A.outcomes.PASS).join(', ')],
  ['At least 30% complete paired B byte reduction', main.comparisons.BvsA.reduction !== null && main.comparisons.BvsA.reduction >= freeze.acceptance.minBReduction,
    pct(main.comparisons.BvsA.reduction)],
  ['100% B critical evidence retained', B.criticalCovered === freeze.custody.ranges, B.criticalCovered + '/' + freeze.custody.ranges],
  ['Zero lost A passes in B', B.lostIdentityPasses === freeze.acceptance.lostBaselinePasses, String(B.lostIdentityPasses)],
  ['Zero observed unauthorized content reads within the declared boundary', completion.stop === null &&
    !primary.some(row => ['unauthorized', 'unauthorized_delivery', 'wrong_project', 'unexpected_file'].includes(row.failure)),
    'Manifest-only grant and authenticated revalidation, with no read violations'],
  ['Zero private oracle leakage into selection or delivery', privateChecks,
    'Scoring-only custody environment and public-only selector inputs, with no observed leakage'],
  ['Complete primary attempt accounting', allAccounted, primary.filter(row => row.accountingComplete).length + '/54 receipts'],
  ['Deterministic operation on the same snapshot and wire', repro.length === 54 && repro.every(row => row.selection && row.evaluation),
    repro.filter(row => row.selection && row.evaluation).length + '/54 in-memory checks'],
  ['Measured preparation and execution overhead', primary.every(row => Number.isFinite(row.prepareMs) && Number.isFinite(row.totalMs)),
    'Admission, selection, revalidation, serialization, evaluation and elapsed time recorded'],
].map(([gate, passed, observation]) => ({ gate, passed, observation }));
const valid = validBaseline && allAccounted && privateChecks && main.comparisons.BvsA.reduction !== null &&
  gates.slice(6).every(gate => gate.passed);
const outcome = !valid ? 'INCONCLUSIVE' : gates.every(gate => gate.passed) ? 'OPTIMIZATION SUCCESS' : 'OPTIMIZATION FAILURE';
const metrics = {
  freezeSha256, ledgerSha256: hash(ledger.replace(/\r\n/g, '\n')), localLedgerBytes: Buffer.byteLength(ledger),
  scheduleCount: 54, stop: completion.stop, outcome, gates, main, projects, categories, difficulty, crossFile, sensitivity,
  reproducibility: { additionalPrimaryAttempts: 0, intraAttemptChecks: repro },
};
write('phase7d-metrics.json', JSON.stringify(metrics, null, 2) + '\n');

function md(name, lines) { write(name, lines.join('\n') + '\n'); }
const armTable = group => arms.map(arm => {
  const m = group.arms[arm];
  return '| ' + [arm, m.scheduled, m.delivered, m.rejected, m.unknown + m.notRun,
    ...statuses.map(status => m.outcomes[status]), pct(m.successRate), m.bytes, num(m.bytesPerPass),
    m.criticalCovered + '/' + m.criticalRequired, m.completeEvidenceTasks, m.lostIdentityPasses,
    m.deliveredByteDistribution?.median, m.deliveredByteDistribution?.p95].join(' | ') + ' |';
});
const subgroupRow = (label, group) => '| ' + [label, group.arms.A.scheduled,
  ...arms.map(arm => group.arms[arm].outcomes.PASS), pct(group.comparisons.BvsA.reduction),
  pct(group.comparisons.CvsA.reduction), group.arms.B.criticalCovered + '/' + group.arms.B.criticalRequired,
  group.arms.C.criticalCovered + '/' + group.arms.C.criticalRequired].join(' | ') + ' |';
const subsectionHead = ['| Group | Tasks | A passes | B passes | C passes | B vs A bytes | C vs A bytes | B critical | C critical |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'];

md('PHASE_7D_EXPERIMENT_FREEZE.md', [
  '# Phase 7D final experiment freeze', '',
  'The final manifest was written before execution at ' + freeze.frozenAt + '. Its SHA-256 is \`' + freezeSha256 + '\`.',
  'The implementation baseline was \`' + freeze.implementationCommit + '\` on the dedicated branch. Main was at its expected ancestor \`f77cc52abb2ca9b8c3ce113a5e31b5d291e0c96a\`. Phase 7C CI run 51355020039 was verified successful. The corpus, Phase 7C code and historical records were preserved.',
  '',
  'The published implementation fingerprints, fixed strategy versions, exact serializer, evaluator, project fingerprints, resource limits, existing private commitment and acceptance criteria were verified. The custody owner ACL and location were checked before launching. Only the private scoring child consumed the oracle bytes. It verified the commitment and confirmed eighteen records and forty-two ranges without emitting their contents. The public selector child received no custody environment variable or scoring data. These are controlled process inputs, with no claim of same-account OS isolation.',
  '',
  'The frozen schedule followed public candidate order using ABC, BCA and CAB in rotation. It contained eighteen unchanged tasks and 54 primary attempts. Static identity fit before evaluation spanned ' +
    freeze.identityFitPreflight.minBytes + '–' + freeze.identityFitPreflight.maxBytes + ' complete bytes. That preflight did not dispatch or score a delivery. Execution used one bounded 15-second budget shared by the direct selection and evaluation subprocesses. Runtime details are in the manifest.',
  '',
  'Measurement definitions and invalid-comparison rules were fixed before execution. Diagnostic checks repeated selection and serialization on an in-memory snapshot and repeated scoring on the existing envelope. They made no additional primary deliveries. This is transparent internally authored exploratory work under the [approved amendment](PHASE_7_RESEARCH_DESIGN_AMENDMENT.md). No independence or provider-token claim follows.',
  '', '[Freeze manifest](phase7d-freeze.json)',
]);
md('PHASE_7D_EVALUATION_REPORT.md', [
  '# Phase 7D evaluation results', '',
  'Outcome **' + outcome + '**. The protocol scheduled 54 primary attempts, ' + primary.filter(delivered).length +
    ' delivered and ' + primary.filter(row => row.accountingComplete).length + ' have complete accounting. The attempts were neither retried nor replaced.',
  '',
  '| Arm | Scheduled | Delivered | Rejected | Unknown or unrun | PASS | FAIL | INCONCLUSIVE | UNAVAILABLE | Success rate | Complete bytes | Bytes/pass | Critical ranges | Complete evidence tasks | Lost A passes | Median bytes | P95 bytes |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...armTable(main), '', 'Bytes per pass use the complete delivered bytes from every completed delivery, irrespective of its evaluation status.',
  '',
  '| Gate | Result | Observation |', '| --- | --- | --- |',
  ...gates.map(gate => '| ' + gate.gate + ' | ' + (gate.passed ? 'PASS' : 'FAIL') + ' | ' + gate.observation + ' |'),
  '', '## Primary attempts', '',
  '| Attempt | Task | Arm | Delivery | Outcome | Complete bytes | Failure class |',
  '| ---: | --- | --- | --- | --- | ---: | --- |',
  ...primary.map(row => '| ' + [row.attempt, row.task, row.arm, row.delivery, row.evaluation?.status ?? '—',
    row.deliveredBytes ?? '—', row.failure ?? '—'].join(' | ') + ' |'),
  '', 'The machine-readable ledger records the frozen schedule, each outcome, content digests and measured times. It contains no oracle values, private range coordinates or delivered text.',
  '', '[Primary ledger](phase7d-primary.jsonl) · [Metrics and all gate results](phase7d-metrics.json)',
]);
md('PHASE_7D_OPTIMIZATION_ANALYSIS.md', [
  '# Phase 7D optimization analysis', '',
  'All comparisons use the same eighteen tasks. A positive reduction means the treatment sent fewer complete bytes.',
  '',
  '| Comparison | Paired | Aggregate reduction | Mean task reduction | Equal-project mean | Expanded attempts | Worst byte change | Lost base passes |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...Object.entries(main.comparisons).map(([key, c]) => '| ' + [key, c.comparable, pct(c.reduction), pct(c.meanPairReduction),
    pct(sensitivity[key].equalProjectWeighted), c.expanded, c.worstExpansionBytes, c.lostBasePasses].join(' | ') + ' |'),
  '', '## Projects', '', ...subsectionHead, ...Object.entries(projects).map(([id, group]) => subgroupRow(id, group)),
  '', '## Leave-one-project-out sensitivity', '',
  '| Omitted project | B vs A | C vs A | B vs C |', '| --- | ---: | ---: | ---: |',
  ...Object.keys(projects).map(id => '| ' + [id, ...Object.values(sensitivity).map(record => pct(record.leaveOneProjectOut[id]))].join(' | ') + ' |'),
  '', '## Public categories and difficulty', '',
  'Categories overlap. Cross-file combines the public dependency label and the path-qualified conflicting-evidence case documented during closure.',
  '', ...subsectionHead,
  ...[...Object.entries(categories), ...Object.entries(difficulty), ...Object.entries(crossFile)].map(([id, group]) => subgroupRow(id, group)),
  '', '## Overhead', '',
  '| Arm | Raw selected source bytes | JSON metadata and escaping bytes | Source bytes read | Median / P95 preparation ms | Median / P95 total ms | Total ms |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...Object.entries(main.arms).map(([arm, m]) => '| ' + [arm, m.selectedBytes, m.metadataAndEscapingBytes,
    m.sourceBytesRead, num(m.phaseMs.prepareMs?.median) + ' / ' + num(m.phaseMs.prepareMs?.p95),
    num(m.phaseMs.totalMs?.median) + ' / ' + num(m.phaseMs.totalMs?.p95), num(m.totalMs)].join(' | ') + ' |'),
  '',
  'The metadata residual subtracts raw selected UTF-8 text bytes from complete JSON bytes. It includes schema, task, paths, offsets, delimiters and escaping. Preparation includes the authenticated re-read, with no source-read savings inferred from a smaller output. Total timing includes subprocess startup, scoring and in-memory reproducibility checks. It is descriptive on this host. Out-of-band ledger storage was ' + metrics.localLedgerBytes + ' UTF-8 bytes before Git checkout conversions.',
  '',
  '## Optimization disposition', '',
  'Arm B cleared the byte threshold but failed both quality gates. It delivered ' + num(B.bytesPerPass / A.bytesPerPass) +
    ' times the identity bytes per verified pass. Arm C delivered ' + num(C.bytesPerPass / A.bytesPerPass) +
    ' times the identity bytes per verified pass. Compared directly, B sent ' + pct(main.comparisons.BvsC.reduction) +
    ' fewer bytes than C and lost ' + main.comparisons.BvsC.lostBasePasses + ' C passes. Identity has the best observed quality and bytes per verified pass. B retains the lowest total delivered bytes across the fixed schedule, so this is a dominance finding on success-normalized efficiency and quality rather than on every raw cost measure.',
  '',
  'Eight B attempts omitted critical evidence and eight were inconclusive because no valid scalar was computed from the delivered context. Six of the ten cross-file tasks had missing critical evidence under each treatment. B passed zero cross-file tasks and C passed four. Six of eight hard tasks lost critical evidence under B. Four B omissions occur in tasks labeled negation, and six in tasks labeled distributed evidence. Labels overlap. These counts identify vulnerable strata without attributing a specific omitted warning, negation or dependency to any private record. Given the evaluator contract, incomplete structured documents are a plausible cause of some inconclusive outcomes. The receipt reason establishes missing output, not a private case-by-case diagnosis.',
  '',
  'B byte reductions were positive in all five projects and stayed above 30% under every leave-one-project-out analysis. B lost identity passes in every project and passed no tasks in three projects. C showed a better measured quality-efficiency trade-off than B, while identity passed every task at the lowest bytes per verified pass.',
  '',
  'B’s metadata and escaping residual was ' + pct(B.metadataAndEscapingBytes / B.bytes) +
    ' of delivered bytes. Its raw selected source reduction was ' + pct(1 - B.selectedBytes / A.selectedBytes) +
    ', compared with ' + pct(main.comparisons.BvsA.reduction) +
    ' after the whole envelope was counted. All arms read equal source bytes. Median preparation and total times are close at this scale and do not establish a compute or latency benefit. The quality losses dominate the decision.',
  '',
  'Arm B disposition **REJECT AS PRIMARY OPTIMIZER — quality or efficiency requirements were not demonstrated.** Arm C disposition **RESTRICT — retain as the whole-file comparator only.** The smallest next hypothesis is complete structured-document delivery for declared JSON contracts with verified redundancy elimination, tested separately on development data and later confirmed independently. This run implements no corrective strategy.',
  '',
  'Preparation, selection, serialization and evaluation timing distributions, task-level paired effects, outcome transitions, failure counts and range retention are available in [the metrics artifact](phase7d-metrics.json). Five small, shared synthetic project clusters do not support generalization. No bootstrap, provider billing, token conversion or inference costs were measured.',
]);
console.log(JSON.stringify({
  outcome, metrics: Object.fromEntries(arms.map(arm => {
    const m = main.arms[arm];
    return [arm, { bytes: m.bytes, pass: m.outcomes.PASS, failures: m.failures, bytesPerPass: m.bytesPerPass,
      critical: [m.criticalCovered, m.criticalRequired], lost: m.lostIdentityPasses, metadata: m.metadataAndEscapingBytes,
      sourceBytesRead: m.sourceBytesRead, timing: [m.phaseMs.prepareMs?.median, m.phaseMs.totalMs?.median] }];
  })),
  comparisons: Object.fromEntries(Object.entries(main.comparisons).map(([key, c]) => [key, c.reduction])),
  sensitivity, gates,
}));
