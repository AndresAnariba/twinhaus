---
type: decision
title: 0008 The app is built through a harness of agents
description: The app in TwinhausCmp is specified, designed, planned and built by a harness of Claude Code agents in four phases, with Clean Architecture enforced by tests, adapted to twinhaus.
tags: [app, claude-code, agents, architecture, workflow, harness, privacy]
status: stable
decision_status: accepted
sources:
  - resource: /sources/app-design-brief.md
  - resource: https://blog.jetbrains.com/kotlin/2026/05/new-kmp-default-structure/
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T14:23:00Z'
---

# 0008 The app is built through a harness of agents

## Context

The owner wants to design the app in the wiki first, then write a specification inside the
app project, then a design with tokens, shared components and every state of every screen
([roadmap](/concepts/roadmap.md)). They wrote a harness for this in Claude Code, for
Compose Multiplatform apps in general, and asked on 2026-11-28 to move it into
`TwinhausCmp/` and adapt it.

## Decision

The app is built through the harness, documented in `TwinhausCmp/harness/README.md`:

- **Four phases:** spec (OpenSpec, worked out with the owner), design (a Claude Design
  folder of tokens, components and boards), plan (contracts, tasks, tests, ADRs), build
  (task by task, verified, smoke-tested, reviewed). Every document is a draft until the owner
  approves it; later phases read only approved documents.
- **Agents and models**, chosen by the owner: orchestrator, spec-writer, implementer and
  reviewer on `opus`; designer and architect on `fable`. The orchestrator is the main session
  when Claude Code is started in `TwinhausCmp/`.
- **Architecture:** Clean Architecture with `core/<name>` and `feature/<name>` modules, on the
  current JetBrains layout (a `shared` library, `androidApp`, `iosApp`). Its 46 rules are
  tests (`./gradlew :konsist:test`).

Adapted for twinhaus:

| Change | Why |
|---|---|
| The work folder is `delivery/`, not `artifacts/` | Here "artifacts" are the private 3D files of a home |
| The app module is `shared` | The JetBrains wizard replaced `composeApp` with a `shared` library and separate app modules (2026) |
| The designer creates the design folder itself (mode `foundation`), under rules for agents: a short index, one version of every screen, shared components never copied, pinned local libraries, stable board ids, and a script that checks them | There is no design handoff to start from; compared with an earlier project of the owner, the folder grew long READMEs, duplicate boards and copied components |
| The 3D view is the module `core:houseviewer`, and screens get it through a slot | A WebView is not a screen, and the screenshot tests cannot draw it |
| Privacy rules in `TwinhausCmp/CLAUDE.md`; no picture is committed | The repository is public; only the invented example home may appear, and a check cannot see what a picture shows |
| The harness's settings are merged with the repository's git guard | Every commit of every agent still passes the secret and private-path check |
| The harness scripts stay bash | So the harness stays the same as in the owner's other projects; an exception to the Python rule of the root `CLAUDE.md` |

## Alternatives considered

- **Keep working without a harness**, one request at a time. Fast for small changes, but no
  written specification, no design system and no enforced architecture: the premium,
  consistent app the owner wants would depend on each conversation.
- **Port the scripts to Python** to follow the repository's rule. Consistent, but the copy
  would drift from the harness of the owner's other projects, and the ported scripts would be
  untested twice.
- **Keep `composeApp` and the original folder name.** Less change, but the module name is out
  of date with the wizard and the folder name collides with the private 3D files.

## Consequences

- Specs, plans, designs and reviews are committed with the project and are public. The notes
  of phase 1 record generic requirements, never the owner's real rooms, devices or entity IDs.
- **No picture is committed** (the owner's decision, 2026-11-28). The designer documents the
  design as text: boards in JSX, tokens, specs and briefs. Board renders, the reference images
  of the visual check and captures from devices are git-ignored and made again when needed;
  the approved board source is what is frozen. Boards that show the house use the committed
  renders of the example home in `docs/images/`. The secret check needs no new exception.
- The `mock` build variant shows the example home and a fake Home Assistant; the `real`
  variant the owner's home. The example home's 3D files are built locally from
  `3d-house-renderer/examples/example-home/`, never committed.
- The orchestrator files decisions in this wiki with `wiki-ingest`.
- iOS stays untested until a Mac is available.
- The idea of [agent orchestration](/concepts/agent-orchestration.md) is realised for the
  app: the harness's orchestrator is the folder orchestrator of `TwinhausCmp/`.
- Phase 2 has a design review against the generic AI look, with pinned taste and Android
  references: [0009](/decisions/0009-app-design-taste-and-references.md).

## Open questions

1. Should `3d-house-renderer/` get a folder orchestrator of the same kind?
2. Where do the house files live per build variant (decided in the foundation plan)?
