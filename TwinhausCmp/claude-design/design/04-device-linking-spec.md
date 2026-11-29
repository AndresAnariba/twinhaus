# 04 device-linking: the linking setup, Devices and model, banner, marker

Boards: `dl-*` (37, `device-linking.jsx`): rooms 5, area 1, device 7, pick 2, done 2,
Devices and model 4, one device 6, one room 2, one entity 2, banner 2, marker 3, not linked 1.
Requirement ids: R-1 to R-28 of `device-linking` (R-3, R-14, R-11.3 to R-11.5, R-23, R-24 and R-27
have nothing of their own to draw; R-13.1 and R-13.3 are a row in panels other features draw, section 10).
Spec update 2026-11-29 (links kept in Home Assistant, R-23 to R-28): sections 1 and 7 changed,
section 7a and three boards added, no id changed.
New tokens: none.
New components: none. Shared, additive: `Banner text action` (section 8). Local compositions:
`Model`, `Phone`, `Tablet`, `Mark`, `Actions` (section 11).
Status: drawn 2026-11-29; design review round 1 worked in (section 13.9); waits for the
second review and the owner.

Sections: 1 The setup, 2 Rooms, 3 One device, 4 Pick from the list, 5 The end of the setup,
6 Devices and model, 7 One device, room or entity, 8 New-devices banner, 9 Placing a marker,
10 Not linked, and rows in other panels, 11 Local compositions and shared changes,
12 Motion, 13 Decisions and open points, 14 Raw values.

## 1 The setup

The setup happens over the house, because the question it asks is "is this thing in the
model that thing in your home". It uses the frame of the Home Assistant setup (`hc-setup-*`):

- Phone: a `Sheet` as tall as its content, no handle (`peek={false}`, `handle={false}`). The
  app measures it and gives the viewer the free area above it with `setPadding`.
- Tablet (width 840 and more): a `SidePanel fit` beside the model.
- Head of every step: `PanelHead`, the name as `headline`, one `caption` line under it.
- Actions at the end of every step (`Actions`): `space-4` above, gutter `space-6`. The main
  action is a primary `Button`, full width; where the kind has a confirm action, a secondary
  button stands left of it in two equal columns, `space-2` apart; one quiet button, full
  width, `space-2` under them.
- Two ways out, with different words: "Skip for now" leaves the whole setup (rooms step
  only, R-1.2); "Skip this device" skips one device (R-8.3). From the first device on, the
  close button in the head leaves the setup; what was confirmed stays (R-1.7).

The setup starts straight after the Home Assistant setup (R-1.1) and from Settings (R-1.3,
R-18.1). Left halfway, it starts over at the rooms (R-1.4); a link confirmed earlier is
offered again with "Linked before" as the candidate's group name (R-1.8, not drawn). Skipping opens home level (R-1.5).

Since the spec update of 2026-11-29 the links and the placed markers are kept in Home
Assistant and every phone of the home has them (R-23, R-24; nothing of its own to draw: a
second phone opens with the devices linked). So the setup starts after the login only when
that Home Assistant has no links yet; with links there the app opens at home level and
Settings > Devices and model still offers the setup (R-25.1, R-25.8, R-25.9). A user who is
not an administrator uses the shared links and gets no setup (R-26.1, R-26.5); the earlier
"an administrator is not needed" (R-1.6) is gone. What such a user sees: section 7a.

## 2 Rooms (`dl-rooms-*`, `dl-area-pick`)

The model at the home framing. Head "Rooms" / "Each room of the model goes with an area in
Home Assistant. Tap one to change it." One `Row` per model room: the model's name, the
suggested area as `value`, a chevron. A room without a match shows "No area". Then
"Continue" and "Skip for now".

| Board | State | Scenario |
|---|---|---|
| `dl-rooms-loading` | the registries are read: head "Rooms" / "Reading your areas and devices from Home Assistant", a `Spinner` (`icon`) at the end of the head, "Skip for now" only | R-1.1, R-4.1 |
| `dl-rooms-content`, `-night`, `-tablet` | five rooms, four matched by name, "Hall" without an area | R-6.1, R-6.2, R-6.5 |
| `dl-rooms-error` | `StateBlock` error: "Couldn't read your devices from Home Assistant" / "Check that Home Assistant is running, then try again. Links you confirmed earlier are kept."; "Try again", "Skip for now" | R-20.1 to R-20.3 |
| `dl-area-pick` | after a tap on a room: the camera of room level (house-view) on that room, so the room asked about stands in the middle of the free area; head the room's name / "Which area in Home Assistant goes with this room?"; one choice row per area (`check` / `choice`), an area that already goes with a room says "Goes with <room>" and can still be chosen; last "No area" / "Its devices are matched from the whole home". A floating back button | R-6.4 to R-6.6, R-6.8 |

- "Continue" confirms every row as shown (R-6.3) and opens the first device.
- A tap on a choice applies it and returns to the list; there is no save.
- "No area" is the skip of R-6.6: the room keeps the model's name (R-21.3) and its devices
  are matched from the whole home (R-6.7).

## 3 One device (`dl-device-*`)

The model zoomed to the device (R-9.1), in the middle of the free area. Devices come room by
room (R-7.1); the head says so: the model's name of the device, then "<room>, 1 of 7" (the
place in the room's turn).

"This device" is marked on the model, the same way on every step that asks about one device
(sections 3, 4 and 10): a ring of `size-touch` around it, `border-focus` wide, in
`on-canvas`, no fill, no colour. The viewer draws it; the board's `Mark kind="ring"` stands
in for it. Where a device is larger on screen than the ring (a tablet), the ring stays
`size-touch` on its middle; whether it should grow with the device is the viewer's question
(13.7).

The status bar: the rule of house-view (`02-house-view-spec.md`, section 1) holds here too.
The model runs under it at device level, its ink follows the house, and if the clock does
not read on the phone the viewer's top padding grows by the real inset. The foundation has
no other protection for the status bar over a zoomed model; on `dl-device-lamp` and
`dl-device-lamp-night-tablet` the clock stands on wood and reads poorly, which is an open
point for the foundation (13.10), not a value invented here.

Under the head:
1. A `SectionTitle`: why this candidate. "Set when the model was built" (the entity the
   house file names, R-5.1), "Best match in Home Assistant" (R-5.2, R-7.3), "Linked before"
   (R-1.8).
2. The candidate: a `DeviceRow` with the kind's icon, the Home Assistant name, its area as
   the second line and a chevron (opens the list, section 4). No light dot: nothing is
   known to be on or off here.
3. Lamps only: `Row` with the `plus` icon, "Add a bulb" (R-11.1). Each added bulb is one
   more candidate row; the main action then reads "Link 3 bulbs".
4. `Actions`: the kind's confirm, "Link", "Skip this device".

| Board | Kind | Confirm action | Scenario |
|---|---|---|---|
| `dl-device-lamp`, `-night`, `-night-tablet` | lamp | "Flash it": `flash: short`, or on and off twice and back when the lamp can't flash; the user sees no difference in the button | R-10.1, R-10.5, R-10.6 |
| `dl-device-multi` | lamp, three bulbs | "Flash all": every bulb | R-10.7, R-11.1, R-11.2 |
| `dl-device-speaker` | speaker | "Play a sound"; what was playing pauses and goes on | R-10.2, R-10.8, R-10.9 |
| `dl-device-vacuum-night` | robot vacuum, in a room without an area: the candidate comes from the whole home and says "No area" | "Play its sound" | R-10.3, R-6.7 |
| `dl-device-radiator` | radiator | none. Name and room in the row; `space-2` under the row, as one block with it, the `caption` "A radiator has nothing to flash or play. Check the name and the room."; `space-4` lower "Link", full width | R-10.4 |

- "Link" links and opens the next device (R-7.4). While the confirm action runs, its button
  is `loading`; "Link" stays enabled.
- Candidates are of the device's kind and in the room's area (R-7.2); other kinds are never
  listed (R-2).
- "Add a bulb" is offered for lamps only (R-11.6).

## 4 Pick from the list (`dl-pick-content`, `dl-pick-empty-night`)

`dl-pick-content` is shown in place of the candidate when nothing matches well by name
(R-8.1), and when the user taps the candidate's chevron. The head's second line gives the
reason: "Living room, 3 of 7. Nothing matches by name, so pick it from the list."

- Two groups, each under a `SectionTitle`: the room's area by name, then "Rest of the
  home"; each row a `DeviceRow` ending in the choice ring; rows of the rest carry their area
  (R-8.4). Best guess first inside a group. The ring on the model marks the device.
- An entity that already goes with another model device is listed in the `stale` look, with
  "Linked to <device>" and no ring: it cannot be picked (R-11.7).
- A tap on a row returns to section 3 with that entity as the candidate, so it can be
  flashed before it is linked (R-8.2). "Skip this device" leaves it without a link (R-8.3).

`dl-pick-empty-night` (R-8.5, R-8.6): `StateBlock` "Nothing of this kind in Home Assistant" /
"Home Assistant has no robot vacuum, so this one stays without a link. You can link it later
in Settings." and "Continue". The kind is named in the sentence.

## 5 The end of the setup (`dl-done-content`, `dl-done-empty`)

The model back at the home framing. Head: the count as `headline`, "13 of 15 linked".

- `dl-done-content` (R-12.1 to R-12.3): "What is left over stays in Settings, under Devices
  and model."; two groups, each under a `SectionTitle`: "In the model, not linked" with one
  `DeviceRow` per model device and its room; "In Home Assistant, not in the model" with one
  per entity and its area. "Done".
  The rows are not tappable here; the sheet scrolls when the lists are long.
- `dl-done-empty`: "15 of 15 linked" / "Every device of the model goes with one in Home
  Assistant, and none is left over." and "Done".

"Done" opens home level.

## 6 Devices and model (`dl-model-*`)

A page (`Page`): back, "Devices and model" as `headline`.

1. `Row` "Linking setup" / "13 of 15 devices linked", chevron: starts the setup (R-1.3, R-18.1).
2. `Segmented` "Devices" / "Rooms", gutter `space-6`, `space-2` under the row.
3. Devices (`dl-model-content`, `dl-model-scrolled`): groups with a `SectionTitle`, each row
   a `DeviceRow` with a chevron (R-18.2):
   - "Not linked": model devices without an entity, with their room (R-12.1, R-12.4, R-15.1).
   - One group per room, under the room's shown name: linked devices by their Home Assistant
     name (R-21.2); the second line states the link in the user's words, "In the model:
     <the model's name of the device>". An entity of the room's area that the model does not
     have says "Not in the model yet" (R-12.2, R-16.6). The entity id stands on the device's
     own page only.
   - "Other devices": entities in no area, or in an area that goes with no room, with the
     area's name; under it the `caption` "Devices in no area, or in an area that goes with no
     room." (R-13.4, R-13.5).
4. Rooms (`dl-model-rooms`): one `Row` per room with a chevron. A linked room shows its
   area's name (R-21.1) and, when the model calls it differently, "In the model: <name>"; a
   room without an area shows the model's name and "No area" (R-21.3).

No light dots and no switches on this page: it is about links, not states.

## 7 One device, room or entity

Pages opened from section 6. A page that opens with a name field uses `Page compact` (the
name beside the back arrow in `title`), so the field is the one place the name stands large;
a page without a field keeps the `headline`. Top: the `Field` with the name, `space-2` under
the bar; `space-6` lower the facts; `space-6` lower the actions as rows.

A device's name that can't be changed is shown one way: no field, the name as the page's
`headline`, the reason under it (`dl-linked-limited`).

A room is renamed the way Rooms does it, everywhere (decided 2026-11-29, `06-rooms-spec.md`,
section 4): the room's page keeps the `headline` and ends, `space-6` under its rows, in a row
"Rename" / "Changes the name in Home Assistant" with a chevron, which opens the rename page of
rooms (`rm-rename-*`: the field, one fixed message place, "Save name"). Where the room can't
be renamed, the shared `Reason` stands in that row's place.

| Board | What is shown | Scenario |
|---|---|---|
| `dl-linked-content` | `Field` "Name in Home Assistant"; "Link": the model device with its room, the entity; rows "Change the link" (opens section 4 as a page), "Add a bulb" (lamps), "Remove the link" in `danger` | R-18.3, R-19.1, R-11.1 |
| `dl-linked-multi` (the bedroom's floor lamp) | `Field` "Name in the app" with the help "The app's own name for the group. Every phone of this home shows it." (it was "kept on this phone"; R-19.11); "Bulbs": one row per bulb with its entity and a chevron (opens that bulb: its name in Home Assistant, remove it from the lamp); "Add a bulb"; "Remove all links" | R-19.4, R-19.5, R-19.8, R-19.11 |
| `dl-linked-limited` | section 7a | R-19.3, R-19.9, R-26.3 |
| `dl-linked-failed` | the field shows the old name again; under it a `Note` in `danger`: "Couldn't rename it in Home Assistant" / "The name stays as it was." The field is not marked: the name in it is not wrong | R-19.6, R-19.7 |
| `dl-linked-unlink` | `Dialog` "Remove the link?" / "Floor lamp stays in the model and shows as not linked. Living room floor lamp stays in Home Assistant."; "Cancel" / `danger` "Remove" | R-18.4 |
| `dl-room-content` | the name as `headline`; rows "Area" (value, chevron: the list of `dl-area-pick` as a page) and "Name in the model"; then the row "Rename" (opens `rm-rename-content`, which renames the area) | R-19.2, R-6.4 |
| `dl-room-noarea` | the name as `headline`; row "Area" / "No area"; in the place of "Rename" the `Reason` "Rename" / "Hall goes with no area in Home Assistant, so it keeps the model's name and can't be renamed" (one sentence, no period, the words of `rm-room-noarea`) | R-19.10, R-21.3 |
| `dl-entity-content` | a device the model does not have: the name field, "Not in the model yet" with its entity and area; rows "Place in the house" / "Mark where it stands in Office" and "Link to a device in the model" | R-17.4, R-13.2 |

- A name is saved with the keyboard's done action; while Home Assistant answers, a `Spinner`
  stands at the end of the field (`Field trailing`). Not drawn.
- Once a marker stands, "Place in the house" is replaced by "Move the marker" and "Remove
  the marker" (R-17.2, R-17.3). Not drawn.

## 7a Not an administrator, not connected (2026-11-29; R-26, R-28)

The links are shared, so only an administrator changes them, and only while Home Assistant
is connected. One pattern for both, from parts that exist:

- A row that would start something stands as a `Reason` (its title in `text-tertiary`, the
  reason under it, nothing to tap).
- On a device's page the reason stands once, under the name (no field, the name as
  `headline`, as before), and the rows under the facts are not available: `Row
  state="disabled"` (the whole row at `opacity-disabled`, the chevron with it). The facts
  (the model device, the entity) stay readable.

| Board | What is shown | Scenario |
|---|---|---|
| `dl-model-limited` (new) | Devices and model: in the place of the row "Linking setup" the `Reason` "Linking setup" / "Sam is not an administrator in Home Assistant, so devices can't be linked from the app"; the lists stay and open | R-26.1, R-26.2, R-25.9 |
| `dl-linked-limited` | "Sam is not an administrator in Home Assistant, so names and links can't be changed from the app."; "Change the link", "Add a bulb" and "Remove the link" are not available (before 2026-11-29 the link actions stayed) | R-19.3, R-19.9, R-26.3 |
| `dl-linked-offline` (new) | the quiet banner "Not connected" in the head; "Home Assistant isn't connected, so the name and the link can't be changed."; the same three rows are not available | R-28.1 |
| `dl-entity-limited` (new) | a device that is not in the model yet: "Sam is not an administrator in Home Assistant, so this device can't be placed or linked from the app."; "Place in the house" and "Link to a device in the model" are not available | R-26.4 |

Not drawn, the same pattern: "Move the marker" and "Remove the marker" while not connected
(R-28.2); `dl-notlinked-offer` for a user who is not an administrator, where "Link this
device" would be a disabled primary button with the same sentence (spec gap: R-26 does not
name this place).

## 8 New-devices banner (`dl-banner-shown`, `-night`)

Home level at the first start after a rebuild with new devices (R-16.3). In the banner's
line (`TopControls banner`, `space-2` under the menu button), as wide as its words: the
quiet look of the connection banner (`surface`, inset `hairline`, `shadow-1`, `radius-sm`,
`type-label`), "New devices in the model" in `text-secondary` and the action "Link them" in
`text`, `space-2` after it. No icon, no ink: it is not urgent. A tap opens section 3
for the new devices only, with the same steps (R-16.2, R-16.4). Existing links are not
asked about (R-16.1); a link whose model device is gone was dropped without a message
(R-16.5) and its entity is found under section 6 (R-16.6).

Drawn with the shared `Banner text action` (added for this, `00-foundation-spec.md`, section
8). When the connection banner is shown too, it stands first and this one under it.

## 9 Placing a marker (`dl-place-*`)

From "Place in the house" (R-17.4) the app opens the entity's room with the camera of room
level (house-view): the room stands in the middle of the free area.

| Board | Sheet | Scenario |
|---|---|---|
| `dl-place-start` | head: the device's name / "Tap the spot in Office where it stands."; quiet "Cancel" | R-17.1 |
| `dl-place-placed`, `-night` | the marker stands; "Drag the marker to move it."; "Done", quiet "Remove the marker" | R-17.2, R-17.3, R-17.5 |

The marker is plain ink that follows the house, like everything else on the ground: a disc
of `size-icon` in `on-canvas` with `shadow-1` and a centre of `size-dot` in `canvas`. The
centre of the disc is the spot. Its touch target, for a tap and for a drag, is `size-touch`
around that centre. It carries no colour and no icon; the viewer draws it at the tapped
spot (the board's `Mark kind="marker"` stands in for it). A tap on a
placed marker opens the device like any device of the model (R-17.9). It leaves when the
rebuilt model has the device (R-17.6 to R-17.8); nothing is shown for that.

## 10 Not linked, and rows in other panels

`dl-notlinked-offer` (R-22.1, R-15.1): a tap on a model device without a link opens device
level with the ring of section 3 on the device and a sheet: the model's name / "<room>, not linked"; `body` in `text-secondary`:
"Nothing in Home Assistant goes with this lamp yet, so it can't be switched from here.";
primary "Link this device", which opens section 3 for this device alone.

Rows that other features draw, with this feature's words:
- Room panel and Menu > Rooms (house-view, rooms, device-control): an entity of the room's
  area that the model does not have is a normal `DeviceRow` with its control; its second
  line starts with "Not in the model yet" (R-13.1 to R-13.3).
- A model device whose entity was removed says "Not linked" in the same place (R-15.1).

## 11 Local compositions and shared changes

| Name | Made of | Move to the shared file |
|---|---|---|
| `Step` (`Phone`, `Tablet`) | the shared `HouseScreen` with `fit`, no menu, no mic, `House view=` for the camera | moved with the shared pass (2026-11-29): `Model` and the measured sheet are `HouseScreen`'s now (`00-foundation-spec.md`, 8 and 9) |
| `Actions` | `Button` primary, secondary, quiet | when a second feature has the same step ending |
| `Mark` | tokens only: the ring for "this device" and the placed marker | no: the viewer draws both |

Shared change made (additive, the old look is the default): `Banner text action`, section 8.

Shared changes asked for, made with the shared pass (2026-11-29, `00-foundation-spec.md`, 8):
- Choice rows: ring and chosen mark have the same size (`dl-area-pick`, `dl-pick-content`).
- `SkeletonRows icon={false}` exists; `dl-rooms-loading` keeps its spinner in the head.
- The status bar over the zoomed model has `canvas-veil` behind it (closes 13.10).

## 12 Motion

- Between two devices the camera moves in `dur-camera`; the sheet's content cross-fades in
  `dur-state` and the sheet changes height in `dur-panel`, the free area following it.
- Confirm actions: the button is `loading` until Home Assistant answers (the flash itself is
  seen in the room, and in the model through the lamp's state).
- List to candidate and back, area list to rooms: the sheet's content cross-fades, `dur-state`.
- The banner comes and goes in `dur-state`. The marker appears at the finger in `dur-press`
  and follows a drag without delay.
- Pages, dialog and scrim: like every page (`dur-panel`). Reduced motion: cross-fades only,
  the camera cuts.

## 13 Decisions and open points

1. For the owner: Devices and model has two lists behind a segmented control, "Devices"
   (open at first, so every device is listed with its link) and "Rooms". One long list with
   tappable room heads was the other way.
2. For the owner: the second line of a linked device is the model's name of the device
   ("In the model: Floor lamp"), as the design review recommends; the entity id
   (`light.example_...`) stands on the device's own page only. Say so and the list shows
   the entity instead.
3. For the owner: the new-devices message is a quiet banner under the menu button. It stays
   until the new devices are linked or skipped; the spec does not say whether it can be
   dismissed, and no close button is drawn.
4. The spec left these to the design: all rooms are confirmed with one "Continue"; the area
   of a room is changed in a list of its own; "No area" is the skip of a room; the list of
   candidates is also reachable from a good match; a picked entity returns to the confirm
   step; bulbs are added with "Add a bulb"; names are saved from the keyboard.
5. Open (spec gap): a model room that spans two areas. The example home's own "Living room
   + kitchen" would be that in a home with a "Kitchen" area; a room takes one area (R-6),
   so the kitchen's entities would land under "Other devices". The sample avoids it.
6. Open (spec gap): the list of R-8 offers entities of the kind that are not linked yet;
   whether an entity taken by another device is hidden or shown as taken is not said. Drawn
   as shown, not pickable.
7. Open (viewer): zoom to a device, the ring around it, the tap on a spot and the marker
   need new bridge calls (spec notes); the cameras on the boards (`VIEW`) are stand-ins on
   the example home's render, not design values. The robot vacuum is drawn over the night
   render, where it is in view. Whether the ring grows with a device larger than
   `size-touch` on screen is for the viewer to settle.
8. Counts, names and entities on the boards are samples from the example home (15 devices).
   The lamp with several bulbs is the bedroom's floor lamp, because it is in view; ceiling
   lamps of the example home have no object in the render.
9. Design review round 1 (2026-11-29), all 12 findings worked in: the ring for "this
   device" and cameras with the device in view (1); the quiet banner (2); the marker in ink
   with a stated target (3); the room camera for `dl-area-pick` and `dl-place-*` (4);
   `SectionTitle` for every group name and for the candidate's origin (5); one answer to a
   name that can't be changed (6, with the name as the headline instead of a row, so that
   finding 11 holds on that page too); the model's name as the second line (7); the status
   bar rule (8, and point 10); "No area" and "Set when the model was built" (9); the
   radiator's note (10); compact pages over a name field (11); `-night` in the ids of
   `dl-device-lamp-night-tablet`, `dl-device-vacuum-night`, `dl-pick-empty-night`, and
   `dl-done-empty` drawn by day (12).
10. Closed with the shared pass (2026-11-29): the status bar over a zoomed model stands on
    `canvas-veil` (`00-foundation-spec.md`, section 9).
11. Decided 2026-11-29 (orchestrator, for the owner to confirm): a room is renamed on the
    rename page of rooms; `dl-room-content` lost its name field and got the "Rename" row
    (section 7). A device's name is still changed in the field on its own page.

## 14 Raw values

None.
