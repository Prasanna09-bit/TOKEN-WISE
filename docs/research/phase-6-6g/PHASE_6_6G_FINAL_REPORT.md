# Phase 6.6G — Architecture decision

Preserve quality-aware adaptive AI token optimization. Select one authorized host-owned input transformation with identity comparison, independent quality checks and complete accounting. The strongest evidence is an offline delivery effect. Live token reduction and monetary savings remain unknown.

## Review map

- [Decision and 15 answers](ARCHITECTURAL_DECISION_RECORD.md), [four alternatives](ARCHITECTURE_ALTERNATIVES.md), [minimum architecture](MINIMUM_VIABLE_OPTIMIZATION_ARCHITECTURE.md)
- [Evidence and reproduction](CONSOLIDATED_EVIDENCE_MATRIX.md), [23 component dispositions](COMPONENT_DISPOSITION_MATRIX.md), [machine records](dispositions.json)
- [Adaptive gates](ADAPTIVE_OPTIMIZATION_PREREQUISITES.md), [seven hypotheses](RESEARCH_HYPOTHESIS_DISPOSITION.md), [debt](VERIFICATION_DEBT_RECONCILIATION.md)
- [Differentiation](COMPETITIVE_DIFFERENTIATION_ASSESSMENT.md), [assessment](PROJECT_ASSESSMENT.md), [roadmap](REVISED_DEVELOPMENT_ROADMAP.md), [publication and PR](RESEARCH_BRANCH_MERGE_READINESS.md)

D yielded 14.8% eligible and 11.65% all-attempt wire reduction. F0's separate complete mock pairs saved 1.74% bytes. F1 closed inconclusive. The 5% measured threshold remains unchanged. Preserve fixed lexical as comparator, leave automatic recovery and operational adaptation inactive. Propose owner review of Phase 7 H3 feasibility only. No experiment started.

Public headers distinguish current support from targets, stale qualification entries and historical roadmaps. VD-001 remains blocked, VD-007 and VD-008 partial. No new release recommendation.

## Local checks

Windows, Node 24.19.0, existing installation. Successful suites have zero failures and zero skips except as specified.

| Command | Exit | Result |
|---|---:|---|
| `pnpm.cmd run benchmark:typecheck` |0| TypeScript passed |
| `pnpm.cmd run benchmark:test` |0| 46 passed |
| `node --test tests/tokenwise.test.mjs` |0| 8 passed, one Windows symlink skip |
| `node tools/qualification/c3-prepare.mjs --selfcheck` |0| Frozen Lite fingerprint and 1614 bytes, offline only |
| `node --test tools/qualification/phase-6-6d/oracle.test.mjs` |0| 3 passed |
| `node --test tools/qualification/phase-6-6f0/f0.test.mjs` |0| 7 passed |
| `node tools/qualification/phase-6-6f0/freeze.mjs` |0| Mock freeze verified |
| `node --input-type=module` with evidence block |0| A–E, D manifest, sums and replay hashes checked. Initial verifier exit 1 hashed A's Markdown wrapper instead of empty payload. Corrected verification only. |
| `git diff --check main HEAD` |0| Published research whitespace clean |

Additional `node tools/tokenwise.mjs benchmark quality --json` returned 0. Automatic approval review rejected the remaining command sequence during additional benchmark work due to unverified Visual Studio telemetry access. No reliable completion codes for `node tools/tokenwise.mjs benchmark adaptive --json` or `node tools/tokenwise.mjs benchmark context --json`. No retry. Comparative results attributed to historical records. No new held replay.

Experimental model calls, authentication operations and external inference spend all zero. No merge, implementation or activation.

## Final validation and publication

[Offline evidence records](evidence.json) separate D and F0 populations. Repository validation (node tools/tokenwise.mjs validate . --repo) passed 17 checks, zero warnings or failures. Git diff --check main passed. Git add failed with exit 1 on .git/index.lock permission denied. G remains local and uncommitted. PR 6 requires updated checks after owner publication.

Local file-target validation command (node on stdin, exit 0). This checks local paths, excluding URL targets and anchor semantics.

```js
const fs=require('fs'),p=require('path'),d='docs/research/phase-6-6g/',a=fs.readdirSync(d).map(x=>d+x).concat(['README.md',...['DEVELOPMENT_STATE','PROJECT_VISION','SECURITY_MODEL','ROADMAP','architecture'].map(x=>'docs/'+x+'.md')]);let n=0;for(let f of a){let s=fs.readFileSync(f,'utf8');if(f.endsWith('.json'))console.log(JSON.parse(s).length);else for(let [,l] of s.matchAll(/\]\(([^)]+)\)/g)){if(/^(https?:|#|mailto:)/.test(l))continue;n++;if(!fs.existsSync(p.resolve(p.dirname(f),l.split('#')[0])))console.log(f,l)}if(/[ \t]+$/m.test(s)&&f.startsWith(d))console.log('spaces',f)}console.log(a.length,n)
```
