# Spec notes: ha-connection
OpenSpec-Change: update-ha-connection
Spec (draft): openspec/changes/update-ha-connection/specs/ha-connection/spec.md (delta on the archived spec)
Spec (after approval): openspec/specs/ha-connection/spec.md

## Summary
Connects the app to the user's own Home Assistant: the setup at first start (address
check, browser login or pasted token), keeping the token fresh and safe, behaviour when
the connection is lost, and the connection entry in Settings (status, change address,
switch home). For everyone who uses the app; there is no demo mode.
Update 2026-11-29 (reopened, not a change request): scenes, zones, device links and placed
markers are kept in Home Assistant; changing the address of the same Home Assistant keeps zones
and markers too (R-15.5). "Switch home" no longer asks keep or delete: the shared data stays in
the first Home Assistant, the phone's copy is deleted, switching back shows it again (R-16
removed, replaced by R-20).
Requirements: 19   Scenarios: 58   openspec validate --strict: PASS (change update-ha-connection)

## Notes
- notes/ha-connection.md
- notes/shared-storage-update.md (2026-11-29: shared data kept in Home Assistant)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Setup: address | Enter the Home Assistant address; checked before login | not named | checking / empty / can't reach, not Home Assistant, certificate problem (self-signed: fingerprint and trust option), version too old, login cancelled or failed ("try again") / http warning |
| Setup: login | Home Assistant's own login page; "use a token instead" as second option | not named | login page / token field / "Home Assistant didn't accept this token" |
| Settings > connection | Status, change address, switch home; "not encrypted" line for http | not named | connected / not connected |
| Banner (every screen) | "Reconnecting...", "Not connected" (tap to retry after 5 min), "Please log in again" | not named | shown / hidden |

## Data and integrations mentioned in the notes
- Connection: one address (user configuration, LAN or tailnet address, http or https),
  Home Assistant version, user name, whether the user is an administrator.
- Token: from the browser login (refreshed by the app) or a pasted long-lived token;
  kept in the platform keystore.
- Home Assistant REST and WebSocket APIs (WebSocket for state changes), per decision 0003.
- Public one-page site on GitHub Pages from this repository, used as the login's client_id
  and declaring the redirect address.
- Links, scenes and automations: kept on change address; on switch home they stay in the first
  Home Assistant and the phone's copy is deleted (R-20).
- Since 2026-11-29: links, scenes, zones and placed markers live in Home Assistant (labels and
  scenes, handed over); labels exist since Home Assistant 2024.4, which bears on the oldest
  accepted version (R-2.6, set in the plan).

## Out of scope
- The Settings screen itself (feature `settings`).
- Renaming devices and rooms (feature `device-linking`); here only its disabling for non-administrators.
- What each control does and the optimistic state flow (`device-control`, `house-view`).
- A demo mode (none exists).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: Banners: "Reconnecting..." while retrying, "Not connected" after about 30 s (R-11, R-12).
- OQ-2 [resolved]: Login can't be renewed: banner "Please log in again", tap opens login, data stays (R-19).
- OQ-3 [resolved]: Browser login cancelled or failed: back to address step, short reason, "try again", token option visible (R-5.3, R-5.4).
- OQ-4 [resolved]: Rejected token: "Home Assistant didn't accept this token", field stays filled (R-7.3).
- OQ-5 [resolved]: http warning once during setup and as a line in Settings (R-4).
- OQ-6 [resolved]: Change address: new address checked; same Home Assistant keeps the login, otherwise log in (R-15).
- OQ-7 [resolved]: Switch home cancelled halfway: nothing changes (R-16.5).
- OQ-8 [resolved]: Retries stop after 5 minutes; then the user taps the banner (R-18).
- OQ-9 [resolved]: Own messages for can't reach, not Home Assistant, certificate problem, version too old (R-2).
- OQ-10 [resolved]: Switching back to the same Home Assistant restores kept data (R-16.2).
- OQ-11 [resolved]: States greyed and controls off from the first second of "Reconnecting..." (R-11).
- OQ-12 [resolved]: Oldest accepted version: the oldest that has every interface the app uses, set in the plan (R-2).
- OQ-13 [resolved]: Self-signed certificate: warning with fingerprint; user can trust it once, remembered for that address (R-2.5 to R-2.9).
- OQ-14 [resolved]: Changed trusted certificate: the app stops, shows the new fingerprint with a warning and asks again (R-2.10).
- R-2.9 confirmed by the owner (2026-11-29): not trusting keeps the user on the address step, editable, no login.

Update 2026-11-29 (notes/shared-storage-update.md; the owner delegated open decisions to the orchestrator):
- OQ-15 [resolved] (accepted as proposed, orchestrator, owner delegated, 2026-11-29; R-16 removed, R-20): Links, scenes and zones now live in the Home Assistant of each home. What does "switch home" ask (R-16: "keep or delete the links, scenes and automations")? Proposed: it no longer asks; the shared data stays in the first Home Assistant, the phone's copy of it is deleted, and switching back shows it again from that Home Assistant (R-16.1 and R-16.3 then go, R-16.2 stays).
