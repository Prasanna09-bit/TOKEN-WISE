# Security and failure results

| Cases | Verified outcome |
|---|---|
| denied | Both arms deny before parsing, with no wire output or unsafe original fallback. |
| unknown, strategy | Unregistered schema and strategy reject. |
| bad-field, bad-type, malformed, oversize | Strict shape, type, JSON and ingress limits reject. |
| empty, missing-debug, stale | Missing mandatory evidence and inconsistent provenance reject. |
| required-debug, minimal-nested | Preserve exact diagnostic and nested text through identity delivery. |
| throw, bad-output, bad-omission | B safely bypasses after a synthetic transform exception, invalid output or invalid omission metadata. Original remains subject to admission and final bounds. |
| budget, sink | Over-budget result and simulated pre-commit sink failure emit no wire and do not count as successful deliveries. |

There were zero unauthorized deliveries, required evidence losses, unexpected schema outcomes and partial successes in this corpus. No external operation was executed or replayed. No retries or recovery. This trusted-process experiment does not qualify OS isolation, arbitrary producers, a partially committing external sink, or a live Codex path. C3 and V2 remain blocked.
