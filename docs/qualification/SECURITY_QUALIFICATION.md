# Security qualification

The trusted boundary is the Node process, embedding host and its permission callbacks, registered executor, and a root under trusted control. Repository text, structured tool results and imported telemetry are data. An external agent has separate host permissions. TokenWise cannot isolate hostile same-process code or guarantee race-free access during adversarial filesystem changes. The legacy shell-facing CLI and the controlled runtime do not provide operating-system sandboxing.

| Area | Evidence and limits |
|---|---|
| Authorization | Controlled reads and recovery check project scope, traversal, absolute paths, content changes, stale references, and current authorization. The controlled read rechecks permission before releasing content, including on reuse. |
| Links | Existing link checks depend on Node filesystem metadata. The Windows legacy symlink test skipped for lack of privilege. Independent junction, dangling-link and Linux runs remain open. |
| Concurrency | Regression tests cover overlap at 2, 8 and 32, saturation, revocation and cancellation. Cache eviction/versioning, history and budgets have component coverage. The full matrix of concurrent replacements, eviction, and invalidation is unverified. |
| Limits | Tests exercise oversized inputs, invalid UTF-8 on controlled reads, malformed telemetry, bounded context and recovery, and cooperative timeouts. Deep directory handling and every aggregate limit across the legacy and benchmark paths remain partially verified. |
| Privacy | Native import omits raw prompt and tool content. Canonical round-trip and deletion, snapshot corruption and authorization isolation have test coverage. Exported metadata and authorized context packs can still contain sensitive information. Pattern filtering is incomplete. Raw source files supplied by the caller remain under caller retention. |
| Supply chain | The lockfile and dual-OS workflow establish intended commands. Vulnerability and complete license audit results are unavailable. CI has no explicit job permission declaration, so effective permissions depend on repository settings. The workflow runs on main pushes and PRs targeting main. |

No confirmed critical or high defect was found within the audited trusted-process paths. This is a partial qualification. Path prechecks and subsequent reads are separate in legacy fixture helpers, so concurrent hostile mutation remains outside the qualified boundary. Production and wider platform claims remain gated.

## Additional Windows link probe

Node junction creation against a synthetic external directory returned a host permission error. Creating a junction directly to a missing target returned ENOENT during setup. Neither branch reached the containment assertion. The earlier symlink skip and VD-006 remain open. The 2/8/32 regression passed with the staged workload run separately from the runtime benchmark; a controlled contention diagnosis beyond this observation remains open.
