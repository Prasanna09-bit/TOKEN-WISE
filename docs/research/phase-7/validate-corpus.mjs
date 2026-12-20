import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const start = performance.now();
const corpus = fileURLToPath(new URL('./corpus/', import.meta.url));
const digest = data => createHash('sha256').update(data).digest('hex');
const parse = data => JSON.parse(data.toString('utf8'));
const read = name => readFileSync(resolve(corpus, name));
const population = parse(read('population.json'));
const development = parse(read('development-oracle.json'));
const distribution = {
  'quay-access': [2, 4],
  'kiln-cli': [2, 4],
  'orchard-dispatch': [3, 3],
  'lumen-library': [2, 4],
  'ferry-handbook': [3, 3],
};
const developmentPartition = 'development';
const candidatePartition = 'candidate-held-out';
const { limits, projects, tasks } = population;
assert.deepEqual(limits, {
  deliveryBytes: 65536, sourceBytes: 65536, fileBytes: 32768,
  files: 24, depth: 8, queryCodeUnits: 512, attemptsPerArm: 1, retries: 0, deadlineMs: 15000,
});
assert.equal(population.status, 'candidate-inactive');
assert.equal(population.license, 'MIT');
assert.equal(population.provenance, 'original-synthetic');
assert.equal(population.taskRecordsSha256, digest(JSON.stringify(tasks)));
assert.equal(population.candidateOracleCommitment.algorithm, 'sha256');
assert.match(population.candidateOracleCommitment.digest, /^[a-f0-9]{64}$/);
assert.deepEqual(projects.map(project => project.id).sort(), Object.keys(distribution).sort());
assert.equal(tasks.length, 30);
assert.equal(new Set(tasks.map(task => task.id)).size, 30);
assert.equal(new Set(tasks.map(task => task.query.normalize('NFKC').trim().toLowerCase())).size, 30);
for (const difficulty of ['easy', 'medium', 'hard']) {
  assert.equal(tasks.filter(task => task.difficulty === difficulty).length, 10);
}
for (const category of [
  'single-file lookup', 'multi-file dependency', 'auth', 'configuration', 'error handling',
  'interface relationships', 'same-name conflict', 'negation', 'distributed evidence', 'lexical stress',
]) {
  assert(tasks.filter(task => task.categories.includes(category)).length >= 2, category);
}
for (const task of tasks) {
  assert(Object.hasOwn(distribution, task.project));
  assert([developmentPartition, candidatePartition].includes(task.partition));
  assert(task.query.length > 0 && task.query.length <= limits.queryCodeUnits);
  assert.equal(task.output.executor, 'phase7b-path-aware-v1');
  assert(['string', 'number', 'boolean'].includes(task.output.type));
  assert.deepEqual(Object.keys(task).sort(), [
    'categories', 'difficulty', 'id', 'output', 'partition', 'project', 'query',
    ...(task.scenario ? ['scenario'] : []),
  ].sort());
  assert.deepEqual(Object.keys(task.output).sort(), ['executor', 'type']);
}

function walk(directory, base = directory) {
  assert(!lstatSync(directory).isSymbolicLink(), 'linked source directory');
  return readdirSync(directory).flatMap(name => {
    const file = resolve(directory, name);
    const stat = lstatSync(file);
    if (stat.isDirectory()) return walk(file, base);
    assert(stat.isFile() && !stat.isSymbolicLink() && stat.nlink === 1, 'nonregular or linked source');
    return relative(base, file).replaceAll('\\', '/');
  });
}

const sourceByProject = new Map();
const bytesByTask = new Map();
const seenSourceDigests = new Set();
let sourceBytes = 0;
for (const project of projects) {
  assert.equal(project.root, 'projects/' + project.id);
  const selected = tasks.filter(task => task.project === project.id);
  assert.deepEqual([developmentPartition, candidatePartition].map(
    partition => selected.filter(task => task.partition === partition).length), distribution[project.id]);
  assert(project.files.length > 0 && project.files.length <= limits.files);
  assert.equal(digest(JSON.stringify(project.files)), project.sourceManifestSha256);
  const directory = resolve(corpus, project.root);
  assert.deepEqual(project.files.map(file => file.path), walk(directory).sort());
  let projectBytes = 0;
  const source = new Map();
  const segments = project.files.map(file => {
    assert.match(file.path, /^[a-z][a-z0-9/-]+\.(json|md)$/);
    assert(file.path.split('/').length <= limits.depth);
    const raw = read(project.root + '/' + file.path);
    assert.equal(raw.length, file.bytes);
    assert(raw.length > 0 && raw.length <= limits.fileBytes);
    assert.equal(digest(raw), file.sha256);
    assert(!seenSourceDigests.has(file.sha256), 'duplicate exact source');
    seenSourceDigests.add(file.sha256);
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(raw);
    assert(!text.includes('\0'));
    assert(Buffer.from(text).equals(raw));
    projectBytes += raw.length;
    source.set(file.path, { text, sha256: file.sha256 });
    return { path: file.path, start: 0, end: text.length, text };
  });
  sourceByProject.set(project.id, source);
  assert(projectBytes <= limits.sourceBytes);
  sourceBytes += projectBytes;
  for (const task of selected) {
    const envelope = {
      schema: 'phase7b-static-envelope-v1',
      task: { query: task.query, output: task.output },
      project: project.id,
      segments,
    };
    const serialized = JSON.stringify(envelope);
    assert.equal(JSON.stringify(JSON.parse(serialized)), serialized);
    const bytes = Buffer.byteLength(serialized);
    assert(bytes <= limits.deliveryBytes, task.id);
    bytesByTask.set(task.id, bytes);
  }
}
assert.deepEqual(readdirSync(resolve(corpus, 'projects')).sort(), Object.keys(distribution).sort());
assert.deepEqual(readdirSync(corpus).sort(), [
  '.gitattributes', 'development-oracle.json', 'population.json', 'projects',
]);

function tokens(text) {
  return new Set(text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu));
}
function similarities(items, threshold) {
  return items.flatMap(([id, text], index) => {
    const left = tokens(text);
    return items.slice(index + 1).flatMap(([other, rightText]) => {
      const right = tokens(rightText);
      const shared = [...left].filter(token => right.has(token)).length;
      const score = shared / new Set([...left, ...right]).size;
      return score >= threshold ? [[id, other, Number(score.toFixed(3))]] : [];
    });
  });
}

// This works on complete inventoried sources for static recipe checking only.
function resolveRecipe(recipe, source) {
  const get = file => source.get(file).text;
  const field = (file, key) => {
    const object = JSON.parse(get(file));
    assert(Object.hasOwn(object, key), 'missing JSON field');
    return object[key];
  };
  const evaluate = arg => resolveRecipe(arg, source);
  switch (recipe.kind) {
    case 'field':
      return recipe.keys.reduce((object, key) => {
        assert(Object.hasOwn(object, key), 'missing JSON field');
        return object[key];
      }, JSON.parse(get(recipe.file)));
    case 'line': {
      const lines = get(recipe.file).split(/\r?\n/).map(line => line.trim())
        .filter(line => line.startsWith(recipe.prefix));
      assert.equal(lines.length, 1, 'missing or ambiguous path-scoped line');
      return lines[0];
    }
    case 'lookup':
      return field(recipe.table, evaluate(recipe.key));
    case 'adapter':
      return field(recipe.files[evaluate(recipe.binding)], recipe.key);
    case 'absent':
      return Object.hasOwn(JSON.parse(get(recipe.file)), recipe.key);
    case 'first':
      return recipe.args.map(evaluate).find(value => value !== null);
    case 'join': {
      const [separator, ...values] = recipe.args.map(evaluate);
      return values.join(separator);
    }
    default:
      throw new Error('Unknown static recipe');
  }
}

function verifyRange(range, source) {
  const file = source.get(range.path);
  assert(file && file.sha256 === range.sha256, 'wrong path or stale fingerprint');
  assert(Number.isInteger(range.start) && Number.isInteger(range.end));
  assert(range.start >= 0 && range.end > range.start && range.end <= file.text.length);
  assert.equal(file.text.slice(range.start, range.end) === range.literal, true, 'literal mismatch');
}

function checkRecords(records, partition) {
  const members = tasks.filter(task => task.partition === partition);
  assert.deepEqual(records.map(record => record.id), members.map(task => task.id));
  let ranges = 0;
  for (const [index, record] of records.entries()) {
    const task = members[index];
    try {
      const source = sourceByProject.get(task.project);
      const project = projects.find(item => item.id === task.project);
      assert.equal(record.fixture, task.project);
      assert.equal(record.sourceManifestSha256, project.sourceManifestSha256);
      assert.equal(record.ambiguity, 'missing-or-nonunique-is-inconclusive');
      assert.equal(typeof record.expected.value, task.output.type);
      assert(Object.is(resolveRecipe(record.recipe, source), record.expected.value), 'recipe mismatch');
      assert(record.ranges.some(range => range.critical));
      for (const range of record.ranges) verifyRange(range, source);
      ranges += record.ranges.length;
    } catch {
      throw new Error('Static scoring or range check failed for ' + task.id);
    }
  }
  return { records: records.length, ranges };
}

assert.equal(development.schema, 'phase7b-development-oracle-v1');
const developmentChecks = checkRecords(development.records, developmentPartition);
const first = development.records[0];
const source = sourceByProject.get(first.fixture);
const range = first.ranges[0];
for (const mutation of [
  { path: 'client/actions.json' }, { sha256: '0'.repeat(64) },
  { literal: 'altered' }, { start: range.start + 1 },
]) assert.throws(() => verifyRange({ ...range, ...mutation }, source));
assert.throws(() => resolveRecipe(first.recipe, new Map()));
const closed = development.records.find(record => record.id === 'quay-access-closed');
assert.throws(() => verifyRange({
  ...closed.ranges[0], literal: closed.ranges[0].literal.replace('denies', 'allows'),
}, source));
assert.notEqual(resolveRecipe(
  { ...first.recipe, file: 'client/actions.json' }, source), first.expected.value);

let privateChecks = null;
assert(process.argv.length <= 3, 'supply at most one private oracle path');
if (process.argv[2]) {
  const repository = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'));
  const privateFile = realpathSync(process.argv[2]);
  const fromRepository = relative(repository, privateFile);
  assert(isAbsolute(fromRepository) || fromRepository.startsWith('..'), 'oracle must be outside repository');
  const raw = readFileSync(privateFile);
  assert.equal(digest(raw), population.candidateOracleCommitment.digest);
  const oracle = parse(raw);
  assert.equal(oracle.schema, 'phase7b-candidate-oracle-v1');
  assert.match(oracle.nonce, /^[a-f0-9]{64}$/);
  assert(!read('population.json').includes(oracle.nonce));
  assert(!read('development-oracle.json').includes(oracle.nonce));
  privateChecks = checkRecords(oracle.records, candidatePartition);
}

const candidateBytes = tasks.filter(task => task.partition === candidatePartition)
  .map(task => bytesByTask.get(task.id));
const allSources = [...sourceByProject].flatMap(([id, files]) =>
  [...files].map(([file, data]) => [id + '/' + file, data.text]));
console.log(JSON.stringify({
  tasks: tasks.length, projects: projects.length, sourceFiles: seenSourceDigests.size, sourceBytes,
  candidateEnvelopeBytes: { min: Math.min(...candidateBytes), max: Math.max(...candidateBytes),
    total: candidateBytes.reduce((sum, bytes) => sum + bytes, 0) },
  developmentChecks, privateChecks,
  similarQueries: similarities(tasks.map(task => [task.id, task.query]), 0.45),
  similarSources: similarities(allSources, 0.6),
  staticValidationMs: Math.round(performance.now() - start),
}, null, 2));
