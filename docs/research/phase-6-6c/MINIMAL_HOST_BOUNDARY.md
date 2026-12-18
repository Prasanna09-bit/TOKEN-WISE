# Minimal host-owned boundary

Research specification v1. Target one host-owned structured diagnostic result after tool execution and before model-input serialization. The first study substitutes an offline recording sink for model delivery. The caller retains authority for reads, tool execution, approvals, validation and dispatch.

| Field | Owner and necessity |
|---|---|
| Version and strategy | Host pins one supported envelope and fixed identity/filter choice. Unknown version provides no transformation authority. |
| Authorized envelope, scope and trusted producer/version | Host supplies bounded bytes plus trusted provenance and validates the scope. No filesystem discovery by the transformer. |
| Budget | Required final UTF-8 bytes including serialization overhead and a separate processing limit. |
| Required evidence | Versioned immutable producer contract. Do not send hidden expectations. Task identity and requirements stay host-side except for public contract selection. |
| Result | Decision: accept, bypass or reject. Payload only on acceptable decisions. Host rechecks budget, freshness and authorization before delivery. |
| Omission metadata | Counts and coarse reasons, no removed content. Retain host-side for audit. |
| Quality gate | Independent validator and exact pinned contract live in host/harness. A transform result cannot certify its own quality. |
| Correlation reference | Opaque per-attempt ID from host; kept in restricted evidence and omitted from model payload by default. |

Example request: v1, filter, trusted fixture diagnostic source and immutable snapshot, bounded envelope with data/warning/debug entries, 256-byte cap, host-only attempt K7. Example response: accept, data and warning in original order, one omitted debug entry, measured serialized byte length and host-only K7. Bypass returns the original only after all independent admission checks, e.g. optional filtering declined on a registered alternative schema whose identity delivery is explicitly allowed. A security, freshness, budget or required-evidence failure returns reject with a bounded reason code and no payload. No general dispatch callback, state store or protocol service.

```text
host validates source, authorization, version, bounds and required evidence
if any prerequisite fails: reject without payload
if requested optimization is ineligible or fails:
    choose original only if independent original-delivery checks pass
else:
    choose transformed payload only if schema and preservation checks pass
serialize exactly once for the destination
recheck scope, snapshot validity, ordering and final byte cap
if any check fails: reject without payload
record host-only receipt, then release owned payload to recording sink
```

```mermaid
sequenceDiagram
  participant P as Authorized producer
  participant H as Cooperating host
  participant T as Deterministic transform
  participant S as Recording sink
  participant V as Independent validator
  P->>H: Versioned result
  H->>T: Eligible bounded envelope
  T-->>H: Candidate payload and decision
  H->>S: Admitted serialized bytes
  S->>V: Restricted fixture evidence
  V-->>H: Independent outcome
```

Use the same serialized object for measuring and releasing. Scope cache keys by project and permission if ever added. First checkpoint keeps all source bytes and measurement receipts ephemeral or in explicitly authorized fixture evidence. See [failure policy](OPTIMIZATION_THREAT_MODEL.md).
