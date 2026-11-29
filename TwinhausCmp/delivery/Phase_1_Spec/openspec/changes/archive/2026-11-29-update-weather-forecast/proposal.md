# Proposal

## Why

The owner reviewed the drawn app before anything is built (notes/owner-review-update.md,
2026-11-29): "when watching the home and you drag the bottom sheet up, in one screen you have
the zones being displayed, and in other you have the hourly weather. I think this is too much
for the hourly weather. Maybe the hourly weather should be displayed when clicking the weather
text on the home view." Agreed 2026-11-29 (owner delegated): "The hourly forecast leaves the
home bottom sheet; tapping the weather text on the home view opens it." Applied directly to
the spec, not as a change request ("Don't do change request, just update the documentation
since we haven't even started to implement").

## What Changes

- MODIFIED R-1: the home view shows the temperature outside and the current conditions; the
  next 24 hours are shown when the weather text is tapped (R-1.3 reworded) and are no longer
  in the home bottom sheet (new R-1.4).
- REMOVED R-17 (display only, a tap does nothing).
- ADDED R-19: tapping the weather text on the home view opens the next 24 hours.
- MODIFIED R-6, R-7, R-8, R-18: the units, the 12/24-hour format, the mock build, the
  "Hourly forecast not available" line and the refresh rules now point at the next 24 hours
  opened from the weather text.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `weather`: the next 24 hours open from the weather text instead of the home bottom sheet.

## Impact

- Home level screen (phone and tablet) and the designer's weather boards.
- Related features: `house-view` (the home bottom sheet keeps rooms and zones, the weather
  text is tappable), `settings` (units, unchanged).
