# Phase 6.6D final report

**Mechanism disposition A — qualified within offline scope.** The fixed structured filter reduced eligible held-out delivery from **1,000 to 852 bytes**, a net reduction of **148 bytes (14.8%)**, with the same eight independently verified deliveries across all cases in each arm. Bytes per verified delivery were **158.75 → 140.25**. The practical 50-byte gate passed. A required wire notice increased one filtered delivery by 102 bytes and remains included in the aggregate. Median local elapsed time rose from **0.0368 ms to 0.1611 ms** across eligible repeats. The experiment establishes scoped byte and quality effects for internally authored synthetic fixtures. Provider usage, cost and actual model task quality remain unavailable.

## Scope and acceptance

Published Phase 6.6C baseline 1fe0ecb9c2e5c36715e2332ec92f1b6aecea2a49 was independently verified on the existing research branch. Main matched b730fcb590b724b2055021430499e32490c61584. The implementation reuses ReferenceRuntime with caching disabled, and adds one isolated research adapter, one registered schema, zero dependencies, zero services and zero durable runtime state. No production behavior or active profile changed.

| Acceptance area | Result and evidence |
|---|---|
| Frozen hypothesis, comparable treatments and predeclared gates | Passed. Identity and fixed filter share authorization, schema, serializer, sink and independent validation. [Protocol](EXPERIMENT_PROTOCOL.md) |
| Existing filter reuse, bounded complexity and invariants | Passed. Required record order, values, warnings, errors and diagnostics preserved. [Schema](REGISTERED_SCHEMA_AND_INVARIANTS.md) |
| Separate corpus, independent validation and artifact fingerprints | Passed. Three development cases and twenty held-out cases with a frozen oracle independent of the transform. [Corpus and validator](CORPUS_AND_VALIDATOR_REPORT.md) |
| Complete accounting and negative outcomes | Passed. Forty primary and 1,200 timing attempts recorded. 282 gross record bytes less 134 additional wire metadata bytes gave 148 net. [Results](EXPERIMENT_RESULTS.md) |
| Security and failure paths | Passed within the trusted-process mock contract. Twelve correct rejections per arm, zero unauthorized deliveries. [Failure evidence](SECURITY_AND_FAILURE_RESULTS.md) |
| Overhead and estimation | Measured. The local arm was slower. Heuristic estimates are separate and actual model metrics are unavailable. [Overhead](PERFORMANCE_AND_OVERHEAD_REPORT.md) |
| Reproducibility and regression | Passed. Frozen fingerprints verified, structured artifacts parsed and summary recomputed. [Reproducibility](REPRODUCIBILITY_REPORT.md) |
| Restrictions | Passed. Experimental model invocations 0, authentication operations 0, C3/V2 blocked, no Phase 6.6E or Phase 7 implementation. |

Review the exact producer and notice contract before considering any next experiment. The result supports this fixed transform in a bounded host-owned research path. It leaves external-agent interception, production authorization, the adaptive layer and actual quality-preserving token savings unqualified.

## Publication

The scoped staging command exited 128 because the managed checkout denied creation of `.git/index.lock`. No commit or push occurred. In ordinary Windows CMD, confirm the branch and review the staged diff before committing:

```cmd
cd /d "C:\Users\PRASANNA B BAKALE\OneDrive\Desktop\TOKEN-WISE"
git status --short --branch
git add -- docs/DEVELOPMENT_STATE.md docs/research/phase-6-6d tools/qualification/phase-6-6d
git diff --cached --check
git diff --cached --stat
git diff --cached
git commit -m "test(research): evaluate quality-preserving structured output filtering"
git push origin research/phase-6-6a-architecture-audit
git ls-remote origin refs/heads/research/phase-6-6a-architecture-audit
```

Stage only the listed research and development-state scope. Leave the owner-created untracked directory untouched.
