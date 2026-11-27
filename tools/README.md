# tools/

Shared Python scripts used from every folder of the monorepo. Standard library
only, Python 3.10+, cross-platform. Every script supports `--help`.

| Script | Purpose |
|---|---|
| `doctor.py` | Verifies the toolchain (Git, Python, Node.js, Blender, ffmpeg, gitleaks, pre-commit, Claude Code) and the local setup, and prints fixes |
| `secret_check.py` | Private-path guard plus gitleaks. Used by pre-commit, CI, the Claude Code hook and the `secret-check` skill |
| `claude_git_guard.py` | Claude Code PreToolUse hook logic: blocks `git commit` / `git push` when `secret_check.py` fails |
| `wiki_lint.py` | Mechanical wiki checks: frontmatter, absolute links, indexes, log format, orphans (`--fix`, `--strict`) |
| `wiki_log.py` | Appends an entry to `wiki/log.md` in the required format (`--tail N` shows recent entries) |
| `twinhaus_common.py` | Helpers: find the repo root, load `config.local.json`, resolve tool paths |

```
python tools/doctor.py
python tools/secret_check.py --staged
python tools/secret_check.py --all
python tools/wiki_lint.py
python tools/wiki_log.py --tail 5
```
