# Proposed next-checkpoint complexity budget

| Dimension | Limit |
|---|---|
| New components | At most one research adapter to an offline recording sink, plus existing-runner fixtures/assertions if needed. No new service. |
| Reuse | Controlled structured filter and existing fixture, canonical accounting, independent validation and benchmark runner. |
| External dependencies | Zero new dependencies and zero registry installs. |
| Interface | One local host-call boundary, one registered result schema/version, two fixed behaviors (identity/filter). |
| Configuration | Explicit strategy, pinned contract and hard input/output/time limits. No new global settings. |
| Runtime state | Ephemeral per attempt. No cross-session cache, personalization, history store or durable adaptive state. |
| Security responsibility | Host authorization, provenance and snapshot checks, allowlisted transformation and independent admission at delivery. |
| Maintenance | One fixed compatibility matrix row, one set of negative cases and one owner for schema evolution. |

Promote nothing unless paired byte reduction and independent quality can be reproduced within the boundary. Remove the adapter if existing runner can already capture the exact owned serialized result. If one bounded producer cannot be qualified, stop and report which contract failed. Broader host integrations, adaptive control and live authorization belong to separate decisions.
