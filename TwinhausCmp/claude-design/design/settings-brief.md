# settings: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/settings/spec.md`). Visual spec: `03-settings-spec.md`.

## What the feature is for

One place for what the user sets once: how the app looks, which units it speaks, whether
the assistant is on and with which provider, what leaves the phone and how to delete it.
It also holds the doors to the connection and to "Devices and model".

## Decisions from the spec

- Seven entries: light and dark mode, Units, Assistant, Privacy, About, the connection entry
  and "Devices and model" (R-1, R-4, R-5).
- Mode: System, light, dark; System until the user chooses (R-2).
- English only; no language choice (R-3).
- Assistant: one switch, off at first. Whatever provider is set up is used (R-6).
- Firebase is built in by whoever builds the app; Settings never asks for its details. A
  build without it shows it greyed with "Not included in this build" (R-7).
- The Claude key is the user's own: pasted, checked with a test call, kept in the keystore,
  shown as marks and its last four characters, replaceable, removable after a question
  (R-8 to R-10).
- A rejected key says "Anthropic didn't accept this key"; no connection says "Couldn't check
  the key, no connection" and saves nothing (R-8.4, R-8.5).
- With both providers the user picks a default; Firebase until then, because it handles
  live voice (R-11).
- Units: temperature, wind speed, time format; each follows the phone's region until
  changed, °C when the phone gives none (R-12 to R-14).
- About: version, build, licences, the repository and "Report a problem", both in the
  phone's browser (R-15).
- Privacy says what goes to Home Assistant, what goes to the provider, and that nothing
  else leaves the phone; with the assistant off, that nothing goes to a provider (R-16). It
  also says that scenes, zones, device links and placed markers are kept in Home Assistant
  (R-16.5, 2026-11-29).
- "Delete all conversations?" with Delete / Cancel (R-17).
- Delete all app data deletes everything on this phone, its copy of the shared data
  included, and returns to the setup; the shared scenes, zones, links and markers stay in
  Home Assistant for the other phones, without a question (R-18.5, R-18.6). If automations from the
  app are in Home Assistant, it asks whether to remove them there too; when that fails the
  user is told once and nothing is retried (R-18, R-19).
- All of Settings works while Home Assistant is not connected (R-20).

## Design decisions added here

- Order: the home (Connection, Devices and model), the app (mode, Units, Assistant), about
  the app (Privacy, About). Groups by space, no group names, no icons.
- A forced mode is remembered; System follows the phone while the app is open.
- The mode changes the app's surfaces, never the house's day and night; the page says so.
- Units are segmented controls; the mode is three choice rows, because "System" needs a
  line of explanation.
- "Couldn't check the key" is a caution under the field, not an error on it: the key may be fine.
- The two deletes are buttons; red is in the words on the page and filled only in the dialog.
- The question about the automations has three answers, and "Cancel" always means nothing happens.
- The message that automations couldn't be removed is a page with one button before the
  setup, so it cannot be missed and is seen once.
- The words: "key", "provider", "this phone"; never "credentials", "LLM", "backend".

## Not drawn

- The text of one licence (a page of running text).
- The connection entry (`hc-connection-*`) and "Devices and model" (device-linking).
- The delete in progress, and the keyboard.
