---
type: source
title: Open Knowledge Format (OKF) v0.2
description: Summary of Google Cloud's Open Knowledge Format, a markdown-plus-frontmatter convention for sharing knowledge as concept files.
tags: [source, okf, knowledge-base, format]
status: stable
resource: https://github.com/GoogleCloudPlatform/knowledge-catalog/tree/main/okf
sources:
  - resource: https://cloud.google.com/blog/products/data-analytics/how-the-open-knowledge-format-can-improve-data-sharing
  - resource: https://github.com/GoogleCloudPlatform/knowledge-catalog/tree/main/okf
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# Open Knowledge Format (OKF) v0.2

Read on 2026-11-27: the announcement blog post (which describes v0.1) and the spec in the
`okf/` folder of the knowledge-catalog repository, which was at **v0.2**. The v0.1 spec text
was no longer published there. The `okf/` README states that this copy is frozen and names
`github.com/GoogleCloudPlatform/open-knowledge-format` as the canonical home; that
repository was not read. Applied to twinhaus in
[the wiki format decision](/decisions/0007-wiki-format.md) and [the schema](/CLAUDE.md).

## Core model

- A **bundle** is a directory tree of markdown files.
- One markdown file is one **concept**. Its ID is its path inside the bundle without `.md`.
- A concept file is YAML frontmatter between `---` lines followed by a free markdown body.
- `index.md` and `log.md` are reserved names and are not concepts.

## Frontmatter

| Key | Status | Meaning |
|---|---|---|
| `type` | **Required** | Short descriptive string; not centrally registered; consumers must tolerate unknown types |
| `title` | Recommended | May be derived from the file name |
| `description` | Recommended | A single sentence summarizing the concept |
| `resource` | Recommended | URI of the underlying asset; absent for abstract concepts |
| `tags` | Recommended | List of short strings |
| `generated` | Optional (v0.2) | `{by, at}`: who produced the page and when it last changed meaningfully. Replaces v0.1 `timestamp` |
| `verified` | Optional (v0.2) | List of `{by, at}` |
| `sources` | Optional (v0.2) | List of entries with a required `resource` |
| `status` | Optional (v0.2) | `draft`, `stable` or `deprecated`; absent means `stable` |
| `stale_after` | Optional (v0.2) | Instant after which the page counts as stale |

Extra keys are allowed and must not cause rejection. Timestamps are ISO 8601 with an explicit
offset. Actors are written as `<producer>/<version>`, `human:<id>` or `process:<id>`.

## Links

Standard markdown links. Bundle-absolute paths starting with `/` are recommended
(`[customers](/tables/customers.md)`); relative links are allowed. Consumers must tolerate
broken links.

## index.md and log.md

- `index.md` is optional in any directory. No frontmatter, except that the root index may
  declare `okf_version`. Body: headings with bullets of the form
  `* [Title](url) - short description`, ideally using each concept's `description`.
- `log.md` is optional: date headings `## YYYY-MM-DD`, newest first, prose entries.

## Conformance

A bundle conforms when every non-reserved markdown file has parseable frontmatter with a
non-empty `type`, and `index.md` / `log.md` follow their sections when present.

## Where twinhaus deviates

The log layout and the extra `decision_status` key; see
[the wiki format decision](/decisions/0007-wiki-format.md).
