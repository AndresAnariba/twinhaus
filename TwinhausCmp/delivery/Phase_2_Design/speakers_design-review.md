Verdict: pass

Unit `speakers`, round 2, 2026-11-29. All 15 boards rendered again in light and dark and looked at. `check.py` reports nothing for `speakers.jsx` or its spec (its 23 findings are in another section drawn at the same time). Ten of the eleven findings of round 1 are fixed; one stays as a shared item. Nothing below is a reason for `fix`.

Fixed, seen in the renders:
- 1 `sp-group-*`: the sheet has a largest height, the list scrolls between a fixed head and a fixed "Apply" on a hairline; the notice of `sp-group-failed` stands in the scrim, clear of the back button and the headline; the tablet sheet ends inside the screen with `space-4` under "Apply".
- 2 `sp-group-*`: a slider sits under its own speaker, `space-4` to the next one.
- 3 `sp-group-*`: a box mark for "several" (local `CheckMark`), no longer the round `choice` disc.
- 4 `sp-playing-plain`: the cover's `fill` and `wave` stand-in is kept; both now-playing boards have the same build.
- 5 `sp-playing-content`, `-tablet`: the played part is `sound` (`text-tertiary` when paused); it no longer reads as a second slider.
- 6 list boards: "Group" in `text-secondary`; the names lead.
- 7 list boards: `space-3` over the volume label.
- 8 now-playing boards: the dot before the artist is gone.
- 10 list boards: the gesture bar no longer crosses a line of text.
- 11 spec section 4: the title rule ("Soundbar and 2 more", then an ellipsis).

Open, for the next shared pass (spec section 8 and 9.11), not for this unit:
1. `speakers/sp-playing-content`, round 1 finding 9. Play and pause is `size-control`, no larger than on a card: the shared `IconButton` has one size. Fix there: a second size at `size-tile`.
2. `speakers/sp-group-*`. `CheckMark` is local, and `radius-xs` on a `size-icon` box is a third of its side, rounder than the rest of the scale's ratio. Fix there: `Row trailing` for "several", with a radius the tokens settle.
3. `speakers/sp-group-*`. The largest height of a sheet is drawn here with a cut list. Fix there: `Sheet` with a fixed head and foot and a scrolling middle.

Notes for the owner's look at the gallery, no action asked:
- `speakers/sp-playing-plain`: the `wave` icon at `size-icon` is small in the large stand-in; it reads as "no cover", and is quiet, but the square is nearly empty.
- `speakers/sp-list-failed`: the snackbar covers the volume row of the third card; a snackbar covers something wherever it stands.
