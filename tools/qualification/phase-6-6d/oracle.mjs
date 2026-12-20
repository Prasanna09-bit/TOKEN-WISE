import assert from 'node:assert/strict';

// Expected outcomes are fixture-authored. This validator has no dependency on the transform.
export function assess(attempt, wire, expectation) {
  if (!expectation) return 'UNAVAILABLE';
  try {
    assert.equal(attempt.disposition, expectation.disposition);
    assert.equal(attempt.reason, expectation.reason);
    if (expectation.records === null) {
      assert.equal(wire, null);
      assert.equal(attempt.totalBytes, 0);
      return 'PASS';
    }
    assert.equal(typeof wire, 'string');
    const decoded = JSON.parse(wire);
    assert.deepEqual(decoded.records, expectation.records);
    assert.deepEqual(Object.keys(decoded), expectation.notice ? ['records', 'notice'] : ['records']);
    if (expectation.notice) assert.equal(decoded.notice, expectation.notice);
    assert.equal(attempt.totalBytes, Buffer.byteLength(wire));
    assert.equal(attempt.totalBytes, attempt.payloadBytes + attempt.metadataBytes + attempt.instructionBytes + attempt.recoveryBytes);
    return 'PASS';
  } catch {
    return 'FAIL';
  }
}
