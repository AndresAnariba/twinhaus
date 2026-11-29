# Design: settings
Boards: claude-design/design/settings.jsx (22 boards, `set-*`)   Visual spec: claude-design/design/03-settings-spec.md
Brief: claude-design/design/settings-brief.md   Design review: settings_design-review.md (round 2, Verdict: pass)
Visual check config: delivery/Phase_2_Design/settings.visual.json

Names: components and tokens are named as in `_system_Approved.md` (design names, every one
"new" / "missing", "none yet" in code). The code names of the theme tokens and the `App*`
composables are chosen in the foundation plan (phase 3); this file uses no code name of its own.
`_inventory.md` does not exist: `scripts/ds-inventory.sh` stops, `core/designsystem` has no code yet.
Units: 1 board px = 1 dp, type in sp. Rendered and looked at: all 22 boards, light and dark, scale 1.

## Mapping summary
- Reused components (base, `_system_Approved.md`): Page (with AppBar, StatusBar, NavHandle), Row
  (trailing chevron, external, check, choice, node; value; subtitle; tone), SectionTitle, Text,
  Switch, Segmented, Field (default, focus, error), Button (primary, secondary, quiet, danger;
  control, control-sm; default, disabled flat, loading; tone danger; full), Dialog (two actions,
  `actions` list), Scrim (via Page `over`), Masked, Banner (kind offline, via Page `banner`), Icon
  (back, chevron, external, check, offline), Spinner (via Button loading).
- New components (feature-local, made only of base parts; stay in `feature:settings`):
  - SettingsKeyField: Field + the two-line message place + "Save key" (+ quiet Cancel); Assistant.
  - StoredKeyRow: Row "Claude API" with Masked trailing + Replace / Remove (control-sm); Assistant.
  - PrivacyBlock: a head (`type-body`, `text`) and one or two paragraphs (`type-body`,
    `text-secondary`, `space-1` apart); Privacy. (Board names: KeyField, StoredKey, Said.)
- Missing tokens: none beyond the system mapping (all tokens are "missing" there until phase 3).
- Raw values kept literal: none (`03-settings-spec.md`, section 11).

## Page frame (every screen of this feature)
Page: background `page`; one column, `content-max` 560 wide, centred (tablet); AppBar: back
IconButton plain (`size-control` 48) in a row `size-row` 64 high, padding 0 `space-3`; the
title in `type-headline`, padding `space-2` `space-6` `space-4`. Rows sit directly on `page`:
min height `size-row` 64, padding `space-2` `space-6`, gap `space-4`, title `type-body` `text`,
subtitle `type-caption` `text-secondary`, value `type-body` `text-secondary`, trailing icon
`size-icon` 24 in `text-tertiary`, divider `hairline` `border` 1 inset `space-6` both sides.
Status and navigation bars are the system's (content edge to edge, insets applied).
No house, no 3D view on any screen of this feature.

## Screens

### Settings (list)
Board: settings/set-list-content (phone), set-list-offline, set-list-content-tablet; each light and dark
Spec: R-1.1, R-4.1, R-5.1, R-20.1 to R-20.3
Size: 412x915 dp (phone), 1280x800 dp (tablet), render scale 2
Layout (stateless SettingsContent):
- Page (title "Settings", banner: offline -> Banner kind offline at the end of the AppBar row)
  - Column, `space-6` between groups, no group titles, no icons
    - group 1: Row "Connection" (value "Connected" when connected, none when offline), Row "Devices and model"
    - group 2: Row "Light and dark mode" (value "System"/"Light"/"Dark"), Row "Units" (value "°C, km/h, 24-hour"), Row "Assistant" (value "Off"/"On")
    - group 3: Row "Privacy", Row "About"; all rows trailing chevron, hairline between rows of a group
States:
- content only. Not connected (R-20): quiet Banner "Not connected" (icon offline, `surface`, `shadow-1`, hairline) in the AppBar row; the Connection row shows no value; every row stays enabled.
- tablet: the same column, centred, no navigation handle.
Interactions:
- tap Connection -> graph lambda onOpenConnection (ha-connection, `hc-connection-*`) (R-4.1)
- tap Devices and model -> graph lambda onOpenDevicesAndModel (device-linking) (R-5.1)
- tap Light and dark mode / Units / Assistant / Privacy / About -> navigate inside the feature (R-1.1)
- back -> onBack
Motion: pages come and go like every page of the app (foundation spec); no motion of its own.

### Light and dark mode
Board: settings/set-mode-content (light, dark)   Spec: R-2.1, R-2.2, R-2.3, R-2.5, R-2.6
Layout (stateless ModeContent):
- Page (title "Light and dark mode")
  - Row "System", subtitle "Follows the phone", trailing check (chosen) or choice (ring)
  - Row "Light", Row "Dark", trailing choice / check; hairline between rows
  - Text `type-caption` `text-secondary`, padding `space-4` `space-6`: "The house keeps its own day and night."
- Choice mark: `size-icon-sm` 20 disc in `inverse` with icon check in `text-on-inverse` (chosen), or ring `border` 1 `outline` (not chosen), in a `size-icon` 24 box.
States: content only. Default "System" (R-2.1).
Interactions:
- tap a row -> ChooseMode(mode), applied at once, no save (R-2.5, R-2.6, R-20.1)
- on System the app follows the phone, also while open (R-2.2, R-2.3); a forced choice is remembered after restart (design decision, spec 10.1)
- the mode never changes the ground around the house (OQ-15, design decision)
Motion: check and ring change in `dur-state` with `ease`; a new mode cross-fades the whole app in `dur-state`. Reduced motion: cross-fade only.

### Units
Board: settings/set-units-content (light, dark)   Spec: R-12.1 to R-12.5, R-13.1 to R-13.4, R-14.1 to R-14.4
Layout (stateless UnitsContent):
- Page (title "Units")
  - Text `type-caption` `text-secondary`, padding 0 `space-6`: "Each one follows your phone's region until you change it."
  - 3x: SectionTitle (`type-caption` `text-secondary`, padding `space-6` `space-6` `space-2`) + Segmented, padding 0 `space-6`
    - "Temperature": °C, °F   "Wind speed": km/h, m/s, mph   "Time format": 24-hour, 12-hour
- Segmented: `fill` track, `radius-sm`, padding `space-1`; segment `size-control-sm` 36 high, `radius-xs`, `type-label`; chosen on `raised` with `shadow-1` in `text`, others `text-secondary`.
States: content only. Before a choice each shows the phone region's unit; °C when the phone gives none (R-12.1, R-12.4, R-13.4, R-14.3). No "automatic" option.
Interactions:
- tap a segment -> ChooseTemperatureUnit / ChooseWindSpeedUnit / ChooseTimeFormat, applied at once everywhere (R-12.2, R-12.3, R-12.5, R-13.1 to R-13.3, R-14.1, R-14.2, R-14.4)
Motion: the chosen segment changes in `dur-state` with `ease`; reduced motion: cross-fade.

### Assistant
Board: settings/set-assistant-nokey, -checking, -rejected, -unreachable, -stored, -replace, -nofirebase, -both (light, dark)
Spec: R-6.1 to R-6.5, R-7.1 to R-7.3, R-8.1, R-8.3 to R-8.5, R-9.1, R-9.2, R-10.1, R-11.1 to R-11.4, R-20.2
Layout (stateless AssistantContent):
- Page (title "Assistant")
  - Row "Use the assistant", subtitle while on: "Uses Firebase" / "Uses the Claude API" / "Uses Firebase and the Claude API"; trailing Switch (52x32, knob 24); no divider
  - SectionTitle "Providers"
  - Row "Firebase", subtitle "Built into this app"; no build: title `text-tertiary`, subtitle "Not included in this build" in `text-secondary` (R-7.3); no action
  - key stored: StoredKeyRow: Row "Claude API" / "Your own key", trailing Masked (4 marks `space-2` disc, gap `space-1`, last 4 chars) in `type-body` `text-secondary`; below, padding 0 `space-6`, gap `space-2`: Button secondary control-sm "Replace", Button quiet control-sm "Remove" (hidden while replacing)
  - no key / replacing: SettingsKeyField, padding `space-4` `space-6` 0, gap `space-4`:
    - Field (label `type-caption` "Claude API key" / "New Claude API key"; box `size-control` 48, `radius-sm`, `border` 1 `outline`; focus/error `border-focus` 2 `inverse`/`danger`; placeholder "Paste your key" `text-tertiary`; a pasted key shows as Masked)
    - message place: always two `type-caption` lines (button never moves)
    - Button primary full "Save key" (disabled flat while empty: `fill`, label `text-tertiary`); replacing: + Button quiet full "Cancel", gap `space-2`
  - both providers only: SectionTitle "Default provider", Segmented "Firebase" / "Claude API", caption "Firebase handles live voice." (gap `space-2`)
States (by board):
- nokey: switch off, empty field, help lines "Your own key from Anthropic." / "It is checked, then kept safely on this phone.", Save disabled (R-6.1, R-7.1)
- checking: field holds the masked key, Save `loading` (Spinner centred, label hidden, width kept) (R-8.3)
- rejected: Field error; lines "Anthropic didn't accept this key" (`danger`) / "The key isn't saved. Check it and paste it again." (R-8.4)
- unreachable: field not marked; lines "Couldn't check the key, no connection" (`caution`) / "The key isn't saved. Try again when the phone is online." (R-8.5)
- stored, replace, nofirebase, both: as above (R-8.1, R-9.1, R-9.2, R-10.1, R-11.3, R-11.4)
Interactions:
- toggle switch -> SetAssistantEnabled(on), at once, also offline (R-6.2, R-6.3, R-20.2)
- tap Save key -> SaveClaudeKey -> checking, then stored / rejected / unreachable (R-8.1, R-8.3 to R-8.5); typing clears the message
- tap Replace -> StartReplaceKey; old key stays until the new one is accepted; Cancel -> CancelReplaceKey (R-10.1)
- tap Remove -> RequestRemoveKey (dialog below) (R-10.2)
- tap a default segment -> ChooseDefaultProvider, at once (R-11.2)
Motion: switch and segments in `dur-state`; error, notice and field/stored-row swap cross-fade in `dur-state`, rows below move in the same time; spinner one turn per second, linear. Reduced motion: cross-fades only.

### Remove the Claude key (dialog)
Board: settings/set-assistant-remove (light, dark)   Spec: R-10.2, R-10.3, R-10.4
Layout: Assistant (both) under Scrim (`scrim`); Dialog `dialog-width` 328, `surface`, `radius-md`, `shadow-2`, padding `space-6`, gap `space-2`: title `type-title` "Remove the Claude key?", body `type-body` `text-secondary` "The key is deleted from this phone. The assistant then uses Firebase only." (second sentence left out without Firebase); actions end-aligned, `space-4` above, gap `space-2`: Button quiet "Cancel", Button danger "Remove".
Interactions: Remove -> ConfirmRemoveKey: row replaced by the empty field, default choice leaves (R-10.2, R-10.3); Cancel, back or scrim tap -> DismissDialog, key kept (R-10.4).
Motion: dialog and scrim in `dur-panel` with `ease`; reduced motion: cross-fade.

### About
Board: settings/set-about-content (light, dark)   Spec: R-15.1, R-15.3, R-15.4
Layout (stateless AboutContent): Page (title "About"); Column gap `space-6`:
- group: Row "Version" value "0.1.0", Row "Build" value "12" (no trailing)
- group: Row "Open-source licences" chevron; Row "Source code" / "The repository on GitHub" trailing external; Row "Report a problem" / "The issues on GitHub" trailing external (icon `external` in `text-tertiary`)
Interactions: Licences -> navigate (R-15.2); Source code -> OpenRepository, Report a problem -> OpenIssues: both open the phone's browser (R-15.3, R-15.4).
Motion: none of its own.

### Open-source licences
Board: settings/set-licences-content (light, dark)   Spec: R-15.2
Layout: Page (title "Open-source licences"); one Row per library: title name, subtitle licence name, trailing chevron. Sample: Compose Multiplatform / Apache License 2.0, Jost / SIL Open Font License 1.1, Kotlin / Apache License 2.0, three.js / MIT License; the real list is generated from the build (plan).
Interactions: tap a row -> open the licence text: Page with compact AppBar (name in `type-title`) and the text in `type-caption` (not drawn).

### Privacy
Board: settings/set-privacy-content (assistant on), set-privacy-off (light, dark)   Spec: R-16.1 to R-16.5, R-17.1, R-18.1, R-20.3
Layout (stateless PrivacyContent): Page (title "Privacy")
- Column, padding 0 `space-6` `space-8`, gap `space-6`: three PrivacyBlocks (head `type-body` `text`; text `type-body` `text-secondary`, `space-1` under; second paragraph `space-1` lower)
  - "To your Home Assistant": "The commands for your devices. The app reads the state of your devices from it." + "The scenes, zones, device links, markers and automations you make here are kept in Home Assistant, so every phone of this home has them." (R-16.1, R-16.5)
  - "To the assistant's provider": on "What you say or type to the assistant, with the rooms and devices it needs for an answer, goes to Firebase." (names the chosen provider; sample, assistant feature decides); off "The assistant is off, so nothing goes to a provider." (R-16.2, R-16.4)
  - "Nothing else leaves the phone": "Your conversations with the assistant and your settings are kept on this phone." (R-16.3)
- Column, padding 0 `space-6`, gap `space-2`, start-aligned: Button secondary "Delete conversations"; Button quiet tone `danger` "Delete all app data"
Interactions: Delete conversations -> RequestDeleteConversations (R-17.1); Delete all app data -> RequestDeleteAll (R-18.1); both work offline (R-20.3).
Motion: none of its own.

### Privacy dialogs
Board: settings/set-privacy-conversations, set-privacy-deleteall, set-privacy-automations (light, dark)
Spec: R-17.1 to R-17.3, R-18.1 to R-18.3, R-18.5, R-18.6, R-19.1 to R-19.3
Layout: Privacy (on) under Scrim; Dialog as above, `danger` confirm:
- conversations: title "Delete all conversations?", no body; Cancel / Delete
- deleteall: "Delete all app data?" / "Conversations, settings, the connection, its login and the Claude key are deleted from this phone, with its copy of the scenes, zones and links. Those stay in Home Assistant for the other phones. The app starts again with the setup."; Cancel / Delete everything
- automations (Dialog `actions`, full-width, stacked, gap `space-2`): "Remove the automations in Home Assistant too?" / "3 automations from this app run in Home Assistant. If you keep them, they go on running there. The app data is deleted either way."; Remove them (danger), Keep them (secondary), Cancel (quiet)
Interactions:
- Delete -> ConfirmDeleteConversations (R-17.2); Cancel/back/scrim -> nothing deleted (R-17.3)
- Delete everything -> if app automations exist in Home Assistant: the automations dialog first (R-19.1); else delete all on this phone, shared data left in Home Assistant without asking (R-18.2, R-18.5, R-18.6) -> graph lambda onAppDataDeleted (first-start setup, `hc-setup-empty`) (R-18.4)
- Remove them / Keep them -> delete on the phone, remove or keep in Home Assistant (R-19.2, R-19.3); Cancel -> nothing deleted
Motion: dialog and scrim in `dur-panel`; reduced motion: cross-fade.

### App data deleted, automations not removed
Board: settings/set-privacy-notremoved (light, dark)   Spec: R-19.4, R-19.5, R-18.4
Layout (stateless NotRemovedContent): Page without back (title "App data deleted"); Column padding 0 `space-6`, gap `space-6`: Text `type-body` `text-secondary` "Home Assistant couldn't be reached, so the automations there couldn't be removed. They go on running until you delete them in Home Assistant."; Button primary full "Start setup".
Interactions: Start setup -> graph lambda onAppDataDeleted (R-18.4). Shown once, no retry (R-19.5).

### Hosted entries
Connection entry (R-4) and "Devices and model" (R-5): rows here only; their screens are mapped by ha-connection and device-linking.

## Variants
Masks are in px at scale 2. Status bar: [0, 0, W, 64] (`board-status` 32). Phone navigation handle: [0, 1782, 824, 1830] (`board-nav` 24). Loading spinner and text caret are masked where drawn (still on the board, moving in the app).
`pixel` for single-line pages with fixed data; `look` where paragraphs wrap over several lines (line breaks depend on the text engine).

| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| list-content / -dark | settings/set-list-content | light / dark | content | pixel | status, nav |
| list-offline / -dark | settings/set-list-offline | light / dark | offline | pixel | status, nav |
| list-tablet / -dark | settings/set-list-content-tablet | light / dark | tablet | pixel | status [0,0,2560,64] |
| mode-content / -dark | settings/set-mode-content | light / dark | content | pixel | status, nav |
| units-content / -dark | settings/set-units-content | light / dark | content | pixel | status, nav |
| assistant-nokey, -checking, -rejected, -unreachable, -stored, -replace, -nofirebase, -both (each / -dark) | settings/set-assistant-<state> | light / dark | as named | pixel | status, nav; checking + spinner [384,976,440,1024]; replace + caret [72,896,100,944] |
| assistant-remove / -dark | settings/set-assistant-remove | light / dark | dialog | look | status, nav |
| about-content / -dark | settings/set-about-content | light / dark | content | pixel | status, nav |
| licences-content / -dark | settings/set-licences-content | light / dark | content | pixel | status, nav |
| privacy-content, -off, -conversations, -deleteall, -automations, -notremoved (each / -dark) | settings/set-privacy-<state> | light / dark | as named | look | status, nav |

## Notes and open points (non-blocking)
- Spec gaps carried from `03-settings-spec.md` 10.5, 10.6: the switch can be on with no provider set up (drawn: usable, no line); whether the automations question is asked when the app already knows it is offline (drawn: asked, then not-removed page).
- Not drawn: the delete in progress (Dialog `loading` exists in the shared component), the text of one licence, the keyboard.
- `03-settings-spec.md` head and section 9 still name `Button flat`; the shared Button now draws every disabled primary flat (spec 10.8, foundation spec 11.7). The mapping follows the shared code: Button primary state disabled.
- Samples, not data: the automation count (3), the licence list, the provider sentence (assistant feature).
