# Proposal

## Why

The owner reviewed the drawn app before anything is built (notes/owner-review-update.md,
2026-11-29): "Also the chat could look more modern. This looks too simple. Add also date above
the first message of the day, and each message should have an hour. Add also a loading state
for when the LLM hasn't answered yet. Something modern and creative, and small. Also there
should only be one conversation." Applied directly to the spec, not as a change request
("Don't do change request, just update the documentation since we haven't even started to
implement"). The more modern look is a design change only, with no spec text.

## What Changes

- REMOVED R-24 (several conversations, the list and "New conversation").
- MODIFIED R-15: one stored conversation; what is said with the microphone button goes into
  the same conversation; Settings > Privacy delete still clears it (new scenario R-15.3).
- ADDED R-27: one conversation only.
- ADDED R-28: a date above the first message of each day.
- ADDED R-29: every message shows its time, in the 12/24-hour format of Settings > Units.
- ADDED R-30: a small waiting state while the assistant has not answered yet.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `assistant`: one conversation, dates, message times and a waiting state in Menu > Chat.

## Impact

- Menu > Chat and the designer's chat boards.
- Related features: `settings` (time format, Settings > Privacy delete; unchanged).
