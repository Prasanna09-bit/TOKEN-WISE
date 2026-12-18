import { performance } from 'node:perf_hooks';
import { Output, ReferenceRuntime, referenceTool, snapshotVersion } from '../../../packages/benchmark/dist/src/runtime/runtime.js';
import { estimateTokens } from '../../tokenwise.mjs';

export const schema = 'research.diagnostics.v1';
const producer = 'synthetic-diagnostic-producer';
const notice = 'Optional non-evidentiary diagnostic records were omitted by the authorized host; retained records preserve producer order.';
const maxBytes = 4096;

function fail(reason) {
  throw new Error(reason);
}

// The closed-over map represents trusted fixture grants, not an OS security boundary.
export function createHost(grants) {
  const ledger = new Map(grants.map(({ id, records, raw, version, denied, stale }) => [
    id, { raw: raw ?? JSON.stringify(records), version: stale ? 'stale' : version, denied },
  ]));

  return function deliver(item, strategy, fault, receive) {
    const start = performance.now();
    let mark = start;
    const timing = { admission: 0, transformation: 0, serialization: 0, sink: 0 };
    function lap(stage) {
      const now = performance.now();
      timing[stage] += now - mark;
      mark = now;
    }

    let originalBytes = null;
    let payloadBytes = null;
    let metadataBytes = 0;
    let totalBytes = 0;
    let tokens = 0;
    let omitted = 0;
    let disposition = 'rejected';
    let reason = null;
    let output;
    let original;
    try {
      const grant = ledger.get(item.id);
      if (!grant || grant.denied) fail('unauthorized');
      if (item.schema !== schema) fail('unsupported_schema');
      if (!['A', 'B'].includes(strategy)) fail('invalid_strategy');
      originalBytes = Buffer.byteLength(grant.raw);
      if (originalBytes > maxBytes) fail('oversized');
      if (grant.version !== item.version || grant.raw !== item.raw) fail('stale_provenance');
      let parsed;
      try { parsed = JSON.parse(grant.raw); } catch { fail('invalid_json'); }
      const admitted = Output.safeParse(parsed);
      if (!admitted.success || JSON.stringify(admitted.data) !== grant.raw) fail('invalid_schema');
      original = admitted.data;
      if (!original.some(record => record.severity === 'data') ||
          (item.requiredDiagnostic && !original.some(record => record.severity === 'debug' && record.text === item.requiredDiagnostic))) {
        fail('missing_required_evidence');
      }
      lap('admission');

      output = original;
      disposition = 'identity';
      if (strategy === 'B') {
        if (item.requiredDiagnostic) {
          disposition = 'bypassed';
          reason = 'required_diagnostic';
        } else {
          try {
            if (fault === 'transform') fail('transformation_exception');
            const runtime = new ReferenceRuntime({ schema_version: 'policy.config.v1', mode: 'balanced', cache_entries: 0, ttl_ms: 0 });
            const result = runtime.execute({
              schema_version: 'runtime.operation.v1', tool: referenceTool, resource: producer,
              version: snapshotVersion(original), allow_filter: true, benefit_tokens: 1, overhead_tokens: 0,
            }, original);
            output = fault === 'output' ? [] : result.output;
            omitted = fault === 'omission' ? -1 : original.length - output.length;
            const cursor = { index: 0 };
            const valid = Output.safeParse(output).success && original.every(record => {
              if (JSON.stringify(record) === JSON.stringify(output[cursor.index])) {
                cursor.index++;
                return true;
              }
              return record.severity === 'debug';
            }) && cursor.index === output.length;
            if (!valid) fail('invalid_output');
            if (omitted < 0 || omitted !== original.length - output.length) fail('invalid_omission');
            disposition = omitted ? 'filtered' : 'bypassed';
            reason = omitted ? null : 'nothing_eligible';
          } catch (error) {
            reason = error.message;
            disposition = 'bypassed';
            output = original;
            omitted = 0;
          }
        }
      }
      lap('transformation');

      const baseWire = JSON.stringify({ records: output });
      const wire = item.wireNotice && omitted ? JSON.stringify({ records: output, notice }) : baseWire;
      if (Buffer.byteLength(wire) > item.budget || performance.now() - start > 25) fail('delivery_budget');
      lap('serialization');
      if (fault === 'sink') fail('sink_failure');
      receive(wire);
      lap('sink');
      payloadBytes = Buffer.byteLength(JSON.stringify(output));
      totalBytes = Buffer.byteLength(wire);
      metadataBytes = totalBytes - payloadBytes;
      tokens = estimateTokens(wire);
    } catch (error) {
      reason = error.message;
      disposition = 'rejected';
      omitted = 0;
      lap(original ? 'serialization' : 'admission');
    }
    const receipt = { id: item.id, strategy, disposition, reason, omitted, originalBytes, payloadBytes, metadataBytes,
      instructionBytes: 0, recoveryBytes: 0, totalBytes, tokens };
    return { ...receipt, hostReceiptBytes: Buffer.byteLength(JSON.stringify(receipt)), timing, elapsed: performance.now() - start };
  };
}
