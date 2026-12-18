# Complexity matrix

Recommendations apply to evidence and future review. This audit changes documentation only.

| Component | Cost or overlap | Evidence | Disposition |
|---|---|---|---|
| Lite and profile packer | Small standalone path. Core/full repeat behavior across kernel and rules | Deterministic footprint. Live quality and token effect open | RETAIN Lite, SIMPLIFY larger instruction families after an ablation |
| Legacy CLI and CLI dispatch | A stable front door and separate compiled backend. Help and flags span both | Validation and CLI tests | RETAIN |
| Registry, fixture runner and reports | Multiple fixture representations and translation to report schema | Deterministic replay and provenance prevent live-usage conflation | RETAIN, avoid adding adapters ahead of evidence |
| Trace, Codex adapter and normalization | Several representations serve distinct trust/accounting stages | One observed raw-to-normalized match; unrelated fields intentionally dropped | RETAIN |
| Pricing/accounting | Exact arithmetic is useful; tariff provenance and missing data matter | Synthetic tariffs and arithmetic tests; real billing unavailable | RETAIN within measurement scope |
| Runtime observe and controlled reads | Repeated path/auth checks. executeDirect invokes the final check twice. Repeated stat and decode add cost | Correctness and bounded calls demonstrated. Some checks protect different race windows | SIMPLIFY only after tracing the security invariants |
| Runtime cache | Reads, decoding, fingerprinting and comparison still execute before reuse | No repeatable latency advantage | KEEP DISABLED for routine use |
| Structured filtering | Severity-tag contract, validation and rollback | One 179-to-129 byte fixture result | KEEP EXPERIMENTAL |
| Context index and lexical | File discovery, hashing, AST metadata and lexical/range scoring overlap with repeated re-reads | Best capped evidence on historical held-out lookup corpus | RETAIN lexical, SIMPLIFY shared read/index work only with equivalent trust checks |
| Structural and compact | Ranges, artifacts, reference manifests, bytes and schema validation can outweigh delivery gain | Important held-out misses and inconsistent superiority | KEEP EXPERIMENTAL |
| Quality contracts and validators | Two validation entry points for different fixture/result contracts | Independent deterministic oracles useful; semantic generalization open | RETAIN |
| Recovery | Manifest, rereads, repeated delivery and extra attempts | Modest scoped improvement vs compact, lexical still stronger on that corpus | KEEP EXPERIMENTAL |
| Adaptive advisory | Feature buckets, provenance filtering, history, Wilson gate and restore | No gain over fixed lexical in historical replay | KEEP EXPERIMENTAL |
| Host guards and supervisor | Containment checks, mock cancellation/timeout, extra platform assumptions | Windows protected-read gate failed; managed tree check has a separate known failure | RETAIN guards, KEEP DISABLED live launcher |
| Docker tools and CI | Scoped candidate protection and reproducibility. Extra live Docker qualification machinery generated negative evidence | Candidate policy demonstrated; nested live container rejected | RETAIN candidate/CI, CONSIDER REMOVAL only for unused future live paths after preserving research evidence |

The most expensive complexity is coupling several input transforms and their recovery paths before testing whether any single transform improves total usage. Consolidate evidence first. A second source check in a trusted-reader path is a candidate for review, with physical file identity, authorization and cancellation constraints preserved.
