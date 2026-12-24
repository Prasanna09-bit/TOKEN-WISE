# O1 feasibility and protocol

O1 asks whether removing only insignificant JSON grammar whitespace can reduce complete delivered bytes by at least 10% while preserving declared contracts and every baseline-passing deterministic outcome. The feasibility gate precedes a primary experiment. The authorized implementation would preserve every other lexical token, including string escapes, number spelling, property order and array order. It would require explicit semantic eligibility, independent lexical and semantic verification, separate representation identity and a smaller complete envelope before dispatch. Unsupported authorized inputs would retain identity. There is no O1 implementation.

## Existing boundaries

| Existing workload | Delivery contract | O1 finding |
| --- | --- | --- |
| Phase 7 development identity, all twelve published development tasks | Exact original UTF-8 source and UTF-16 ranges, with fingerprint and path-aware evidence verification. JSON recipes additionally consume complete documents. | Source transformations are ineligible. Parsed-value equivalence cannot satisfy the source-range contract. |
| Controlled runtime `read_json` | Parsed data with prototype-pollution checks. The host returns `JSON.stringify(data)` as the data record text. | The serialized JSON representation already contains zero removable grammar whitespace. JSON string content is outside the transformation. |
| Controlled runtime `read_text` | Returns the original text as the data record. | There is no explicit parsed-data grant for arbitrary JSON-looking text. |
| Phase 6.6D structured records and Phase 6.6F0 mock requests | Schema-validated structured outputs and compact JSON wire serialization. | Existing results concern declared record filtering and complete mock requests. They do not supply a formatted, representation-insensitive baseline for O1. |

Relevant evidence comes from the [Phase 7 implementation](../../phase-7/PHASE_7C_IMPLEMENTATION_REPORT.md), [Phase 6.6D findings](../../phase-6-6d/PHASE_6_6D_FINAL_REPORT.md) and [Phase 6.6F0 findings](../../phase-6-6f0/PHASE_6_6F0_FINAL_REPORT.md). Phase 6.6D reported 14.8% eligible reduction for schema-aware filtering and a material wire notice cost. Phase 6.6F0 reported 1.74% across complete mock request pairs. Neither experiment was repeated.

## Byte ceiling

The fixed screening population was the complete published Phase 7 development slice, using original admitted source once per identity envelope. The static calculation used the committed source blobs, verified all 23 file fingerprints and checked the working copies against the blobs. It ran the existing Phase 7C identity envelope sizing function with development task contracts. A string-aware count over valid JSON source measured only the four JSON whitespace characters outside string literals. It charged line breaks and tabs at their actual escaped length in the JSON envelope. This analytical count dispatched no delivery, ran no evaluator and accessed no private oracle.

| Measure across twelve identity envelopes | Bytes |
| --- | ---: |
| Complete identity wire, matched to the published development ledger | 16,972 |
| All admitted raw source, counted per delivery | 9,851 |
| Raw JSON source within admitted source | 3,174 |
| Outer metadata, framing and escaping combined | 7,121 |
| Counterfactual removable raw JSON grammar whitespace | 594 |
| Escape expansion attributable to that whitespace | 210 |
| Maximum counterfactual complete wire reduction | 804 |
| Minimum reduction required by 10% gate | 1,698 |

The 804-byte ceiling is **4.74%** of the complete Phase 7 development wire. It assumes every JSON source could be compacted and that any representation metadata costs zero bytes. The Phase 7 contract permits **zero** of that hypothetical reduction. The existing parsed-data runtime also permits zero whitespace savings because it already delivers compact JSON. Comparing compact output with a newly pretty-printed baseline would substitute a different workload. The result bounds these specific development paths. It does not bound other workloads with native formatted JSON and explicit representation-insensitive contracts.

No representative eligible population with removable bytes was established. O1 stopped at feasibility. No workload freeze, implementation, acceptance trial, timings, mutation suite or primary attempts were created. Historical exact-source evaluators remain intact.

[Machine-readable feasibility evidence](o1-feasibility.json)
