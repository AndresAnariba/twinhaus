---
type: concept
title: Roadmap (draft)
description: What comes next for twinhaus and in which order, as discussed with the owner on 2026-11-28, including the plan to design the app in the wiki first.
tags: [roadmap, planning, app, home-assistant, raspberry-pi]
status: draft
sources:
  - resource: /sources/app-design-brief.md
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-30T12:00:00Z'
---

# Roadmap (draft)

The order is a suggestion. The owner decides.

## How the app gets designed

The owner's plan, in three steps:

1. **Wiki first.** Everything the app should have is written down here:
   [app design](/concepts/app-design.md), [device linking](/concepts/device-linking.md),
   [assistant](/concepts/assistant.md).
2. **A specification inside `TwinhausCmp/`** (OpenSpec), written from the wiki pages.
3. **A design for the whole app:** tokens for colors, sizes, paddings and radii, shared
   components, and every state of every screen.

Steps 2 and 3, and the building that follows, run through the
[app harness](/decisions/0008-app-delivery-harness.md), in place since 2026-11-28.

Why this order is sound: the wiki pages settle what the app does before anyone draws a
screen, the specification makes it checkable, and tokens and shared components come before
screens, so the screens are assembled and not invented one by one.

Two things to settle early, because the specification depends on them:

- The decisions marked "internal" and "not found" in the feature check of the
  [app design](/concepts/app-design.md) and the [assistant](/concepts/assistant.md).
- The open questions at the end of each of the three pages.

## Next steps

| Step | What | Where it is described |
|---|---|---|
| 1 | Done 2026-11-28: the example home, built by the agents from two drawn pictures, is in the README | `3d-house-renderer/examples/example-home/` |
| 2 | Set up the Raspberry Pi with Home Assistant, together with the owner, and write down what really happened | [Setup checklist](/guides/home-assistant-setup-checklist.md) |
| 3 | Connect the app to Home Assistant | [0003](/decisions/0003-app-home-assistant-api.md) |
| 4 | Link the devices | [Device linking](/concepts/device-linking.md) |
| 5 | Sun, weather and grass in the viewer, first with manual controls. Built 2026-11-28, but it does not run on the owner's phone; moved to a second version | [Day and night](/concepts/day-night-lighting.md), [open investigation](/guides/viewer-crash-on-powervr-phone.md) |
| 6 | Specification and design of the app | this page, above |
| 7 | Orchestrators for the agents | [Agent orchestration](/concepts/agent-orchestration.md) |
| 8 | Viewer 1.7: what the app needs from the 3D view (device close-up, room marks, markers, faded model, reduced motion, errors), written by the app side on 2026-11-30 as acceptance criteria | `3d-house-renderer/preview/viewer/ACCEPTANCE.md` |
| 9 | Later version: the robot vacuum's live position, cleaned floor and no-go and no-mop zones in the 3D house. Needs Home Assistant with the Dreame Vacuum integration first (step 2) | [Robot vacuum live map](/concepts/robot-live-map.md) |

Steps 2 and 5 do not depend on each other and can run side by side. Step 2 comes before 3
and 4. Step 6 can start as soon as the open questions are answered.

## Open from earlier work

- In room views, furniture behind a wall that fades shows that wall's baked shadow, grey and
  mottled with a hard edge at the cut. It is baked in from the wall's full height, so it
  shows in every house (found by the visual check of the example home).

- The lamps and devices were reviewed in five rounds (lamps 7 of 10, other devices 6.5 of
  10). What the last review named as missing for 8: lit lamps readable by day in the
  whole-house view, and heating and cleaning readable there too.
- Start-up time and frame rate of the viewer on the owner's phone are not measured yet.
- The iOS side has never been built: it needs a Mac.
