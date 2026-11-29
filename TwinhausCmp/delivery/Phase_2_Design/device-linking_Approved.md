# Design: device-linking
Boards: claude-design/design/device-linking.jsx (`dl-*`, 37)   Visual spec: claude-design/design/04-device-linking-spec.md
Brief: claude-design/design/device-linking-brief.md   Spec notes: delivery/Phase_1_Spec/device-linking_Approved.md
Visual check config: delivery/Phase_2_Design/device-linking.visual.json

Units: 1 board px = 1 dp, type in sp. Token names are the `tokens.css` names; `_system_Approved.md`
gives none of them a code name yet ("none yet", chosen in the foundation plan), so tokens and
components are named by their design names. `_inventory.md` does not exist (`core:designsystem` has no
code): every base component is "new" (status in `_system_Approved.md`).
The spec notes' Screens table names no boards, so the mapping covers all of `device-linking.jsx`.
Rendered and looked at (scale 1, `claude-design/preview/out/dl-map/`): all 37 boards (night boards dark,
the rest light), plus `dl-model-content` and `dl-linked-content` dark.
Variants (all in `device-linking.visual.json`, 39 entries, one per board plus `model-content-dark` and
`linked-content-dark`): every board over the house is `look` (3D view), status bar masked; the Settings
pages (`dl-model-*`, `dl-linked-*`, `dl-entity-*`, `dl-room-*`) are `pixel` (fixed data, fixtures copy the
constants), status bar `[0, 0, 824, 64]` and navigation handle `[0, 1782, 824, 1830]` masked.

## Mapping summary
- Reused base components (`_system_Approved.md`, status new): Text, Icon (`close`, `plus`, `chevron`,
  `back`, kinds `lamp` `radiator` `speaker` `vacuum`, `alert`, `offline`), Spinner (`size="icon"`), Button
  (primary, secondary, quiet, danger in Dialog; `full`), IconButton (`close` kind `fill`; `back` and `menu`
  kind `float` via HouseScreen), Segmented, Field, Row (trailing `chevron`, `check`, `choice`; `value`;
  `leading="plus"`; tone `danger`; states default, disabled, stale), SectionTitle, Reason, ActionTile,
  StateBlock (`error`, `empty`), Dialog (`danger`), Note (`tone="danger"`), Banner (`offline` over page;
  `text` + `action`, the quiet look), Scrim (via Page `over`), Sheet (`fit`: no peek, no handle), SidePanel
  (`fit`), PanelHead, AppBar/Page (`compact`, `banner`), HouseScreen (`fit`, `view`, `marks`, `left`,
  `mic={false}`; StatusBar with `veil` when `view` is set, TopControls, Mic).
- Reused shared domain components (outside `core:designsystem`, location: architect, system OQ-1): DeviceRow.
- New components (local to the feature; design names from the board file):
  - Actions: the end of a setup step: optional secondary confirm + primary in two equal columns, quiet below.
  - Mark: NOT a composable. The ring for "this device" and the placed marker are drawn by the viewer;
    the board's `Mark` stands in. Needs new bridge calls (zoom to a device, ring, tap on a spot, marker;
    spec notes and visual spec 13.7). Ring: `size-touch` circle, `border-focus` stroke `on-canvas`, no fill.
    Marker: disc `size-icon` `on-canvas` `shadow-1`, centre `size-dot` `canvas`, touch target `size-touch`.
  - Screen contents (stateless): RoomsStep, AreaStep, DeviceStep, PickStep, EmptyStep, DoneStep, PlaceStep,
    NotLinked (inside HouseScreen `fit`); ModelPage, LinkedPage, RoomPage (inside Page).
- Missing tokens: none. Every length is a token (listed per screen).
- Raw values kept literal: none (spec section 14). Sample data in the constants `COUNT`, `USER`, `ROOMS`,
  `AREAS`, `COPY`, `STEP`, `PICK`, `EMPTY`, `LEFT`, `LIST`, `LINKED`, `UNLINK`, `ROOM`, `PLACE`, `NOT_LINKED`,
  `HOME`, `ACTIONS` (fixtures copy them). `VIEW` (camera points on the example render) is a stand-in for
  the viewer's zoom, not a design value (13.7): not ported.

## Screens

### Linking setup: rooms (phone and tablet)
Boards: device-linking/dl-rooms-content (light, day), -content-night (dark), -content-tablet, -loading,
-error   Spec: R-1.1, R-1.2, R-4.1, R-6.1, R-6.2, R-6.3, R-6.5, R-20.1, R-20.2, R-20.3
Size: 412x915 dp (tablet 1280x800), render scale 2
Layout (HouseScreen `fit`, `left=null`, `mic={false}`, no `view`: the home framing; phone: Sheet as tall as
its content, the free area above it goes to the viewer with `setPadding`; tablet: SidePanel `fit`):
- RoomsStep: PanelHead (title "Rooms", summary COPY.roomsSummary)
  - Row per model room: title model name, `value` area name or "No area", trailing `chevron`; divider
    between rows, none after the last
  - Actions: padding `space-4` top, `space-6` sides, `space-2` bottom; gap `space-2`; primary "Continue"
    full width; quiet "Skip for now" full width
States:
- loading (R-1.1, R-4.1): PanelHead summary COPY.reading, `trailing` Spinner `size="icon"`; Actions quiet
  "Skip for now" only; no rows, no skeleton
- error (R-20): no PanelHead; StateBlock `error` (title COPY.unreadable, body COPY.unreadableBody); Actions
  primary "Try again", quiet "Skip for now"
- empty: not a state of this step (no rooms in a model is not drawn)
Interactions:
- tap a room row -> RoomTapped -> the area step (R-6.4)
- tap "Continue" -> RoomsConfirmed: every row as shown (R-6.3) -> first device
- tap "Skip for now" -> SetupSkipped -> graph lambda onSetupLeft (home level, R-1.5)
- tap "Try again" -> RetryTapped (R-20.2)
Motion: sheet content cross-fades `dur-state` `ease`; the sheet changes height in `dur-panel`, the free
area following it. Spinner one turn per second. Reduced motion: cross-fades only.
Variants: see visual.json (`rooms-*`), check `look` (3D view behind).

### Linking setup: the area of a room
Board: device-linking/dl-area-pick (light, day)   Spec: R-6.4, R-6.5, R-6.6, R-6.8
Layout: HouseScreen `fit`, `left="back"` (float back button), camera of room level on the room (viewer)
- AreaStep: PanelHead (title the room's name, summary COPY.areaQuestion)
  - Row per area: title area name, subtitle "Goes with <room>" when another room has it (still choosable,
    R-6.8), trailing `check` when chosen, else `choice`
  - last Row "No area" / COPY.noAreaLine, `divider={false}`, `check` when nothing chosen (R-6.6)
Interactions:
- tap an area row -> AreaChosen(area) -> applied, back to the rooms list (no save)
- tap "No area" -> AreaChosen(none) (R-6.6, R-6.7)
- tap back -> back to the rooms list
Motion: list <-> area cross-fade `dur-state`; camera `dur-camera`; reduced motion: the camera cuts.

### Linking setup: one device (lamp, several bulbs, speaker, vacuum, radiator)
Boards: dl-device-lamp (light, day), -lamp-night (dark), -lamp-night-tablet (dark), -multi, -speaker,
-vacuum-night (dark), -radiator   Spec: R-5.1, R-5.2, R-6.7, R-7.1 to R-7.4, R-9.1, R-10.1 to R-10.9, R-11.1, R-11.2, R-11.6
Layout: HouseScreen `fit`, view zoomed to the device (viewer, R-9.1), ring on the device (viewer), StatusBar
`veil` (`canvas-veil`)
- DeviceStep: PanelHead (title model name, summary "<room>, n of m", `trailing` IconButton `close` kind `fill`)
  - SectionTitle: "Set when the model was built" (R-5.1) | "Best match in Home Assistant" (R-5.2, R-7.3) |
    "Linked before" (R-1.8, not drawn)
  - DeviceRow per candidate: kind icon, HA name, area as summary ("No area" for the vacuum, R-6.7), trailing
    `chevron`; no LightDot
  - lamps only: Row `leading="plus"` "Add a bulb", `divider={false}` (R-11.1, R-11.6)
  - radiator only: Text `type-caption` `text-secondary` COPY.radiator, padding `space-2` top, `space-6` sides
  - Actions: secondary confirm (lamp "Flash it", several bulbs "Flash all", speaker "Play a sound", vacuum
    "Play its sound"; radiator none) + primary "Link" ("Link 3 bulbs" for three); quiet "Skip this device"
States: confirm running: its Button `loading`, "Link" stays enabled (not drawn). No loading/empty/error of
its own (empty: next screen).
Interactions:
- tap confirm -> ConfirmTapped: lamp `flash: short` or on/off twice and back (R-10.1, R-10.5, R-10.6),
  all bulbs (R-10.7); speaker short sound, pauses and resumes (R-10.2, R-10.8, R-10.9); vacuum locate (R-10.3)
- tap "Link" -> LinkConfirmed -> next device (R-7.4); tap candidate chevron -> pick list (section 4)
- tap "Add a bulb" -> one more candidate row (R-11.1); tap "Skip this device" -> DeviceSkipped (R-8.3)
- tap close -> SetupLeft, confirmed links kept (R-1.7) -> graph lambda onSetupLeft
Motion: between devices camera `dur-camera`, content cross-fade `dur-state`, sheet height `dur-panel`.
Reduced motion: cross-fades, the camera cuts.

### Pick from list
Boards: dl-pick-content (light, day), dl-pick-empty-night (dark)   Spec: R-8.1 to R-8.6, R-11.7
Layout: HouseScreen `fit`, ring on the device
- PickStep: PanelHead (title, summary "<room>, n of m. Nothing matches by name, so pick it from the list.",
  close); per group SectionTitle (the area's name, then "Rest of the home") + DeviceRow per entity, trailing
  `choice`; rest-of-home rows carry their area (R-8.4); a taken entity: DeviceRow `state="stale"`, summary
  "Linked to <device>", no trailing (R-11.7); Actions quiet "Skip this device"
States:
- empty (R-8.5, R-8.6): EmptyStep: PanelHead with close; StateBlock (default `empty`) COPY.nothing /
  COPY.nothingBody (kind named in the sentence); Actions primary "Continue"
Interactions: tap a row -> CandidatePicked -> back to the device step with it (R-8.2); "Skip this device"
(R-8.3); "Continue" -> next device, this one skipped (R-8.6)
Motion: list <-> candidate cross-fade `dur-state`.

### End of the setup (leftovers)
Boards: dl-done-content (light, day), dl-done-empty (light, day)   Spec: R-12.1, R-12.2, R-12.3
Layout: HouseScreen `fit`, home framing
- DoneStep: PanelHead (title "13 of 15 linked", summary COPY.doneSummary); SectionTitle "In the model,
  not linked" + DeviceRow per model device (summary its room, no trailing); SectionTitle "In Home Assistant,
  not in the model" + DeviceRow per entity (summary its area); Actions primary "Done". Rows not tappable;
  the sheet scrolls when long.
States: empty: "15 of 15 linked" / COPY.doneAll, no groups.
Interactions: tap "Done" -> SetupDone -> graph lambda onSetupLeft (home level)

### Devices and model (Settings)
Boards: dl-model-content (light), -scrolled, -rooms, -limited   Spec: R-1.3, R-12.4, R-13.4, R-13.5,
R-16.6, R-18.1, R-18.2, R-21.1 to R-21.3, R-25.9, R-26.1, R-26.2
Layout: Page (title "Devices and model", `headline`; `compact` once scrolled)
- Row "Linking setup" / "13 of 15 devices linked", `chevron`, `divider={false}`; limited (R-26.2): Reason
  "Linking setup" / COPY.notAdminSetup in its place
- Segmented ["Devices", "Rooms"], padding `space-2` top, `space-6` sides
- Devices: per group SectionTitle + DeviceRow (trailing `chevron`): "Not linked" (room as summary); one
  group per room (summary "In the model: <name>" or "Not in the model yet"); "Other devices" (area as
  summary) + Text `type-caption` `text-secondary` COPY.otherNote, padding `space-2` `space-6`
- Rooms: padding `space-4` top; Row per room: title area name (model name if no area), subtitle "In the
  model: <name>" when different, "No area" when none; `chevron`
States: loading/empty/error not drawn (the links are local and shared, no page state in the spec).
Interactions: tap "Linking setup" -> StartSetup (R-1.3, R-18.1); tap a device -> device page (R-18.2);
tap a room -> room page; tap tab -> TabChosen; back -> graph lambda onBack
Motion: pages `dur-panel`; tab content cross-fade `dur-state`.

### One device, room or entity (Settings pages)
Boards: dl-linked-content, -multi, -limited, -offline, -failed, -unlink; dl-entity-content, -limited;
dl-room-content, -noarea   Spec: R-6.4, R-11.1, R-13.2, R-17.4, R-18.3, R-18.4, R-19.1 to R-19.11, R-21.3,
R-26.3, R-26.4, R-28.1
Layout: LinkedPage: Page `compact` (name beside back) over a Field; locked: Page `headline`, no Field
- Column padding `space-2` top (locked: 0), `space-6` sides, gap `space-2`: Field (label "Name in Home
  Assistant" | "Name in the app" + help COPY.groupHelp) or Text `type-caption` `text-secondary` (the reason);
  failed: Note `danger` under the field
- SectionTitle ("Link" | "Bulbs" | "Not in the model yet") + Row per fact (title, subtitle; bulbs `chevron`)
- `space-6` above the action rows: "Change the link" (`chevron`), "Add a bulb" (`chevron`), "Remove the
  link" tone `danger`; multi: "Add a bulb", "Remove all links"; entity: "Place in the house" / "Mark where
  it stands in Office", "Link to a device in the model"; locked: every action Row `state="disabled"`
- offline: Page `banner="offline"` in the bar's end
- RoomPage: Page `headline`; Rows "Area" (value, `chevron`) and "Name in the model" (value); `space-6`
  above Row "Rename" / "Changes the name in Home Assistant" `chevron`; noarea: Reason "Rename" / reason
- unlink: Page `over` = Dialog (title "Remove the link?", body UNLINK.body, "Cancel", `danger` "Remove")
States: limited (R-19.3, R-26.3, R-26.4), offline (R-28.1), failed rename: old name in the unmarked
field + Note "Couldn't rename it in Home Assistant" / "The name stays as it was." (R-19.6, R-19.7).
Saving: Spinner as Field `trailing` (not drawn).
Interactions: keyboard done -> NameSubmitted (R-19.1, R-19.8); "Change the link" -> pick list as a page
(R-18.3); "Remove the link" -> dialog -> UnlinkConfirmed (R-18.4); "Place in the house" -> graph lambda
onPlaceMarker (R-17.4); "Rename" (room) -> graph lambda onRenameRoom (`rm-rename-*`, R-19.2); "Area" ->
area list as a page (R-6.4)
Motion: pages, dialog and scrim `dur-panel`; reduced motion cross-fade.

### New-devices banner
Boards: dl-banner-shown (light, day), -night (dark)   Spec: R-16.1 to R-16.6
Layout: house-view's home level (sample content); HouseScreen `banner` = Banner `text` "New devices in the
model" + `action` "Link them" (quiet: `surface`, inset `hairline`, `shadow-1`, `radius-sm`, `type-label`,
text `text-secondary`, action `text` `space-2` after it), in TopControls' banner line under the menu button;
under the connection banner when both show. No icon, no close (13.3).
Interactions: tap -> LinkNewDevices -> device steps for the new devices only (R-16.2, R-16.4)
Motion: banner appears and leaves in `dur-state`.

### Placing a marker
Boards: dl-place-start (light, day), dl-place-placed (light, day), -placed-night (dark)   Spec: R-17.1 to R-17.9
Layout: HouseScreen `fit`, camera of room level on the entity's room; PlaceStep: PanelHead (device name,
summary "Tap the spot in Office where it stands." | "Drag the marker to move it."); Actions: start quiet
"Cancel"; placed primary "Done", quiet "Remove the marker". Marker drawn by the viewer (Mark above).
Interactions: tap a spot -> viewer reports it -> MarkerPlaced (R-17.1); drag -> MarkerMoved (R-17.2);
"Remove the marker" (R-17.3); "Done" -> saved, shared (R-24); tap a placed marker opens the device (R-17.9)
Motion: marker appears at the finger in `dur-press`, follows a drag without delay.

### A model device that is not linked
Board: dl-notlinked-offer (light, day)   Spec: R-15.1, R-22.1
Layout: HouseScreen `fit`, ring on the device; NotLinked: PanelHead (name, "Living room, not linked",
close); Text `type-body` `text-secondary` padding `0 space-6`; Actions primary "Link this device".
Interactions: "Link this device" -> the device step for this device alone (R-22.1); close -> room level.

## Notes
- Not drawn (spec 7a): the not-an-administrator look of `dl-notlinked-offer` (R-26 names no place; spec
  gap noted by the designer), and "Move/Remove the marker" disabled while not connected (R-28.2): same
  pattern, Row `state="disabled"`.
- Open for the plan (spec 13.5, 13.6): a model room spanning two areas; whether a taken entity is shown
  (drawn: shown as taken, not pickable).
- Needs viewer work (bridge): zoom to a device, the ring, a tap on a spot, the marker (13.7).
