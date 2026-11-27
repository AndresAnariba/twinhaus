---
type: readme
title: Private wiki folder
description: Explains the git-ignored folder for house-specific knowledge.
tags: [wiki, private, readme]
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# wiki/private/

**Git-ignored.** House-specific knowledge: rooms, devices, entity IDs, network details,
measurements. Everything here except this file stays on your machine.

Pages follow the same format as the rest of the wiki (see [the schema](/CLAUDE.md)), use
`type: private-note`, and are listed in a local `index.md` in this folder, which is also
ignored. Public pages never link into this folder.

Suggested pages:

| File | Content |
|---|---|
| `house.md` | Rooms, their names, areas, measurements, answers to tape-measure questions |
| `smart-home.md` | Every device: make, model, room, Home Assistant entity ID |
| `network.md` | Home Assistant URL, tailnet and hostname, where the token is kept (never the token itself) |
