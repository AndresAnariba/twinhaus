# Product

* [Product vision](/concepts/product-vision.md) - The owner's requirements for twinhaus, the north star for every design, modelling and QA decision.
* [Vision checklist](/concepts/vision-checklist.md) - The product vision condensed into checkable criteria for design reviews and visual QA.
* [Sun, weather and garden in the 3D view](/concepts/day-night-lighting.md) - How the dollhouse shows the real sun and weather: a live sun from the correct side, day and night from its height, clouds, wind, rain and snow, and a hand-painted garden around the realistic house.

# App

* [App design (draft)](/concepts/app-design.md) - What the twinhaus app should contain and how its screens fit together, from the owner's design brief of 2026-11-28, with a check of each feature against Home Assistant.
* [Linking Home Assistant devices to the 3D model (proposal)](/concepts/device-linking.md) - Proposal for how the app matches Home Assistant entities and areas to the devices and rooms of the 3D model during setup, and what happens when devices are added later.
* [Assistant: chat and voice (proposal)](/concepts/assistant.md) - Proposal for the app's assistant, a chat with voice input that can do everything the app can do, built on Firebase AI Logic, with what was checked and what it means for privacy.
* [Robot vacuum live map in the 3D house (idea)](/concepts/robot-live-map.md) - Idea for a later version - the robot vacuum's live position, the floor it has already cleaned, and its no-go and no-mop zones shown in the 3D house, with what Home Assistant and the Dreame Vacuum integration can give and what it would take.
* [Roadmap (draft)](/concepts/roadmap.md) - What comes next for twinhaus and in which order, as discussed with the owner on 2026-11-28, including the plan to design the app in the wiki first.

# Renderer

* [Renderer architecture](/concepts/renderer-architecture.md) - How 3d-house-renderer turns house.json into artifacts: the build steps, the lighting model, the viewer, and the design choices behind them.

# Repository and tooling

* [Claude Code layout in the monorepo](/concepts/claude-code-layout.md) - How CLAUDE.md, skills, agents, settings and hooks are discovered when Claude Code is launched in the root or a subfolder, and how twinhaus is arranged around that.
* [Orchestrating agents across the monorepo (idea)](/concepts/agent-orchestration.md) - The owner's idea of one orchestrator in the root that directs an orchestrator in each subfolder, what Claude Code allows today, and the ways to build it.
