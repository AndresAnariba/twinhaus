# Spec notes: zones
OpenSpec-Change: update-zones-home-panel
Spec (draft): openspec/changes/update-zones-home-panel/specs/zones/spec.md (delta on the archived spec; holds both 2026-11-29 updates, named by the earlier run)
Spec (after approval): openspec/specs/zones/spec.md

## Summary
Menu > Zones lets the user "group rooms, and add scenes. Basically like a room but more than
one room". A zone is created by tapping its rooms in the 3D house and naming it; a room can
belong to more than one zone; the built-in "Whole home" zone is always there, contains every
room and cannot be deleted; each zone has its own scenes and shows its rooms' devices.
Zones are kept on the phone and work without a connection. For everyone who uses the app.
Update 2026-11-29 (reopened, not a change request): zones are kept in Home Assistant and shared
by every phone of the house (R-13 removed, replaced by R-16). Zones in the home panel are in
`house-view` (R-15, R-18); applying a zone's scenes from inside it in `scenes` (R-12, R-32).
Offline, zones are shown from the phone's copy and cannot be changed (R-14, changed; the
Summary line above no longer holds); rooms without an area or sharing one (R-17);
non-administrators see and use zones only (R-18); last save wins (R-19).
Requirements: 18   Scenarios: 50   openspec validate --strict: PASS (change update-zones-home-panel)

## Notes
- notes/home-panel-update.md (2026-11-29: zones in the home panel, scenes inside zones)
- notes/shared-storage-update.md (2026-11-29: zones kept in Home Assistant, "Whole home" built in)
- notes/zones.md (handed over from notes/_app.md and `_app_Approved.md`; the owner delegated
  open decisions, notes/_app.md "Delegation")

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Menu > Zones | All zones, "Whole home" included (R-1) | not named | empty: only "Whole home" (R-1.3) / content; order R-1.4 |
| Create or edit a zone | Start with "+", tap rooms in the 3D house, name the zone, save (R-2, R-3, R-4, R-8 to R-11) | not named | content; no name or fewer than two rooms: save disabled; name used: short message; leaving: confirm |
| Zone | Its own scenes (R-7), its rooms' devices with states (R-12); edit and delete for created zones (R-6, R-11) | not named | no scenes / content |

## Data and integrations mentioned in the notes
- Zone: a name and several rooms; behaves like a room; a room can be in several zones;
  built-in "Whole home" zone with every room.
- Scene: belongs to one room or one zone (feature `scenes`).
- Room: the model's rooms (features `house-view`, `device-linking`).
- Zones are kept in Home Assistant, shared by every phone of the house (R-16, update 2026-11-29;
  handed over: one Home Assistant label per zone, put on the areas of its rooms; "Whole home" is
  built in and not stored). Each phone keeps a copy for offline use. Feasibility to confirm in the plan.

## Out of scope
- Creating, editing and applying scenes, and scene tiles at home level (feature `scenes`).
- The 3D house's levels and normal tap rules (feature `house-view`).
- Menu > Rooms (feature `rooms`); one-tap actions (feature `quick-actions`).
- Automations that target zones (feature `automations`); zones through the assistant (feature `assistant`).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: While creating a zone, does a tap on a room only add it (not open it as house-view R-2 says), and does a second tap remove it? Proposed: yes to both; the selected rooms are highlighted in the 3D house. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-2 [resolved]: How many rooms must a zone have ("more than one room")? Proposed: at least two; saving stays disabled with fewer. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-3 [resolved]: What does the user see when saving without a name? Proposed: saving stays disabled until a name is entered. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-4 [resolved]: Can a zone have the same name as another zone or a room? Proposed: no; the name is rejected with a short message. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-5 [resolved]: Where does creating a zone start? Proposed: a "+" button in Menu > Zones that opens the 3D house for picking rooms. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-6 [resolved]: Leaving the creation without saving: discard silently or ask? Proposed: ask to confirm, as the lamp app does for scenes. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-7 [resolved]: Can a created zone be renamed and its rooms changed later? Proposed: yes, from the zone, with the same tap-rooms flow; "Whole home" cannot be renamed or edited. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-8 [resolved]: Does deleting a zone ask first, and what happens to its scenes? Proposed: it asks to confirm, and the zone's scenes are deleted with it. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-9 [resolved]: Besides its scenes, what does "like a room" give a zone (its rooms' devices with states, controllable; its rooms highlighted in the 3D house)? Proposed: the zone page lists its rooms' devices with current states, controllable as in Menu > Rooms, and the 3D house highlights its rooms. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-10 [resolved]: Where are zones kept? Proposed: in the app, per phone in the phone's private storage, like the device links; not in Home Assistant. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-11 [resolved]: Do creating, editing and deleting zones work while Home Assistant is not connected? Proposed: yes, zones are kept in the app; only applying a scene needs the connection. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-12 [resolved]: After the model is rebuilt, what happens to rooms that were removed or added? Proposed: removed rooms leave every zone; new rooms join only "Whole home". Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).
- OQ-13 [resolved]: In which order is Menu > Zones listed? Proposed: "Whole home" first, then the user's zones in the order they were created. Answer: accepted as proposed (orchestrator, owner delegated, 2026-11-29).

Update 2026-11-29 (notes/home-panel-update.md, notes/shared-storage-update.md; the owner delegated open decisions to the orchestrator). All resolved 2026-11-29: the proposed answers were accepted (notes/shared-storage-update.md, Answers): OQ-14: R-14; OQ-15: R-17; OQ-16: R-18; OQ-17: R-19.
- OQ-14 [resolved]: Zones now live in Home Assistant, but R-14 says creating, editing and deleting zones work while it is not connected. What happens offline? Proposed: zones are shown from the phone's copy; creating, editing and deleting are disabled with a short note until Home Assistant is reachable again (R-14 then changes).
- OQ-15 [resolved]: Zones are kept on the areas of their rooms. What happens with a room linked to no area, and with two rooms linked to the same area (an open plan, device-linking R-6.8)? Proposed: a room linked to no area cannot be added to a zone and a tap on it shows a short note why; rooms sharing an area are added and removed together.
- OQ-16 [resolved]: Home Assistant may let only administrators create, change or delete zones. What can a user who is not an administrator do? Proposed: see the shared zones and use them; creating, editing and deleting are disabled with a short note why.
- OQ-17 [resolved]: Two phones change the same zone. Which change counts? Proposed: the last one saved; the other phone shows it as soon as Home Assistant reports it.
