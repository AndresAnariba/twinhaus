---
type: decision
title: Design taste references and a design reviewer for the app
description: The app's designer reads pinned taste references, a design-reviewer agent audits every set of boards for the generic AI look, and Google's official Android skills serve as API references.
tags: [app, design, harness, agents, skills, android]
status: stable
decision_status: accepted
sources:
  - resource: https://github.com/anthropics/skills
  - resource: https://github.com/heydamir/unslop
  - resource: https://github.com/Leonxlnx/taste-skill
  - resource: https://github.com/android/skills
  - resource: /decisions/0008-app-delivery-harness.md
generated:
  by: claude-code/claude-opus-5-5
  at: '2026-11-28T18:00:00Z'
---

# 0009: Design taste references and a design reviewer for the app

## Context

The owner wants the app modern, minimalist, premium and easy to use, and explicitly not
a typical AI-generated design ([app design](/concepts/app-design.md),
[product vision](/concepts/product-vision.md)). The [app harness](/decisions/0008-app-delivery-harness.md)
had a designer agent but nothing that checked its boards for the generic look before the
owner sees them. The owner proposed three community design skills and asked for popular
mobile design skills.

## Decision

- **Two taste references for the designer**, copied into `TwinhausCmp/.claude/skills/`,
  pinned to a commit, opt-in (no automatic invocation), each with a `SOURCE.md`:
  Anthropic's `frontend-design` (Apache 2.0) and the text of heydamir's `unslop`
  (CC BY 4.0, credit kept; no scripts, no images). The designer reads them before
  drawing and writes a design direction first. They are a source of taste only: the
  privacy rules, the architecture, the harness skills and the project's `tokens.css` win.
- **A design-reviewer agent** (model `fable`) renders the boards after phase 2
  `foundation` and every `draw <feature>`, audits them against unslop's list of signs
  and frontend-design's list of common AI looks, adapted to a native phone and tablet app
  with the 3D view, and writes a verdict with at most 15 findings. It never edits; the
  designer fixes. At most two rounds; the owner still approves the design.
- **Google's official Android skills** `adaptive`, `edge-to-edge` and
  `jetpack-compose-performance` are vendored the same way as API references for the
  designer (layout rules only), the architect and the implementer.

## Alternatives considered

- **taste-skill** (Leonxlnx), the owner's suggestion. Rejected: its current skill builds
  marketing websites, installs a hook that runs Node scripts when an agent stops, and
  searches the web for stock photos. Its "minimalist" classic forces one fixed look (warm
  off-white, serif headlines, uppercase pill tags, scroll fade-ins) and its own fonts and
  colours, which `frontend-design` names as a common AI look and which would override
  the project's tokens.
- **Mobile design skills from the community** (Material 3 audit, generic mobile UI
  skills). Small and unproven; a Material 3 audit pulls towards the stock Android look the
  owner wants to avoid.
- **Google's `navigation-3` skill.** Left out: section 07 of `TwinhausCmp/docs/architecture.md`
  uses type-safe Navigation Compose. A switch would be an ADR for the architect.
- **Installing the skills unpinned from their sources.** Rejected: third-party text that
  agents follow must be read before use and must not change underneath the project.

## Consequences

- Phase 2 gains a review step: designer, design-reviewer, at most two fix rounds, then
  the owner looks at the gallery. The review file is a record, not an approval.
- The references are web-oriented (frontend-design, unslop) or Android-only (Google's);
  agents apply them to a Compose Multiplatform app and follow the architecture where they
  disagree.
- Updating a reference means reading the new version and changing the pinned commit in
  its `SOURCE.md`.
