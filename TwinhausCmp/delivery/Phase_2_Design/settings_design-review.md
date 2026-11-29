Verdict: pass

Unit: settings, round 2 (2026-11-29), replaces round 1. All 22 `set-*` boards rendered again in light and dark (44 renders, scale 1) and looked at; the ids are unchanged. `check.py` reports nothing for `settings.jsx` or the shared files; its open findings name `device-control.jsx` and `device-linking.jsx` only, which are other units still being drawn. This file is a record, not an approval: the owner approves by looking at the gallery.

Round 1 findings, as seen in the new renders:

1. Quiet "Keep" in the place of "Cancel" (`set-privacy-automations`): fixed. Three stacked full-width actions, "Remove them" (`danger`), "Keep them" (secondary), "Cancel" (quiet); the text now ends "The app data is deleted either way."
2. "Save key" at four heights (`set-assistant-nokey`, `-checking`, `-rejected`, `-unreachable`, `-replace`): fixed. The message place under the field always holds two `type-caption` lines; the button stands at the same height in all four states.
3. Privacy heads smaller than their text (`set-privacy-content`, `set-privacy-off`): fixed. Head `type-body` in `text`, text `type-body` in `text-secondary`, `space-6` between the blocks; no weight 500 on the page.
4. Disabled "Save key" as the heaviest thing (`set-assistant-nokey`, `-nofirebase`, `-replace`): fixed. Flat `fill` with the label in `text-tertiary` (`Button flat`), readable in both themes.
5. Footnote in place of a sign (`set-about-content`): fixed. The two links carry the `external` icon in the chevron's box, in `text-tertiary`; the footnote is gone.
6. Two heads for a `Segmented` (`set-units-content`, `set-assistant-both`): fixed. `SectionTitle` on both; the region note moved under the page name.
7. Notice louder than the error (`set-assistant-unreachable`, `set-assistant-rejected`): fixed. Both are a first line in `type-caption` (`caution` or `danger`) and a second in `text-secondary`; no icon, no weight 500.
8. Delete rows that look like rows that do nothing (`set-privacy-*`): fixed. Two buttons, secondary "Delete conversations" and quiet "Delete all app data" with the label in `danger`; no filled red at rest.
9. One word alone on a line (`set-mode-content`): fixed. "The house keeps its own day and night."
10. "keystore" (`set-assistant-nokey`, `-nofirebase`, `-replace`): fixed. "It is checked, then kept safely on this phone."

No new findings.

For the owner, not findings:
- `Button flat` is an optional look used here only. Whether it becomes the disabled look of every primary button is open (`03-settings-spec.md`, 10.8); until then the same state looks different in settings and in the other features.
- The pages are words on the page with no house, by decision; the tablet board is the phone column centred (foundation spec, section 9).
