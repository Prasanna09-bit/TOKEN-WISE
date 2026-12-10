# Changelog

All notable changes to TokenWise will be documented in this file.
Format based on Keep a Changelog. Adheres to Semantic Versioning.

## [1.1.0] - 2026-12-10

### Added
- Progressive rule loading protocol in `SKILL.md` so agents only load rule modules triggered by the task.
- `profiles/tokenwise-lite.md` — ultra-compact single-file behavioral profile for tight context budgets.
- `rules/delegation.md` (`DEL-1` to `DEL-8`) — multi-agent, subagent brief scoping, handoff contracts, and disjoint parallel work.
- `rules/error-recovery.md` (`ERR-1` to `ERR-8`) — two-strike pivot rule, noisy log filtering, narrow reproduction, and blocker escalation.
- `rules/caching.md` (`CACHE-1` to `CACHE-7`) — static-prefix/mutable-tail ordering, prefix stability, and cache invalidation.
- `tools/tokenwise.mjs` — cross-platform, zero-dependency Node.js CLI with `validate`, `audit`, `pack`, and `eval-log`.
- `tests/tokenwise.test.mjs` — automated unit tests using `node:test`.
- `examples/delegation-and-recovery.md` — worked examples for delegation, error recovery, and prefix caching.
- `docs/integrations.md` — integration patterns for compiled profiles, prefix placement, subagents, CI, and log evaluation.
- `benchmarks/tasks/task-003-repository-analysis.md`, `task-004-web-research.md`, `task-005-tool-usage.md`, and `task-006-error-recovery-and-delegation.md`.
- `.github/workflows/validate.yml` — GitHub Actions CI workflow for skill validation and tests.

## [1.0.0] - 2024-01-01

### Added
- Initial release of TokenWise.
- SKILL.md - Core token-efficiency skill for AI agents.
- rules/context.md - Context loading and management rules.
- rules/tools.md - Tool selection and execution rules.
- rules/coding.md - Coding agent optimization rules.
- rules/research.md - Research optimization rules.
- rules/output.md - Output generation rules.
- rules/memory.md - Conversation memory rules.
- rules/stop-conditions.md - Stop condition rules.
- docs/architecture.md - Architecture documentation.
- docs/installation.md - Installation guide.
- docs/configuration.md - Configuration guide.
- docs/benchmarking.md - Benchmarking methodology.
- docs/skill-format.md - Skill file format specification v1.0.
- templates/SKILL.template.md - Template for creating new skills.
- benchmarks/README.md - Benchmark structure and methodology.
- tools/validate-skill - Skill file validator.
- examples/coding.md, research.md, tool-use.md, repository-analysis.md, before-after.md

## [Unreleased]

### Planned
- Agent-specific integration guides.
- Provider-specific adapter documentation.
- Automatic token counting utilities.
- Extended benchmark task library.
- Community-contributed rule packs.
