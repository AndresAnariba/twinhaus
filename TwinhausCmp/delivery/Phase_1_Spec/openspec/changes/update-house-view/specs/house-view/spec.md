## ADDED Requirements

### Requirement: R-15 Zones in the home panel
At home level the panel SHALL also display the zones: "when viewing the complete home, the control panel should also display zones".

#### Scenario: R-15.1 A created zone is shown at home level
- **WHEN** the user has created Zone B and is at home level
- **THEN** the home panel shows Zone B

#### Scenario: R-15.2 A new zone appears in the home panel
- **WHEN** the user creates Zone C and then goes back to home level
- **THEN** the home panel shows Zone C

### Requirement: R-16 Rooms in the home panel
At home level the panel SHALL list the rooms of the home, as the lamp app's home lists its rooms (screen recording handed over 2026-11-29; the owner wants "something similar").

#### Scenario: R-16.1 Every room listed at home level
- **WHEN** the user is at home level
- **THEN** the home panel lists every room of the 3D house
