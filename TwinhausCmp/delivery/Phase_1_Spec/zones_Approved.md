# Spec notes: zones
OpenSpec-Change: zones
Spec (draft): openspec/changes/zones/specs/zones/spec.md
Spec (after approval): openspec/specs/zones/spec.md

## Summary
Menu > Zones lets the user "group rooms, and add scenes. Basically like a room but more than
one room". A zone is created by tapping its rooms in the 3D house and naming it; a room can
belong to more than one zone; the built-in "Whole home" zone is always there, contains every
room and cannot be deleted; each zone has its own scenes and shows its rooms' devices.
Zones are kept on the phone and work without a connection. For everyone who uses the app.
Requirements: 15   Scenarios: 39   openspec validate: PASS

## Notes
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
- Zones are kept in the app, per phone in the phone's private storage; nothing is stored in Home Assistant (R-13).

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
