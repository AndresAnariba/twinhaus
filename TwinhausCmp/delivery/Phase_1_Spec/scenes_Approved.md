# Spec notes: scenes
OpenSpec-Change: scenes
Spec (draft): openspec/changes/scenes/specs/scenes/spec.md
Spec (after approval): openspec/specs/scenes/spec.md

## Summary
Scenes for a room or a zone: lamp colour and brightness, and a radiator temperature when
wanted, stored in the app. Created "all four ways" (custom, save the current lights, a
ready-made gallery to pick and adapt, from the assistant), previewed in the 3D model with a
separate button to try them on the real lamps, applied from the room panel's scene tiles and
at home level (whole-home and zone scenes), and managed (edit, rename, delete) inside Rooms
and Zones; no Scenes menu entry. For everyone who uses the app.
Requirements: 31   Scenarios: 70   openspec validate: PASS

## Notes
- notes/scenes.md (owner delegated; handed over from notes/_app.md and the wiki)
- notes/_app.md (2026-11-28 answers on scene contents, creating, editing, applying, menu)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Scene tiles in the room panel | Apply the room's scenes (R-11) | not named | content; empty: only "Add scene" (R-27); not connected: disabled (R-16); active tile (R-26) |
| Scenes at home level | Apply whole-home and zone scenes, Whole home first, then by zone (R-12) | not named | content; empty: only "Add scene" (R-27); not connected: disabled (R-16) |
| Scenes of a room / zone (in Rooms, Zones) | List, create, edit, rename, delete (R-17 to R-20, R-28, R-31) | not named | empty / content |
| Add a scene | Custom, save the current lights, gallery (R-5 to R-7) | not named | content |
| Gallery | Pick a ready-made scene to adapt (R-7) | not named | content |
| Scene editor | Name, colour and brightness per lamp, radiator temperature, 3D preview, try on real lamps (R-3, R-4, R-9, R-10, R-21 to R-23, R-25) | not named | content; name error inline (R-22); not connected (R-24); failure: R-15 |

## Data and integrations mentioned in the notes
- Scene: name, owner (one room or one zone, including the built-in "Whole home" zone),
  colour and brightness per lamp, a radiator temperature when wanted; stored in the app.
- Home Assistant: applying sends the lamp colours, brightness and temperatures at that
  moment (app-design: "Apply a scene made in the app": Yes; the wiki's suggestion is to keep
  scenes in the app and apply them with `scene.apply`).
- 3D view: device states set by the app, used for the preview without switching real lamps.
- Kept or deleted with "switch home" and "delete all app data" (approved specs
  `ha-connection` R-15 to R-17, `settings`).

## Out of scope
- The room panel and home level themselves (feature `house-view`); Rooms and Zones pages,
  creating zones (features `rooms`, `zones`).
- The assistant's chat, its confirmation before deleting a scene and its undo (feature `assistant`).
- From the lamp app's "Add a scene", the options not chosen: an all-day scene, a colour
  palette from a photo, scenes from other rooms.
- A Scenes menu entry (replaced on 2026-11-28 by managing inside Rooms and Zones).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
All resolved 2026-11-29: the proposed answers were accepted (notes/scenes.md, Answers, decided by the orchestrator, owner delegated) and folded into R-3, R-4, R-6 to R-8, R-12, R-15, R-20 and the new R-21 to R-31.
- OQ-1 [resolved]: Does a scene hold every lamp of its room or zone, and can a lamp be "off" in a scene? Proposed: every lamp of the room or zone is in the scene, each with on/off, colour and brightness; the user can set a lamp to off.
- OQ-2 [resolved]: For a lamp that cannot show colour (white only or dimmable only), what does the scene hold? Proposed: only what the lamp supports (brightness, and white temperature where the lamp has it); the editor hides the colour control for it.
- OQ-3 [resolved]: Is the radiator temperature set per radiator, and are radiators without a temperature left unchanged when the scene is applied? Proposed: per radiator, optional; radiators without one are left as they are.
- OQ-4 [resolved]: What are the rules for a scene's name? Proposed: required, at most 30 characters, unique within its room or zone; an empty or duplicate name shows an inline message and the scene is not saved.
- OQ-5 [resolved]: Does a new scene have an overall scene brightness, as in the lamp app? Proposed: yes, one overall brightness slider that scales all lamps of the scene.
- OQ-6 [resolved]: While Home Assistant is unreachable, can scenes be created and edited? Proposed: yes with the 3D preview; "try on the real lamps" and "save the current lights" are disabled until it reconnects.
- OQ-7 [resolved]: What happens when the user leaves the editor without saving? Proposed: the app asks to confirm (as in the lamp app); after leaving, the model shows the real states again and lamps changed by "try on the real lamps" go back to how they were before.
- OQ-8 [resolved]: Does "save the current lights" include radiator temperatures? Proposed: no, only the lamps; the user can add a radiator temperature in the editor before saving.
- OQ-9 [resolved]: Which scenes are in the ready-made gallery? Proposed: a small set chosen by the designer (for example Bright, Relax, Read, Night light, Sunset), each a set of colours and brightness spread over the room's or zone's lamps, opened in the editor to adapt.
- OQ-10 [resolved]: Is a scene from the assistant saved at once or opened for the user to confirm? Proposed: saved at once, previewed in the 3D view, and listed in the chat with undo (assistant OQ-20).
- OQ-11 [resolved]: When applying a scene partly fails (one lamp unreachable), what happens to the others? Proposed: the others are applied; only the failed device reverts in the model and the short message names it.
- OQ-12 [resolved]: Is the last applied scene shown as active on its tile? Proposed: yes, highlighted until any device of the scene is changed.
- OQ-13 [resolved]: At home level, which scenes are shown and how? Proposed: the "Whole home" scenes first, then each zone's scenes grouped under the zone's name; room scenes are not shown at home level.
- OQ-14 [resolved]: What does a room or zone with no scenes show? Proposed: the tile row shows only an "Add scene" tile that opens the room or zone in Rooms or Zones.
- OQ-15 [resolved]: Can a scene be created from the room panel at Home, or only in Rooms and Zones? Proposed: only in Rooms and Zones; the panel's "Add scene" tile leads there.
- OQ-16 [resolved]: Does deleting a scene in the app ask to confirm? Proposed: yes, one confirmation naming the scene.
- OQ-17 [resolved]: What happens to scenes when their zone is deleted, or a lamp in a scene is removed or no longer linked? Proposed: a deleted zone's scenes are deleted with it (its confirmation says so); a missing lamp is skipped when applying and dropped at the next save.
- OQ-18 [resolved]: Is there a limit on scenes per room or zone, and can tiles be reordered? Proposed: no limit; tiles in the order they were created, no reordering in the first version.
