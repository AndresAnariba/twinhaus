## REMOVED Requirements

### Requirement: R-16 Switch home
**Reason**: Links, scenes, zones and markers now live in the Home Assistant of each home, so "switch home" no longer asks to keep or delete them (OQ-15, decided); scenarios R-16.1 ("Switching asks keep or delete") and R-16.3 ("Delete") no longer hold.
**Migration**: Replaced by R-20 (switch home), which keeps "switch back" (was R-16.2), logging out (was R-16.4) and cancelling (was R-16.5). Nothing is built yet.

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

## ADDED Requirements

### Requirement: R-20 Switch home
The connection entry SHALL offer "switch home" to connect to a different Home Assistant. Switching home SHALL log out without asking about the data: the shared data stays in the first Home Assistant, the phone's copy of it is deleted, and switching back shows it again from that Home Assistant (OQ-15, decided).

#### Scenario: R-20.1 No keep-or-delete question
- **WHEN** the user chooses "switch home"
- **THEN** the app does not ask whether to keep or delete the links, scenes and automations

#### Scenario: R-20.2 Shared data stays in the first Home Assistant
- **WHEN** the user switches home
- **THEN** the links, scenes, zones, markers and automations in the first Home Assistant are not removed

#### Scenario: R-20.3 The phone's copy is deleted
- **WHEN** the user switches home
- **THEN** the phone no longer holds the first home's links, scenes, zones and markers

#### Scenario: R-20.4 Switch back
- **WHEN** the user later switches back to the first Home Assistant
- **THEN** its links, scenes, zones, markers and automations are shown again

#### Scenario: R-20.5 Switching logs out
- **WHEN** the user switches home
- **THEN** the app is logged out of the first Home Assistant and the setup for the other Home Assistant is shown

#### Scenario: R-20.6 Switch home cancelled halfway
- **WHEN** the user cancels "switch home" before it completes
- **THEN** nothing changes and the app stays connected to the first home
