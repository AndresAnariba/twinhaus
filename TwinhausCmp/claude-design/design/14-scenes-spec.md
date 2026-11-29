# 14 scenes: swatch tiles to apply, the list, a new scene, the editor over the house

Boards: `sc-*` (39, `scenes.jsx`): the room's panel 8 (one on a tablet), home level 4 (one on
a tablet), the list behind "Edit" 4, "New scene" 2, the editor 15 (two on a tablet), the name
step 6.
Requirement ids: R-1 to R-37 of `scenes`. No board of their own, they are behaviour (section
7): R-1.5, R-8.2 to R-8.4 (the assistant's chat), R-29 (drawn by zones, `zn-zone-delete-night`),
R-30.1, R-32 (drawn by zones, `zn-zone-*`), R-35, R-36. The scene tiles of Menu > Rooms and
Menu > Zones are on `rm-room-*` and `zn-zone-*` (R-17, R-32).
New tokens: none.
New components: none shared. Local: `SceneGrid`, `Swatch`, `RoomPanel`, `HomePanel`,
`SceneList`, `AddBody`, `Editor`, `LampLevel`, `RadiatorLevel`, `NamePanel`. Shared changes
asked for: section 9.
Status: drawn 2026-11-29; waits for the design review and the owner.

Sections: 1 The idea, 2 Scene tiles in the room's panel, 3 Home level, 4 The list behind
"Edit", 5 New scene, 6 The editor, 7 Interactions, 8 Motion, 9 Local compositions and gaps,
10 Decisions and open points, 11 Raw values.

Day boards were rendered in the light theme, night boards in the dark theme, and
`sc-room-rest-night` and `sc-editor-pulled-night` in the other theme as well.

## 1 The idea

Taken from the owner's lamp app: scenes as round colour swatches that a tap applies; an
editor where the lamps are tiles in their light and the colour field has a pin per lamp; four
ways to a new scene. Kept from the foundation ("Light as a surface", `00-foundation-spec.md`,
section 8): the swatch is flat bands, never a blend; a tile is `fill` with the swatch on it,
not a picture; the one applied last has a ring in ink. What the lamp app shows as a picture of
the room, twinhaus shows in the house itself: the editor is a house screen and the model is
the preview. A scene is where this app has the most colour, and all of it is light a lamp
will have.

## 2 Scene tiles in the room's panel (`sc-room-*`)

The room's panel of house-view (room level). Under the head, before the devices: the room's
scenes as `SceneTile` in two columns, gap `space-2`, in the order made (R-31.2), then the
`ActionTile` "Add scene". No title above them: the swatches say what they are. A tap applies
the scene (R-11.2).

- The sheet at rest holds the head and the first two lines of the grid: four scenes within
  one tap. The lamps follow when the sheet is pulled up, under the `SectionTitle` "Devices".
- Applied last: `SceneTile state="active"`, the ring. The lamps take the scene at once in the
  model, in their tiles and in the head's tint (R-14.1); the ring leaves when any device of
  the scene changes (R-26.2).
- No scenes: "Add scene" and beside it "No scenes yet" in `caption` (R-27.1). The rest of
  the sheet at rest stays empty: a line of lamp tiles does not fit whole under it.

| Board | State | Scenario |
|---|---|---|
| `sc-room-rest` | by day, lamps off, plain head, four scenes | R-11.1, R-31.2, R-37.1 |
| `sc-room-rest-night` | "Evening" applied: ring, head in its three lights | R-11.2, R-13.1, R-14.1, R-26.1 |
| `sc-room-pulled-night` | pulled: five scenes and "Add scene", then the devices; the floor lamp was changed, so no ring | R-11.1, R-26.2, R-28.1, R-31 |
| `sc-room-empty` | no scenes | R-27.1, R-28.1 |
| `sc-room-offline-night` | not connected: tiles `disabled`, plain head, the model at `opacity-stale` | R-16.1, R-16.2 |
| `sc-room-partial-night` | one lamp did not answer: its tile is grey "Unreachable", the others hold the scene, the ring stays; `Snackbar over="canvas"`: "Evening is on, except Uplight" | R-15.3, R-15.4 |
| `sc-room-failed-night` | nothing was applied: the lamps are as before, no ring; "Couldn't apply Evening" | R-15.1, R-15.2 |
| `sc-room-rest-night-tablet` | the panel beside the house, all of it | R-11, R-26.1 |

## 3 Home level (`sc-home-*`)

In the pulled-up home sheet (on a tablet: the home panel), under the whole-house actions: a
`SectionTitle` "Whole home" with its scenes as the same grid, then one group per zone under
the zone's name, in the order the zones were made (R-12.3). Every group ends in "Add scene"
(R-28.2); a zone without scenes shows that tile and "No scenes yet" (R-27). Room scenes are
not here (R-12.4). The ring is on the scene applied last in its group.

| Board | State | Scenario |
|---|---|---|
| `sc-home-pulled-night` | "Whole home" with "Dusk" applied, "Living area", "Quiet side" without scenes | R-12.1 to R-12.4, R-28.2 |
| `sc-home-empty` | no zone made, no scenes: "Whole home" with "Add scene" alone | R-27.1, R-2.3 |
| `sc-home-offline-night` | not connected: scene tiles and actions disabled, "Add scene" stays | R-16.1 |
| `sc-home-pulled-night-tablet` | the panel beside the house | R-12 |

The head, the summary and the two actions are sample content of house-view and quick-actions.

## 4 The list behind "Edit" (`sc-list-*`)

A `Page` named after the place: "Living room scenes", "Whole home scenes". Its one action is
the plus at the end of the `AppBar`'s row (`Page trailing`), as in Zones. One `Row` per scene
in the order made: the scene's swatch leads (`Swatch`, the disc of the tile: `size-swatch`,
`TH.light`, edge `border` in `hairline-strong`), the name in `body`, under it what the scene
holds in `caption` ("3 lamps on, radiator to 21.0°"), the chevron. A row opens the scene in
the editor; nothing is applied from this page.

| Board | State | Scenario |
|---|---|---|
| `sc-list-content` | five scenes of a room | R-17.1, R-18, R-31.2, R-34.1 |
| `sc-list-zone` | the scenes of "Whole home" | R-17.2, R-2.3 |
| `sc-list-empty` | the last one was deleted: `StateBlock` "No scenes yet" / "A scene sets the lamps of Living room with one tap", action "Add scene" | R-20.1, R-27 |
| `sc-list-limited` | not an administrator: rows without chevron, the plus at `opacity-disabled`, under the list a `Reason`: "Add or change scenes" / "Sam is not an administrator in Home Assistant, so scenes can't be added or changed from the app" | R-33.2, R-33.3 |

## 5 New scene (`sc-add-*`)

A `Page` "New scene", opened by "Add scene" in Rooms or Zones and by the plus of the list.
Three rows with the chevron, then the gallery on the same page:

| Row | Line under it | Opens |
|---|---|---|
| "Save the current lights" | "Living room as it is lit now" | the editor with every lamp as it is now, no radiator (R-6) |
| "Custom scene" | "Every lamp in warm white, then set each one" | the editor (R-5) |
| "Describe it to the assistant" | "Say or type what it should look like" | the assistant, with this room or zone (R-8) |

`SectionTitle` "Gallery", then five `SceneTile` in two columns: Bright, Relax, Read, Night
light, Sunset (R-7). A tap opens the editor with the scene's lights spread over the place's
lamps (R-7.2): in the order of the lamps, repeating when there are more lamps than lights; a
lamp without colour takes the nearest white, a lamp with brightness only its level.

| Board | State | Scenario |
|---|---|---|
| `sc-add-content` | as above | R-5, R-6, R-7.1, R-8.1, R-28 |
| `sc-add-offline` | not connected: the quiet banner; the first row is a `Reason`: "Home Assistant isn't connected, so the lamps can't be read". The other ways stay | R-24.3 |

## 6 The editor (`sc-editor-*`, `sc-name-*`, `sc-rename-*`)

A house screen (`HouseScreen`): the camera on the scene's room, or on the whole house for a
zone. The model shows the scene and nothing is sent to the lamps (R-9). The floating button
is back; no mic while a scene is edited. On the boards the model is the committed night
render: a stand-in, it does not follow the tiles.

### 6.1 The scene

1. `PanelHead`: the scene's name ("New scene" until it has one), the place under it, and at
   its end the primary `Button` `control-sm` "Save". The head stays when the panel scrolls,
   so saving is always one tap away.
2. Every lamp of the place as a `LampTile` in two columns (`DeviceList lamps="tiles"`), in
   the scene's light: its level, or "Off"; the switch takes the lamp in or out of the light
   (R-3.3, R-3.4). A zone's lamps stand by room under the room's name.
3. `LabeledSlider` "Scene brightness": the level of the scene's brightest lamp; moving it
   scales every lamp in proportion (R-23).
4. `SectionTitle` "Heating", one row per radiator of the place: "Left as it is" with a flat
   dot, or "Set by this scene" with the `heat` dot and the temperature in `body` at its end
   (R-4).
5. `Button` secondary, full width, "Try on the lamps" (R-10), and under it one line of
   `caption`: "Until then only the model shows the scene"; after a try "The lamps show the
   scene now. Leaving without saving puts them back" (R-25.3).
6. A saved scene only, `space-4` lower: `Row` "Rename" with the chevron, `Row` "Delete
   scene" in `danger`.

The phone sheet at rest holds the head and the first two lamps, so the model has the screen;
pulled up it holds everything. On a tablet the panel shows everything at once.

### 6.2 One lamp, one radiator

A tap on a lamp's tile outside its switch, or on the lamp in the model, opens that lamp: the
shared `LampPanel` with the scene's name under the lamp's, so setting a lamp in a scene is
what controlling it is. The camera goes to the lamp; the sheet is as tall as the panel
(`fit`). The close button returns to the scene.

- A lamp with colour: on the colour field every other lamp of the scene that is on in colour
  has a pin: `size-icon-sm`, round, its light, an edge of `border-focus` in `light-white`,
  `shadow-1`. The open lamp has the picker's own thumb (`size-thumb`). A tap on a pin opens
  that lamp. Lamps in white have no pin on the field.
- White only: `ColorPicker modes={['White']}`, the warmth track and no field (R-21.1).
- Brightness only: the switch and the slider (R-21.2).
- A radiator: `PanelHead` with close, `Row` "Set by this scene" with a `Switch`, then the
  temperature in `display` with minus and plus (`IconButton` `fill`), as in the radiator's
  own panel. Switched off, the figure and the buttons step back and the row in the scene
  says "Left as it is".

### 6.3 The name

"Save" on a new scene, and "Rename", open the name step: the same house screen, the sheet as
tall as the form and standing on the keyboard. `PanelHead` "Name the scene" (or "Rename
Evening") with the place under it, `Field` "Name", `space-2` lower one line of `caption`
that is always there, `space-4` lower the primary button "Save scene" ("Save name"). The line
is the help "Up to 30 characters", or an error in `danger`. "Save" on a saved scene saves at
once and closes the editor.

| Board | State | Scenario |
|---|---|---|
| `sc-editor-rest-night` | "Evening" opened: head, two lamps, the model | R-9.1, R-9.2, R-18.1 |
| `sc-editor-pulled-night` | everything: five lamps (one off), brightness, the radiator left as it is, try, rename, delete | R-3, R-4.2, R-10.1, R-19, R-20, R-23.1 |
| `sc-editor-unsaved` | "Read" from the gallery by day, not saved | R-5.1, R-7.2, R-9.1 |
| `sc-editor-lamp-night` | Floor lamp: colour, the pin of Uplight | R-3.1, R-3.2, R-9.1 |
| `sc-editor-white-night` | Dining pendant: warmth only | R-21.1 |
| `sc-editor-dim-night` | Kitchen spots: brightness only | R-21.2 |
| `sc-editor-radiator-night` | the radiator set to 21.0° | R-4.1, R-6.3 |
| `sc-editor-tried-night` | after "Try on the lamps" | R-10.1, R-25.3 |
| `sc-editor-offline-night` | not connected: the tiles still work; "Save" is the flat disabled button and the head's line says "Can't be saved while not connected"; "Try on the lamps", "Rename" and "Delete scene" are disabled | R-24.1, R-24.2, R-24.4 |
| `sc-editor-gone-night` | a lamp is no longer linked: it has no tile; under the tiles "Shelf light is no longer linked. It leaves the scene when you save" | R-30.2 |
| `sc-editor-leave` | back with changes: `Dialog` "Discard this scene?" / "It hasn't been saved", "Keep editing" and "Discard". A saved scene: "Discard the changes?" / "Evening stays as it was"; after a try the body ends "The lamps go back to how they were" | R-25.1, R-25.2 |
| `sc-editor-delete-night` | `Dialog` "Delete Evening?" / "It is deleted on every phone of this home", "Cancel" and the danger button "Delete scene" | R-20.2, R-1.4 |
| `sc-editor-zone-night` | a zone's new scene: Hall and Living room, the radiator set | R-2.2, R-3.3, R-4.1 |
| `sc-editor-pulled-night-tablet` | the panel beside the house | R-3, R-9, R-23 |
| `sc-editor-lamp-night-tablet` | one lamp, the panel as tall as its content | R-3.1, R-21 |
| `sc-name-typing` | the keyboard open (a block in its place) | R-5.1, R-22 |
| `sc-name-missing-night` | saved without a name: field `error`, "Give the scene a name" | R-22.1 |
| `sc-name-taken-night` | "Living room already has a scene with this name"; the same name in another room is fine | R-22.3, R-22.4 |
| `sc-name-full-night` | 30 characters: no more are taken, the line says "30 characters, the most a name can have" | R-22.2 |
| `sc-name-saving-night` | Home Assistant is asked: the button `loading` | R-1.1, R-1.2 |
| `sc-rename-typed-night` | "Rename Evening", "Save name" | R-19.1, R-1.3 |

## 7 Interactions

- A scene tile applies its scene at once: the model, the lamp tiles and the head change
  before Home Assistant confirms (R-13, R-14). What fails goes back, with the snackbar; the
  rest stays (R-15). A radiator the scene does not set gets no command (R-4.3); a lamp that
  is no longer linked is skipped (R-30.1).
- "Add scene" in a panel on the house opens the room in Menu > Rooms or the zone in Menu >
  Zones (R-28); there "Add scene" opens "New scene" and "Edit" the list (R-17).
- Not connected: tiles can't be tapped and are back when the connection is (R-16). The
  editor works with the preview; saving, trying and "Save the current lights" wait (R-24),
  and "Save" is enabled again as soon as Home Assistant is back (R-24.5).
- Not an administrator: tiles apply everywhere (R-33.1); "Add scene" in Rooms and Zones is
  disabled with the note, and the list opens nothing (R-33.2, R-33.3).
- The assistant: "Describe it to the assistant" opens it for this place; the scene it makes
  is saved at once, shown in the model and listed in the chat with undo (R-8, drawn by
  assistant).
- Back in the editor with changes asks first; "Discard" leaves, the model shows the real
  states and tried lamps are sent back (R-25).
- Scenes are Home Assistant's: a scene saved, changed or deleted on another phone shows here
  as soon as Home Assistant reports it, the last save counts, and scenes made in Home
  Assistant itself are never listed (R-1, R-34 to R-36).

## 8 Motion

- Applying: the tile's ring and the lamp tiles change in `dur-state`; the model follows its
  own lamps. A failed lamp's tile goes back in `dur-state`.
- Editor: opening it moves the camera to the room in `dur-camera` while the panel comes in
  `dur-panel`; a lamp opens like a device (camera `dur-camera`, the panel's content
  cross-fades). A change of colour or level shows in the model as the finger moves, with no
  easing of its own. The name step: the sheet changes height in `dur-panel`.
- Pins do not move on their own. Reduced motion: cross-fades only.

## 9 Local compositions and gaps

Local in `scenes.jsx`: `SceneGrid` (the grid of tiles with "Add scene"), `Swatch`, `RoomPanel`
and `HomePanel` (sample panels around the tiles), `SceneList`, `AddBody`, `Editor`,
`LampLevel` (the shared `LampPanel` with the pins laid over its colour field), `RadiatorLevel`,
`NamePanel`, and the block that stands for the keyboard.

Shared changes asked for (nothing shared and no other feature's file was edited):

| Change | Why |
|---|---|
| `ColorPicker pins` (a list of `{ x, y, color }`), passed on by `LampPanel` | the pins are laid over the field from outside, by the rule that a device panel ends `space-6` under its last part; it breaks if the panel changes |
| `Swatch lights` exposed from `shared-ui.jsx` | `SceneTile` draws the disc inside; the list needs it alone (second use) |
| the block "Scenes" (`SceneGrid`) shared | rooms, zones, house-view and scenes now compose the same grid (zones asked too) |
| `PanelHead light` with a button on it (`Button over="light"`) | the editor's head could then lie on the scene's lights like a room's head; today a primary button has no ink for light, so the head is plain |
| `rooms.jsx`, `zones.jsx`: "Add scene" disabled with the note for a user who is not an administrator | R-33.2; `rm-room-limited` and `zn-zone-limited-night` show the tile enabled |
| `device-control.jsx`, `house-view.jsx`: the room's panel takes the scene grid of section 2; the home panel the groups of section 3 | their room and home boards show no scenes yet (R-11, R-12) |
| `shared-house.jsx` is at 603 lines | `check.py` reports it (limit 600); not caused by scenes |
| the viewer: a preview of states that differ from the real ones | the bridge's `setDeviceStates` does it; the plan decides who owns "real" and "previewed" states |

## 10 Decisions and open points

1. The gallery is a section of "New scene", not a page of its own: five scenes do not fill a
   page and one tap is saved. The spec's Screens table lists it as a screen.
2. The name is asked when a new scene is saved, not at the top of the editor: the lights come
   first and the model keeps the screen. R-22 holds on the name step.
3. Editing one lamp is the lamp's own panel. The lamp app shows the lamps as tiles under the
   wheel; here the tiles are the scene's level and the pins are the way from lamp to lamp.
4. The spec and good design pull apart at home level: R-27 and R-28.2 give every zone's
   group its own "Add scene", so the home panel has one per zone. The spec was followed.
   Proposal for the owner: at home level no "Add scene" in a group that has scenes.
5. Spec gaps, drawn as proposals: what "Custom scene" starts from (every lamp on in warm
   white); what the scene brightness shows (the brightest lamp's level); how a gallery scene
   is spread (section 5); whether a partly applied scene counts as applied (it does: the ring
   stays); renaming and deleting while not connected (disabled).
6. Spec gaps, not drawn: saving or deleting fails although Home Assistant is connected
   (proposed: the line under the name field, or a snackbar in the editor, "Couldn't save the
   scene in Home Assistant", nothing is lost); a scene changed or deleted on another phone
   while it is open in the editor; the assistant switched off when its row is tapped.
7. A zone's editor does not mark the zone's rooms in the model (zones does, `Marked`); to be
   added with the shared mark zones asked for.
8. At rest a room with fewer than three scenes leaves the lower part of the sheet empty
   (section 2): `sheet-peek` is fixed and a line of lamp tiles does not fit whole.
9. Added copy, not in the spec: every sentence on these boards.

## 11 Raw values

Sample lights of lamps (device data, not design values):

| Value | File | What |
|---|---|---|
| `#FFD9A8` | `scenes.jsx` | warm white, as in `components.jsx` |
| `#FFF4E8` | `scenes.jsx` | neutral white |
| `#FF9A6B` | `scenes.jsx` | amber |
| `#B79CFF` | `scenes.jsx` | violet |
| `#FFC14F` | `scenes.jsx` | gold, a stop of `gradient-hue` |
| `#FF5A9E` | `scenes.jsx` | rose, a stop of `gradient-hue` |
| `#FFB46B` | `scenes.jsx` | ember, the warm end of `gradient-kelvin` |
