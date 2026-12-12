# TokenWise — Installation Guide

This guide explains how to install and use TokenWise with your AI agent.

---

## What Is TokenWise?

TokenWise is a **behavioral skill** — a structured set of instructions in `SKILL.md` that
an AI agent reads and follows. Installation means making this file available to your agent.

There is no software to compile, no package to install, and no runtime dependency.

---

## Prerequisites

- A Git client (to clone the repository)
- An AI agent that can read and apply skill/instruction files

---

## Step 1: Clone the Repository

```bash
git clone https://github.com/Prasanna09-bit/TOKEN-WISE.git tokenwise
```

Or download the ZIP archive from the GitHub releases page.

---

## Step 2: Choose Your Installation Method

There are three ways to use TokenWise:

### Method A: Copy SKILL.md to Your Agent's Skills Directory

Most agents that support skills or custom instructions have a directory where skill files
are placed. Copy `SKILL.md` to that directory.

```bash
# Example — adjust path to your agent's skills directory
cp tokenwise/SKILL.md ~/.your-agent/skills/tokenwise.md
```

### Method B: Reference SKILL.md Directly

Some agents accept a path to a skill file. Point your agent at the `SKILL.md` file
in the cloned repository:

```
/path/to/tokenwise/SKILL.md
```

### Method C: Include in Your Agent's System Prompt

Copy the contents of `SKILL.md` into your agent's system prompt or instruction configuration.
This is the most universally compatible method.

```bash
# View the skill content
cat tokenwise/SKILL.md
```

---

## Step 3: Include the Rules Files (Optional but Recommended)

For full TokenWise behavior, also include the rules files. Reference them in your agent's
skill loader or copy relevant rules into your configuration.

| Rule File | What it adds |
|-----------|-------------|
| `rules/context.md` | Context loading and management rules |
| `rules/tools.md` | Tool optimization rules |
| `rules/coding.md` | Coding-specific rules |
| `rules/research.md` | Research rules |
| `rules/output.md` | Output generation rules |
| `rules/memory.md` | Memory management rules |
| `rules/stop-conditions.md` | Stop condition rules |
| `rules/delegation.md` | Multi-agent and subagent handoff rules |
| `rules/error-recovery.md` | Two-strike retry pivot and log filtering rules |
| `rules/caching.md` | Prefix stability and cache invalidation rules |

---

## Step 4: Configure (If Required)

See [`docs/configuration.md`](configuration.md) for optional configuration options
such as:
- Enabling or disabling specific rule modules.
- Setting complexity level defaults.
- Model routing guidance.

No configuration is required to use the default behavior.

---

## Step 5: Validate (If Using as a Skill File)

If your agent supports skill files, validate the SKILL.md before use:

```bash
# Cross-platform (Node.js 18+)
node tokenwise/tools/tokenwise.mjs validate tokenwise --repo

# Or on Unix / macOS with Bash
bash tokenwise/tools/validate-skill tokenwise/SKILL.md
```

You can also inspect TokenWise's footprint or compile a single-file tailored profile:

```bash
node tokenwise/tools/tokenwise.mjs audit tokenwise
node tokenwise/tools/tokenwise.mjs pack --profile coding --compact --out my-tokenwise.md
```

For lightweight environments, drop in [`profiles/tokenwise-lite.md`](../profiles/tokenwise-lite.md) directly.

Expected output (from `node tokenwise/tools/tokenwise.mjs validate tokenwise --repo`):
```
TokenWise Validator v1.1.0 (Spec v1.0)

  [PASS] File exists: .../SKILL.md
  [PASS] YAML frontmatter delimiters present (---)
  [PASS] Required field 'format_version': 1.0
  [PASS] Required field 'name': tokenwise
  [PASS] Required field 'version': 1.1.0
  [PASS] Required field 'description': Adaptive token-efficiency skill for AI agents. Minimizes ...
  [PASS] Required field 'author': TokenWise Contributors
  [PASS] Required field 'license': MIT
  [PASS] Semantic version valid: 1.1.0
  [PASS] format_version matches spec: 1.0
  [PASS] License is a known SPDX identifier: MIT
  [PASS] Top-level heading present: # TokenWise
  [PASS] Skill body has content (8156 chars, ~2203 est. tokens)
  [PASS] No secrets or API keys detected
  [PASS] No obvious contradictory rules detected
  [PASS] All relative Markdown links valid across 36 files
  [PASS] Unique rule IDs verified (101 rules across 10 files)

Result: VALID (17 passed, 0 failed, 0 warnings)
```

---

## Agent-Specific Notes

### Antigravity / AGY

Place `SKILL.md` (and optionally `rules/`) in your workspace's `.agents/skills/tokenwise/`
directory (or `~/.gemini/config/skills/tokenwise/` for global discovery).
The agent discovers the skill metadata automatically via progressive disclosure.

### Other Agents

Consult your agent's documentation for how to load custom skill or instruction files.
The core `SKILL.md` content is compatible with any agent that accepts system-level
instructions.

---

## Testing the Installation

After installation, test that the skill is active by asking your agent a simple question:

> "Are you following TokenWise optimization rules?"

A properly configured agent should confirm and briefly describe the core principle.

For a behavioral test, provide a task that involves file reading and observe whether
the agent:
1. Searches for relevant files before reading.
2. Reads sections rather than entire files.
3. Stops when the task is complete.

---

## Updating TokenWise

To update to a newer version:

```bash
cd tokenwise
git pull origin main
```

Then reinstall using the same method as the initial installation.

---

## Uninstalling & Rollback

Remove the `SKILL.md` file (or `.agents/skills/tokenwise/` directory) from your agent's
skills directory, remove any packed profile bundle (e.g., `dist/SKILL.md`), or remove the
TokenWise section from your system prompt configuration. Because v1.1.0 does not install
background daemons or hooks, removal is immediate and leaves no residual state.
