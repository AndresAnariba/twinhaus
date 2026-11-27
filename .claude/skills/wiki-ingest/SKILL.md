---
name: wiki-ingest
description: File knowledge in the twinhaus wiki. Use after any significant work in any folder (a decision, a schema change, a new pipeline step, a lesson learned), or when the user adds a source to wiki/raw/ or says "ingest this", "record this decision", "add this to the wiki".
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(python *wiki_lint.py*), Bash(python *wiki_log.py*), Bash(git rev-parse*)
---

# wiki-ingest

Shared skill, defined in the repo root and available from every folder.
The rules are in `wiki/CLAUDE.md` (the schema). Read it before the first ingest of a session.

## Inputs
- A source: a file in `wiki/raw/`, a URL, or the work/decision just completed in this session.
- Optional: the page type the user wants (decision, concept, component, guide).

## Steps
1. Find the repo root (`git rev-parse --show-toplevel`); the wiki is `<root>/wiki/`.
2. Read `wiki/index.md` and the relevant folder indexes to find pages that already cover the topic.
3. Summarize the takeaways in a few lines. For owner-provided sources, confirm them before writing.
4. Write:
   - a `sources/` summary when there is a raw or external source,
   - new or updated pages in `decisions/`, `concepts/`, `components/`, `guides/`,
   - house-specific facts in `private/` only (rooms, devices, entity IDs, URLs, measurements).
5. Use the frontmatter and link rules from the schema: `type` required, absolute links from the
   wiki root, no wikilinks. New decisions get the next free number.
6. Cross-link in both directions and update every affected `index.md`.
7. Append the log entry:
   `python <root>/tools/wiki_log.py --op ingest|decision --title "<title>" --note "<what changed>"`
8. Run `python <root>/tools/wiki_lint.py` and fix all errors.

## Outputs
- New or updated wiki pages, updated indexes, one new `log.md` entry.
- A short report: pages touched, and questions for the owner where the source was unclear.

## Done criteria
- `wiki_lint.py` reports 0 errors.
- Every new page is listed in its folder index and has at least one inbound link.
- `log.md` has the new entry at the end.
- No private fact is on a public page (when in doubt, it is private).
- Raw sources were not modified.
