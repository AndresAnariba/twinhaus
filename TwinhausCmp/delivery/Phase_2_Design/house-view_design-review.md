Verdict: pass

Unit: house-view, round 2 (2026-11-29), replaces round 1. All 24 `hv-*` boards rendered again in light and dark (48 renders, scale 1); `check.py` passes. Looked at again: every board a round-1 finding named (room, device, `hv-loading-reveal`, `hv-error-shown-tablet`), 14 renders; the home, loading-plan, error-phone and menu boards have no change in their source and were judged in round 1. `harness/verify.conf` does not exist (only `verify.conf.example`); the render command of the dispatch was used. This file is a record, not an approval: the owner approves by looking at the gallery.

Round 1 had 11 findings. 9 are fixed, 2 stay with a written reason, and both reasons hold. Nothing blocks; three points go to the owner with the gallery.

For the owner, the most important first:

1. Spec section 1 and decision 11.5 (round-1 finding 5), `hv-room-*`, `hv-device-*`: the reset button now shows at room and device level only while the camera was moved by hand, as at home level. The two neighbours with one result are gone and a level at rest has one drawn way out (close). But this narrows the approved requirement: R-7 says the app offers a reset-camera button that goes "Back to home", and R-7.2 and R-7.3 do not make it depend on a moved camera. The designer marks it "for the owner to confirm"; it is a decision about behaviour, not about looks, and only the owner can take it. If the owner wants the button always there at room and device level, the round-1 finding returns on the wide layout.
2. `house-view/hv-home-zoomed` is the only board that draws the reset button, and it claims R-7.2 and R-7.3. No board shows it at room or device level, on the wide layout, where it stands 8dp from the panel on the line of the close button. Not a defect of a drawn board; if decision 11.5 is confirmed, one board `hv-room-moved-tablet` would give the visual check a reference for that state.
3. `house-view/hv-room-rest`, `-night`, `hv-room-portrait-tablet`: the third row is now cut by the edge, as asked, and the system's navigation handle lies in that row, 36dp right of "Uplight". A longer device name runs under the handle. It is the system's bar over edge-to-edge content and reads as that; worth one look on the phone.

Round-1 findings, state:

1. `hv-device-rest-tablet`, empty full-height panel: fixed (`SidePanel fit`; the change of height between levels is in section 8).
2. Panel at rest ends cleanly: fixed on `hv-room-rest`, `-night`, `hv-room-portrait-tablet` (third row cut). Kept on `hv-room-landscape` with a reason (section 3): at 412 high four rows end 2dp above the edge, and the divider under the last row says the list goes on. The reason holds: it is this height's coincidence, and the rule "a list that ends has no divider under its last row" is written down.
3. A ready house waits for the drawing: fixed in section 6 (step 4 starts the moment `ready` comes; the longest addition is written: `dur-panel` during step 1, `dur-camera` after it, nothing within step 0).
4. `hv-loading-reveal` borrowed `opacity-stale`: fixed (lines in `on-canvas-secondary`, no lit room, model at a raw 0.5 listed in section 10 with its reason).
5. Reset beside close: changed by a decision, see point 1 above.
6. `hv-device-rest`, "Off" twice: fixed (no value on a disabled slider; said in section 4).
7. `hv-error-shown-tablet`, widow: fixed (one line, `panel-width` to `content-max`).
8. Room boards do not say which room is open: fixed as far as a crop can (`VIEW.room` moved; the living room fills the free area, the bed is cut by the corner; section 3 says the viewer sets the room apart).
9. `hv-room-portrait-tablet`, three right edges: fixed (the sheet is `content-max` plus twice `space-6`, centred, mic on its edge, ground beside it).
10. Status bar on the model at device level: fixed in the spec (section 1: the ink follows the house, the fallback is the viewer's top padding).
11. Radiator target in `type-title` 500: kept with a reason (open point 11.8, for `heating` and `device-control`). The reason holds: it is the foundation's token and their content.

Checked, no finding: no gradients, glows, capital labels, emoji, pills or badges; one icon set at one stroke; spacing on the 4 scale; sentence case, no trailing periods, no exclamation marks; touch targets of 48dp or more; the only colour is the state of the home; the error snackbar follows the house in all four combinations; the weather stands on the ground and leaves when the model comes under it; raw values are listed in section 10.

Template check: passes, and best in the loading animation: the plan of the user's own home drawn in ink where the model will stand, then replaced by it, cannot belong to another app and needs no asset. The mixed combinations (white sheet under the night house) wait for the owner's choice in the foundation (11.6) and were not judged here.
