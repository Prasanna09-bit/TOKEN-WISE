# Owner decision sheet

| Decision | Required before approval |
|---|---|
| F0 | Approve offline-only readiness work, producer/notice review, frozen inputs and deterministic isolation evidence. No model calls, authentication or provisioning implied. |
| F1 provider and model | Proposed OpenAI Responses API through a cooperating application-owned host. Exact supported snapshot/model ID remains unresolved and is a mandatory freeze field; owner must confirm entitlement and provider lifecycle before approval. Never use a floating alias. |
| Access | Existing separately approved scoped project access. ChatGPT subscription and API entitlement/billing are distinct. No credentials in chat or experimental artifacts. |
| Host | Disposable least-privilege process/account with no agent tools, no shell exposure, no local secret store access by candidate, isolated oracle and attempt state, restricted provider-only egress and host-only evidence. No mount or export of a user home. Prove these conditions with deterministic sentinels. |
| Limits | Maximum 8 submitted model requests and 0 retries, 0 automatic recovery and 0 additional probes. Proposed per-request hard host caps: 8,192 serialized request bytes, 30-second client deadline and 512 max_output_tokens if supported by the approved model. Provider cancel/billing continuation after timeout is unqualified. |
| Cost | Predeclare owner-approved account limit and pinned pricing before submission. The byte limit is not a provider input-token limit, and an advisory budget is not an enforced spend ceiling. If a necessary hard spend ceiling cannot be established, F1 remains blocked. |
| Exposure | Provider gets only allowlisted synthetic task text and authorized diagnostic envelope plus required framing. No real repo files, personal data, existing traces, hidden answers or local identifiers. Owner approves retention rules and sanitized reporting before submission. |
| Outputs | Frozen manifests and payload hashes, deterministic checks, per-request usage and failure ledger, blinded quality outcomes and paired descriptive report. Keep only approved evidence. |
| Stop rules | Stop on unsafe access, unexpected tools, configuration mismatch, missing usage, failed request/deadline or resource/financial limit. No automatic retry. |
| Remaining blockers | Approved host, exact snapshot, API entitlement, reliable usage and spend controls, offline security and oracle custody evidence, real producer/notice contract, explicit separate F1 authorization. C3 and V2 retain their existing blockers. |

Provider documentation establishes text request construction and output token controls. It does not qualify this installed host or particular account. An owner may approve F0 without choosing to proceed to F1. [Counting tokens](https://developers.openai.com/api/docs/guides/token-counting) · [Request controls](https://developers.openai.com/api/reference/cli/resources/responses/methods/create).
