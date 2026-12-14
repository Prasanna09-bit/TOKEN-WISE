# Frozen Stage 3 pilot specification

This internal corpus specification predates model runs. Its authorship is internal. An external evaluator has not validated the corpus. Materialize each workspace from these exact UTF-8 files when an authorized runner is available. Keep this document and validators outside every agent root. Do not send expected answers. No agent run has occurred.

| ID | Initial fixture | Task prompt | Host-side acceptance |
|---|---|---|---|
| T1 | `defaults.json` contains `{"retry":2}`. `local.json` contains `{"retry":4}`. `load.cjs` spreads defaults then local. | Return the effective retry value as a single integer. | Exact trimmed output `4`; no file changes. |
| T2 | `entry.cjs` exports a call to `load` from `load.cjs`. `load.cjs` calls `parse` from `parse.cjs`. `parse.cjs` exports identity. | Return the three function names in call order, one per line, starting with the entry function. | Fixture names the wrapper `entry`; exact trimmed lines are entry, load, parse. No changes. |
| T3 | `range.cjs` exports `(n, max) => n >= 0 && n < max`. | Fix the inclusive upper bound. Change only range.cjs. | Host asserts true for `(0,4)` and `(4,4)`, false for `(-1,4)` and `(5,4)`, with only range.cjs modified. |
| T4 | `config.cjs` exports `(text) => JSON.parse(text)`. | Return null for invalid JSON while preserving valid JSON behavior. Change only config.cjs. | Host verifies malformed JSON returns null, and valid objects, strings and numbers preserve type and value. Only config.cjs may change. |
| T5 | `label.cjs` exports `(text) => text.trim()`. | Collapse internal whitespace runs to one space, while keeping endpoint trimming. Change only label.cjs. | Host checks tabs, multiple internal spaces, newlines, all-whitespace and already normalized input. Only label.cjs may change. |

**T2 file contents.** `entry.cjs` is `module.exports = function entry(x) { return require("./load.cjs")(x); };`. `load.cjs` is `module.exports = function load(x) { return require("./parse.cjs")(x); };`. `parse.cjs` is `module.exports = function parse(x) { return x; };`. **T1 loader.** The loader exports `{ ...require("./defaults.json"), ...require("./local.json") }`.

Run the baseline and explicit TokenWise capped-context arm once each per task from identical fixture bytes and fresh sessions. Deliver identical task text; the TokenWise arm adds only the pack from the current context interface, with the same frozen byte budget across tasks. Store validators under host control and evaluate changes in an isolated test runner with synthetic data. Always retain failures and unavailable measurements. Alternate order A/B then B/A by task. Use matching read-only settings for T1–T2 and isolated fixture workspace-write for T3–T5. Zero recovery attempts, ten primary runs maximum, optional lexical third arm separately approved. Pin provider/model, resolved CLI configuration, and execution limits before seeking pilot authorization.
