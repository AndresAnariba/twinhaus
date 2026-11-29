## MODIFIED Requirements

### Requirement: R-15 Change address
The connection entry SHALL let the user change the address without losing links, scenes and automations. The app SHALL check the new address; it keeps the login if it is the same Home Assistant, otherwise asks to log in.

#### Scenario: R-15.1 Links, scenes and automations kept
- **WHEN** the user changes the address
- **THEN** the links, scenes and automations are still there afterwards

#### Scenario: R-15.2 New address is checked
- **WHEN** the user enters a new address that fails the address check
- **THEN** the app shows the matching plain-words message and the address stays editable

#### Scenario: R-15.3 Same Home Assistant keeps the login
- **WHEN** the new address leads to the same Home Assistant
- **THEN** the app stays logged in without asking

#### Scenario: R-15.4 Different Home Assistant asks to log in
- **WHEN** the new address leads to a different Home Assistant
- **THEN** the app asks the user to log in

#### Scenario: R-15.5 Zones and placed markers kept
- **WHEN** the user changes the address and it leads to the same Home Assistant
- **THEN** the zones and the placed markers are still there afterwards
