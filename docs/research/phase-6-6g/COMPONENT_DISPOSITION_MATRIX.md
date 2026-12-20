# Component decisions

Evidence IDs refer to the [consolidated matrix](CONSOLIDATED_EVIDENCE_MATRIX.md). Burden estimates maintenance and operational complexity. Dispositions guide future work and do not change current defaults.

| Component | Purpose | Implementation and evidence ID | Benefit | Limit | Dependencies | Burden | Security | Disposition | Promotion requirement |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Instruction kernel | Behavior guidance | Shipped I | Explicit constraints | Overlap and conflicts | Skill loader | Medium | Untrusted content can redirect behavior | SIMPLIFY IN A FUTURE APPROVED PHASE | Blind equivalence on safety and quality |
| Lite | Small guidance | Shipped I | Smallest active pack | 1614 frozen bytes | Packer | Low | Preserve required checks | RETAIN AS FIXED COMPARATOR | Matched actual outcomes |
| Core | Common modules | Shipped I | Repeatable bundling | 28723 bytes | Kernel and rules | Medium | Instruction conflicts | SIMPLIFY IN A FUTURE APPROVED PHASE | Ablate redundant rules safely |
| Full | All modules | Shipped I | Rule coverage | 54283 bytes | All rules | High | Large instruction surface | RETAIN AS EXPERIMENTAL | Incremental benefit over Lite |
| Telemetry schemas | Canonical events | Tested T | Typed attribution | Field availability varies | Validators | Medium | Limit retained metadata | RETAIN AS CORE | Version interoperability |
| Codex adapter | Import selected JSONL | Scoped real T | One reconciled turn | No live interception | Schema and CLI | Medium | Never persist prompts | RETAIN AS SUPPORTING INFRASTRUCTURE | Multiple versions and failure traces |
| Usage accounting | Aggregate attempts | Tested T/F | Avoids subset inflation | Missing receipts | Event identity | Medium | Reject conflicts | RETAIN AS CORE | Live failure reconciliation |
| Benchmark framework | Repeat comparisons | Tested I | Repeatable fixtures | Synthetic labels | Schemas | Medium | Separate oracles | RETAIN AS SUPPORTING INFRASTRUCTURE | External reproduction |
| Runtime policy | Limit delivery | Tested R | Local authorization | Cooperative deadlines | Trusted host | Medium | Recheck grants | RETAIN AS CORE | Independent boundary tests |
| Runtime cache | Reuse verified reads | Prototype R | Freshness checks | No stable speedup | Versions and grants | High | Stale or foreign reuse | KEEP DISABLED BY DEFAULT | Cold and warm gains under invalidation |
| Structured filtering | Reduce diagnostic wire | Research D/F | 148 bytes avoided on D | Notice inflation and slower median | Typed producer | Medium | Retain critical errors | RETAIN AS EXPERIMENTAL | Representative provider evidence |
| Lexical selection | Budgeted context | Tested L | 12/12 retention | Internal corpus | Authorized corpus | Low | Scope every read | RETAIN AS FIXED COMPARATOR | Independent cross-project tasks |
| Structural retrieval | Follow dependencies | Prototype L | 9/12 retention | Below lexical | Parser and graph | High | Bound traversal | DEFER | Beat lexical on held-out tasks |
| Context compression | Compact evidence | Prototype L/Q | 11/12 retention | Only 3/6 quality passes | Context contracts | Medium | Avoid losing warnings | RETAIN AS EXPERIMENTAL | Equal quality at lower total use |
| Quality contracts | Define success | Tested Q | Explicit criteria | Task specific | Task manifest | Medium | Protect expectations | RETAIN AS CORE | External task review |
| Independent validation | Score outputs | Tested Q/F | Mutation rejection | Finite oracle | Hidden truth | Medium | Isolate scorer | RETAIN AS CORE | Blind replication |
| Recovery | Repair omissions | Prototype Q | One more pass | 91 extra bytes | Retry budget | High | No scope expansion | KEEP DISABLED BY DEFAULT | Net gain including failures |
| Adaptive selector | Recommend strategy | Prototype A | Deterministic comparison | Tie with lexical | History and features | High | Avoid leakage and poisoning | KEEP DISABLED BY DEFAULT | Meet all routing gates |
| Security controls | Protect inputs | Scoped S | Local denials | Live isolation absent | Host enforcement | High | Fail closed | RETAIN AS CORE | Independent environment qualification |
| Qualification supervisor | Bound processes | Tested S | Owner tree checks | Managed failure | OS process APIs | Medium | Avoid unrelated termination | RETAIN AS SUPPORTING INFRASTRUCTURE | Portable cleanup evidence |
| Container candidate validator | Offline scoring | Tested S | Fixture containment | No live boundary | Pinned Docker image | High | No network or credentials | RETAIN AS SUPPORTING INFRASTRUCTURE | Platform replication |
| Research harnesses | Freeze and compare | Research D/F | Reproducible hashes | Intermittent mismatch | Fixtures and mock sink | Medium | Never send sentinel model | RETAIN AS EXPERIMENTAL | Traceable stable outcomes |
| CI | Regression checks | Tested S | Two platforms | No efficacy proof | Pinned lockfile | Medium | Least privilege jobs | RETAIN AS SUPPORTING INFRASTRUCTURE | Green exact revised head |
