---
type: schema
title: Wiki schema
description: The rules Claude follows to maintain this knowledge base (structure, page format, operations).
tags: [wiki, schema]
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# Wiki schema

This folder is the twinhaus knowledge base. It combines two formats:

- **LLM-wiki pattern** (Karpathy): immutable raw sources, an LLM-written and cross-linked
  wiki, and this schema. See [the source summary](/sources/karpathy-llm-wiki.md).
- **Open Knowledge Format v0.2** (OKF): every page is a concept file whose path is its
  identity, with YAML frontmatter. See [the source summary](/sources/open-knowledge-format.md).

The shared repo rules in the root `CLAUDE.md` apply here too, above all **Rule 1 (privacy)**.
The north star of the project is the [product vision](/concepts/product-vision.md).

## Layers

| Layer | Path | Who writes it |
|---|---|---|
| Raw sources | `raw/` | The owner. Claude reads, never edits, renames or deletes |
| Wiki pages | everything else | Claude. The owner reads and directs |
| Schema | this file | Owner and Claude together |

## Folders

| Folder | Content | `type` |
|---|---|---|
| `decisions/` | ADR-style decisions, `NNNN-kebab-title.md`, numbered in order | `decision` |
| `concepts/` | Ideas, principles, how things fit together | `concept` (the vision: `product-vision`) |
| `components/` | Concrete systems, devices, services, tools (generic, not house-specific) | `component` |
| `guides/` | How-tos, checklists, lessons learned | `guide` |
| `sources/` | One summary page per raw or external source | `source` |
| `private/` | **Git-ignored.** House-specific facts: rooms, devices, entity IDs, network, measurements | `private-note` |
| `raw/` | Immutable source documents; `raw/assets/` for images. Not part of the OKF bundle | n/a |

The OKF bundle is this folder without `raw/` and dot-folders.

## Page format

Every `.md` file except `index.md` and `log.md` is a concept page and starts with frontmatter:

```yaml
---
type: decision                 # REQUIRED. One of the types above, or readme / schema
title: Remote access with Tailscale
description: One sentence that summarizes the page.   # reused verbatim in index.md
tags: [home-assistant, networking]
status: stable                 # OKF: draft | stable | deprecated (omit = stable)
decision_status: accepted      # decisions only: proposed | accepted | superseded
resource: https://example.org/the-underlying-thing     # only when there is one
sources:                       # where the facts come from (URL or wiki path)
  - resource: /sources/planning-brief.md
generated:
  by: claude-code/claude-fable-5-2     # or human:owner for text the owner wrote
  at: '2026-11-27T17:00:00Z'           # ISO 8601 with offset; last meaningful change
---
```

Rules:

- The path is the identity. Renaming a page means updating every link to it.
- File names are lowercase kebab-case.
- `type` is required. `title` and `description` are expected on every page.
- OKF `status` and ADR `decision_status` are different things. A proposed decision is
  `status: draft` + `decision_status: proposed`. A superseded decision is
  `status: deprecated` + `decision_status: superseded` and links to its successor.
- Update `generated.at` whenever the meaning of a page changes.
- One topic per page. Prefer updating an existing page over creating a near-duplicate.

### Decision pages

Sections, in this order: **Context**, **Decision**, **Alternatives considered**
(with pros and cons), **Consequences**, and **Open questions** when there are any.
Never rewrite an accepted decision to say something else; write a new decision that
supersedes it.

## Links

- Standard markdown links with **absolute paths from the wiki root**:
  `[Tailscale](/decisions/0002-remote-access-tailscale.md)`.
- No `[[wikilinks]]`, no relative links (`../x.md`).
- Files outside the wiki are referenced as code paths (`3d-house-renderer/spec/house.schema.json`),
  not as links.
- Public pages never link into `/private/`. Mention the private page by code path instead
  (`wiki/private/devices.md`).
- Cross-link generously: every page links to the pages it depends on, and a new page gets
  at least one inbound link from a related page.

Obsidian is configured to write markdown links with vault-absolute paths, but it omits the
leading `/`. `python tools/wiki_lint.py --fix` adds it.

## index.md

- One `index.md` per folder plus the root one. No frontmatter, except the root index, which
  declares `okf_version`.
- Format (OKF): `#` headings with bullets `* [Title](/path.md) - description`, using the
  page's frontmatter `description`.
- The root index links to every folder index and lists the most important pages.
- Update the folder index in the same change that adds, renames or removes a page.
- `private/index.md` is git-ignored and is never linked from a public index.

## log.md

Append-only, **newest entry last**. One entry per operation:

```
## [YYYY-MM-DD] ingest|query|lint|decision | Title
- what changed, which pages
```

Append with `python tools/wiki_log.py --op <op> --title "<title>" --note "<note>"`.
Recent entries: `python tools/wiki_log.py --tail 5`. Never edit or reorder old entries.
Log titles and notes are public: describe private changes generically
("updated private device inventory").

This deliberately deviates from OKF's optional `log.md` layout (date-only headings, newest
first) in favour of the LLM-wiki format. Recorded in
[the wiki format decision](/decisions/0007-wiki-format.md).

## Privacy

- Anything that identifies or describes the real house goes to `private/`: room names and
  inventory, device lists with entity IDs, URLs, hostnames, IPs, Wi-Fi names, measurements,
  photos, notes about residents.
- Public pages describe the generic approach and use invented examples
  (`light.example_lamp`, "Room A").
- When a source mixes both, split it: generic page in the public folders, specifics in `private/`.
- Raw sources that contain private material go to `raw/private/`, which must be added to
  `.gitignore` before the first such file is created. Ask the owner when unsure.

## Operations

### Ingest (skill: `wiki-ingest`)
1. Read the source (a file in `raw/`, a URL, or the work just completed in this session).
2. State the key takeaways. For owner-provided sources, discuss them before writing.
3. Create or update the source summary in `sources/` when there is an external or raw source.
4. Create or update the affected decision, concept, component and guide pages. Split private
   facts into `private/`.
5. Add cross-links in both directions.
6. Update the folder `index.md` files (and the root index for important pages).
7. Append to `log.md`.
8. Run `python tools/wiki_lint.py` and fix every error.

### Query (skill: `wiki-query`)
1. Read `index.md`, then the folder indexes that look relevant, then the pages.
2. Answer with citations as links to the pages used. Say plainly when the wiki does not know.
3. If the answer is a useful synthesis, offer to file it as a new page.
4. Append a `query` entry to `log.md` when the query led to a new or changed page.

### Lint (skill: `wiki-lint`)
1. Run `python tools/wiki_lint.py` (mechanical checks).
2. Review by reading: contradictions between pages, stale claims, decisions whose status no
   longer matches reality, concepts mentioned on several pages without a page of their own,
   missing cross-links, private facts on public pages.
3. Fix what is clear, list the rest as questions for the owner.
4. Append a `lint` entry to `log.md`.

## Tools

| Command | Purpose |
|---|---|
| `python tools/wiki_lint.py [--fix] [--strict]` | Frontmatter, links, indexes, log format, orphans |
| `python tools/wiki_log.py --op ... --title ...` | Append a log entry |
| `python tools/secret_check.py --staged` | Before committing wiki changes |

Run them from the repo root, or with the path to the root `tools/` folder from here (`../tools/`).

## Skills and agents in this folder

| Kind | Name | Defined in |
|---|---|---|
| skill | `wiki-ingest` | root `.claude/skills/` (shared, available everywhere) |
| skill | `wiki-query`, `wiki-lint` | `wiki/.claude/skills/` |
| agent | `wiki-maintainer` (sonnet) | `wiki/.claude/agents/` |
