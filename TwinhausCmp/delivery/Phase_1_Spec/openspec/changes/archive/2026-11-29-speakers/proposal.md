# Proposal

## Why

The owner wants one place for all network speakers: Menu > Speakers, to "see their state,
group, start stop etc.", and "the user can change speaker grouping in the app" (notes/_app.md,
OQ-11). The product vision says "Speakers show what's playing and control volume and playback."

## What Changes

- New page Menu > Speakers that lists the speakers with their state: what is playing (title
  and artist), play/pause state, volume and grouping.
- Start and stop playback and set the volume from the page.
- Show and change speaker grouping in the app.
- Every change shows at once, then the state confirmed by Home Assistant; a failed command
  reverts and shows a short message; without a connection the last known states are shown
  greyed with controls disabled (cross-cutting rules of the feature map).

## Capabilities

### New Capabilities
- `speakers`: the Speakers page: speaker states, playback, volume and grouping.

### Modified Capabilities
- None.

## Impact

Out of scope: the speaker summary in the room panel and the speaker's device-level controls
(device-control), "Pause all speakers" and other quick actions (quick-actions), the speaker
in the 3D house and its animation (house-view, device-control), linking and renaming speakers
(device-linking), speaker control by the assistant (assistant).
