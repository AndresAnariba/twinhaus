Verdict: fix

Round 3 (2026-11-29, after the shared pass) is the current verdict; its section is at the end. Round 2, kept below as the record, was `pass`.

Unit: foundation, round 2 (2026-11-29), replaces round 1. All 25 boards rendered again in light and dark (50 renders) and looked at; `check.py` and `check.py --contrast` pass. This file is a record, not an approval: the owner approves by looking at the gallery.

Round 1 findings, as seen in the new renders:

1. Stale text contrast (`cp-device-states`, `ly-home-offline-night`): fixed. Name, summary and the text on the ground stay at full contrast; icon, dot and control step back.
2. Stale and disabled look the same: fixed. A stale row keeps readable text, a disabled row is dimmed as a whole.
3. Banner collision (`ly-home-offline-night`): fixed. The banner has its own line under the floating buttons and may wrap; spec section 9 covers 360 wide.
4. Every banner equally loud (`cp-feedback-kinds`): fixed. Reconnecting and offline are quiet card; retry and login are ink.
5. Panel outweighs the house in the mixed combinations: open for the owner, as intended. `ly-home-mixed-night-a` (panel follows the theme) and `-b` (panel follows the house) are drawn; spec section 11.6 states the choice and what changes after it.
6. Mic off and disabled (`cp-floating-states`, `-night`): fixed. Off is a piece of card, disabled is the dimmed idle disc; they differ in all four combinations.
7. Warmth track without an end in the light theme (`cp-sliders-states`, `cp-picker-modes`): fixed with a `hairline` edge.
8. Type roles contradict each other (`fd-type-scale`, `tokens.css`, spec section 4): fixed; one wording, samples from real use.
9. Seam in the disabled action tile (`cp-buttons-states`): fixed; one flat `fill`, icon and label `text-tertiary`.
10. Loading button changes width (`cp-buttons-states`): fixed; the width stays, the spinner takes the label's place.
11. `heat`, `caution`, `danger` too close in the light theme (`fd-color-roles`): fixed; orange, olive and crimson are apart at dot size and pass 4.5:1.
12. Mixed icon logic in the tiles (`ly-home-*`): fixed; "Pause speakers" carries `speaker`.
13. Banner pill against the radius rule (`cp-feedback-kinds`): fixed; `radius-sm`, and the rule now says nothing that holds text is a pill.

Notes that do not block (for the designer along the way, and for the owner):

- `components/cp-device-states` (stale card): contrast. The radiator's value "21.5°" is treated as a control and goes `opacity-disabled`, but it is a last known value like the summary. Keep a trailing value at `text-secondary` at full opacity when stale; only switches and buttons step back.
- `layouts/ly-home-mixed-night-a`, `-b`: the choice is drawn on the phone only. The difference is largest on the tablet, where the panel is 400 wide and full height; `ly-home-rest-night-tablet` light shows variant a, its dark render looks like variant b. The owner should look at those two beside the phone boards before choosing. After the choice the other board is deleted (one version of every screen).
- Spec section 5, radius line: "`md` 20 (dialogs, cards, banner, snackbar use `sm`)" reads as if banner and snackbar were `md`. Reword so `sm` lists banner and snackbar.

Checked, no finding: no gradients as decoration, no glows, no capital labels, no emoji, one icon set at one stroke, spacing on the 4 scale, sentence case, tabular figures, left-aligned empty states, three weights with hierarchy from size and colour. The warm paper ground is the example home's own ground (spec section 11.3). Template check: passes; the light dot, the ground that follows the house and the words-only menu belong to this app.

## Round 3 (2026-11-29, after the shared pass)

Verdict: fix

Seen: all 28 foundation boards in light and dark (56 renders), and 23 boards of ha-connection, house-view, settings, device-linking, device-control and rooms as a spot check. `check.py` and `check.py --contrast` pass. Four findings, all small; the look of the shared pass itself holds.

Findings, the most important first:

1. `foundations/fd-type-scale`, `tokens.css` lines 49 and 51: type roles contradict the spec again (round 1, finding 8). The board and the token comments still say `title` is for "a value in a row" and `label` for "slider labels"; spec section 4 now says a value in a row is `body` and the name of a control is `caption` (`ControlLabel`), and the components draw it that way. Fix: one wording in the three places: `title` = dialog and state titles, the name of a scrolled page; `body` adds a value in a row; `label` = buttons, tiles, banner, the value of a slider; `caption` adds the name of a control.
2. `components/cp-frame-zoomed` (also `dc-room-rest-night`, `dc-room-offline-night`, `hv-room-rest`, `hv-room-portrait-tablet`): collision. At `sheet-peek` the sheet cuts its third row in half and the navigation handle runs through the row's title ("Ceiling light", "Kitchen spots"). This is the rest state the user sees most. Fix in `Sheet`: at rest the list ends on a whole row above the height of `board-nav` (two rows, or a peek that fits three), so nothing is cut under the handle; say the rule in spec section 9.
3. `SceneTile` (`components/cp-buttons-states`, seen on `rm-room-content`, `rm-room-content-tablet`): marks off the column. The name starts after as many dots as the scene has, so in the grid "Dinner" (2 dots) starts `space-4` left of "Evening" and "Read" (3 dots). The specimen shows only three dots, so the board does not show it. Fix: the dots stand in a box of a fixed width (the largest count drawn), the name starts at one x on every tile; add a two-dot tile to the specimen.
4. `components/cp-panels-states`: uneven padding in sibling cards. Under the last element the speaker panel has about `space-3` (the caption "Change the group ..." sits on the edge), the lamp and radiator panels about `space-4`, the vacuum panel `space-6`. Fix: one bottom padding, `space-6` like the gutter, in all four panels.

Notes that do not block:

- `components/cp-sliders-states` (disabled): the name goes `text-tertiary` but the value "30%" keeps its full ink, so the disabled slider reads half live. Take the value to `text-tertiary` too, and say it in the `ControlLabel` row of section 8.
- `components/cp-panels-states` (VacuumPanel): "Pick rooms", "Stop", "Dock" are three equal actions in three widths. Equal columns with `space-2` between them, or say in `05-device-control-spec.md` why the first is wider.
- `components/cp-device-states` (stale card, light theme): the neutral white dot at `opacity-disabled` nearly disappears on `surface`, and is hard to tell from the off dot. The words carry the state, so it does not block; keeping the `hairline-strong` edge of a stale lit dot at full opacity would hold it.
- `foundations/fd-color-roles`: `outline` and the new `canvas-veil` have no specimen; `canvas-veil` is only seen at work on `cp-frame-zoomed`.
- Spec 11.9 stays open as written: `layouts.jsx` builds the home level without `HouseScreen`; the renders are the same as round 2.

Checked, no finding: the flat disabled primary and danger buttons (`cp-buttons-states`, `rm-rename-content`, `hc-setup-empty`, `hc-switch-ask`, `dc-vacuum-pick-night`) read as disabled on `page` and on `surface` in both themes; the ring of the applied `SceneTile` against the inverse `ActionTile`; the flat off dot against a lit white on paper; `Row` selected, `Reason`, `Page trailing`; the round check and choice; the dialog with one button and the waiting dialog; `previous` and `next` in the set's stroke; the veil behind the status bar by day and at night (the only gradient over the model, quiet, the clock reads); the notice centred on the mic (`hv-error-shown`, `dc-lamp-failed`, `hc-command-failed-night`); the radiator's target in `body`. No regressions seen in the spot-checked feature boards beyond findings 2 and 3. Template check: still passes.
