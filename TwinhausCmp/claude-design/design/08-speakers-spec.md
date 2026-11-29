# 08 speakers: the speakers, grouping them, what is playing

Boards: `sp-*` (15, `speakers.jsx`): Speakers 7, All speakers 3, now playing 2, tablet 3.
Requirement ids: R-1 to R-17 of `speakers` (R-3, R-4.1, R-4.2, R-6.3, R-7, R-9.3 and R-17.2
have no board of their own: they are behaviour, section 6).
New tokens: none.
New components: none shared. Local: `Cover`, `Transport`, `SpeakerCard`, `CheckMark`,
`GroupSheet`, `Playing`. Shared changes asked for: section 8.
Status: drawn 2026-11-29; design review round 1 worked in (10 of 11 findings; finding 9
stays, section 9.11); waits for the second review and the owner.

Sections: 1 Speakers, 2 A card, 3 All speakers, 4 Now playing, 5 Tablet, 6 Interactions,
7 Motion, 8 Local compositions and gaps, 9 Decisions and open points, 10 Raw values.

Every screen is a page (`00-foundation-spec.md`, section 9). No house on these screens. Each
board is rendered in both themes.

## 1 Speakers (`sp-list-*`)

`Page` "Speakers", then one card per speaker; speakers that play together share one card
(R-11.1, R-11.2). Order: by room in the order of Rooms (by name), then by the speaker's name;
a group stands where its first speaker stands (R-11.3). Every speaker entity of Home Assistant
is listed, also one that is not in the model yet (R-10.1).

Cards stand `space-2` inside the page's edges with `space-2` between them; their content has
`space-4` inside, so it starts on the page's gutter, under the headline. The page scrolls
under the navigation bar and ends `board-nav` plus `space-4` under the last card
(`sp-list-scrolled`), so the last card always comes clear of the bar.

| Board | State | Scenario |
|---|---|---|
| `sp-list-content` | paused, a group of two playing, a stream playing | R-1.1, R-2.1 to R-2.6, R-10.2, R-11.1 to R-11.3, R-14.3 |
| `sp-list-scrolled` | the end of the page: a speaker without previous and next and without a cover; "Nothing playing"; "not in the model yet" | R-10.1, R-14.7, R-15.1 |
| `sp-list-volume` | the finger on a group's volume: the slider `pressed`, the value and each speaker's own volume follow (25% to 35%: 30% to 40%, 20% to 30%) | R-5.1, R-13.1, R-17.1 |
| `sp-list-unreachable` | one speaker "Unreachable": its row `stale`, "Group" and the volume disabled, no value; the other cards as usual | R-16.1 to R-16.3 |
| `sp-list-offline` | not connected: the quiet banner in the `AppBar`; every card shows its last known state, the words readable, dots, covers and controls at `opacity-disabled` | R-9.1, R-9.2 |
| `sp-list-failed` | a command failed: the card shows the state from before, a `Snackbar` "Couldn't pause Soundbar" `space-4` above the navigation bar | R-8.1 to R-8.3 |
| `sp-list-empty` | Home Assistant has no speakers: `StateBlock` "No speakers yet", "Home Assistant has no speakers. One you add there shows up here.", button "Devices and model" | R-15.2 |

There is no loading state: the states come with the connection, which the app has or the
banner says it has not.

## 2 A card (`SpeakerCard`)

`surface`, `hairline` edge, `radius-md`, no shadow. Top to bottom:

1. One `Row` (`pad="space-4"`, no hairline) per speaker of the card: the name in `body`;
   under it a `LightDot` and one line in `caption`: state, room, and in a group the speaker's
   own volume ("Playing, Living room, 30%"; R-2.4, R-2.5, R-10.2). The dot is `sound` while it
   plays and the flat off dot otherwise. A speaker not in the model yet ends its line with
   "not in the model yet". At the end of the first row the quiet `control-sm` button "Group"
   in `text-secondary` (opens section 3), so the name leads the line; its label ends on the
   card's inner edge.
2. What plays, when there is something: a `Row` led by the cover (`size-control`,
   `radius-xs`, `hairline` edge; no cover: `fill` with the icon `wave` in `text-tertiary`),
   the title in `body`, the artist in `caption`, both on one line with an ellipsis (R-2.1,
   R-14.3). At its end the transport: `previous`, play or pause as `IconButton` `fill`,
   `next`, gap `space-1`; previous and next only where the speaker offers them (R-14.7), and
   then the last icon ends on the card's inner edge.
3. `space-3` lower the `LabeledSlider` "Volume" with the value in percent; on a group
   "Group volume" with the mean of its speakers (R-13).

| State word | Dot | Track row | Volume |
|---|---|---|---|
| "Playing" | `sound` | yes, pause | yes |
| "Paused" | off | yes, play | yes |
| "Nothing playing" (R-15.1) | off | none | yes |
| "Unreachable" (R-16) | off, stepped back | none | disabled at nothing, no value |

The stop button is the pause icon and is named "Pause" for a screen reader (R-4.3).

## 3 All speakers (`sp-group-*`)

A `Sheet` without handle over `Scrim`, opened by "Group" on a card. `PanelHead` "All
speakers", line "Checked speakers play together", the close button. Then every speaker in
the order of the page: a `Row` with name and room that ends in the `CheckMark`, and the
speaker's own `Slider` with its value in `label` `text-secondary` at the end (R-12.1). Last
a primary full-width `Button` "Apply".

Height: as tall as its content, but never taller than the window less the page's head
(status bar, `AppBar`, headline) and the line of a notice (`size-control` with `space-4`
above and below). `PanelHead` and "Apply" stay; the speakers scroll between them, and a
`hairline` stands over "Apply". The boards show three speakers and the top of the fourth.
A notice then stands on the scrim under the page's head. On a tablet `space-4` under "Apply".

One speaker is one block: the slider stands `space-2` closer to its row than the row's own
padding leaves it, and `space-4` separates the blocks.

`CheckMark` (local, section 8): a box of `size-icon` with `radius-xs`; unchecked an edge of
`border` in `outline`, checked `inverse` with the icon `check` in `text-on-inverse`. A box,
because several can be checked; the round mark of `Row` means "one of these".

The checks as the sheet opens are the card's group. "Apply" is disabled (flat) until the
checks differ from it.

| Board | State | Scenario |
|---|---|---|
| `sp-group-content` | as opened from the card of Soundbar and Kitchen speaker | R-12.1 |
| `sp-group-changed` | Desk speaker checked, Kitchen speaker unchecked: "Apply" in ink | R-6.1, R-6.2, R-12.2, R-12.3 |
| `sp-group-failed` | a volume set here failed: the slider is back, a `Snackbar` on the sheet's edge "Couldn't set the volume of Kitchen speaker" | R-8.3, R-12.4 |

An unreachable speaker stays in the list as a `Row state="disabled"` with "Unreachable" in
place of its room, its slider disabled. A speaker that plays in another group shows "plays
with" and the other names after its room; checking it moves it. The last check can't be
taken away. Neither is on a board.

A grouping that fails closes nothing new: the sheet is already closed, the page shows the
cards from before and the snackbar of `sp-list-failed` says "Couldn't group" and the
speaker's name (R-8.2).

## 4 Now playing (`sp-playing-*`)

Opened by a tap on a card's track row. A `Page` with the compact `AppBar`: back and the
speakers' names in `title` on one line: one name, two names with a comma, from three on the
first and the count ("Soundbar and 2 more"); what still does not fit ends with an ellipsis.
Under it:

1. The cover, a square with `space-12` at each side, `radius-sm`, `hairline` edge. Without a
   cover the same square in `fill` with the icon `wave`, as on the card, so the view is built
   the same for every speaker.
2. `space-6` lower the title in `headline` and the artist in `body` `text-secondary`, each
   on one line. No dot here: the state is in the bar and the button.
3. Progress (R-14.4): a bar `size-track` high in `track`, the part played in `sound` while
   it plays and in `text-tertiary` while paused; under it, `space-2` lower, the place and
   the length in `caption`. It is a reading, not a slider (the spec has no seeking), which
   is why it is not in the slider's ink.
4. The transport, centred, gap `space-6`. Play and pause is `size-control` as everywhere
   (section 9.11).
5. `Row` "Shuffle" with a `Switch` (R-14.5).
6. "Repeat" as `ControlLabel` over a `Segmented` "Off", "All", "One" (R-14.6).
7. `LabeledSlider` "Volume" or "Group volume", as on the card.

Each part is there only when the speaker supports it (R-14.7); what is left moves up.

| Board | State | Scenario |
|---|---|---|
| `sp-playing-content` | a group, everything supported | R-14.1, R-14.2, R-14.4 to R-14.6 |
| `sp-playing-plain` | a stream on a speaker with none of it: the stand-in for the cover, no progress, no previous and next, no shuffle, no repeat | R-14.7 |

Not connected, the view follows the card: banner, dot and controls stepped back. Not drawn.

## 5 Tablet (`sp-*-tablet`), width 840 and more

One column of `content-max`, centred, as the foundation says for a page.

| Board | What |
|---|---|
| `sp-list-content-tablet` | the cards in the column |
| `sp-group-changed-tablet` | "All speakers" as `Sheet narrow`, centred on the column, `nav={false}` |
| `sp-playing-content-tablet` | the cover takes 40% of the column and the title and artist stand beside it, on its bottom line; the rest as on a phone |

## 6 Interactions

- Menu > Speakers opens the page (R-1.1). Title, artist, state, volume and grouping follow
  Home Assistant while the page is open, also changes made elsewhere (R-3.1, R-3.2).
- Play asks Home Assistant to play, the pause button to pause (R-4.1, R-4.2); previous and
  next skip (R-14.1, R-14.2). The card changes at once, then shows what Home Assistant
  reports (R-7.1, R-7.2). On a failure it goes back and the snackbar names the speaker (R-8).
- A volume follows the finger; Home Assistant gets the value when the finger lifts, and not
  before (R-17.1, R-17.2). On a group every speaker moves by the same amount, so their
  differences stay (R-13.1); a speaker that reaches 0% or 100% stops there.
- "Group" opens "All speakers" for that card. A slider there sets that speaker only, at
  once, without "Apply" (R-12.4). "Apply" closes the sheet; the cards regroup at once and then
  follow Home Assistant (R-6.1 to R-6.3, R-12.2, R-12.3). The close button, back or a tap on
  the scrim closes it without regrouping; volumes set meanwhile stay.
- A tap on the track row opens now playing; shuffle and repeat act at once (R-14.5, R-14.6).
- Not connected: every control of the page is disabled, "Group" too (R-9.2); on reconnecting
  the banner leaves and they are enabled again (R-9.3).
- "Devices and model" on the empty page opens Settings > Devices and model (R-15.2).

## 7 Motion

- Pages come and go like every page of the app. The sheet and the scrim: `dur-panel`.
- Play and pause, the dot, the check, the switch, `stale`: `dur-state`.
- Regrouping: the cards cross-fade to the new set in `dur-state`; a card that keeps its
  first speaker keeps its place.
- A track change: title, artist and cover cross-fade in `dur-state`. The progress bar moves
  with the track, linear; nothing else moves on its own.
- A failed command: the control goes back in `dur-state`; the snackbar comes in `dur-state`.
- Reduced motion: cross-fades only; the progress bar still moves.

## 8 Local compositions and gaps

Local in `speakers.jsx`: `Cover` (a stand-in drawn in code; in the app the picture Home
Assistant delivers, cut square), `Transport`, `SpeakerCard`, `CheckMark`, `GroupSheet`, `Playing`.

Shared changes asked for (not made: the shared files were not edited in this pass):

| Change | Why |
|---|---|
| `Transport` on `TH`, used by `SpeakerPanel` | the panel of device-control builds the same three buttons (rule of two) |
| a card on a page as a shared part (`surface`, `hairline`, `radius-md`, content on the gutter) | the foundation names "cards on a page" for `radius-md` but has no component; the first second user moves it |
| `Sheet` with a largest height, a fixed head and foot and a list that scrolls between them | section 3's rule is drawn here with a cut list; every tall sheet needs it |
| `Row trailing` for "several of these" (a box with the check) | `CheckMark` is local; the shared marks are round and mean "one of these". The box uses `radius-xs` on `size-icon`; a smaller radius token may be wanted |
| `IconButton` in a second size (`size-tile`) | review finding 9: the main control of now playing is no larger than the others |
| `WORDS.groupHelp` in `SpeakerPanel` ("Change the group under Speakers in the menu") | still true; the button there could open "All speakers" directly |
| the list-and-detail panes of `rooms.jsx` (`Panes`) on `TH` | Speakers beside now playing on a tablet would use them; without them the tablet keeps one column |

## 9 Decisions and open points

1. The spec asks for cards (R-11); the foundation puts rows directly on the page. Cards are
   used here because the card is the information: one card is one thing that plays.
2. Spec against the foundation: R-9 says "greyed". Drawn as the foundation's `stale`: the
   words stay readable, dots, covers and controls step back.
3. Shuffle and repeat are words with a `Switch` and a `Segmented`, not two icons: the app
   has no colour for "on", and an icon that is only darker when on is hard to read.
4. For the owner: the volume of a group shows the mean of its speakers; each speaker's own
   volume stands in its line.
5. For the owner: an unreachable speaker keeps a disabled volume at nothing (as the lamp's
   panel does) instead of losing the control.
6. For the owner: on a tablet the page is one centred column; the list beside now playing
   would need the shared panes (section 8).
7. A card is led by the speaker, not by the track: the page is about speakers, and the
   lines are the same words as a speaker's row in the room panel.
8. Spec gap: what "Group" does on a card whose speaker is the only one in the home. Drawn:
   nothing special; the sheet opens with one row.
9. Added copy, not in the spec: "Group", "Group volume", "Checked speakers play together",
   the body of the empty page, "not in the model yet" in a line, the three failure messages,
   "Shuffle", "Repeat", "Off", "All", "One".
10. Not drawn: loading (there is none), now playing while not connected, the sheet with an
    unreachable speaker or a second group, picking what to play (out of scope, OQ-9).
11. Review finding 9 stays: play and pause on now playing is not larger than on a card,
    because the shared `IconButton` has one size and the shared files were not edited
    (section 8).

## 10 Raw values

Sample covers (media data, not design values): the picture comes from Home Assistant.

| Value | File | What |
|---|---|---|
| `#2B3A55` | `speakers.jsx` | cover of "Paper Lanterns", field |
| `#FFD9A8` | `speakers.jsx` | cover of "Paper Lanterns", shape |
| `#FF9A6B` | `speakers.jsx` | cover of "Paper Lanterns", shape |
| `#C9D6CF` | `speakers.jsx` | cover of "Slow Harbour", field |
| `#35524C` | `speakers.jsx` | cover of "Slow Harbour", shape |
