---
type: source
title: LLM wiki pattern (Andrej Karpathy)
description: Summary of Karpathy's gist describing a personal knowledge base that an LLM writes and maintains from immutable raw sources.
tags: [source, llm-wiki, knowledge-base]
status: stable
resource: https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# LLM wiki pattern (Andrej Karpathy)

Read on 2026-11-27. Linked, not copied into `raw/`. Applied to twinhaus in
[the wiki format decision](/decisions/0007-wiki-format.md) and [the schema](/CLAUDE.md).

## Idea

Instead of retrieving from raw documents at question time, an LLM incrementally builds and
maintains a persistent, cross-linked wiki. Knowledge is compiled once and kept current. The
human curates sources and asks questions; the LLM does the summarizing, cross-referencing
and bookkeeping.

## Three layers

| Layer | Role |
|---|---|
| Raw sources | Curated source documents. Immutable: the LLM reads them and never modifies them |
| The wiki | LLM-generated markdown: summaries, entity and concept pages, comparisons. The LLM owns it |
| The schema | A document such as `CLAUDE.md` that defines structure, conventions and workflows; co-evolved by human and LLM |

## Two special files

- **`index.md`:** a content catalog. Every page with a link and a one-line summary, grouped
  by category. Updated on every ingest and read first when answering a query.
- **`log.md`:** an append-only chronological record of ingests, queries and lint passes,
  newest last, with headings such as `## [2026-04-02] ingest | Article Title`, so recent
  activity can be listed with a simple grep for `^## \[`.

## Operations

- **Ingest:** read a source, discuss takeaways, write a summary page, update the index,
  update related entity and concept pages (one source may touch many pages), append to the
  log. One source at a time with supervision is preferred.
- **Query:** find relevant pages through the index, read them, answer with citations. Good
  answers can be filed back into the wiki as new pages.
- **Lint:** periodic health check for contradictions, stale claims, orphan pages, concepts
  without a page, missing cross-references and gaps.

## Tips from the gist

- Obsidian as the viewer; its graph view shows hubs and orphans.
- A fixed attachment folder (for example `raw/assets/`) so images are local.
- YAML frontmatter (tags, dates) makes pages queryable.
- The wiki is a git repository of markdown files.
- At small scale the index is enough for search; a search tool can be added later.
