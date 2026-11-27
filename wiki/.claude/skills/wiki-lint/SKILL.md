---
name: wiki-lint
description: Health-check the twinhaus wiki. Use periodically, after a batch of ingests, before a release, or when the user says "lint the wiki" or "check the wiki".
allowed-tools: Read, Edit, Glob, Grep, Bash(python *wiki_lint.py*), Bash(python *wiki_log.py*), Bash(python *secret_check.py*)
---

# wiki-lint

Rules: `wiki/CLAUDE.md`.

## Inputs
- The wiki as it is. Optional: a folder to focus on.

## Steps
1. Mechanical pass: `python <root>/tools/wiki_lint.py` (add `--fix` to repair links Obsidian
   wrote without the leading `/`). Fix every error.
2. Reading pass. Look for:
   - contradictions between pages,
   - stale claims (a newer decision or source says otherwise),
   - decisions whose `decision_status` no longer matches reality,
   - terms used on several pages that deserve their own page,
   - missing cross-links and orphan pages,
   - index descriptions that no longer match the page,
   - **private facts on public pages** (room names, entity IDs, hostnames, measurements).
3. Fix what is unambiguous. Collect the rest as questions for the owner.
4. Append: `python <root>/tools/wiki_log.py --op lint --title "<scope>" --note "<summary>"`.

## Outputs
- Fixed pages, a list of open questions, one `lint` log entry.

## Done criteria
- `wiki_lint.py` exits 0.
- No private fact remains on a public page.
- Each remaining issue is listed with the page and a proposed fix.
