## MODIFIED Requirements

### Requirement: R-15 Same device summary as the room panel
Each device in Menu > Rooms SHALL show the same short summary as in the room panel.

#### Scenario: R-15.1 Same summary
- **WHEN** a device is listed in Menu > Rooms
- **THEN** it shows the same short summary as in the room panel

#### Scenario: R-15.2 Lamp in its current colour
- **WHEN** a lamp listed in Menu > Rooms is on with a colour
- **THEN** it is shown in that colour, as in the room panel

## ADDED Requirements

### Requirement: R-26 Room header tinted in Rooms
A room in Menu > Rooms SHALL have a header tinted with the colours of the room's lamps that are on, as the room panel (device-control R-24); with no lamp on it SHALL keep its normal look. There is still no room on/off switch or brightness slider (OQ-12) (OQ-15, decided).

#### Scenario: R-26.1 Header tinted
- **WHEN** lamps of Room A are on and the user looks at Room A in Menu > Rooms
- **THEN** its header is tinted with the colours of those lamps

#### Scenario: R-26.2 No lamp on
- **WHEN** no lamp of Room A is on and the user looks at Room A in Menu > Rooms
- **THEN** its header keeps its normal look
