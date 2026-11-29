## ADDED Requirements

### Requirement: R-23 Lamp shown in its current colour
In the room's panel each lamp SHALL be shown in its current colour, as each lamp's tile in the lamp app is filled with the lamp's current colour, and an off lamp SHALL be shown grey (screen recording handed over 2026-11-29; owner: "how the lamps color are being displayed inside the room?").

#### Scenario: R-23.1 Lamp that is on shows its colour
- **WHEN** a lamp of the open room is on with a colour
- **THEN** its entry in the room's panel is shown in that colour

#### Scenario: R-23.2 Colour follows a change
- **WHEN** Home Assistant reports a new colour for a lamp of the open room
- **THEN** its entry in the room's panel is shown in the new colour

#### Scenario: R-23.3 Lamp that is off is grey
- **WHEN** a lamp of the open room is off
- **THEN** its entry in the room's panel is shown grey
