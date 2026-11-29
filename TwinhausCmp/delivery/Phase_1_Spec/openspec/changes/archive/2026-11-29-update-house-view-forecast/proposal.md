# Proposal

## Why

The owner reviewed the drawn app before anything is built (notes/owner-review-update.md,
2026-11-29): "when watching the home and you drag the bottom sheet up, in one screen you have
the zones being displayed, and in other you have the hourly weather. I think this is too much
for the hourly weather. Maybe the hourly weather should be displayed when clicking the weather
text on the home view." Agreed 2026-11-29 (owner delegated): "The home bottom sheet keeps
rooms and zones." Applied directly to the spec, not as a change request ("Don't do change
request, just update the documentation since we haven't even started to implement").

## What Changes

- MODIFIED R-11: on a phone the home bottom sheet keeps the rooms and zones and has no weather
  page (new scenario R-11.5).
- ADDED R-21: the weather text on the home view is tappable and opens the next 24 hours
  (weather R-19).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `house-view`: the home bottom sheet loses its weather page; the weather text is tappable.

## Impact

- Home level screen on a phone and the designer's home-level boards.
- Related features: `weather` (the next 24 hours open from the weather text).
