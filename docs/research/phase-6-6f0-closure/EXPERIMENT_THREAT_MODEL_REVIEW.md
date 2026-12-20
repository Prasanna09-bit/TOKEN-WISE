# F1 exposure and isolation

C3 and V2 allowed autonomous code and tool activity. Their shell, arbitrary file access, workspace contamination and generated-code execution risks do not directly arise from F1's single stateless text response if the host never executes output. A compromised host or misrouted request can still disclose data or invalidate scoring.

## Mandatory under the existing freeze

- Qualify a disposable least-privilege host. Keep service credentials in trusted transport only, outside fixtures, model input, logs and evaluator. Deny unrelated host data and arbitrary egress. Verify provider-only routing and approved retention. A store-false option alone cannot establish retention.
- Admit only the approved synthetic task, authorized diagnostic envelope, instructions and pinned options. Verify source identity, freshness and exact request hashes before dispatch. Reject foreign data and unexpected fields. No tools, retrieval, history, continuation, retries or recovery.
- Isolate every slot with fresh state and separate captures. Keep oracle and expected answers inaccessible to the transport and model. Treat responses as inert untrusted data, reject malformed outputs and score independently. Preserve immutable attempt IDs, failure records and usage receipts. Stop on boundary or accounting ambiguity.
- Require the [financial gates](FINANCIAL_CONTROL_RECONCILIATION.md) and explicit live approval.

## Evidence limits

Node sentinel denials cover selected files only. The Windows agent read boundary was insufficient, nested Docker failed namespace creation and offline candidate validation has no qualified service path. No dedicated guest is confirmed. These findings neither disqualify every text host nor qualify one. Additional agent-specific process-tree containment and offline generated-code execution would be defense in depth for this inert text path. All frozen controls remain binding. No amendment adopted.
