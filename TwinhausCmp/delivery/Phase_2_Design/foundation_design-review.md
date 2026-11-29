Verdict: pass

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
