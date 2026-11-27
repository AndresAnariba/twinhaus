---
type: decision
title: Wiki format is the LLM-wiki pattern combined with OKF v0.2
description: The knowledge base follows Karpathy's LLM-wiki pattern for workflow and the Open Knowledge Format v0.2 for page structure, with documented deviations.
tags: [wiki, okf, llm-wiki, documentation]
status: stable
decision_status: accepted
sources:
  - resource: /sources/karpathy-llm-wiki.md
  - resource: /sources/open-knowledge-format.md
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# 0007: Wiki format is the LLM-wiki pattern combined with OKF v0.2

## Context

Project knowledge (decisions, concepts, lessons) must survive across Claude Code sessions
and be readable by people (in Obsidian or on GitHub) and by agents.

## Decision

- **Workflow from the [LLM-wiki pattern](/sources/karpathy-llm-wiki.md):** immutable `raw/`
  sources, LLM-written cross-linked pages, a schema file (`wiki/CLAUDE.md`), a catalog
  (`index.md`), an append-only `log.md`, and the operations ingest, query and lint.
- **Page structure from [OKF v0.2](/sources/open-knowledge-format.md):** one concept per
  markdown file, the path is the identity, YAML frontmatter with a required `type`, an
  `index.md` per folder for progressive disclosure.
- **Links:** standard markdown links with absolute paths from the wiki root, not wikilinks.
- **Viewer:** Obsidian, with the vault opened at `wiki/` and link settings committed in
  `wiki/.obsidian/app.json`.

The complete rules are in [the schema](/CLAUDE.md).

### Version

The owner approved using the newest OKF version. The spec was at v0.2 on 2026-11-27; the
v0.1 text was no longer published. v0.2 replaces `timestamp` with `generated: {by, at}` and
adds `status`, `sources`, `verified` and `stale_after`.

### Deviations from OKF, on purpose

| Topic | OKF v0.2 | twinhaus | Reason |
|---|---|---|---|
| `log.md` layout | `## YYYY-MM-DD` headings, newest first | `## [YYYY-MM-DD] op \| Title`, newest last | The owner specified the LLM-wiki format; it is greppable and append-only |
| ADR state | `status: draft/stable/deprecated` only | extra key `decision_status: proposed/accepted/superseded` | ADR vocabulary; OKF allows extra keys |
| Bundle scope | whole directory tree | `wiki/` without `raw/` and dot-folders | Raw sources are not concept pages |

## Alternatives considered

| Option | Pros | Cons |
|---|---|---|
| Wikilinks (`[[page]]`) | Native Obsidian feel | Not OKF-compliant, do not render on GitHub |
| Relative markdown links | Render on GitHub | Break when pages move; OKF recommends bundle-absolute links |
| OKF v0.1 as originally planned | Matches the original brief | Text no longer published; v0.2 is a superset in practice |

## Consequences

- Absolute links (`/decisions/...`) resolve in Obsidian and for OKF consumers, but not in
  GitHub's web view, where the wiki is browsed through the folder tree instead.
- Obsidian writes absolute links without the leading `/`; `tools/wiki_lint.py --fix` adds it.
- `tools/wiki_lint.py` enforces the mechanical rules.
