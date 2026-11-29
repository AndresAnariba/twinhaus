# Spec notes: speakers
OpenSpec-Change: speakers
Spec (draft): openspec/changes/speakers/specs/speakers/spec.md
Spec (after approval): openspec/specs/speakers/spec.md

## Summary
Menu > Speakers: "see their state, group, start stop etc." for every network speaker, and
"the user can change speaker grouping in the app". Each speaker shows what is playing
(title and artist), play/pause, volume and grouping; the user starts and stops playback,
sets the volume and changes grouping. Changes show at once, then Home Assistant confirms
them; failures revert with a short message; without a connection the last known states
are greyed and the controls disabled. One card per speaker (grouped speakers share one),
an "All speakers" grouping sheet, previous/next and a now-playing view. For everyone who
uses the app.
Requirements: 17   Scenarios: 48   openspec validate: PASS

## Notes
- notes/speakers.md (owner delegated; handed over from notes/_app.md and the wiki)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Speakers | One card per speaker, ordered by room: state, start/"Pause", volume, previous/next, cover (R-1 to R-11, R-13 to R-17) | not named | content / grouped (shared card) / "Nothing playing" / "No speakers yet" / "Unreachable" speaker / not connected (greyed, controls disabled) / failed command message |
| All speakers | Grouping sheet: a check and own volume per speaker, "Apply" (R-6, R-12) | not named | content / failed command message |
| Now playing | Progress, shuffle, repeat (R-14) | not named | content / control not supported (hidden) |

## Data and integrations mentioned in the notes
- Speaker state from Home Assistant: title, artist, play/pause state, volume, grouping
  (the media player entity's state and attributes, its `group_members` attribute).
- Commands: play/pause, set volume, join and unjoin a group (app-design.md, "Can Home
  Assistant do this?").
- Limit recorded on the wiki page: "Some users report the remaining speakers going briefly
  silent after an unjoin"; a network speaker pauses and does not power off.
- Reference recording (speaker app the owner uses today, described generically in
  notes/_app.md): one card per speaker with cover, title, artist, play/pause and a volume
  slider; grouping in a sheet "All speakers" with a check per speaker and its own volume,
  confirmed with "Apply"; grouped speakers share one card; a full-screen now-playing view
  with progress, shuffle, previous/next, repeat and volume. Adopted by the orchestrator's
  decision (owner delegated) as R-11, R-12 and R-14.

## Out of scope
- The speaker summary in the room panel and the speaker's device-level controls
  (device-control).
- "Pause all speakers" and room quick actions (quick-actions).
- The speaker in the 3D house, its highlight and animation (house-view, device-control).
- Linking, confirming with a short sound and renaming speakers (device-linking).
- Speaker control by the assistant (assistant).
- Picking what to play (sources, favourites, radio): not in the first version (OQ-9).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
All answers below: decided by the orchestrator (owner delegated, 2026-11-29), notes/speakers.md "Answers".
- OQ-1 [resolved]: Every speaker entity, including those "not in the model yet", with name and room (R-10).
- OQ-2 [resolved]: One card per speaker, grouped speakers share one card, ordered by room (R-11).
- OQ-3 [resolved]: Sheet "All speakers" with a check per speaker and its own volume, confirmed with "Apply" (R-12).
- OQ-4 [resolved]: A group card's volume changes all its speakers together, keeping their differences (R-13).
- OQ-5 [resolved]: Previous/next and cover on the card; now-playing view with progress, shuffle, repeat; only where supported (R-14).
- OQ-6 [resolved]: "Nothing playing"; with no speakers, "No speakers yet" with a link to Settings > Devices and model (R-15).
- OQ-7 [resolved]: "Unreachable", its controls disabled, the other speakers usable (R-16).
- OQ-8 [resolved]: Stop pauses; the button is worded "Pause" (R-4, R-4.3).
- OQ-9 [resolved]: Picking what to play is not in the first version (Out of scope).
- OQ-10 [resolved]: The page follows the finger at once; Home Assistant gets the value when the finger lifts (R-17).
