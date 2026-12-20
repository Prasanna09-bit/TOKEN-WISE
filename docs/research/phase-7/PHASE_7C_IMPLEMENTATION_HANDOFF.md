# Phase 7C implementation handoff

This is a handoff specification. Phase 7C requires separate authorization. The candidate held-out population remains inactive.

## Implementation inputs

The owner prepares a tracked-file snapshot of approved public implementation code, dependencies already in the workspace, tests and build metadata from a verified dedicated-branch commit. The research inputs are the [protocol](PHASE_7_EXPERIMENT_PROTOCOL.md), [corpus specification](CORPUS_AND_ORACLE_SPECIFICATION.md), [feasibility report](EXISTING_IMPLEMENTATION_FEASIBILITY.md), fixture trees, development task specifications and development oracle, plus the public candidate commitment. Preserve raw fixture bytes. Record the origin commit and snapshot inventory.

Use a derived development-only view of the public manifest. Copy the limits, fixture inventory, public candidate commitment and 12 task records selected by the development partition. Explicitly project each task's ID, project, partition, difficulty, categories, query and output contract. Keep the original manifest and other candidate-bearing documents outside the controlled input snapshot. The projected view is a convenience for implementation. The evaluator retains the original manifest as the population of record.

Keep the full Git history, unrelated worktree files, custody reports, prior conversations and private authoring traces outside the implementation session. The evaluator alone receives private candidate answers, source ranges, salt, custody location and any later held-out results. Candidate prompts are public and fixtures are shared across partitions. The boundary can withhold their direct delivery and prevent online retrieval in the controlled session. It cannot undo prior exposure or prevent inference from shared fixture source.

## Launch preflight

Run the fresh session under the verified unprivileged offline execution profile or an equivalent independently tested existing control. Its workspace should contain the approved snapshot. Available connectors and tools must be limited to that workspace and authorized local development operations. Disable network, prior-session data access and any path to owner-account escalation for that session. The owner retains custody under a distinct effective identity.

Before implementation, the owner or designated evaluator checks the exact launch profile using synthetic inputs. Confirm the session can read a positive control alongside the public development material and cannot read an evaluator-only synthetic sentinel under the custody ACL. Run the negative probe without giving the implementation agent the real oracle location. Verify the snapshot has 12 development records and the public commitment, and no candidate queries, injected private metadata or archived authoring traces. Keep the identities, pass/fail observations and inventory fingerprint in the evaluator's record. If the profile fails any check, keep candidate activation pending. A fresh conversation by itself does not establish this boundary.

## Evaluation separation

Development uses the public development oracle only. The evaluator receives the candidate material through owner-approved custody and verifies the commitment before use. The selector receives only admitted source and protocol-approved task inputs during a later authorized evaluation. Freeze the final implementation, evaluation protocol, serializer and accounting before releasing candidate tasks to evaluation. Keep evaluation results and private diagnostics within evaluator custody until the authorized reporting stage. Existing gates, stop conditions and verification debt carry forward.
