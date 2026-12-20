# Minimum viable optimization architecture

A design for a cooperating application. Existing modules are separable building blocks. No end-to-end production wiring is asserted.

## Components

```mermaid
flowchart TD
 H[Authorized host] --> G[Admission and budget]
 G --> I[Identity comparator]
 G --> O[One fixed operator]
 I --> S[Contract checker]
 O --> S
 S --> D[Delivery]
 D --> M[Attempt ledger]
 V[Independent evaluator] --> M
 M --> E[Offline comparison]
```

Runtime checks, telemetry and fixture validators exist. Schema filtering and local context packs are experimental. Live admission integration, trusted receipt binding and operational selection remain future work.

## Data flow

```mermaid
flowchart LR
 X[Fresh authorized input] --> P[Paired assignment]
 P --> W[Serialized bytes]
 W --> R[Response and receipt]
 R --> Q[Blind score]
 Q --> A[Aggregate by arm]
```

Optimization lifecycle — freeze source identity, assign one arm per isolated attempt, apply only that arm, count notices and validate evidence before release. An offline sink substitutes for transport during research.

Failure lifecycle — deny stale, foreign or unauthorized inputs. For an optional transform failure, identity is allowed only after renewed authorization, size and contract checks and only if the protocol permits. Otherwise stop. Log failed assignment without relabeling. An ambiguous delivery stops dispatch without retry.

## Trust boundaries

```mermaid
flowchart TD
 subgraph Trusted_host
  G[Grant and scope] --> T[Restricted transport]
  K[Scoped credential] --> T
  T --> L[Sanitized ledger]
 end
 T -->|Approved text only| U[External provider]
 U -->|Untrusted data| T
 subgraph Separate_evaluator
  O[Hidden oracle] --> V[Independent validator]
 end
 T -->|Inert response| V
 V -->|Verdict| L
```

Measurement lifecycle — reserve an ID before dispatch, bind hashes, versions, timing, outcome and receipt to that ID, reconcile missing and duplicate events, then aggregate all attempts under the [measurement rules](CONSOLIDATED_EVIDENCE_MATRIX.md). Never expose credentials or expected outcomes to model text.

Future adaptation lifecycle — partition eligible evidence by workload and provider, freeze policy and fallback, compare with fixed strategies on untouched tasks, require owner review before deployment and revert on drift or quality loss. Selection remains disabled.
