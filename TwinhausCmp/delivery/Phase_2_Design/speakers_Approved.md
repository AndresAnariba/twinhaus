# Design: speakers
Boards: claude-design/design/speakers.jsx (15 boards, `sp-*`)   Visual spec: claude-design/design/08-speakers-spec.md
Brief: claude-design/design/speakers-brief.md   Design review: speakers_design-review.md (round 2, Verdict: pass)
Visual check config: delivery/Phase_2_Design/speakers.visual.json

Names: components and tokens are named as in `_system_Approved.md` (design names, every one
"new" / "missing", "none yet" in code). The code names of the theme tokens and the `App*`
composables are chosen in the foundation plan (phase 3); this file uses no code name of its own.
`_inventory.md` does not exist: `scripts/ds-inventory.sh` stops ("design system directory not
found: core/designsystem/src/commonMain"). Units: 1 board px = 1 dp, type in sp.
Rendered and looked at: all 15 boards, light and dark, scale 1 (30 renders).

## Mapping summary
- Reused components (base, `_system_Approved.md`): Page (AppBar, compact AppBar, Banner kind
  offline via `banner`, Scrim via `over`), Row (`pad` space-4, `mark`, `leading`, `trailing`,
  states default and stale), Text, Button (quiet control-sm tone text-secondary; primary full,
  disabled flat; secondary in StateBlock), IconButton (plain, fill; disabled), LightDot (tone
  sound, off), LabeledSlider (default, pressed, disabled), Slider, ControlLabel, Switch,
  Segmented, StateBlock (empty), Snackbar (over page), Sheet (`peek={false}`, `handle={false}`,
  `narrow` on tablet, `notice`), PanelHead (title, summary, trailing), Icon (previous, play,
  pause, next, wave, check, close, back, offline).
- New components (feature-local, made of base parts; stay in `feature:speakers`, spec section 8):
  - SpeakerCover: the cover Home Assistant delivers, cut square; small `size-control` 48 with
    `radius-xs`, large square with `radius-sm`; `hairline` edge `border` 1; without a cover `fill`
    with Icon `wave` in `text-tertiary` (`size-icon`). Card, Now playing. (Board name: Cover.)
  - SpeakerTransport: previous, play or pause (IconButton fill), next; gap `space-1` on a card,
    `space-6` on now playing; previous and next only when supported. (Board name: Transport.)
  - SpeakerCard: section "Speaker card" below. Speakers list.
  - GroupCheck: a box `size-icon` 24, `radius-xs`; unchecked `border` 1 `outline`; checked
    `inverse` with Icon check `size-icon-sm` 20 in `text-on-inverse`. All speakers. (Board name: CheckMark.)
  - GroupSheet: All speakers sheet. NowPlaying: the now-playing body. (Board names: GroupSheet, Playing.)
- Missing tokens: none beyond the system mapping (all tokens are "missing" there until phase 3).
- Raw values kept literal: sample cover colours `#2B3A55`, `#FFD9A8`, `#FF9A6B`, `#C9D6CF`,
  `#35524C` (media data on the boards only, spec section 10); the app shows the picture from
  Home Assistant and never draws these.
- Width of the tablet cover: 40% of the column (spec section 5; a proportion, not a token).

## Page frame (every screen of this feature)
As in `settings_Approved.md`, "Page frame": `page` background, AppBar with back (IconButton plain
`size-control` 48) and the title in `type-headline`; compact AppBar (title `type-title` beside
back) when scrolled and on Now playing. Tablet: one column `content-max` 560, centred, no
navigation handle. System bars are the system's (edge to edge, insets applied). No house, no 3D view.

## Speaker card (SpeakerCard, used on every Speakers board)
- Box: `surface`, `border` 1 `hairline`, `radius-md` 20, no shadow, padding bottom `space-2`.
  Cards stand `space-2` inside the page edges, `space-2` apart.
- One Row per member speaker (`pad` space-4, no divider): title name `type-body`; mark LightDot
  (`sound` when playing, else off); subtitle `type-caption` `text-secondary`: state, room, in a
  group the speaker's own volume ("Playing, Living room, 30%"), "not in the model yet" last.
  First row trailing: Button quiet `control-sm` 36 "Group", tone `text-secondary`, pulled out
  by `space-4` so the label ends on the card's inner edge.
- Track Row (only with a track and not unreachable): leading SpeakerCover small, title
  `type-body`, artist `type-caption`, both one line with ellipsis; trailing SpeakerTransport
  (flush: pulled out by `space-3` when previous and next show).
- Volume: padding `space-3` `space-4` 0; LabeledSlider: ControlLabel "Volume" / "Group volume"
  (`type-caption` `text-secondary`), value `type-label` `text-secondary` in percent (group: the
  mean of its speakers); Slider `size-touch` 48 high, track `size-track` 4 in `track`, filled
  part `inverse`, thumb `size-thumb` 28 in `knob`.
- States: stale (not connected) and unreachable: rows `stale`, Group, transport and slider
  `disabled` (`opacity-disabled` 0.38); unreachable: no track row, slider at 0, no value, label
  `text-tertiary`.

## Screens

### Speakers
Board: speakers/sp-list-content, -scrolled, -volume, -unreachable, -offline, -failed, -empty, sp-list-content-tablet (light, dark)
Spec: R-1.1, R-2.1 to R-2.6, R-5.1, R-8.1 to R-8.3, R-9.1, R-9.2, R-10.1, R-10.2, R-11.1 to R-11.3, R-13.1, R-14.3, R-14.7, R-15.1, R-15.2, R-16.1 to R-16.3, R-17.1
Size: 412x915 dp (phone), 1280x800 dp (tablet), render scale 2
Layout (stateless SpeakersContent):
- Page (title "Speakers"; banner offline when not connected; compact AppBar once scrolled)
  - Column, padding 0 `space-2`, gap `space-2`: one SpeakerCard per card (grouped speakers share
    one), ordered by room (Rooms order, by name), then by speaker name; a group stands where its
    first speaker stands (R-11.3). Every Home Assistant speaker is listed (R-10.1).
  - End of the page: `space-4` free above the navigation bar (`sp-list-scrolled`).
States:
- loading: none (the states come with the connection; spec section 1).
- content (`-content`, `-scrolled`): paused, a group of two playing, a stream without previous,
  next and cover, "Nothing playing" (no track row), "not in the model yet".
- volume (`-volume`): the group's slider `pressed`; value, mean and each member's line follow the
  finger (25% to 35%; 30% to 40%, 20% to 30%) (R-13.1, R-17.1).
- unreachable (`-unreachable`): that card stale, "Unreachable", no track, slider disabled at 0
  without value; the other cards usable (R-16).
- offline (`-offline`): Banner offline (quiet, `surface`, `shadow-1`) at the end of the AppBar
  row; every card stale with its last known state; all controls disabled, "Group" too (R-9).
- error (`-failed`): the card back to the state from before; Snackbar (`inverse`, `radius-sm`,
  `shadow-2`, min height `size-control`, padding `space-3` `space-4`, `type-body`
  `text-on-inverse`) "Couldn't pause Soundbar", `space-4` from the sides and above the
  navigation bar (R-8).
- empty (`-empty`): StateBlock (padding `space-6`, gap `space-2`): title `type-title` "No
  speakers yet", body `type-body` `text-secondary` "Home Assistant has no speakers. One you add
  there shows up here.", Button secondary "Devices and model" `space-4` lower (R-15.2).
- tablet: the cards in the centred column.
Interactions:
- tap play / pause -> PlayPause(card) (R-4.1, R-4.2); previous / next -> Skip(card, direction) (R-14.1, R-14.2); optimistic, then Home Assistant (R-7.1, R-7.2); failure reverts and shows the snackbar (R-8.1 to R-8.3)
- drag volume -> the page follows at once; on release SetVolume(card, value) (R-5.1, R-17.1, R-17.2); a group moves all members by the same amount, each stops at 0% or 100% (R-13.1)
- tap Group -> open All speakers for that card (R-12.1)
- tap the track row -> navigate to Now playing (R-14)
- tap Devices and model -> graph lambda onOpenDevicesAndModel (R-15.2); back -> onBack
- state, title, volume and grouping follow Home Assistant while open (R-3.1, R-3.2); on reconnect the banner leaves, controls enable (R-9.3)
Motion: pages like every page; play/pause, dot, `stale` in `dur-state` with `ease`; regrouping cross-fades the cards in `dur-state` (a card that keeps its first speaker keeps its place); track change cross-fades title, artist, cover in `dur-state`; a failed control goes back in `dur-state`, snackbar in `dur-state`. Reduced motion: cross-fades only.

### All speakers (sheet)
Board: speakers/sp-group-content, -changed, -failed, sp-group-changed-tablet (light, dark)
Spec: R-6.1, R-6.2, R-8.3, R-12.1 to R-12.4
Layout (stateless GroupSheet over SpeakersContent):
- Scrim (`scrim`) over the page; Sheet without handle and without peek (phone: full width, nav
  inset; tablet: `narrow`, centred on the column, `space-4` under Apply)
  - PanelHead: title "All speakers", summary "Checked speakers play together", trailing IconButton fill close
  - Scrolling list (every speaker in page order): per speaker a block, `space-4` apart:
    Row (title name, subtitle room, trailing GroupCheck, no divider); under it, `space-2` closer
    (margin top minus `space-2`), padding 0 `space-6`, gap `space-2`: Slider (flex) and the value
    `type-label` `text-secondary`, right-aligned in a box `size-control-sm` 36 wide
  - Foot, fixed: `border` 1 `hairline` on top, padding `space-4` `space-6` `space-2` (tablet `space-4`
    below): Button primary full "Apply"
- Largest height: the window less the page head (status bar, AppBar, headline) and one notice line
  (`size-control` with `space-4` above and below); head and foot stay, the list scrolls between.
  Boards show three speakers and the top of the fourth.
States:
- content (`-content`): checks as the card's group; Apply disabled (flat: `fill`, label `text-tertiary`).
- changed (`-changed`): checks differ: Apply enabled in `inverse` (R-12.2, R-12.3).
- error (`-failed`): the slider back to its value; Snackbar "Couldn't set the volume of Kitchen
  speaker" in the scrim, on the sheet's top edge (Sheet `notice`) (R-8.3, R-12.4).
- not drawn (spec section 3): an unreachable speaker as Row `disabled` with "Unreachable" for the
  room and its slider disabled; a speaker in another group with "plays with" and the names; the
  last check cannot be removed. A failed grouping: sheet already closed, page Snackbar "Couldn't group" + name (R-8.2).
Interactions:
- tap a check -> ToggleGroupMember(speaker) (R-12.2)
- drag a slider -> that speaker only, sent on release, no Apply (R-12.4, R-17)
- tap Apply -> ApplyGrouping(checked): sheet closes, cards regroup at once, then follow Home Assistant (R-6.1 to R-6.3, R-12.3)
- close, back or scrim tap -> dismiss without regrouping; volumes set meanwhile stay
Motion: sheet and scrim in `dur-panel` with `ease`; check in `dur-state`; snackbar in `dur-state`. Reduced motion: cross-fade.

### Now playing
Board: speakers/sp-playing-content, sp-playing-plain, sp-playing-content-tablet (light, dark)
Spec: R-14.1, R-14.2, R-14.4 to R-14.7
Layout (stateless NowPlayingContent):
- Page with compact AppBar: back and the speakers' names in `type-title` on one line: one name;
  two with a comma; from three "Soundbar and 2 more"; then an ellipsis
  - Phone: SpeakerCover large, padding `space-2` `space-12` `space-6` (square); then padding 0
    `space-6`: title `type-headline`, artist `type-body` `text-secondary`, one line each, ellipsis
  - Tablet: a row, padding `space-2` `space-6` 0, gap `space-6`, bottom-aligned: cover 40% of the
    column, title and artist beside it on its bottom line
  - Progress (R-14.4), padding `space-6` `space-6` 0: bar `size-track` 4, `radius-full`, `track`,
    played part `sound` while playing / `text-tertiary` while paused; `space-2` lower the place and
    length in `type-caption` `text-secondary` at both ends. A reading, not a slider (no seeking).
  - SpeakerTransport wide (gap `space-6`, centred), padding `space-6` 0 `space-4`
  - Row "Shuffle" with Switch (R-14.5)
  - padding `space-2` `space-6` `space-6`: ControlLabel "Repeat", `space-2` lower Segmented "Off", "All", "One" (R-14.6)
  - padding 0 `space-6`: LabeledSlider "Volume" or "Group volume" (mean)
States:
- content (`-content`): a group, everything supported.
- plain (`-plain`): a stream: the cover stand-in (`fill` + `wave`), no progress, no previous and
  next, no shuffle, no repeat; what is left moves up (R-14.7).
- not drawn: not connected follows the card (banner, stale, controls disabled) (spec section 4).
Interactions:
- play / pause, previous / next as on the card (R-14.1, R-14.2); shuffle -> SetShuffle(on), repeat -> SetRepeat(mode), at once (R-14.5, R-14.6)
- volume as on the card (R-5, R-13, R-17); back -> onBack
Motion: the progress bar moves with the track, linear; a track change cross-fades title, artist and cover in `dur-state`; switch and segment in `dur-state`. Reduced motion: cross-fades only; the progress bar still moves.

## Variants
Masks in px at scale 2. Status bar: phone [0, 0, 824, 64], tablet [0, 0, 2560, 64]. Phone
navigation handle: [0, 1782, 824, 1830]. Covers are masked: the app shows the picture Home
Assistant delivers, the board a drawn stand-in; the empty-cover stand-in (`fill` + `wave`) is not
masked. `pixel` where every line is single and the data fixed; `look` for the empty page (the body
wraps). The fixtures use the boards' sample data (SPEAKERS, TRACKS, CARDS, CASE, GROUP).

| name | board | theme | state | check | masks (besides status, nav) |
|---|---|---|---|---|---|
| list-content / -dark | speakers/sp-list-content | light / dark | content | pixel | covers [48,454,148,558], [48,1034,148,1138] |
| list-scrolled / -dark | speakers/sp-list-scrolled | light / dark | content, end | pixel | cover [48,462,148,566] |
| list-volume / -dark | speakers/sp-list-volume | light / dark | pressed | pixel | as list-content |
| list-unreachable / -dark | speakers/sp-list-unreachable | light / dark | unreachable | pixel | cover [48,902,148,1006] |
| list-offline / -dark | speakers/sp-list-offline | light / dark | offline | pixel | as list-content |
| list-failed / -dark | speakers/sp-list-failed | light / dark | error | pixel | as list-content |
| list-empty / -dark | speakers/sp-list-empty | light / dark | empty | look | - |
| list-tablet / -dark | speakers/sp-list-content-tablet | light / dark | tablet | pixel | covers [768,454,868,558], [768,1034,868,1138]; no nav |
| group-content / -dark | speakers/sp-group-content | light / dark | sheet | pixel | cover under scrim [48,454,148,558] |
| group-changed / -dark | speakers/sp-group-changed | light / dark | sheet, changed | pixel | as group-content |
| group-failed / -dark | speakers/sp-group-failed | light / dark | sheet, error | pixel | cover above the snackbar [48,454,148,478] |
| group-tablet / -dark | speakers/sp-group-changed-tablet | light / dark | tablet sheet | pixel | no nav |
| playing-content / -dark | speakers/sp-playing-content | light / dark | content | pixel | cover [96,208,728,840] |
| playing-plain / -dark | speakers/sp-playing-plain | light / dark | plain | pixel | - |
| playing-tablet / -dark | speakers/sp-playing-content-tablet | light / dark | tablet | pixel | cover [766,206,1180,620]; no nav |

## Notes and open points (non-blocking)
- Shared changes the visual spec asks for (section 8), for the phase-3 plan, not made here:
  Transport on the shared set (used by SpeakerPanel of device-control too: rule of two), a page
  card part, Sheet with a largest height and a scrolling middle, Row trailing "several" (box
  check), IconButton at `size-tile` (review finding 9 stays: play/pause on Now playing is
  `size-control`), list-and-detail panes for tablet. Until then the parts above stay local.
- Spec decisions carried (spec section 9): cards, though the foundation puts rows on a page;
  R-9 "greyed" drawn as `stale` (words readable, dots, covers and controls stepped back).
- Spec gap (spec 9.8): "Group" on the only speaker of the home opens the sheet with one row.
- Added copy not in the spec (spec 9.9): "Group", "Group volume", "Checked speakers play
  together", the empty body, "not in the model yet", the three failure messages, "Shuffle",
  "Repeat", "Off", "All", "One".
- Mask boxes are measured on the renders at scale 1 and doubled, with a margin of 2 to 3 dp.
- Samples, not data: track names, artists, times, covers and volumes.
