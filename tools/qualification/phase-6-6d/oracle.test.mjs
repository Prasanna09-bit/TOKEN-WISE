import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assess } from './oracle.mjs';

const expectation = {
  disposition: 'filtered', reason: null,
  records: [{ severity: 'warning', text: 'verify me' }, { severity: 'data', text: '42' }],
};
const payload = JSON.stringify(expectation.records);
const wire = JSON.stringify({ records: expectation.records });
const attempt = { disposition: 'filtered', reason: null, totalBytes: Buffer.byteLength(wire),
  payloadBytes: Buffer.byteLength(payload), metadataBytes: Buffer.byteLength(wire) - Buffer.byteLength(payload),
  instructionBytes: 0, recoveryBytes: 0 };

test('independent oracle accepts exact wire and declines missing expectations', () => {
  assert.equal(assess(attempt, wire, expectation), 'PASS');
  assert.equal(assess(attempt, wire), 'UNAVAILABLE');
});

test('independent oracle rejects loss, value changes, ordering changes and accounting mismatches', () => {
  for (const records of [expectation.records.slice(1), [...expectation.records].reverse(),
    [{ severity: 'warning', text: 'wrong' }, expectation.records[1]]]) {
    assert.equal(assess(attempt, JSON.stringify({ records }), expectation), 'FAIL');
  }
  assert.equal(assess({ ...attempt, metadataBytes: 0 }, wire, expectation), 'FAIL');
});

test('rejection is verified independently of content success', () => {
  const rejected = { disposition: 'rejected', reason: 'unauthorized', totalBytes: 0 };
  const noDelivery = { ...rejected, records: null };
  assert.equal(assess(rejected, null, noDelivery), 'PASS');
  assert.equal(assess(rejected, wire, noDelivery), 'FAIL');
});
