# Design: scenes
Boards: claude-design/design/scenes.jsx (`sc-*`, 40)   Visual spec: claude-design/design/14-scenes-spec.md
Brief: claude-design/design/scenes-brief.md   Design review: scenes_design-review.md (round 3, Verdict: pass)
Spec notes: delivery/Phase_1_Spec/scenes_Approved.md   Visual check config: delivery/Phase_2_Design/scenes.visual.json

Names: tokens and components by their design names, as in `_system_Approved.md` (every token
"missing", every component "new", "none yet" in code; code names come from the foundation plan).
`_inventory.md` does not exist (`scripts/ds-inventory.sh`: "design system directory not found:
core/designsystem/src/commonMain"). Units: 1 board px = 1 dp, type in sp.
Rendered and looked at (scale 1, `claude-design/preview/out/sc-map/`): all 40 boards, day boards in
the light theme, `-night` boards in the dark theme; the six page boards also dark;
`sc-room-rest-night` and `sc-editor-pulled-night` also light (48 renders, none failed).
The room's panel and the home panel are house-view's frame (`02-house-view-spec.md`) with
device-control's room content (`device-control_Approved.md`); this feature supplies the scene block,
the pages behind "Edit" and "Add scene", and the editor.

## Mapping summary
- Reused base components (`_system_Approved.md`): Text, Icon (`plus`, `close`, `back`, `chevron`,
  `minus`, `lamp`, `radiator`, `offline`), Button (primary `control-sm` and full; secondary full;
  disabled flat; loading), IconButton (`fill`, `plain`, disabled), Switch, LabeledSlider, ColorPicker
  (via LampPanel), Field (focus, default, error), Row (chevron, `tone="danger"`, disabled), SectionTitle,
  Reason, ActionTile, StateBlock (empty), Dialog (two actions, `danger`), Snackbar (`over="canvas"`),
  Scrim, Banner (offline, over canvas and page), Sheet, SidePanel (`fit`), PanelHead (`light`),
  Page/AppBar (`trailing`), HouseScreen (`left="back"`, `left={null}`, `mic={false}`, `fit`), Mic
  (idle, disabled), Spinner (via Button), swatch()/light() (light.js).
- Reused shared domain components (outside `core:designsystem`; location: architect, system OQ-1):
  SceneTile (default, active, disabled), DeviceList `lamps="tiles"` (LampTile), DeviceRow,
  DeviceControl, LampPanel.
- New components:
  - SceneGrid: SceneTile per scene in creation order, then ActionTile `plus` "Add scene" (optional),
    and "No scenes yet" beside it when there are none. Used here, and composed the same way on
    `rm-room-*`, `zn-zone-*`, `hv-*`, `dc-room-*`: a shared domain component by the rule of two
    (spec 9 asks for it; location: architect).
  - Swatch: the SceneTile's disc alone (list rows). Second use of the disc: expose it beside SceneTile.
  - Pins on the colour field: a `pins` input of ColorPicker (list of `{x, y, color}`), passed on by
    LampPanel (spec 9). Today drawn from outside by `LampLevel`; a change of the shared ColorPicker,
    planned in phase 3.
  - Local to `feature:scenes`: SceneList, NewSceneBody (`AddBody`), SceneEditorPanel (`Editor`),
    SceneLampLevel (`LampLevel`), SceneRadiatorLevel (`RadiatorLevel`), SceneNamePanel (`NamePanel`).
  - Pulled-up phone sheet height (`Pulled`, spec 6.4): asked as a `Sheet` height mode (zones holds
    the same locally); until then local.
- Missing tokens: none. Every length is a token or a sum of tokens.
- Raw values kept literal (spec 11): sample lights `#FFD9A8` warm, `#FFF4E8` neutral, `#FF9A6B`
  amber, `#B79CFF` violet, `#FFC14F` gold, `#FF5A9E` rose, `#FFB46B` ember (device data; fixtures copy
  them); pin positions `x`, `y` (fractions of the field, device data); `VIEW` (camera stand-ins);
  `KEYBOARD.height` 34% (the board's stand-in for the IME inset, not a design value).

## Screens

### Scene tiles in the room's panel (phone)
Board: scenes/sc-room-rest (light, day), -rest-night (dark; also light), -pulled-night, -empty (light),
-offline-night, -partial-night, -failed-night   Spec: R-11, R-13 to R-16, R-26 to R-28, R-31, R-37
Size: 412x915 dp, render scale 2
Layout (house-view's HouseScreen; Sheet content = device-control's RoomPanel with the scene block):
- PanelHead (room, summary, close `fill`; `light` = lights of lamps on; none offline). Plain head:
  a `space-4` spacer, so the grid starts at one y with or without the lit zone (spec 2)
- SceneGrid: 2 columns `minmax(0,1fr)`, gap `space-2`, padding 0 `space-6`, items centred
  - SceneTile: height `size-tile` 56, `radius-sm`, padding 0 `space-3` 0 `space-2`, gap `space-3`,
    `type-label` `text`, one line ellipsis; `fill` (pressed `fill-pressed`); swatch `size-swatch` 40,
    `radius-full`, fill swatch(lights), edge `border` 1 `hairline-strong`. Active: inset ring
    `border-focus` 2 in `text`. Disabled: `text-tertiary`, swatch at `opacity-disabled`
  - ActionTile `plus` "Add scene" after the last scene; none: "No scenes yet" `type-caption`
    `text-secondary`, padding-left `space-2`, beside it
- At rest (`sheet-peek`): head + first two lines (4 tiles). Pulled (one height, spec 6.4: top edge at
  status inset + `space-2` + `size-control` + `space-2` + `size-mic` + `space-4`): all scenes, "Add
  scene", SectionTitle "Devices", DeviceList `lamps="tiles"` + other devices; bottom padding `space-2`
States:
- empty (R-27.1): "Add scene" + "No scenes yet"; the rest of the sheet at rest stays empty.
- not connected (R-16): Banner offline, model `opacity-stale`, summary "Last known states", tiles
  `disabled`, Mic disabled, plain head.
- partial (R-15.3, R-15.4): failed lamp's tile "Unreachable" (grey, switch disabled), ring stays,
  Snackbar over canvas "Evening is on, except Uplight" on the sheet's edge beside the Mic.
- failed (R-15.1, R-15.2): lamps as before, no ring, Snackbar "Couldn't apply Evening".
Interactions:
- tap a SceneTile -> ApplyScene(sceneId): model, tiles and head change at once, then confirmed;
  failed devices go back (R-11.2, R-13, R-14, R-15); unset radiators get no command (R-4.3); a lamp
  no longer linked is skipped (R-30.1)
- any device of the scene changes -> the ring leaves (R-26.2)
- tap "Add scene" -> graph lambda onOpenPlaceScenes(roomId) (opens the room in Menu > Rooms, R-28.1)
Motion: ring and lamp tiles change in `dur-state`, `ease`; a failed tile goes back in `dur-state`;
the model follows its own lamps. Reduced motion: cross-fades.

### Scenes at home level
Board: scenes/sc-home-pulled-night (dark), -empty (light, day), -offline-night (dark)
Spec: R-2.3, R-12.1 to R-12.4, R-16.1, R-27.1, R-28.2   Size: 412x915 dp, render scale 2
Layout (house-view's home sheet pulled up, height of spec 6.4; content `HomePanel`, bottom `space-4`):
- PanelHead "Home" + summary (sample of house-view); ActionTile grid of quick-actions (2 columns,
  gap `space-2`, padding 0 `space-6`)
- SectionTitle "Whole home" + SceneGrid; then per zone in creation order SectionTitle (zone name)
  + SceneGrid (R-12.3). "Add scene" only in a group with no scenes (spec 10.4); room scenes never
  here (R-12.4). Ring on the scene applied last in its group
States:
- empty (R-27.1): no zone, "Whole home" with "Add scene" + "No scenes yet".
- not connected (R-16.1): banner, "Last known states", scene tiles and action tiles `disabled`;
  "Add scene" stays enabled.
Interactions: tap a SceneTile -> ApplyScene(sceneId) (R-12.2, as the room); "Add scene" -> graph
lambda onOpenPlaceScenes(zoneId) (Menu > Zones, R-28.2).
Motion: as the room's panel.

### Tablet: room panel, home panel
Board: scenes/sc-room-rest-night-tablet, sc-home-pulled-night-tablet (dark)   Spec: R-11, R-12, R-26.1
Size: 1280x800 dp, render scale 2
Layout: SidePanel (`panel-width` 400, `radius-lg`, `shadow-2`, hairline) beside the model, its
whole content shown (as the pulled phone sheet, no height cut); same blocks and values as on the phone.
Interactions, motion: as on the phone.

### Scenes of a room or zone (the list behind "Edit")
Board: scenes/sc-list-content, -zone, -empty, -limited (light and dark)
Spec: R-2.3, R-17, R-18, R-20.1, R-27, R-31.2, R-33.2, R-33.3, R-34.1   Size: 412x915 dp, scale 2
Layout (stateless SceneListContent):
- Page (title "<place> scenes", `type-headline`; trailing IconButton plain `plus` at the end of the
  AppBar row; disabled for a non-administrator, `opacity-disabled`)
- SceneList: Row per scene in creation order: leading Swatch (40, `radius-full`, swatch(lights),
  `border` 1 `hairline-strong`); title `type-body`; subtitle `type-caption` `text-secondary` (what it
  holds, "3 lamps on, radiator to 21.0°"); trailing chevron; hairline between rows
States:
- empty (R-20.1, R-27): StateBlock "No scenes yet" / "One tap sets the lamps in Living room",
  action Button secondary "Add scene".
- limited (R-33.2, R-33.3): rows without chevron (open nothing), a hairline under the last row,
  `space-2` lower Reason "Add or change scenes" / "<user> is not an administrator ...".
- No loading state is drawn: scenes come from the phone's copy (R-1).
Interactions: tap a row -> OpenScene(sceneId) into the editor (R-18.1); plus / "Add scene" ->
OpenNewScene (R-17); back -> onBack. Changes from other phones show at once (R-36).
Motion: pages as every page; row add/remove cross-fades `dur-state`.

### New scene
Board: scenes/sc-add-content, -offline (light and dark)   Spec: R-5, R-6, R-7.1, R-8.1, R-24.3, R-28
Size: 412x915 dp, render scale 2
Layout (stateless NewSceneContent; Page "New scene"):
- Row "Save the current lights" / "Living room as it is lit now", chevron
- Row "Custom scene" / "Every lamp in warm white, then set each one", chevron
- Row "Describe it to the assistant" / "Say or type what it should look like", chevron, no divider
- SectionTitle "Gallery"; grid as SceneGrid without "Add scene": SceneTile Bright, Relax, Read,
  Night light, Sunset (GALLERY constant)
States:
- not connected (R-24.3): Page banner offline; the first row is a Reason "Save the current lights" /
  "Home Assistant isn't connected, so the lamps can't be read", min height `size-row`, centred,
  with the row's hairline (`border` 1 `hairline`, inset `space-6`). The other ways stay.
Interactions:
- "Save the current lights" -> OpenEditor(fromCurrent): every lamp as now, no radiator (R-6)
- "Custom scene" -> OpenEditor(custom): every lamp on in warm white (R-5, spec gap 10.5)
- "Describe it to the assistant" -> graph lambda onOpenAssistant(placeId) (R-8)
- gallery tile -> OpenEditor(gallery id): lights spread over the lamps in order, repeating; white-only
  lamps take the nearest white, brightness-only lamps the level (R-7.2)
Motion: pages as every page.

### Scene editor (phone)
Board: scenes/sc-editor-rest-night, -pulled-night (dark; also light), -unsaved (light), -tried-night,
-offline-night, -gone-night, -zone-night, -leave (light), -delete-night
Spec: R-2.2, R-3, R-4.2, R-9, R-10, R-19, R-20, R-23 to R-25, R-30.2   Size: 412x915 dp, scale 2
Layout (HouseScreen: camera on the room, a zone on the whole house; `left="back"`, `mic={false}`;
the model shows the scene, nothing sent, R-9):
- PanelHead: title (scene name or "New scene"), summary = place; trailing Button primary `control-sm`
  "Save" (stays visible when the panel scrolls). Plain head (no `light`)
- DeviceList `lamps="tiles"`: every lamp of the place in the scene's light, "Off" when out (R-3.3,
  R-3.4). Zone: per room SectionTitle + tiles; the first title with no upper `space-6` (margin-top
  -`space-6`)
- margin-top `space-4`, padding 0 `space-6`: LabeledSlider "Scene brightness" (value = brightest
  lamp, scales all, R-23)
- SectionTitle "Heating"; DeviceRow per radiator: "Left as it is" + LightDot off + chevron, or "Set
  by this scene" + `heat` dot + target `type-body` (DeviceControl) (R-4)
- margin-top `space-4`, padding 0 `space-6`: Button secondary full "Try on the lamps"; `space-2`
  lower caption `text-secondary` "Until then only the model shows the scene" | after a try "The lamps
  show the scene now. Leaving without saving puts them back" (R-25.3)
- saved scene, margin-top `space-4`: Row "Rename" chevron; Row "Delete scene" `danger`, no divider
- bottom padding `space-2`. At rest: head + first two lamps; pulled: height of spec 6.4
States:
- offline (R-24.1, R-24.2, R-24.4): banner, summary "Can't be saved while not connected", Save
  disabled flat, try disabled with caption "Home Assistant isn't connected", Rename/Delete disabled;
  tiles still work (preview). Save enabled again on reconnect (R-24.5).
- gone (R-30.2): the lamp has no tile; under the tiles caption `text-secondary`, padding `space-2`
  `space-6` 0: "Shelf light is no longer linked. It leaves the scene when you save".
- leave (R-25.1, R-25.2): Scrim + Dialog danger "Discard this scene?" / "It hasn't been saved",
  quiet "Keep editing", danger "Discard"; saved scene "Discard the changes?" / "Evening stays as it
  was"; after a try the body adds "The lamps go back to how they were".
- delete (R-20.2, R-1.4): Dialog "Delete Evening?" / "It is deleted on every phone of this home",
  "Cancel", danger "Delete scene".
Interactions: tap a tile's Switch -> LampInScene toggled (R-3.4); tap a tile -> OpenLamp(id); slider
-> SceneBrightnessChanged; radiator row -> OpenRadiator; try -> TryOnLamps (R-10); Save -> new:
name step, saved: SaveScene and close; Rename -> name step; Delete -> dialog -> DeleteScene;
back with changes -> dialog; Discard -> real states back, tried lamps restored (R-25); onClose.
Motion: camera to the room `dur-camera` while the panel comes in `dur-panel`; changes show in the
model as the finger moves; dialog and scrim `dur-panel`. Reduced motion: cross-fades.

### One lamp, one radiator in the scene
Board: scenes/sc-editor-lamp-night, -pins-night, -white-night, -dim-night, -radiator-night (dark)
Spec: R-3.1, R-3.2, R-4.1, R-6.3, R-9.1, R-21   Size: 412x915 dp, render scale 2
Layout (HouseScreen `left={null}`, `mic={false}`, `fit`: sheet as tall as the panel; camera on the lamp):
- LampPanel (shared) with the scene's name as its summary: colour (Segmented Colour/White + field),
  white only `modes=['White']` warmth track (R-21.1), brightness only switch + slider (R-21.2)
- Pins over the colour field (area: left/right `space-6`, bottom `space-6`, height `size-picker`):
  per other lamp on in colour, one per spot, none on the open lamp's spot: `size-icon-sm` 20,
  `radius-full`, fill = its light, `border` 1 `hairline-strong`, `shadow-1`, centred on (x, y)
- Radiator (`RadiatorLevel`, bottom `space-6`): PanelHead "Radiator" / scene name + close `fill`;
  Row "Set by this scene" + Switch, no divider; padding 0 `space-6`, gap `space-2`: target
  `type-display` + IconButton `fill` minus, plus. Off: figure and buttons step back, the scene row
  says "Left as it is"
Interactions: close or system back -> back to the scene; tap a pin -> OpenLamp(that lamp); controls
change the scene only (R-9.1). Pin of two lamps: spec gap (spec 10.6).
Motion: camera `dur-camera`, panel content cross-fades; pins do not move on their own.

### Scene editor (tablet)
Board: scenes/sc-editor-pulled-night-tablet, sc-editor-lamp-night-tablet (dark)
Spec: R-3, R-3.1, R-9, R-21, R-23   Size: 1280x800 dp, render scale 2
Layout: SidePanel beside the model; the editor's whole content at once; one lamp in a SidePanel
`fit` (as tall as its content). Values as on the phone. Interactions, motion: as on the phone.

### Name the scene, rename
Board: scenes/sc-name-typing (light), -missing-night, -taken-night, -full-night, -saving-night,
sc-rename-typed-night (dark)   Spec: R-1.1 to R-1.3, R-5.1, R-19.1, R-22   Size: 412x915 dp, scale 2
Layout (HouseScreen `fit`, `handle={false}`, `left="back"`, `mic={false}`; on the IME inset):
- PanelHead "Name the scene" | "Rename Evening", summary = place
- padding 0 `space-6`: Field "Name" (focus); `space-2` lower one caption line always present:
  help "Up to 30 characters" `text-secondary` | error `danger`; `space-4` lower Button primary full
  "Save scene" | "Save name". With the keyboard: no navigation foot, bottom `space-2` extra so
  `space-4` stand above the keyboard
States:
- missing (R-22.1): Field error, "Give the scene a name". taken (R-22.3): "Living room already has a
  scene with this name" (same name in another place is fine, R-22.4).
- full (R-22.2): 30 characters, input stops; line "30 characters, the most a name can have".
- saving (R-1.1): Field default, Button `loading`.
Interactions: type -> NameChanged (max 30); Save -> validated locally, then SaveScene to Home
Assistant (R-1); success closes the editor; back -> to the editor.
Spec gap (10.6, not drawn): save fails while connected; proposed the caption line in `danger`.
Motion: sheet height `dur-panel`; line swap `dur-state`; spinner one turn per second, linear.

## Variants
Masks are px at scale 2: status bar [0,0,824,64] (tablet [0,0,2560,64]); pages also the navigation
handle [0,1782,824,1830]. House screens are `look` (the 3D view is a stand-in render). Pages with
fixed one-line text are `pixel`; `sc-list-limited` is `look` (the Reason wraps).

| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| room-rest | scenes/sc-room-rest | light | content | look | status |
| room-rest-night / -light | scenes/sc-room-rest-night | dark / light | active | look | status |
| room-pulled-night | scenes/sc-room-pulled-night | dark | pulled | look | status |
| room-empty | scenes/sc-room-empty | light | empty | look | status |
| room-offline-night | scenes/sc-room-offline-night | dark | offline | look | status |
| room-partial-night | scenes/sc-room-partial-night | dark | partial error | look | status |
| room-failed-night | scenes/sc-room-failed-night | dark | error | look | status |
| room-rest-night-tablet | scenes/sc-room-rest-night-tablet | dark | tablet | look | status |
| home-pulled-night | scenes/sc-home-pulled-night | dark | content | look | status |
| home-empty | scenes/sc-home-empty | light | empty | look | status |
| home-offline-night | scenes/sc-home-offline-night | dark | offline | look | status |
| home-pulled-night-tablet | scenes/sc-home-pulled-night-tablet | dark | tablet | look | status |
| list-content / -dark | scenes/sc-list-content | light / dark | content | pixel | status, nav |
| list-zone / -dark | scenes/sc-list-zone | light / dark | content | pixel | status, nav |
| list-empty / -dark | scenes/sc-list-empty | light / dark | empty | pixel | status, nav |
| list-limited / -dark | scenes/sc-list-limited | light / dark | not admin | look | status, nav |
| add-content / -dark | scenes/sc-add-content | light / dark | content | pixel | status, nav |
| add-offline / -dark | scenes/sc-add-offline | light / dark | offline | pixel | status, nav |
| editor-rest-night | scenes/sc-editor-rest-night | dark | content | look | status |
| editor-pulled-night / -light | scenes/sc-editor-pulled-night | dark / light | pulled | look | status |
| editor-unsaved | scenes/sc-editor-unsaved | light | new | look | status |
| editor-lamp-night, -pins-night, -white-night, -dim-night, -radiator-night | scenes/sc-editor-* | dark | one device | look | status |
| editor-tried-night, -offline-night, -gone-night, -zone-night | scenes/sc-editor-* | dark | states | look | status |
| editor-leave | scenes/sc-editor-leave | light | dialog | look | status |
| editor-delete-night | scenes/sc-editor-delete-night | dark | dialog | look | status |
| editor-pulled-night-tablet, editor-lamp-night-tablet | scenes/sc-editor-*-tablet | dark | tablet | look | status |
| name-typing | scenes/sc-name-typing | light | typing | look | status |
| name-missing-night, -taken-night, -full-night, -saving-night, rename-typed-night | scenes/sc-name-*, sc-rename-* | dark | states | look | status |

## Notes and open points (non-blocking)
- Spec and boards differ from other features' boards (spec 9, for the plan): `rm-room-limited` and
  `zn-zone-limited-night` draw "Add scene" enabled for a non-administrator (R-33.2 wants it disabled
  with the note); `dc-room-*` and `hv-*` room/home boards show no scenes yet (R-11, R-12). Build to
  this mapping.
- Shared changes asked for (phase 3, not made here): ColorPicker `pins`; Swatch and SceneGrid
  exposed as shared; one pulled-up `Sheet` height. (Spec 9's last row, `shared-ui.jsx` taking
  light()/swatch() from `light.js`, is already done.) Pixel checks of swatches need the OKLCH port
  of `light.js` (system Notes "Colour math").
- The viewer previews states that differ from the real ones (`setDeviceStates`); the plan decides
  who owns real and previewed states.
- Spec gaps drawn as proposals (spec 10.5) and not drawn (10.6, incl. a pin of two lamps, a scene
  changed on another phone while open, save failing while connected). Added copy: spec 10.9.
- Samples, not data: place names, "Sam", scene names and their lines, the home panel's head/actions.
