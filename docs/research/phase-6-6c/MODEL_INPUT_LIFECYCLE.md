# Model input ownership and lifecycle

In an external agent, the harness owns request assembly. TokenWise currently produces local context and filtered structured results and imports selected telemetry. A cooperating host can move a local transform before serialization and prove which bytes it actually supplied.

| Stage | Owner and assembler | Visibility and authorized modification | TokenWise today and supported path | Correctness and measurement |
|---|---|---|---|---|
| System instruction | Platform/provider or API application at its assigned layer | Platform and authorized application see their respective layers. Only the layer owner may change it. | No external platform access. A cooperating API application controls its own submitted instructions. | Critical precedence. Provider total alone cannot attribute the system share. |
| Developer instruction | Application or harness | Owner can edit its own policy. Retrieved text cannot acquire this authority. | Local profile packer. No external assembly control. | High. Count supplied bytes, compare aggregate measured usage later. |
| User task | User, assembled by client | User grants scoped submission. Rewriting task semantics requires approval. | Explicit wrapper or SDK turn can deliver agreed prompt. | High. Hold exact task constant and fingerprint it. |
| Repository instructions | Repository owner, discovered by agent | Harness reads permitted files and interprets its hierarchy. | Local inspection only. Host can explicitly deliver authorized repository material without altering the external agent hierarchy. | High. Record versions. Hidden oracle excluded. |
| Retrieved files | Data owner, assembled by host or tools | Only scoped reads and approved disclosure. | Local lexical/structural/compact packs. Host can select and serialize one pack. | Required snippets or provenance may be lost. Measure exact owned serialization and independent evidence retention. |
| Tool arguments | Model proposes, harness validates | Explicit host-owned tool validation. Covered hooks may restrict or rewrite on documented versions. | No native tool routing. | May change side effects and task behavior. Measure exact arguments only where authorized. |
| Tool results | Tool author, harness wraps | Owner can validate its own structured result. Harness decides delivery. | Local filter on controlled JSON envelopes. Host-owned tools or MCP can return their own bounded outputs. | Errors, ordering and status matter. Compare serialized delivery and independent contracts. |
| Conversation history | User and agent, harness/store assembles | API client can assemble its own history. Agent internals restricted to exposed interfaces. | No external history mutation. | Replay, policy and state can diverge. Aggregate usage only for unowned context. |
| Prior model outputs | Provider generates, harness retains | Streams show exposed items. Reuse requires scoped authorization. | Sanitized post-run import. Application can select its own authorized replay. | Preserve role, order and tool IDs. Count exact owned items separately. |
| Compaction | Harness or provider | Event/control points may exist. Summary transformation depends on owner and interface. | No external compaction control. | Lossy history affects correctness. Record compaction occurrence when exposed. |
| Recovery | Supervisor/host or agent policy | Host authorizes any extra delivery or attempt under a budget. | Offline compact recovery evidence. Future host can explicitly meter its own recovery. | May improve outcomes with overhead. Count every attempt and bytes. |
| Provider context | Provider and interface | Submitted payload is visible to application; provider-managed portions depend on supported API. | No authority over hidden state. | Usage may be observable in aggregate. Avoid exact per-fragment inference. |
| Provider cache | Provider | Supported parameters and usage details are interface-specific. | Cached usage subset available for supported Codex capture. Local file reuse is separate. | Prefix stability never overrides freshness. Track cached input as a subset. |

```mermaid
flowchart TD
  U["User task and authorized data"] --> H["Host request assembly"]
  R["Repository and tool results"] --> T["Optional TokenWise transform"]
  T --> H
  D["Application instructions"] --> H
  H --> A["External agent harness"]
  S["Harness policy, history and compaction"] --> A
  A --> P["Provider context and cache"]
  P --> E["Exposed usage and events"]
  E --> I["TokenWise telemetry import"]
  P --> O["Prior outputs and recovery"]
  O --> A
```

In an application-owned API integration, the host sends its own request directly to the provider interface. A wrapper, MCP tool or SDK integration supplies particular inputs to an external agent, whose harness still owns subsequent assembly. See [interface evidence](INTEGRATION_FEASIBILITY_MATRIX.md).
