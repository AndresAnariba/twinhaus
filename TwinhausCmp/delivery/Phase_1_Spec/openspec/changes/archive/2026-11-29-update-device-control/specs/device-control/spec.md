## ADDED Requirements

### Requirement: R-23 Lamp shown in its current colour
In the room's panel each lamp SHALL be shown in its current colour, an off lamp grey (lamp app recording; owner: "how the lamps color are being displayed inside the room?"). A lamp on without colour SHALL be shown in its current white temperature where it reports one, otherwise warm white (OQ-20, decided).

#### Scenario: R-23.1 Lamp that is on shows its colour
- **WHEN** a lamp of the open room is on with a colour
- **THEN** its entry in the room's panel is shown in that colour

#### Scenario: R-23.2 Colour follows a change
- **WHEN** Home Assistant reports a new colour for a lamp of the open room
- **THEN** its entry in the room's panel is shown in the new colour

#### Scenario: R-23.3 Lamp that is off is grey
- **WHEN** a lamp of the open room is off
- **THEN** its entry in the room's panel is shown grey

#### Scenario: R-23.4 White lamp in its white temperature
- **WHEN** a lamp of the open room is on without colour and reports a white temperature
- **THEN** its entry in the room's panel is shown in that white temperature

#### Scenario: R-23.5 White lamp without a temperature
- **WHEN** a lamp of the open room is on without colour and reports no white temperature
- **THEN** its entry in the room's panel is shown warm white

### Requirement: R-24 Room panel header tinted
The room panel's header SHALL be tinted with the colours of the room's lamps that are on, as in the lamp app's recording; with no lamp on it SHALL keep its normal look (OQ-21, decided).

#### Scenario: R-24.1 Header tinted
- **WHEN** lamps of the open room are on
- **THEN** the room panel's header is tinted with the colours of those lamps

#### Scenario: R-24.2 No lamp on
- **WHEN** no lamp of the open room is on
- **THEN** the room panel's header keeps its normal look

### Requirement: R-25 A switch on each lamp in the room panel
Each lamp in the room's panel SHALL have its own on/off switch that acts at once (R-13); a tap elsewhere on the lamp SHALL open it at device level (house-view R-3.2) (OQ-22, decided).

#### Scenario: R-25.1 Switch a lamp from the panel
- **WHEN** the user switches an off lamp on with its switch in the room's panel
- **THEN** the app asks Home Assistant to switch that lamp on

#### Scenario: R-25.2 Shown at once
- **WHEN** the user switches a lamp with its switch in the room's panel
- **THEN** the panel and the model show the new state before Home Assistant confirms it

#### Scenario: R-25.3 Tap elsewhere opens the lamp
- **WHEN** the user taps a lamp in the room's panel outside its switch
- **THEN** the lamp opens at device level
