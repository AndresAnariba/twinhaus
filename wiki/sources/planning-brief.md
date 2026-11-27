---
type: source
title: Planning brief (bootstrap prompt)
description: Summary of the owner's bootstrap brief of 2026-11-27, the result of the planning conversation that defined twinhaus.
tags: [source, planning, requirements]
status: stable
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-27T17:00:00Z'
---

# Planning brief (bootstrap prompt)

The project started from a long planning conversation between the owner and Claude. Its
result was a single bootstrap brief given to Claude Code on 2026-11-27. Everything in it is
an agreed decision unless marked as proposed. The brief itself is not stored in `raw/`; its
content is distributed over the pages below.

## What it defined

| Topic | Filed as |
|---|---|
| The owner's requirements, in full | [Product vision](/concepts/product-vision.md) |
| Backend hardware and integrations | [0001 Backend](/decisions/0001-backend-home-assistant-os.md) |
| Remote access | [0002 Tailscale](/decisions/0002-remote-access-tailscale.md) |
| App to Home Assistant communication | [0003 API](/decisions/0003-app-home-assistant-api.md) |
| The asset pipeline | [0004 3D pipeline](/decisions/0004-3d-pipeline.md) |
| How the app renders 3D (**proposed only**) | [0005 3D display layer](/decisions/0005-3d-display-layer.md) |
| Public repo, private house | [0006 Security and privacy](/decisions/0006-security-and-privacy.md) |
| Knowledge base format | [0007 Wiki format](/decisions/0007-wiki-format.md) |
| Device families | [Components](/components/index.md) |

## Other agreements in the brief

- **Monorepo** with `tools/`, `wiki/`, `3d-house-renderer/` and `TwinhausCmp/`; each subfolder
  works when Claude Code is launched inside it ([Claude Code layout](/concepts/claude-code-layout.md)).
- **Environment:** the owner works on Windows; tooling is Python 3.10+ and cross-platform;
  tool paths come from a git-ignored `config.local.json`; Blender always runs headless.
- **Code conventions:** no wildcard imports, small documented scripts with `--help`, pinned
  dependency versions.
- **Model usage:** Fable for quality-critical agents, Sonnet for routine ones.
- **Documentation:** a README in every folder a human might open.
- **App:** only documentation for `TwinhausCmp/` for now; the owner sets up the app architecture later.
- **Working mode:** phases with a report after each; local commits only, the owner pushes;
  ask instead of guessing; no real references are processed until the owner says they are in place.
