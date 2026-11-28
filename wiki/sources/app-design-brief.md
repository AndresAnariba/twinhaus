---
type: source
title: Owner's app design brief (2026-11-28)
description: Summary of the owner's message of 2026-11-28 describing what the app should contain, how it should look, and how the work on it should be organized.
tags: [source, app, design, requirements]
status: stable
generated:
  by: claude-code/claude-fable-5-2
  at: '2026-11-28T12:22:00Z'
---

# Owner's app design brief (2026-11-28)

A message of the owner in the working conversation with Claude Code. It is not stored in
`raw/`. Its content is distributed over the pages below.

## What it said

- The app looks modern, minimalist and premium, and runs on phones and tablets.
- It opens in the 3D home view. From there: a room with a panel of its devices, then a single
  device seen large with its full controls, and back out the same way.
- One-tap actions for a room and for the whole house: all lights off, all radiators off, all
  speakers off, robot vacuum too.
- In the home view: temperature outside, the weather, and the next 24 hours if possible.
- The house shows the real weather: the real direction of the sun, day and night, sunny or
  cloudy, rain, wind and snow.
- A menu with automations, scenes, a device and room list with renaming, and settings (light
  and dark mode, later backgrounds such as grass or a beach).
- Automations for radiators and lights, presence simulation, reusable for several devices.
- Scenes for a room or a zone, with a preview in the 3D view while editing.
- A chat that can do everything the app can do, with Firebase AI Logic, and a microphone
  button on the home screen with a visible transcript.
- Every feature is to be checked against what Home Assistant can do before it is designed.
- The plan: write everything into the wiki now; later a specification inside the app project
  and a design with tokens, shared components and all states of all screens, with a harness.
- An idea for the tooling: an orchestrator in the root that directs one orchestrator per
  subfolder, each with its own agents.
- Reminders: the Raspberry Pi still has to be set up together, and the link between Home
  Assistant devices and the devices of the 3D model has to be thought through, including
  devices that are added later.

## Where it was filed

| Topic | Page |
|---|---|
| Screens, features, the check against Home Assistant | [App design](/concepts/app-design.md) |
| Linking Home Assistant devices to the model | [Device linking](/concepts/device-linking.md) |
| Chat and voice | [Assistant](/concepts/assistant.md) |
| Orchestrators | [Agent orchestration](/concepts/agent-orchestration.md) |
| The order of work, the wiki-first plan, the Raspberry Pi | [Roadmap](/concepts/roadmap.md) |
| The weather in the house | [Day and night with the real sun](/concepts/day-night-lighting.md) |
