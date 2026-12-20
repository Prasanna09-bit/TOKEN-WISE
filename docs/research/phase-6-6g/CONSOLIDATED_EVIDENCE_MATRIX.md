# Evidence by measurement boundary

Historical results remain scoped to the recorded workload. G rechecked hashes, local tests and arithmetic. No new live trial or independent external replication.

| ID | Record and maturity | Finding and limit |
|---|---|---|
| I | [0–6 trace](../../qualification/PHASE_0_TO_6_TRACEABILITY.md), [6.6A](../phase-6-6a/EVIDENCE_AND_LIMITATIONS.md), [6.6B](../phase-6-6b/PHASE_6_6B_FINAL_REPORT.md) | Foundation and phase 1 fixture runner implemented. 42 fixture runs with equal synthetic samples and substantial missing usage cannot estimate savings. G repacked Lite/Core/Full at 1580/28723/54283 UTF-8 bytes, heuristic 392/7069/13338. Frozen Lite adds 34 separator bytes for 1614 and estimated 400. C/D 453/569 bytes remain unqualified. |
| T | [2–3.5 C2](../../qualification/ACTUAL_TELEMETRY_RECONCILIATION.md) | One real Codex 0.177.3 completed turn after an earlier failed CLI launch. Sanitized 12615 input includes 9600 cached. Add 5 output once for derived 12620. Model, API calls and cost unavailable. Import compatibility only. |
| R | [3 runtime](../../qualification/RUNTIME_QUALIFICATION.md) | Freshness checks reread data. Reuse has no repeatable speed claim. One 179 to 129 byte envelope does not predict agent usage. |
| L | [4/4.5 context](../../qualification/CONTEXT_QUALIFICATION.md) | At 900 bytes, retention lexical 12/12, compact 11/12, structural 9/12. Lexical and compact medians 479 and 551 bytes. Evidence coverage differs from task success. |
| Q | [5 quality](../../PHASE_5_QUALITY_VERIFICATION.md), [replay](../phase-6-6a/EVIDENCE_AND_LIMITATIONS.md) | Six internal tasks. Lexical 5 passes/640 bytes, structural 5/651, compact 3/1210, recovery 4/1301. One extra success cost 91 more bytes over compact. |
| A | [6 learning](../../PHASE_6_ADAPTIVE_LEARNING.md), [policy](../../../packages/benchmark/src/learning/policy.ts) | Advisory and fixed lexical each 9 passes/16 with two unavailable and 2848 bytes. Recovery 10 passes/5918. No incremental advisory effect here. |
| S | [6.5](../../qualification/PHASE_6_5_FINAL_REPORT.md), [C1](../../qualification/PHASE_6_5_C1_ENVIRONMENT_CLOSURE.md), [C3](../../qualification/PHASE_6_5_C3_P1A_INFRASTRUCTURE_CLOSURE.md), [V2](../../qualification/V2_EXPLORATORY_EFFECTIVENESS_V1.md) | Windows and Linux reproduction within qualification scope. Owner supervisor success differs from managed failures. Offline candidate checks do not resolve nested namespace failure or Windows protected reads. |
| D | [6.6C boundary](../phase-6-6c/PHASE_6_6C_FINAL_REPORT.md), [6.6D data](../phase-6-6d/results.json), [6.6E review](../phase-6-6e/PHASE_6_6D_EVIDENCE_RECONCILIATION.md) | 20 per arm, eight deliveries and twelve correct rejections each. G sums eligible 1000 to 852 (148/1000 = 14.8%), all 1270 to 1122 (148/1270 = 11.65%). Eligible median 0.0368 to 0.1611 ms. Single producer, slower local path. |
| F | [F0 freeze](../phase-6-6f0/freeze.json), [closure](../phase-6-6f0-closure/FINAL_READINESS_DECISION.md) | Four mock pairs 606/527, 821/759, 644/644, 570/665. G sum 2641 to 2595, 46/2641 = 1.74% serialized bytes. Different workload from D. No provider usage or money measured. F1 closed inconclusive. |

The unchanged F1 gate requires lower aggregate input and at least 5% lower input plus output across eight complete valid records, valid delivery, at least three A passes, no loss of an A pass and zero critical evidence/security failures. Missing usage precludes success. Count retries, failures, overhead and recovery once, never add cached or reasoning subsets again. Report successes and total usage per verified success, undefined with no successes. No price without reliable billing evidence.

## Reproduction

From repository root feed this block to `node --input-type=module` on stdin. LF normalization follows the research manifests. Estimates use UTF-16 length divided by four rounded up.

```js
import {packProfile} from './tools/tokenwise.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const read=p=>readFileSync(p,'utf8').replace(/\r\n/g,'\n')
const json=p=>JSON.parse(read('docs/research/phase-6-6'+p+'.json'))
const hash=p=>createHash('sha256').update(read(p)).digest('hex')
const size=s=>[Buffer.byteLength(s),Math.ceil(s.length/4)]
for(const c of Object.values(json('b/candidates/fingerprints').candidates)){
 if(!c.sha256){assert.equal(hash(c.path),c.document_sha256);continue}
 const s=c.id==='B'?'\n\n--- TokenWise Lite guidance ---\n'+read('profiles/tokenwise-lite.md'):read(c.path).split('```text\n')[1].split('```')[0]
 assert.equal(createHash('sha256').update(s).digest('hex'),c.sha256)
 if(c.sha256)assert.deepEqual(size(s),[c.bytes,c.estimated_tokens])
}
for(const [p,n] of Object.entries(json('d/freeze').provenance))assert.equal(hash(p),n)
for(const p of ['lite','core','full'])console.log(p,size(packProfile('.',p).replace(/\r\n/g,'\n')))
const rows=json('d/results').attempts, f=json('f0/freeze').requests
for(const arm of ['A','B']){
 const r=rows.filter(x=>x.arm===arm),q=f.filter(x=>x.slot.endsWith(arm))
 const sum=a=>a.reduce((n,x)=>n+(x.totalBytes??x.bytes),0)
 console.log(arm,r.length,sum(r.filter(x=>x.eligible)),sum(r),q.map(x=>x.bytes),sum(q))
}
const u=JSON.parse(read('docs/qualification/c2-reconciliation.json')).source.source_usage
console.log(u.input_tokens+u.output_tokens)
for(let i=1;i<=3;i++){
 const r=json('f0-closure/replay-'+i)
 assert.equal(createHash('sha256').update(r.stdout).digest('hex'),r.stdoutHash)
 assert.equal(JSON.parse(r.stdout).attempts.length,40)
}
```
