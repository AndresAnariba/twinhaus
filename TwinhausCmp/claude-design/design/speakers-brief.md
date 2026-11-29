# speakers: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/speakers/spec.md`). Visual spec: `08-speakers-spec.md`.

## What the feature is for

Every speaker of the home on one page: what plays where, start and "Pause", the volume, and
which speakers play together. It is the place the speaker's panel in the house points to for
grouping.

## Decisions from the spec

- Menu > Speakers lists every speaker entity of Home Assistant with its name and room, also
  one that is not in the model yet (R-1, R-10).
- One card per speaker, grouped speakers share one, ordered by room (R-11).
- A card shows title, artist, cover, playing or paused, the volume and the grouping, and
  follows Home Assistant (R-2, R-3, R-14.3).
- Start, and stop that pauses and is worded "Pause"; previous and next where the speaker has
  them (R-4, R-14).
- The volume follows the finger and is sent when it lifts; a group's volume moves all its
  speakers and keeps their differences (R-5, R-13, R-17).
- Grouping is changed in the sheet "All speakers": a check and an own volume per speaker,
  confirmed with "Apply" (R-6, R-12).
- The now-playing view shows progress, shuffle and repeat, each only where supported (R-14).
- Changes show at once and are confirmed; a failure goes back with a short message (R-7, R-8).
- "Nothing playing"; "No speakers yet" with a way to Devices and model; "Unreachable" with
  the other speakers usable (R-15, R-16).
- Not connected: the last known states, the controls disabled (R-9).
- Picking what to play is not in the first version (OQ-9).

## Design decisions added here

- The speaker leads its card, in the words of its row in the room panel; what plays is the
  second thing, with the cover as the only picture.
- A group is read from the card itself: its speakers one under the other, each with its own
  volume, and one "Group volume".
- "Group" is a word at the end of the card's first line, the same on every card.
- A card is as tall as what it has: nothing playing means no track row, not an empty one.
- Shuffle and repeat are named and use a switch and a choice of three, so "on" never
  depends on the shade of an icon.
- Progress is a bar to read, not to drag.
- The words: "speaker", "group", "plays together", "Pause"; never "media player", "entity",
  "join", "coordinator".

## Not drawn

- The speaker's panel in the house and its row in the room panel (device-control).
- "Pause all speakers" (quick-actions).
- Now playing while not connected; the sheet with an unreachable speaker or a second group.
