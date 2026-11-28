---
topic: ha-connection
updated: 2026-11-29
---

## Said
- (2026-11-29) Setup, when the typed address can't be reached or isn't a Home Assistant: "Check first": the app checks the address before opening the login page, says what is wrong in plain words, and lets the user fix it. (Chosen in a form)
- (2026-11-29) Login: "Both": browser login on Home Assistant's page by default, and "use a token instead" (paste a long-lived token) as a small second option. (Chosen in a form)
- (2026-11-29) User who is not a Home Assistant administrator: "Allow, limit": the app works; renaming is disabled with a short note why. (Chosen in a form)
- (2026-11-29) Plain http addresses: "Allow with warning": allowed; the app shows that the connection is not encrypted. (Chosen in a form)
- (2026-11-29) The connection entry in Settings offers: see status (connected or not, the address, the Home Assistant version, the user name), change address (without losing links, scenes and automations), switch home (connect to a different Home Assistant). "Log out" was offered and not chosen. (Chosen in a form)
- (2026-11-29) No separate log out button: "Switch home" logs out and asks whether to keep or delete the links, scenes and automations. (Chosen in a form; asked because "Ask" was chosen for what logging out does.)
- (2026-11-29) Switching to a different Home Assistant: "Ask": the app asks whether to keep or delete the first home's links, scenes and automations. (Chosen in a form)
- (2026-11-29) The public page that names the app to Home Assistant for the browser login (its client_id): "GitHub Pages", a one-page site from this public repo. (Chosen in a form)
- (2026-11-29) Connection drops while the app is in use: "Automatic": retries in the background, the banner shows "reconnecting", controls come back when it is connected. (Chosen in a form)

## Handed over
- From `notes/_app.md`, OQ-5 (2026-11-28): setup: enter the URL, log in on Home Assistant's own page; the app gets and refreshes its token.
- From `notes/_app.md`, OQ-6 (2026-11-28): one address that works at home and away.
- From `notes/_app.md`, OQ-1 and OQ-2 (2026-11-28): when Home Assistant can't be reached, the last known states, greyed, with a "not connected" banner; controls disabled until it reconnects; a failed command reverts the model and shows a short message.
- From `notes/_app.md` (2026-11-28): no demo mode; the app starts with the Home Assistant setup.
- From `../wiki/decisions/0003-app-home-assistant-api.md`: REST and WebSocket APIs (WebSocket for state changes); token in the platform keystore, never in code, logs or the repo; the base URL is user configuration, a LAN address or the tailnet address. Its long-lived-token login is replaced by the owner's browser-login choice above (token paste stays as the second option).
- From `../wiki/concepts/app-design.md`, "Can Home Assistant do this?" (second check): the browser login identifies the app by a website URL (client_id) that declares the redirect address, so the project needs a small public page for it. Renaming devices and rooms needs an administrator's token.

## Answers
- OQ-1 (banners): "Reconnecting..." while it retries; after about 30 s without success it turns into "Not connected" (states greyed, controls off). (Chosen in a form, 2026-11-29)
- OQ-2 (login can no longer be renewed, for example a revoked token): a banner "Please log in again"; tapping opens the login; links, scenes and automations stay. (Chosen in a form, 2026-11-29)
- OQ-3 (browser login cancelled or failed): back to the address step with a short reason and "try again"; the token option stays visible. (Chosen in a form, 2026-11-29)
- OQ-4 (pasted token rejected): "Home Assistant didn't accept this token"; the field stays filled so the user can fix it. (Chosen in a form, 2026-11-29)
- OQ-5 (where the http warning appears): once during setup and as a line in the Settings connection entry. (Chosen in a form, 2026-11-29)
- OQ-6 (changing the address): the app checks the new address; it keeps the login if it is the same Home Assistant, otherwise asks to log in. (Chosen in a form, 2026-11-29)
- OQ-7 (switch home cancelled halfway): nothing changes; the app stays connected to the first home. (Chosen in a form, 2026-11-29)
- OQ-8 (when retries stop): after 5 minutes; then the app waits for the user to tap the banner. (Chosen in a form, 2026-11-29; the other option was never stopping, with growing gaps.)
- OQ-9 (address check errors with their own message): can't reach; not Home Assistant; certificate problem (invalid or self-signed); Home Assistant version too old. (Chosen in a form, 2026-11-29)
- OQ-10 (kept links, scenes and automations after switching home): switching back to the same Home Assistant restores them. (Chosen in a form, 2026-11-29)
- OQ-11 (first ~30 s of "Reconnecting..."): "Off at once": states greyed and controls off from the first second. (Chosen in a form, 2026-11-29)
- OQ-12 (oldest Home Assistant version accepted): "Architect decides": the oldest version that has every interface the app uses, set in the plan. (Chosen in a form, 2026-11-29)
- OQ-13 (self-signed certificate): "Yes, with warning": the app shows the certificate fingerprint; the user can trust it once, remembered for that address. (Chosen in a form, 2026-11-29)
- OQ-14 (a trusted self-signed certificate later changes at that address): "Ask again": the app stops, shows the new fingerprint with a warning and asks to trust it again. (Chosen in a form, 2026-11-29)
- Not trusting a self-signed certificate during setup: "Stay at address": the user stays on the address step and can edit it; no login opens. (Chosen in a form, 2026-11-29; asked to confirm R-2.9, which the spec-writer had inferred.)
