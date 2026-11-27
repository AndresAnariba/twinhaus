---
type: readme
title: twinhaus wiki
description: What this wiki is, how to open it in Obsidian, and how to ingest, query and lint.
tags: [wiki, readme]
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# twinhaus wiki

The knowledge base of the project: decisions, concepts, components, guides and source
summaries. It is written and maintained by Claude Code and read by people, usually in
[Obsidian](https://obsidian.md/).

Start with the [index](/index.md) and the [product vision](/concepts/product-vision.md).

## Formats

The wiki combines two formats (decision: [0007](/decisions/0007-wiki-format.md)):

- **LLM-wiki pattern** ([summary](/sources/karpathy-llm-wiki.md)): immutable sources in
  `raw/`, LLM-written cross-linked pages, a schema in [CLAUDE.md](/CLAUDE.md), a catalog in
  `index.md` and an append-only `log.md`.
- **Open Knowledge Format v0.2** ([summary](/sources/open-knowledge-format.md)): one concept
  per markdown file, the path is the identity, YAML frontmatter with a required `type`, and
  an `index.md` per folder.

## Layout

| Path | Content |
|---|---|
| `index.md` | Catalog: entry point with one line per page or folder |
| `log.md` | Append-only log: `## [YYYY-MM-DD] ingest\|query\|lint\|decision \| Title` |
| `CLAUDE.md` | The schema: page format, link rules, operations |
| `decisions/` | ADR-style decisions (proposed, accepted, superseded) |
| `concepts/` | Ideas and principles, including the product vision |
| `components/` | Systems, devices and services, described generically |
| `guides/` | How-tos, checklists, lessons learned |
| `sources/` | Summaries of raw and external sources |
| `raw/` | Immutable source documents (`raw/assets/` for images) |
| `private/` | **Git-ignored.** Facts about your own house: rooms, devices, entity IDs, network |

## Open it in Obsidian

1. Install Obsidian (optional; the wiki is plain markdown).
2. Choose **Open folder as vault** and select the `wiki/` folder, not the repo root.
3. The link settings are committed in `wiki/.obsidian/app.json` and apply automatically:

   | Setting (Options → Files and links) | Value |
   |---|---|
   | `Use [[Wikilinks]]` | Off |
   | New link format | Absolute path in vault |
   | Automatically update internal links | On |
   | Default location for new attachments | `raw/assets` |

   Everything else in `.obsidian/` (window layout, appearance, plugins) is git-ignored.

### Links

Links are standard markdown links with absolute paths from the wiki root:

```
[Tailscale](/decisions/0002-remote-access-tailscale.md)
```

Obsidian writes them without the leading `/`. Run `python tools/wiki_lint.py --fix` from the
repo root to add it. On GitHub's website these absolute links do not resolve; browse the
folders there instead.

## Working with the wiki

You normally do not edit pages by hand. Ask Claude Code:

| You want to | Say or run | What happens |
|---|---|---|
| Add knowledge | "ingest this" (skill `wiki-ingest`), after dropping a file in `raw/` or finishing a piece of work | Summary page, updated related pages, updated indexes, a log entry |
| Ask a question | "what does the wiki say about ...?" (skill `wiki-query`) | An answer that cites the pages it used |
| Check health | "lint the wiki" (skill `wiki-lint`) | Mechanical checks plus a reading pass for contradictions, stale claims and orphans |

`wiki-ingest` is available in every folder of the repo. `wiki-query`, `wiki-lint` and the
`wiki-maintainer` agent are available when Claude Code is launched in `wiki/`.

Scripts, run from the repo root:

```
python tools/wiki_lint.py            # frontmatter, links, indexes, log format, orphans
python tools/wiki_lint.py --fix      # repair links written by Obsidian
python tools/wiki_log.py --tail 5    # latest log entries
```

## Privacy

Everything about a real house goes to `private/` and never into the public folders. See
[the security decision](/decisions/0006-security-and-privacy.md).
