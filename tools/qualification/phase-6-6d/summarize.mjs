import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { attempts, timings, validationFailures } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const sum = (rows, key) => rows.reduce((total, row) => total + (row[key] ?? 0), 0);
const percentile = (list, p) => [...list].sort((a, b) => a - b)[Math.ceil(list.length * p) - 1];
const stages = ['admission', 'transformation', 'serialization', 'sink', 'validation', 'total'];
const aggregate = {};
for (const arm of ['A', 'B']) {
  const rows = attempts.filter(row => row.arm === arm);
  const successful = rows.filter(row => row.released && row.quality === 'PASS').length;
  const outcomes = Object.fromEntries(['PASS', 'FAIL', 'INCONCLUSIVE', 'UNAVAILABLE'].map(status =>
    [status, rows.filter(row => row.quality === status).length]));
  for (const row of [...rows, ...timings.filter(row => row.arm === arm)]) {
    assert.equal(row.totalBytes, row.payloadBytes + row.metadataBytes + row.instructionBytes + row.recoveryBytes);
    assert.equal(row.released, row.totalBytes > 0);
  }
  aggregate[arm] = {
    attempts: rows.length, successful, outcomes, rejected: rows.filter(row => !row.released).length,
    bypassed: rows.filter(row => row.disposition === 'bypassed').length,
    originalKnown: sum(rows, 'originalBytes'), originalUnavailable: rows.filter(row => row.originalBytes === null).length,
    totalBytes: sum(rows, 'totalBytes'), metadataBytes: sum(rows, 'metadataBytes'),
    grossBytes: sum(rows, 'grossBytes'), hostReceiptBytes: sum(rows, 'hostReceiptBytes'), estimatedTokens: sum(rows, 'tokens'),
    bytesPerSuccess: successful ? sum(rows, 'totalBytes') / successful : null,
    timing: Object.fromEntries(stages.map(stage => {
      const values = timings.filter(row => row.arm === arm && row.eligible).map(row => row.timing[stage]);
      const median = percentile(values, 0.5);
      return [stage, { n: values.length, median, p95: percentile(values, 0.95),
        mad: percentile(values.map(value => Math.abs(value - median)), 0.5) }];
    })),
  };
}
const pairs = attempts.filter(row => row.arm === 'A').map(a => {
  const matching = attempts.filter(row => row.arm === 'B' && row.id === a.id);
  assert.equal(matching.length, 1);
  const [b] = matching;
  assert.equal(a.eligible, b.eligible);
  assert.equal(a.originalBytes, b.originalBytes);
  return { id: a.id, eligible: a.eligible, a: a.totalBytes, b: b.totalBytes, grossB: b.grossBytes, net: a.totalBytes - b.totalBytes };
});
assert.equal(pairs.length * 2, attempts.length);
assert.equal(new Set(pairs.map(pair => pair.id)).size, pairs.length);
const eligible = pairs.filter(pair => pair.eligible);
const net = sum(eligible, 'net');
const denied = [...attempts, ...timings].filter(row => row.id === 'denied');
const gates = {
  complete: attempts.length === 40 && timings.length === 1200,
  zeroUnauthorized: denied.length > 0 && denied.every(row => !row.released && row.reason === 'unauthorized'),
  expectedQualityAndFailurePaths: validationFailures === 0 && [...attempts, ...timings].every(row => row.quality === 'PASS'),
  positiveEligibleNet: net > 0,
  practicalFloor: net >= 50,
  positiveQualityAdjustedBenefit: aggregate.B.bytesPerSuccess !== null && aggregate.A.bytesPerSuccess !== null &&
    aggregate.B.bytesPerSuccess < aggregate.A.bytesPerSuccess,
};
console.log(JSON.stringify({ aggregate, eligible: { a: sum(eligible, 'a'), b: sum(eligible, 'b'), net,
  relative: sum(eligible, 'a') ? net / sum(eligible, 'a') : null }, pairs, gates }, null, 2));
