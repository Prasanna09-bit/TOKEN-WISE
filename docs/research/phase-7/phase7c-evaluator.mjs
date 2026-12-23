
class ContractError extends Error {}
class MissingContext extends Error {}

function evaluateRecipe(node, documents, lines, depth = 0) {
  if (!node || depth > 12) throw new ContractError();
  const next = argument => evaluateRecipe(argument, documents, lines, depth + 1);
  const document = file => {
    if (!documents.has(file)) throw new MissingContext();
    try { return JSON.parse(documents.get(file)); }
    catch { throw new MissingContext(); }
  };
  const field = (object, key) => {
    if (!object || typeof object !== 'object' || !Object.hasOwn(object, key)) throw new MissingContext();
    return object[key];
  };
  switch (node.kind) {
    case 'field':
      if (!Array.isArray(node.keys) || !node.keys.length) throw new ContractError();
      return node.keys.reduce(field, document(node.file));
    case 'line': {
      if (typeof node.prefix !== 'string' || !node.prefix) throw new ContractError();
      const matches = (lines.get(node.file) ?? []).filter(line => line.startsWith(node.prefix));
      if (matches.length !== 1) throw new MissingContext(matches.length > 1 ? 'ambiguous_output' : 'missing_output');
      return matches[0];
    }
    case 'lookup':
      return field(document(node.table), next(node.key));
    case 'adapter':
      return field(document(field(node.files, next(node.binding))), node.key);
    case 'absent':
      return Object.hasOwn(document(node.file), node.key);
    case 'first':
    case 'join': {
      if (!Array.isArray(node.args) || node.args.length < 2) throw new ContractError();
      const values = node.args.map(next);
      return node.kind === 'first' ? values.find(value => value !== null) : values.slice(1).join(values[0]);
    }
    default:
      throw new ContractError();
  }
}

const result = (status, reason, covered = 0, required = 0, criticalCovered = 0, criticalRequired = 0) =>
  ({ status, reason, covered, required, criticalCovered, criticalRequired });

export function evaluateDelivery(envelope, provenance, oracle) {
  if (!envelope?.segments?.length) return result('FAIL', 'empty_delivery');
  const inputs = new Map(provenance.sources.map(source => [source.path, source]));
  const delivered = new Map();
  for (const segment of envelope.segments) {
    const { path, start, end, text } = segment;
    const source = inputs.get(path);
    if (!source) return result('FAIL', 'unauthorized_delivery');
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 ||
        end <= start || end > source.text.length) return result('FAIL', 'invalid_range');
    if (source.text.slice(start, end) !== text) return result('FAIL', 'source_text_changed');
    const spans = delivered.get(path) ?? [];
    if (spans.at(-1)?.end > start) return result('FAIL', 'invalid_range');
    if (spans.at(-1)?.end === start) {
      spans.at(-1).end = end;
      spans.at(-1).text += text;
    } else spans.push({ start, end, text });
    delivered.set(path, spans);
  }
  if (!oracle?.recipe || !Array.isArray(oracle.ranges) || !oracle.ranges.length ||
      typeof oracle.expected?.value !== envelope.task.output.type) return result('UNAVAILABLE', 'invalid_contract');
  if (oracle.id !== envelope.task.id || oracle.fixture !== envelope.project ||
      oracle.sourceManifestSha256 !== provenance.sha256) return result('FAIL', 'stale_fingerprint');
  let covered = 0;
  let criticalCovered = 0;
  const criticalRequired = oracle.ranges.filter(range => range.critical).length;
  for (const range of oracle.ranges) {
    const source = inputs.get(range.path);
    if (!source || source.sha256 !== range.sha256) return result('FAIL', 'stale_fingerprint');
    if (!Number.isInteger(range.start) || !Number.isInteger(range.end) || range.start < 0 ||
        range.end <= range.start || range.end > source.text.length ||
        source.text.slice(range.start, range.end) !== range.literal) return result('UNAVAILABLE', 'invalid_oracle_range');
    const span = delivered.get(range.path)?.find(item => item.start <= range.start && item.end >= range.end);
    if (span && span.text.slice(range.start - span.start, range.end - span.start) === range.literal) {
      covered++;
      if (range.critical) criticalCovered++;
    }
  }
  const finish = (status, reason) => result(status, reason, covered, oracle.ranges.length, criticalCovered, criticalRequired);
  if (criticalCovered < criticalRequired) return finish('FAIL', 'missing_critical_evidence');
  if (covered < oracle.ranges.length) return finish('FAIL', 'missing_required_evidence');
  const documents = new Map();
  const lines = new Map();
  for (const [name, spans] of delivered) {
    const source = inputs.get(name).text;
    if (spans.length === 1 && spans[0].start === 0 && spans[0].end === source.length) {
      documents.set(name, spans[0].text);
    }
    lines.set(name, spans.flatMap(span => {
      const complete = span.text.split(/\r?\n/);
      if (span.start > 0 && source[span.start - 1] !== '\n') complete.shift();
      if (span.end < source.length && source[span.end - 1] !== '\n') complete.pop();
      return complete.map(line => line.trim());
    }));
  }
  try {
    const output = evaluateRecipe(oracle.recipe, documents, lines);
    if (output === undefined) return finish('INCONCLUSIVE', 'missing_output');
    if (typeof output !== envelope.task.output.type ||
        (typeof output === 'number' && !Number.isFinite(output)) ||
        !Object.is(output, oracle.expected.value)) return finish('FAIL', 'incorrect_output');
    return finish('PASS', null);
  } catch (error) {
    if (error instanceof ContractError) return finish('UNAVAILABLE', 'invalid_contract');
    if (error instanceof MissingContext) return finish('INCONCLUSIVE', error.message || 'missing_output');
    throw error;
  }
}

export function verifyAccounting(row) {
  if (row.delivery === 'unknown') return false;
  if (!Number.isSafeInteger(row.sourceBytesRead) || row.sourceBytesRead < 0 ||
      !Number.isFinite(row.totalMs) || row.totalMs < 0) return false;
  if (row.delivery !== 'delivered') return row.deliveredBytes === 0 && row.envelopeSha256 === null;
  return Number.isSafeInteger(row.deliveredBytes) && row.deliveredBytes > 0 &&
    Number.isSafeInteger(row.selectedBytes) && row.selectedBytes > 0 &&
    /^[a-f0-9]{64}$/.test(row.envelopeSha256) && row.ranges?.length > 0 &&
    ['prepareMs', 'serializationMs', 'evaluationMs'].every(key => Number.isFinite(row[key]) && row[key] >= 0) &&
    ['PASS', 'FAIL', 'INCONCLUSIVE', 'UNAVAILABLE'].includes(row.evaluation?.status);
}
