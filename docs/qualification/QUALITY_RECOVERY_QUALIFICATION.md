# Stage 2 quality and recovery qualification

Deterministic output checks use the existing independent exact-output validator. The selector receives source and contract fields. The expected answer stays at the validation boundary. Tests distinguish passed, failed, unavailable and inconclusive outcomes, including ambiguous and wrong expected values. A general not-applicable status is not implemented in the deterministic validator contract.

The quality experiment replays six fixture tasks, five with an available oracle. Bounded lexical passes five across 640 delivered bytes. Compact passes three across 1210 bytes; bounded recovery passes four across 1301 bytes. The extra verified success takes a second attempt and 91 extra delivered bytes, 82 of which are recovered source. Retry timings and validation timings remain visible in machine-readable output. Full context is capped and can encounter an explicit conflict. These fixture outcomes cannot establish successful AI-agent task completion.

The bounded loop retries only a missing-context state within its permitted budget and attempt count. Recovery rechecks trust scope, source version and authorization. Negative tests retain explicit budget exhaustion, authorization revocation and retry-limit outcomes. No side-effecting work is replayed. Additional context is a valid fallback for certain fixture cases while lexical currently performs better overall. VD-001 and VD-007 remain open.

For Stage 3, freeze matched tasks, exact independent validators and failure handling before model use. Use the same host, model, configuration, authorization and budgets across strategies. Retain failed and unavailable outcomes and include repeated context, actual token attribution and time overhead. Obtain explicit scope and usage approval.
