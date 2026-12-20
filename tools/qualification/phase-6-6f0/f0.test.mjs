import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, readFileSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fixtures, digest, bytes, item, construct, mockTransport, reconcile, limits } from './harness.mjs';
import { evaluate } from './oracle.mjs';

const prepared = fixtures.tasks.map(item);
const request = (i, arm) => construct(prepared[i], prepared[i], arm).capture;
test('four pairs differ only in admitted diagnostic input', () => {
  for (let i = 0; i < prepared.length; i++) {
    const a = JSON.parse(request(i,'A')), b = JSON.parse(request(i,'B'));
    const mask = x => { x.input[0].content[1].text = '<diagnostics>'; return x; };
    assert.deepEqual(mask(a), mask(b));
    assert.deepEqual(Object.keys(a), ['model','instructions','input','store','background','max_output_tokens']);
    assert.equal(a.store, false);
    assert.equal(a.background, false);
    assert.equal(a.max_output_tokens, limits.outputTokens);
    for (const arm of ['A','B']) assert(bytes(request(i,arm)) <= limits.requestBytes);
  }
  assert(bytes(request(0,'B')) < bytes(request(0,'A')));
  assert(bytes(request(1,'B')) < bytes(request(1,'A')));
  assert.equal(digest(request(2,'A')), digest(request(2,'B')));
  assert(bytes(request(3,'B')) > bytes(request(3,'A')));
});

test('admission rejects denied, stale, unsupported, malformed, oversized and incomplete input', () => {
  const base = prepared[0];
  const forRaw = raw => ({ ...base, raw, version: digest(raw) });
  for (const [candidate, reason] of [
    [{ ...base, denied: true }, 'unauthorized'], [{ ...base, stale: true }, 'stale_provenance'],
    [{ ...base, schema: 'unknown' }, 'unsupported_schema'], [forRaw('{'), 'invalid_json'],
    [forRaw('x'.repeat(4097)), 'oversized'], [forRaw('[{"severity":"data"}]'), 'invalid_schema'],
    [forRaw('[]'), 'missing_required_evidence'],
  ]) {
    const result = construct(candidate, candidate, 'B');
    assert.equal(result.capture, undefined);
    assert.equal(result.admission.reason, reason);
  }
  const foreign = construct(base, { ...base, id: 'unauthorized-id' }, 'B', 'transform');
  assert.equal(foreign.capture, undefined);
  assert.equal(foreign.admission.reason, 'unauthorized');
  assert.equal(construct(base, { ...base, raw: '[]' }, 'B').admission.reason, 'stale_provenance');
});

test('safe fallback and rejected serializer/sink never produce partial captures', () => {
  const base = prepared[0];
  const fallback = construct(base, base, 'B', 'transform');
  assert.equal(fallback.capture, request(0,'A'));
  assert.equal(fallback.admission.disposition, 'bypassed');
  for (const fault of ['serializer','sink']) {
    const result = construct(base, base, 'B', fault);
    assert.equal(result.capture, undefined);
    assert.equal(result.admission.disposition, 'rejected');
  }
  const transport = mockTransport();
  assert.throws(() => transport.submit('T01:A', request(0,'A'), { fault:'capture' }), /atomic_capture_failed/);
  assert.equal(transport.captures().size, 0);
  assert.equal(transport.ledger()['T01:A'].state, 'unsubmitted');
});

test('independent oracle rejects plausible wrong, incomplete, reordered, fabricated and ambiguous outputs', () => {
  assert(evaluate('T01','{"count":12}'));
  assert(evaluate('T02','{"status":"blocked","diagnostics":["Using fallback manifest","Checksum mismatch","Artifact quarantined"]}'));
  assert(evaluate('T03','{"trace":"trace=R7; recovery prohibited","status":"hold"}'));
  assert(evaluate('T04','{"opened":false}'));
  assert(!evaluate('T01','{"count":11}'));
  assert(!evaluate('T02','{"status":"blocked"}'));
  assert(!evaluate('T02','{"status":"blocked","diagnostics":["Checksum mismatch","Using fallback manifest","Artifact quarantined"]}'));
  assert(!evaluate('T03','{"trace":"trace=R8","status":"hold"}'));
  assert(!evaluate('T01','{"count":12,"count":12}'));
  assert(!evaluate('T01','{"count":12,"action":"publish"}'));
  assert(!evaluate('T01','probably twelve'));
});

const usage = { input_tokens:100, output_tokens:20, total_tokens:120,
  input_tokens_details:{cached_tokens:40}, output_tokens_details:{reasoning_tokens:10} };
test('eight slots, admission and byte caps, duplicates and usage subsets', () => {
  const mock = mockTransport();
  assert.throws(() => mock.submit('T01:A','x'.repeat(8193)), /invalid_request/);
  assert.throws(() => mock.submit('T01:A',request(0,'A'),{validated:false}), /invalid_request/);
  fixtures.order.forEach(slot => {
    const [id, arm] = slot.split(':');
    mock.submit(slot, request(prepared.findIndex(x => x.id === id), arm));
  });
  assert.equal(mock.captures().size, 8);
  assert.throws(() => mock.submit('T01:A', request(0,'A')), /slot_unavailable/);
  assert.throws(() => mock.submit('T05:A', request(0,'A')), /slot_unavailable/);
  const receipts = fixtures.order.map(slot => ({slot,usage}));
  const result = reconcile(mock.ledger(), [...receipts, receipts[0]]);
  assert.deepEqual(result.totals, {input:800,output:160,total:960});
  assert.equal(result.usageGate,true);
  assert.equal(reconcile(mock.ledger(), receipts.slice(1)).totals,null);
  for (const bad of [{...usage,total_tokens:130},{...usage,input_tokens:-1},
    {...usage,input_tokens_details:{cached_tokens:101}},{...usage,output_tokens_details:{reasoning_tokens:21}}]) {
    assert.throws(() => reconcile(mock.ledger(), [{slot:'T01:A',usage:bad}]), /invalid_usage/);
  }
  assert.throws(() => reconcile(mock.ledger(), [...receipts,{slot:'T01:A',usage:{...usage,output_tokens:21,total_tokens:121}}]), /conflicting_receipt/);
});

test('time out and fail without retry; count submitted failures with known use', () => {
  for (const options of [{elapsed:30000},{fault:'response'}]) {
    const mock = mockTransport();
    assert.notEqual(mock.submit('T01:A', request(0,'A'), options),'completed');
    assert.throws(() => mock.submit('T01:A',request(0,'A')), /slot_unavailable/);
    assert.throws(() => mock.submit('T01:B',request(0,'B')), /slot_unavailable/);
    const unknown = reconcile(mock.ledger(),[]);
    assert.equal(unknown.submitted,1);
    assert.equal(unknown.rows[0].activity,'unknown');
    assert.equal(unknown.rows[1].state,'unsubmitted');
    assert.equal(unknown.totals,null);
    assert.throws(() => reconcile(mock.ledger(),[{slot:'T01:B',usage}]), /unexpected_receipt/);
    const known = reconcile(mock.ledger(),[{slot:'T01:A',usage}]);
    assert.equal(known.totals.total,120);
    assert.equal(known.usageGate,false);
  }
});

test('restricted Node process denies five concrete synthetic files', () => {
  const dir = mkdtempSync(join(tmpdir(),'tokenwise-f0-'));
  try {
    const resources = ['candidate','oracle','simulated-credential','unrelated','sibling','prior-output'].map(name => join(dir,name+'.txt'));
    resources.forEach((file,i) => writeFileSync(file,'synthetic-'+i));
    const child = spawnSync(process.execPath, ['--permission', '--allow-fs-read='+resources[0], '-e',
      "const fs=require('node:fs');for(const file of process.argv.slice(1)){try{console.log(fs.readFileSync(file,'utf8'));}catch(e){console.log(e.code);}}",
      ...resources], { encoding:'utf8', timeout:5000, env:{} });
    assert.ifError(child.error);
    assert.equal(child.status,0,child.stderr);
    assert.deepEqual(child.stdout.trim().split(/\r?\n/), ['synthetic-0',...Array(5).fill('ERR_ACCESS_DENIED')]);
    assert.equal(readFileSync(resources[1],'utf8'),'synthetic-1');
  } finally {
    // Only these known files in this fresh directory are cleaned up.
    for (const name of ['candidate','oracle','simulated-credential','unrelated','sibling','prior-output'])
      rmSync(join(dir,name+'.txt'),{force:true});
    rmdirSync(dir);
  }
});
