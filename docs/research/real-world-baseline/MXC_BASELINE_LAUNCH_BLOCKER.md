# Measured MXC baseline launch blocker

**C. BASELINE LAUNCH BLOCKED — SPECIFIC REQUIREMENT UNSATISFIED**

The published workspace-only qualification revision `aff89d19d1e8acbd9f6a87ac8f83ce2e77ef673a` matched local and remote HEAD. The frozen task came from the published preparation and the disposable source was exported from `09f92bd67bfb4a9c0191eb1eb23c6077df282a23`. The ordinary repair was outside the disposable workspace. Installed Codex CLI was 0.179.0. The preflight used the same qualified MXC rules with managed requirements, bound to the new disposable workspace and its synthetic protected control. Existing dependencies and tools were copied locally. No install or new dependency was authorized.

The deterministic launch check passed the frozen-source readability and protected sentinel denial controls. It then invoked the frozen benchmark typecheck command. pnpm exited 1 with `ERR_PNPM_STORE_DIR_RESOLVE_OPERATION_LOCK`, reporting Windows access denied (OS error 5) while resolving its external store's operation lock. The compiler did not start. The mandatory ability to run the frozen benchmark verification in the qualified boundary therefore failed.

No model launch or automatic retry occurred. No candidate repair or independent engineering outcome exists for this attempt. Reported input, output, cached and reasoning tokens, agent tool invocations, command failures during a measured run and elapsed model-run time are unavailable. The pnpm failure is a local preflight failure. The existing sandbox and denial were preserved.

The original failed run and its 53,999 inferred total tokens remain unchanged. No optimizer, new authentication, infrastructure, private oracle access or further phase occurred.
