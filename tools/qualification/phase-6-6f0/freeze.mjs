import { readFileSync } from 'node:fs';
import { bytes, construct, digest, fixtures, item, limits, mockTransport, reconcile } from './harness.mjs';

const paths = [
  'tools/qualification/phase-6-6f0/fixtures.json',
  'tools/qualification/phase-6-6f0/oracle.json',
  'tools/qualification/phase-6-6f0/harness.mjs',
  'tools/qualification/phase-6-6f0/oracle.mjs',
  'tools/qualification/phase-6-6f0/f0.test.mjs',
  'tools/qualification/phase-6-6f0/freeze.mjs',
  'tools/qualification/phase-6-6d/adapter.mjs',
  'packages/benchmark/src/runtime/runtime.ts',
  'docs/research/phase-6-6e/PHASE_6_6F_EXPERIMENT_PROTOCOL.md',
  'docs/research/phase-6-6f0/PRODUCER_AND_NOTICE_CONTRACT.md',
];
const root = new URL('../../../',import.meta.url);
const files = Object.fromEntries(paths.map(path =>
  [path,digest(readFileSync(new URL(path,root),'utf8').replace(/\r\n/g,'\n'))]));
const inputs = new Map(fixtures.tasks.map(task => [task.id,item(task)]));
const mock = mockTransport();
const requests = [];
const receipts = [];
for (const slot of fixtures.order) {
  const [id,arm] = slot.split(':');
  const input = inputs.get(id);
  const { capture, admission } = construct(input,input,arm);
  mock.submit(slot,capture);
  requests.push({slot, bytes:bytes(capture), sha256:digest(capture), disposition:admission.disposition,
    diagnosticWireBytes:admission.totalBytes});
  receipts.push({slot,usage:{input_tokens:100,output_tokens:20,total_tokens:120,
    input_tokens_details:{cached_tokens:40},output_tokens_details:{reasoning_tokens:10}}});
}
console.log(JSON.stringify({
  origin:'offline_mock', modelRequests:0, authenticationOperations:0, externalInferenceSpend:0,
  branchBaseline:'248e1cebcf9531081b589ca7d9aeb71965b2feca', order:fixtures.order, limits, files, requests,
  liveFreeze:false, unresolved:['exact_model_snapshot','model_specific_settings','api_entitlement','live_host_and_oracle_custody',
    'provider_only_egress','cancellation_and_billing_behavior','spend_controls','retention_and_privacy_approval','owner_f1_authorization'],
  syntheticAccounting:reconcile(mock.ledger(),receipts),
},null,2));
