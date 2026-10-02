# Contributing to TokenWise

Thank you for your interest in contributing to TokenWise.

## How to Contribute

### Reporting Issues
- Use GitHub Issues to report bugs, request features, or ask questions.
- Include a clear description of the problem or request.

### Pull Requests
1. Fork the repository.
2. Create a feature branch: git checkout -b feature/your-feature-name
3. Make your changes.
4. Validate skill files: bash tools/validate-skill path/to/SKILL.md
5. Commit with a clear message.
6. Open a Pull Request against main.

### Contribution Areas
| Area | Description |
|------|-------------|
| Rules | Improve or add rule files in rules/ |
| Examples | Add worked examples in examples/ |
| Benchmarks | Add benchmark tasks or results |
| Documentation | Improve or expand docs/ |
| Skill template | Improve templates/SKILL.template.md |
| Validator | Improve tools/validate-skill |
| Agent integrations | Add agent-specific guides |

## Style Guidelines

### Skill Files
- Must include valid YAML frontmatter.
- Must include all required metadata fields.
- Must use semantic versioning.
- Must not include secrets, API keys, or personal information.
- Must be model/provider agnostic.

### Rules
- Rules must be concrete and actionable.
- Rules must not contradict each other.
- Rules must preserve correctness over efficiency.

## Validation
Before submitting: bash tools/validate-skill SKILL.md

## License
By contributing, you agree your contributions will be licensed under MIT.
