---
type: concept
title: Orchestrating agents across the monorepo (idea)
description: The owner's idea of one orchestrator in the root that directs an orchestrator in each subfolder, what Claude Code allows today, and the ways to build it.
tags: [claude-code, agents, orchestration, tooling, idea]
status: draft
sources:
  - resource: /sources/app-design-brief.md
  - resource: /concepts/claude-code-layout.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T14:30:00Z'
---

# Orchestrating agents across the monorepo (idea)

**Not decided, and partly not verified.** Before building it, check the points marked
"to verify" against the current Claude Code documentation.

## The idea

- An orchestrator in the repository root (the owner suggests Opus).
- An orchestrator in `3d-house-renderer/` that gets rendering goals done with the agents of
  that folder.
- An orchestrator in `TwinhausCmp/` that gets app goals done with the agents of that folder.
- The root orchestrator gives goals to the two others. They split the work among their
  agents, who work on their own.

## What is known

| Point | State |
|---|---|
| Agents of a subfolder are found only when Claude Code is started in that folder | Known: see [Claude Code layout](/concepts/claude-code-layout.md). On 2026-11-28 a session started in the root did not have the renderer's agents |
| A session can still do a folder agent's job | Done on 2026-11-28 for the example home: the root session started general agents and told each to follow one agent definition of `3d-house-renderer/.claude/agents/`. It works, but it is a workaround |
| An agent that starts further agents (three levels deep) | **To verify.** Do not build on it before it is checked |
| Settings and hooks are read from the start folder only | Known. A session per folder gets the right hooks; agents started from the root run under the root's settings |

## Ways to build it

**A. One conductor, flat.** The main session in the root is the only orchestrator. The
"orchestrators" of the subfolders are skills: written playbooks that say how a goal of that
area is split and which agent does which part. All agents are registered in the root, or
the conductor uses the workaround above.
- Simple, works today, one conversation to follow.
- The conductor's conversation carries everything, so long jobs fill it up.

**B. One session per folder.** Each subfolder has an orchestrator that runs as the main
session started in that folder, where its agents are found natively. The root orchestrator
does not call it as an agent. It writes a work order (a file) and starts that session, by
hand or without a window from the command line.
- Each area has its own agents, hooks and a fresh conversation.
- The sessions talk through files: a work order in, a report out. That is also a written
  record of who was asked to do what.
- Starting sessions from a session is **to verify**.

**C. Three levels of agents** as in the idea, if nested agents turn out to be supported.

## Status (2026-11-28)

The app's folder has its orchestrator: the [app harness](/decisions/0008-app-delivery-harness.md)
makes the orchestrator the main session of Claude Code in `TwinhausCmp/` (way B), on Opus.
The renderer has no folder orchestrator yet, and there is no root orchestrator.

## Suggestion

Start with **B, with files as the interface**, and keep A as the fallback:

1. An agent definition `orchestrator` in each subfolder, written to be the main session there.
2. A root skill that turns a goal into work orders, one per folder, and collects the reports.
3. Work orders and reports are plain files in a folder that both sides know.

This fits the harness the owner plans for the app's specification: the specification is the
work order.

## What it would change in the rules

The root `CLAUDE.md` named two models for agents: `fable` for quality-critical work and
`sonnet` for routine work. The owner decided on 2026-11-28 that the app harness uses `opus`
for its orchestrator, spec-writer, implementer and reviewer, and `fable` for its designer and
architect; the root `CLAUDE.md` records it.
