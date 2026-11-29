Verdict: pass

Unit `quick-actions`, round 2, 2026-11-29 (replaces round 1, which had 10 findings). All 21 boards rendered in light and dark (scale 2) and looked at. `check.py`: no finding in this section. All ten findings of round 1 are closed; no new finding. No gradient, glow, emoji, uppercase label, pill, hype copy or literal outside spec section 9; one chrome, the house stays the rich element, ink is left to "on" and to the mic.

Round-1 findings, checked against the renders:

1. `quick-actions/qa-room-pulled-night`, `qa-room-switched-night-tablet`, every switched board. Closed. Switched is `fill-pressed` with an inset edge of `border` in `hairline-strong`, words in `text`, the icon `undo`. The pressed tile over four ink switches no longer says the opposite of them, in both themes. It is also clearly not the disabled tile (`text-tertiary`, no edge).
2. `quick-actions/qa-room-rest`, `-night`, `qa-room-switched`, `qa-room-hall-night`, `qa-room-lowest`, `qa-room-offline-night`. Closed. The sheet at rest holds one row of tiles and one whole device row with its hairline (202 of 212); the room panel reads as the place of the devices again.
3. `quick-actions/qa-home-failed-night`. Closed. Tile "All radiators off", message "Couldn't switch off 2 radiators"; the table in spec section 2 has the message per wording, and the "reads as what is the case" sentence is gone.
4. `HOME`, `ROOM_LIST`, `ROOMS`. Closed. Living room 4, Bedroom 1, Hall 1, the house 6; speakers 2 + 1 = 3. The same on `qa-home-switched-night-tablet`, `qa-room-rest-night` and `qa-room-pulled-night`.
5. `quick-actions/qa-home-rest-tablet`, `qa-home-switched-night-tablet`. Closed. "Pause speakers" at home level: four tiles, one line each. The price (the tile no longer tells house from room by its words) is decision 10.3 for the owner.
6. `quick-actions/qa-home-lowest`, `qa-home-mixed-night`. Closed. "All radiators / to lowest" is balanced; "Turn radiators / down" stays, as round 1 allowed; the rule is in spec section 1.
7. `quick-actions/qa-room-failed-night`. Closed. Pulled up: "Soundbar, Paused" and "Kitchen speaker, Playing, 20%" under the switched tile and the message; the line says "1 speaker playing".
8. `quick-actions/qa-home-all-night`. Closed. Drawn; four switched tiles are as quiet as the sheet at rest, the mic stays the only ink. The id differs from the one proposed because of the id rule of `check.py`; fine.
9. `quick-actions/qa-room-hall-night`. Closed. "Robot to dock", "robot cleaning", "the robot" in the messages; "Robot vacuum" only as the device's name.
10. `quick-actions/qa-home-switched`, `qa-room-switched`. Closed. The titles say "nothing was on"; `qa-home-switched-night` is the reference for R-9.1 and R-12.1 in spec section 3.

Not findings, for the owner at the gallery:

- `qa-home-all-night`: a switched tile gives up its device icon for `undo`, so four switched tiles carry four equal arrows and differ by their words only. It reads, and it is the quiet look round 1 asked for; the owner should see it once and agree.
- `qa-room-rest-night`: the line says "2 speakers playing" while "Pause speakers" is the third tile and comes only on pull (spec section 4, decision 10.2). The price of keeping a device row at rest.
- `qa-home-all-night`: "Lights off" stands under the lit night render (decision 10.6): a limit of the two committed renders, not of the design.
- Still open in the shared files and listed in spec section 8, none of them blocks these boards: the two-line label inside `ActionTile` (the boards pass a wrapping node), a tile that is switched and disabled at once (not drawn), the unused `ActionTile active`, and the older sample tile words and room sheets on `hv-*`, `ly-*`, `hc-*`, `dl-*`, `dc-room-rest*`.
- As in round 1: the empty cell beside an odd last tile, "Radiators off" for one radiator, no colour on a tile, no button in the snackbar, the camera stand-ins of `VIEW`, label weight 500 (the `label` token).
