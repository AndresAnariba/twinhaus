---
topic: shared-storage-update (spec update before build, not a CR)
updated: 2026-11-29
---

## Said
- (2026-11-29) "All created scenes, automations, linking, etc. Should be synced through all devices from this house. I'm thinking maybe saving this data in firebase? Is there an easier way?"
- (2026-11-29) Told: Home Assistant can hold it, since every phone of the house talks to the same Home Assistant: automations already live there; scenes as Home Assistant scenes; zones and device links as Home Assistant labels; placed markers do not fit labels well. Firebase would need a cloud account per house and sends names to Google. The owner: "If it is doable through home assistant let's do it like that".
- (2026-11-29) "Don't do change request, just update the documentation since we haven't even started to implement".

## Handed over
- Decided by the orchestrator (owner delegated, 2026-11-29), how each item is kept in Home Assistant:
  - Scenes: Home Assistant scenes (lamp states and, where wanted, radiator temperatures), created and edited by the app; the room or zone a scene belongs to is a label on the scene.
  - Zones: one Home Assistant label per zone, put on the areas of its rooms; "Whole home" is built in and not stored.
  - Device links: one label per model device, put on the linked entities (several entities for a multi-bulb lamp); the label's name is the model device's id, so every phone finds the same links.
  - Placed markers: the position is kept in the description of that device's link label, so markers are shared too.
  - Automations: unchanged, already published to Home Assistant.
  - What stays on each phone: the connection and token, the Claude key, theme, units, assistant settings and conversations, and a cache of the shared data for offline use.
  - Feasibility to confirm in the plan: the label registry and entity/area label fields exist in Home Assistant since 2024.4; scene create/update uses the same internal config interface the Home Assistant scene editor uses (as automations do).
- Specs this changes: device-linking (link table per phone), zones (kept per phone), scenes (stored in the app), ha-connection (switch home: keep or delete the links, scenes and automations), settings (delete all app data).

## Answers
- (2026-11-29) Asked "But what is with the chat?"; told: conversations stay on each phone (personal), what the assistant creates is shared through Home Assistant; asked "Do you want it that way, or should chats also show up on every phone?": "Yes" (chats per phone).
- Decided by the orchestrator (owner delegated, 2026-11-29): the spec-writer's proposed answers to every open question the two updates raised (blocking and non-blocking, in house-view, device-control, rooms, scenes, zones, device-linking, settings and ha-connection _Draft.md) are accepted as written there. The change names update-scenes-home-panel and update-zones-home-panel stay as they are.
