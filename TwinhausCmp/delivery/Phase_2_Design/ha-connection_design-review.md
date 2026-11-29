Verdict: pass

Unit: ha-connection, round 2 (2026-11-29), replaces round 1. All 37 `hc-*` boards rendered again in light and dark (74 renders, scale 1) and looked at; `check.py` passes. This file is a record, not an approval: the owner approves by looking at the gallery.

Round 1 findings, as seen in the new renders:

1. Snackbar on the ground of the house (`hc-command-failed`, new `hc-command-failed-night`): fixed. `Snackbar over="canvas"` follows the house: ink on the paper ground in both themes, paper on the slate ground in both themes.
2. Choices without a mark (`hc-switch-ask`, `hc-switch-delete`): fixed. Each row ends in a ring; the chosen one carries the check.
3. Two spinners for one check (`hc-setup-checking`, `hc-address-checking`): fixed. Only the button turns; the field shows the address.
4. Mic behind the dialog (`hc-certificate-changed`): fixed. The mic is not drawn while the dialog is open.
5. Greyed model of a connected home (`hc-setup-switching`): fixed. The model is at full opacity; the setup of a first start stays greyed.
6. Two titles on the page (`hc-connection-*`): fixed. The status is `type-body` in `text`, the address `type-caption` in `text-secondary`; the headline is the only title.
7. "Not connected" twice (`hc-connection-offline`): fixed with 6. The banner is the one loud element, the status a quiet line.
8. Handle on a sheet that cannot be dragged (`hc-setup-*`, `hc-token-*`): fixed with `Sheet handle={false}`. The home level behind the banners keeps its handle, which is right.
9. Crowded self-signed sheet (`hc-setup-selfsigned*`): fixed. The summary is left out in this state and the house has room above the sheet.
10. Fingerprint not in columns (`hc-setup-selfsigned*`, `hc-certificate-changed`): fixed. Eight equal columns; the bytes can be compared line by line.
11. Empty panel on the tablet (`hc-setup-empty-tablet`, `hc-setup-selfsigned-night-tablet`): fixed with `SidePanel fit`. The panel ends under its content.
12. Masked token as a dotted rule (`hc-token-rejected`): fixed. Round marks of `space-2` (the stated deviation from `space-1`, spec 10.8); at that size they read as hidden characters, so the deviation is accepted.
13. No board with the keyboard (`hc-setup-typing`, `hc-setup-typing-night`): fixed. The house keeps about a third of the screen above the sheet and stays whole. The 34% keyboard block is listed as raw in spec section 9.

Notes that do not block (for the designer along the way, and for the owner):

- `ha-connection/hc-switch-delete`: the chosen row swaps the ring for a bare check, so the two rows end in marks of different size. When the choice row moves to the shared file, draw the check inside the ring (`size-icon-sm`, `outline`) so both rows keep one shape.
- `ha-connection/hc-setup-typing`, `-night`: the keyboard block carries the text "Keyboard, drawn by the system". It is a note about the board, not app text; the mapping to code and the visual check must mask this area (`check: "look"` or a mask over the block).
- `ha-connection/hc-command-failed` (light): the ink snackbar and the ink mic stand side by side and read as one dark bar across the house. The spec's gap of `space-2` holds; if the owner finds it heavy, the snackbar can end `space-4` before the mic.
- The shared components gained optional props (`Snackbar over`, `Row trailing="choice"`, `Sheet handle` and `nav`, `SidePanel fit`). They are part of the foundation and wait for the owner with it; the foundation review (round 2) did not see them. The defaults keep the old look, and this section's renders are the evidence for the new ones.

Checked, no finding: no gradients, glows, capital labels, emoji or pills; one icon set at one stroke; spacing on the 4 scale; sentence case; touch targets of 48dp or more; warning tones are the only colour, once per screen; text and controls read over the house by day and at night in both themes. Template check: passes; the setup over the home's own model, the ground that follows the house and the fingerprint step belong to this app.
