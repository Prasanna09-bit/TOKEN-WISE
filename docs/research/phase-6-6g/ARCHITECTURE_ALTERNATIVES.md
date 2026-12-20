# Architecture alternatives

Compare against the [same evidence](CONSOLIDATED_EVIDENCE_MATRIX.md). No weighted score can compensate for a failed authorization or quality gate.

| Criterion | A Instructions | B Host boundary | C Context first | D Adaptive hybrid |
|---|---|---|---|---|
| Enforceability | Voluntary | Exact on owned path | Enforce pack, cannot force use | Depends on every operator |
| Measurement | Hard attribution | Paired before/after | Recall plus outcomes | Needs counterfactual baselines |
| Quality | Depends on compliance | Contract and oracle | Cross-file omission risk | Selection and operator risk |
| Integration | Easy profile load | Requires cooperating caller | Requires readable authorized corpus | Multiple integrations |
| Security | Injection exposure | Narrow typed admission | Wider read surface | History isolation required |
| Complexity | Low code, high rule upkeep | One contract per producer | Index and budget decisions | Policy, drift, feedback |
| Overhead | Recurring prompt | Parsing and notice | Search and context | Features plus selected path |
| Transfer | Broad, inconsistent | Schema specific | Multiple code tasks | Theoretical across classes |
| Provider dependence | Behavior sensitive | Local effect portable, usage varies | Token budget varies | High unless stratified |
| Evidence | I footprint | D offline, F inconclusive | L internal only | A tie |
| Mission fit | Guidance | Causal fixed comparison | Possible B operator | Conditional long-term target |

Choose B now. C can be tested inside B without committing the architecture to retrieval. Keep A optional. D must earn its additional state through independent gains.
