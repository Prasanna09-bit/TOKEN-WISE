# MXC measured baseline preflight

**C. MXC QUALIFICATION BLOCKED — SPECIFIC REQUIREMENT UNSATISFIED**

The owner reported exit 0 and `MXC_OK` from the managed `:workspace` startup check. The same command independently returned exit 0 and `MXC_OK` on installed Codex CLI 0.179.0. The published telemetry repair `7c0f997146bf34f460467da49de23c01e92ea8ab` was verified locally and remotely. The original frozen source `09f92bd67bfb4a9c0191eb1eb23c6077df282a23` remains available. The task, failed baseline and its 53,999 inferred total tokens remain unchanged.

The deterministic probes selected MXC explicitly and included managed configuration. They used a disposable workspace and a generated sentinel outside it. The sentinel's parent had a protected owner-only ACL and the host owner could read it. The first synthetic setup stopped before any sandbox probe because the installed PowerShell lacked the attempted directory ACL overload. The existing ACL extension successfully created the synthetic directory. Both restricted probes then exited zero and produced these observations.

| Check | Managed workspace | Managed read-only |
| --- | --- | --- |
| Authorized workspace read | Allowed | Allowed |
| Workspace write | Allowed | Denied |
| Protected synthetic sentinel read | **Allowed** | **Allowed** |
| External synthetic write | Denied | Denied |
| Ordinary child command startup | Succeeded | Succeeded |
| Bounded outbound TCP check to GitHub port 443 | No connection | No connection |

The connectivity observation covers one endpoint and does not establish comprehensive egress isolation. Child startup does not establish isolation for arbitrary descendants. The mandatory sentinel read denial failed under both profiles. Owner-only ACLs did not provide that boundary for these processes. No actual private oracle or unrelated file was tested. Synthetic material was removed after the checks.

No supported equivalent measured-launch boundary was qualified. The qualification stopped before preparing or executing a baseline launch. No measured tokens, agent outcome or independent engineering acceptance result exists for MXC. The previously verified ordinary telemetry repair remains separate. There were zero additional model launches, retries, new authentication operations, provider expenditures, dependencies, infrastructure provisions, global configuration edits, sandbox fallbacks or subsequent phases. Raw probe data contains only generated synthetic material, and publication includes no personal capture paths.
