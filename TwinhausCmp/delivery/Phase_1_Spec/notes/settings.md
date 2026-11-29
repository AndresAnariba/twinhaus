---
topic: settings
updated: 2026-11-29
---

## Said
- (2026-11-29) Light and dark mode: "System, light, dark": follows the phone by default; can be forced light or dark. (Chosen in a form)
- (2026-11-29) Language, asked how English, German and Spanish are chosen: "Actually, only do English". This replaces OQ-3 of notes/_app.md (English, German and Spanish).
- (2026-11-29) Other Settings entries: Assistant (switch on/off, Firebase / Claude key, default provider), Units (°C or °F, follows the phone by default), About (version, open-source licences, link to the repo), Privacy (what leaves the phone and where: assistant, Home Assistant). (Chosen in a form)
- (2026-11-29) The Claude API key once entered: "Masked, replace": shown as •••• plus the last 4 characters; can be replaced or removed, never shown in full. (Chosen in a form)

## Handed over
- From `notes/_app.md` (2026-11-28): Settings holds light and dark mode, the connection entry (ha-connection) and the "Devices and model" page (device-linking); the user's own Claude API key, pasted in Settings and kept in the phone's keystore (OQ-27); with both providers set up, the user picks a default provider in Settings (OQ-33); the assistant is off until the user switches it on.
- From `notes/ha-connection.md` (2026-11-29): the connection entry shows status, change address and switch home; a "not encrypted" line for http.

## Answers
- Settings > Privacy: explain (what goes to Home Assistant, what goes to the chosen assistant provider, nothing else leaves the phone), a button to delete the stored assistant conversations, and deleting all app data (links, scenes, automations stored on the phone) with a confirmation. (Chosen in a form, 2026-11-29)
- Firebase setup for the assistant, asked whether users can enter Firebase details in Settings: "What do you recommend?". Recommended: build-time only, because a Firebase project and its App Check are bound to one app build and signing key; the Claude key stays in Settings. Then "Build-time (rec.)": the builder's own Firebase project is built into the app; Settings switches it on and off. (2026-11-29)
- Settings > Units: temperature (°C or °F), wind speed (km/h, m/s, mph), time format (24-hour or 12-hour). (Chosen in a form, 2026-11-29; the earlier option text said units follow the phone by default.)
- Settings > About: app version and build, open-source licences, link to the GitHub repository, "Report a problem" linking to GitHub issues. (Chosen in a form, 2026-11-29)
- OQ-1 (assistant switches): "One switch only": Assistant on/off; whichever providers are set up are used. (Chosen in a form, 2026-11-29)
- OQ-2 (build without a Firebase project): "Not available": Firebase shown greyed with "not included in this build". (Chosen in a form, 2026-11-29)
- OQ-3 (both providers set up, no default picked yet): Firebase, because it handles live voice. (Chosen in a form, 2026-11-29)
- OQ-5 (pasted Claude key): "Check first": a quick test call; if rejected: "Anthropic didn't accept this key", the field stays filled. (Chosen in a form, 2026-11-29)
- OQ-7 (unit defaults): "Follow phone": temperature, wind speed and time format all follow the phone's region until changed. (Chosen in a form, 2026-11-29)
- OQ-10 (delete chat history): "Confirm": "Delete all conversations?" with Delete / Cancel. (Chosen in a form, 2026-11-29)
- OQ-11 (delete all app data): "Everything": links, scenes, automations, conversations, settings, the connection, token and Claude key; the app goes back to the first-start setup. (Chosen in a form, 2026-11-29)
- OQ-12 (automations already in Home Assistant when app data is deleted): "Ask": the app asks whether to remove them in Home Assistant too. (Chosen in a form, 2026-11-29)
- OQ-9 (units where a value is set): "Everywhere": shown and set in the chosen unit. (Chosen in a form, 2026-11-29)
- OQ-16 (Settings while Home Assistant is not connected): "Yes, all of it": theme, units, assistant, privacy, about and the connection entry all work; only things that need Home Assistant (renaming, removing automations there) wait. (Chosen in a form, 2026-11-29)
- OQ-15 (light/dark mode and the background around the 3D house): "Designer device" (read as: the designer decides). (2026-11-29)
- Defaults accepted in a form (2026-11-29): OQ-6 removing the Claude key asks first; OQ-4 with only one provider set up no default choice is shown; OQ-8 °C when the phone gives no unit; OQ-14 the repository and "Report a problem" links open in the phone's browser; OQ-17 the designer decides the order of the Settings entries; OQ-18 Privacy says nothing goes to a provider while the assistant is off.
- OQ-13 (delete all app data while Home Assistant is not reachable): "Allowed": deletes on the phone and tells the user the automations in Home Assistant couldn't be removed. (Chosen in a form, 2026-11-29)
- The spec-writer's assumptions R-2.7 (a forced light or dark choice is remembered after restart), R-2.4 (on "System" the app follows the phone's mode change while open) and R-3.2 (no language choice in Settings): first "[No preference]", then "Leave to designer". (2026-11-29)
- OQ-19 (Claude key test can't reach Anthropic): "Own message": "Couldn't check the key, no connection"; not saved; try again later. (Chosen in a form, 2026-11-29)
- OQ-20 (after deleting all data offline, told once, no later retry): asked as a default, "[No preference]". (2026-11-29)
- Decided by the orchestrator (owner delegated, 2026-11-29): OQ-20: after deleting all data offline, the user is told once; no later retry.
