# Contributing to twinhaus

Thanks for your interest. twinhaus is an early, work-in-progress project.

## Before you start

1. Install the prerequisites listed in the [README](README.md).
2. Set up your clone:

   ```
   git config --local user.email "<id>+<username>@users.noreply.github.com"
   pre-commit install
   ```

   Copy `config.local.example.json` to `config.local.json`, fill it in, then run:

   ```
   python tools/doctor.py
   ```

3. Read [SECURITY.md](SECURITY.md). The most important rule of this project:
   **no real home ever enters the repository.**

## Privacy rules for contributions

- Never commit reference material, a real `house.json`, generated artifacts or renders of a real home.
- Never commit Home Assistant URLs, tokens, hostnames, IP addresses or real entity IDs.
- Use invented data in examples, tests and docs (`light.example_lamp`, "Room A").
- Screenshots in issues and pull requests must show the procedural test house, not your home.

## Code conventions

- No wildcard imports, in any language. List imports explicitly.
- Tooling scripts are Python 3.10+, cross-platform, small and documented. Every script supports `--help`.
- Pin dependency versions.
- Every folder a human might open has a `README.md`; update it together with the folder.

## Workflow

1. Open an issue first for anything larger than a small fix.
2. Create a branch, make focused commits with clear messages.
3. Run `python tools/secret_check.py --all` and `pre-commit run --all-files`.
4. Open a pull request. The secret-scan workflow must pass.

## Working with Claude Code

The repo ships Claude Code configuration (rules in `CLAUDE.md`, skills and agents in
`.claude/`). You can launch Claude Code in the root or in any subfolder. Significant
decisions and lessons are recorded in `wiki/`.

## License

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
