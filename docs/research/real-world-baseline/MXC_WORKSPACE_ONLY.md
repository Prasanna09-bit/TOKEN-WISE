# MXC workspace-only qualification

**A. MXC WORKSPACE-ONLY QUALIFICATION VERIFIED — READY FOR BASELINE**

One deterministic qualification ran on Codex CLI 0.179.0. It used the documented workspace-only pattern in a temporary named config layer. The profile extends `:workspace`, defaults root access to deny, permits minimal runtime reads, retains workspace writes and inherited protected-directory controls, and denies the broad temp roots. It explicitly denies sensitive home directories and the synthetic sentinel directory. Command networking is disabled. The sandbox command explicitly selected MXC and included managed configuration. It exited zero. The official MXC documentation specifies that explicit selection fails if MXC is unavailable or blocked, so this was not a legacy fallback. [Permission profiles](https://learn.chatgpt.com/docs/permissions) · [Windows sandbox](https://learn.chatgpt.com/docs/windows/windows-sandbox)

| Control | Observed result |
| --- | --- |
| Read workspace control | Allowed |
| Write workspace control | Allowed |
| Read protected external sentinel | Denied |
| Write externally | Denied |
| Read and write ungranted peer workspace | Denied |
| Write inherited protected workspace directory | Denied |
| Start an ordinary child command | Succeeded |
| Outbound TCP check to GitHub port 443 | No connection |

The result covers the tested shell and paths, an ordinary child startup and one network endpoint. It does not establish arbitrary process restrictions or comprehensive egress behavior. The external sentinel and peer workspace used only generated fixtures. No oracle or unrelated file was opened. The synthetic files and one-off layer were removed after testing. Global settings were not changed.

For the later separately authorized measured launch, the installed `exec -p` accepts the same config layer. Recreate the identical profile rules with `default_permissions` naming the custom profile, explicitly select MXC, use the single disposable workspace as the working directory, and omit legacy `--sandbox` flags. The inspected user config had no legacy sandbox policy override. Keep managed requirements in force and preserve the synthetic deny and sensitive-location protections when binding the disposable paths. This verifies the configuration path and no-model command boundary. No measured `exec` was performed.

The temporary layer used these settings. The final filesystem entry is bound to the generated external control directory for the disposable workspace.

```toml
default_permissions = "tw-workspace-only"

[permissions.tw-workspace-only]
extends = ":workspace"

[permissions.tw-workspace-only.filesystem]
":root" = "deny"
":minimal" = "read"
":tmpdir" = "deny"
":slash_tmp" = "deny"
"~/.codex" = "deny"
"~/.ssh" = "deny"
"~/.aws" = "deny"
"<generated external control directory>" = "deny"

[permissions.tw-workspace-only.network]
enabled = false
```

The prior built-in-profile sentinel failure remains historical evidence. The original failed baseline task, accounting and results remain untouched. Model launches, qualification retries, global configuration changes, fallback, dependencies and new infrastructure were zero.
