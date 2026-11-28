---
okf_version: "0.2"
---

# twinhaus wiki

* [README](/README.md) - What this wiki is, how to open it in Obsidian, and how to ingest, query and lint.
* [Wiki schema](/CLAUDE.md) - The rules Claude follows to maintain this knowledge base (structure, page format, operations).

# Start here

* [Product vision](/concepts/product-vision.md) - The owner's requirements for twinhaus, the north star for every design, modelling and QA decision.
* [App design (draft)](/concepts/app-design.md) - What the twinhaus app should contain and how its screens fit together, from the owner's design brief of 2026-11-28, with a check of each feature against Home Assistant.
* [Roadmap (draft)](/concepts/roadmap.md) - What comes next for twinhaus and in which order, as discussed with the owner on 2026-11-28, including the plan to design the app in the wiki first.
* [3D pipeline](/decisions/0004-3d-pipeline.md) - The dollhouse is generated from a single house.json by headless Blender scripts, with baked lighting for the static house and separate device models positioned at runtime.
* [Security and privacy](/decisions/0006-security-and-privacy.md) - The repository is public while all house data stays local, enforced by several independent layers that share one check script.

# Folders

* [Decisions](/decisions/index.md) - ADR-style decisions with status proposed, accepted or superseded.
* [Concepts](/concepts/index.md) - Ideas, principles and how things fit together.
* [Components](/components/index.md) - Systems, devices, services and tools, described generically.
* [Guides](/guides/index.md) - How-tos, checklists and lessons learned.
* [Sources](/sources/index.md) - Summaries of raw and external sources.

# Not listed here

* `private/` is git-ignored and holds house-specific facts. It has its own local `index.md`.
* `raw/` holds immutable source documents.
* `log.md` is the append-only activity log.
