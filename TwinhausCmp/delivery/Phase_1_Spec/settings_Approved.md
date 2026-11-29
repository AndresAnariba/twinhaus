# Spec notes: settings
OpenSpec-Change: update-settings
Spec (draft): openspec/changes/update-settings/specs/settings/spec.md (delta on the archived spec)
Spec (after approval): openspec/specs/settings/spec.md

## Summary
Menu > Settings: light and dark mode ("System, light, dark"), units (temperature, wind
speed, time format, all following the phone's region until changed), the assistant (one
on/off switch, the built-in Firebase project, the user's own Claude API key checked first,
the default provider), About, Privacy (what leaves the phone, delete conversations, delete
all app data), and the entries hosted for other features: the connection entry
(ha-connection) and "Devices and model" (device-linking). The app is English only.
Settings works while Home Assistant is not connected. For everyone who uses the app.
Update 2026-11-29 (reopened, not a change request): scenes, zones, device links and placed
markers are kept in Home Assistant, conversations stay on each phone; Privacy names the shared
data (R-16.5). "Delete all app data" deletes this phone's data and its copy of the shared data
and leaves the shared data in Home Assistant without asking (R-18.5, R-18.6).
Requirements: 20   Scenarios: 71   openspec validate --strict: PASS (change update-settings)

## Notes
- notes/settings.md
- notes/shared-storage-update.md (2026-11-29: shared data kept in Home Assistant; chats per phone)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Settings | List of entries (R-1); order left to the designer | not named | content |
| Light and dark mode | "System, light, dark" (R-2) | not named | content |
| Assistant | One Assistant switch, Firebase, Claude key (checked, masked, replace, remove), default provider (R-6 to R-11) | not named | no key / checking key / "Anthropic didn't accept this key" / "Couldn't check the key, no connection" / key stored (•••• + last 4) / remove confirmation / Firebase "not included in this build" / both providers set up |
| Units | Temperature, wind speed, time format (R-12 to R-14) | not named | content |
| About | Version and build, licences, repository link, "Report a problem" (R-15) | not named | content |
| Open-source licences | The licences (R-15.2) | not named | content |
| Privacy | Explanation, delete conversations, delete all app data (R-16 to R-19) | not named | content / assistant off / "Delete all conversations?" / delete-all confirmation / remove automations in Home Assistant too? / "couldn't be removed" |
| Connection entry | Hosted, see ha-connection (R-4) | not named | see ha-connection |
| Devices and model | Hosted, see device-linking (R-5) | not named | see device-linking |

## Data and integrations mentioned in the notes
- Settings kept on the phone: light and dark mode, temperature unit, wind speed unit,
  time format, assistant on/off, default provider.
- Claude API key: the user's own, checked with a quick test call, kept in the phone's
  keystore, shown masked.
- Firebase: the builder's own Firebase project, built into the app at build time
  (a Firebase project and its App Check are bound to one app build and signing key).
- Stored data that Privacy can delete: assistant conversations; "Everything": links,
  scenes, automations, conversations, settings, the connection, token and Claude key.
- Since 2026-11-29 (notes/shared-storage-update.md): scenes, zones, device links and placed
  markers are kept in Home Assistant, with a copy on each phone for offline use; what stays
  only on the phone: the connection and token, the Claude key, theme, units, assistant
  settings and conversations.
- Home Assistant: automations from the app, optionally removed there on delete all.
- GitHub: the repository and its issues (About), opened in the phone's browser.

## Out of scope
- The connection entry's behaviour (feature `ha-connection`).
- The "Devices and model" page (feature `device-linking`).
- What the assistant does and how it uses the providers (feature `assistant`).
- Other languages: "Actually, only do English" (replaces English, German and Spanish).
- Entering Firebase details in Settings (build-time only).
- Left to the design phase ("Leave to designer", 2026-11-29), not owner requirements:
  whether a forced light or dark choice is remembered after a restart (was R-2.7);
  whether on "System" the app follows the phone's mode change while open (was R-2.4);
  whether Settings shows a language choice (was R-3.2). Ids R-2.4, R-2.7 and R-3.2 are
  not reused.
- Left to the design phase: whether light and dark mode also changes the background
  around the 3D house (OQ-15), and the order of the Settings entries (OQ-17).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: "One switch only": Assistant on/off; whichever providers are set up are used (R-6, R-7.2).
- OQ-2 [resolved]: "Not available": Firebase greyed with "not included in this build" (R-7.3).
- OQ-3 [resolved]: Firebase is the default until one is picked (R-11.3).
- OQ-4 [resolved]: With one provider set up, no default choice is shown (R-11.4).
- OQ-5 [resolved]: "Check first": quick test call; rejected: "Anthropic didn't accept this key", field stays filled (R-8.3, R-8.4).
- OQ-6 [resolved]: Removing the Claude key asks first (R-10.3, R-10.4).
- OQ-7 [resolved]: "Follow phone": all units follow the phone's region until changed (R-12.1, R-13.4, R-14.3).
- OQ-8 [resolved]: °C when the phone gives no unit (R-12.4).
- OQ-9 [resolved]: "Everywhere": shown and set in the chosen unit (R-12.5, R-14.4).
- OQ-10 [resolved]: "Delete all conversations?" with Delete / Cancel (R-17.2, R-17.3).
- OQ-11 [resolved]: "Everything"; then the first-start setup (R-18.2, R-18.4).
- OQ-12 [resolved]: "Ask" whether to remove them in Home Assistant too (R-19.1 to R-19.3).
- OQ-13 [resolved]: "Allowed": deletes on the phone and says the automations in Home Assistant couldn't be removed (R-19.4).
- OQ-14 [resolved]: The links open in the phone's browser (R-15.3, R-15.4).
- OQ-15 [resolved]: Left to the designer (Out of scope).
- OQ-16 [resolved]: "Yes, all of it": Settings works while not connected (R-20).
- OQ-17 [resolved]: The designer decides the order of the entries (Out of scope).
- OQ-18 [resolved]: Privacy says nothing goes to a provider while the assistant is off (R-16.4).
- OQ-19 [resolved]: "Own message": "Couldn't check the key, no connection"; not saved; try again later (R-8.5).
- OQ-20 [resolved]: Decided by the orchestrator (owner delegated): told once, no later retry (R-19.4, R-19.5).

Update 2026-11-29 (notes/shared-storage-update.md; the owner delegated open decisions to the orchestrator):
- OQ-21 [resolved] (accepted as proposed, orchestrator, owner delegated, 2026-11-29; R-18, R-18.5, R-18.6): Links, scenes and zones now live in Home Assistant and other phones use them. What does "delete all app data" (R-18, "Everything") do with them? Proposed: it deletes everything on this phone, the copy of the shared data included, and leaves the shared scenes, zones, links and markers in Home Assistant for the other phones without asking; the question about automations (R-19) stays.
