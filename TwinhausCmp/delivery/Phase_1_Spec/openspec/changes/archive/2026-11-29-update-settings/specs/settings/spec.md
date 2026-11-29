## MODIFIED Requirements

### Requirement: R-16 Privacy explanation
Settings > Privacy SHALL explain what goes to Home Assistant, what goes to the chosen assistant provider, and that nothing else leaves the phone. While the assistant is off, it SHALL say that nothing goes to a provider.

#### Scenario: R-16.1 What goes to Home Assistant
- **WHEN** the user opens Settings > Privacy
- **THEN** it explains what goes to Home Assistant

#### Scenario: R-16.2 What goes to the assistant provider
- **WHEN** the assistant is on and the user opens Settings > Privacy
- **THEN** it explains what goes to the chosen assistant provider

#### Scenario: R-16.3 Nothing else leaves the phone
- **WHEN** the user opens Settings > Privacy
- **THEN** it states that nothing else leaves the phone

#### Scenario: R-16.4 Assistant off
- **WHEN** the assistant is off and the user opens Settings > Privacy
- **THEN** it says that nothing goes to a provider

#### Scenario: R-16.5 Shared data kept in Home Assistant
- **WHEN** the user opens Settings > Privacy
- **THEN** it says that scenes, zones, device links and placed markers are kept in Home Assistant

### Requirement: R-18 Delete all app data
Settings > Privacy SHALL let the user delete all app data with a confirmation. "Everything": links, scenes, automations, conversations, settings, the connection, token and Claude key, deleted on this phone, the phone's copy of the shared data included. The shared scenes, zones, links and markers SHALL stay in Home Assistant for the other phones, without asking (OQ-21, decided). The app then goes back to the first-start setup.

#### Scenario: R-18.1 Confirmation first
- **WHEN** the user taps delete all app data
- **THEN** a confirmation is asked and nothing is deleted yet

#### Scenario: R-18.2 Confirmed
- **WHEN** the user confirms deleting all app data
- **THEN** the links, scenes, automations, conversations, settings, the connection, the token and the Claude key are deleted from the phone

#### Scenario: R-18.3 Cancelled
- **WHEN** the user cancels the confirmation
- **THEN** nothing is deleted

#### Scenario: R-18.4 Back to the first-start setup
- **WHEN** all app data has been deleted
- **THEN** the app shows the first-start setup

#### Scenario: R-18.5 Shared data stays in Home Assistant
- **WHEN** the user confirms deleting all app data
- **THEN** the scenes, zones, device links and placed markers in Home Assistant are not removed

#### Scenario: R-18.6 No question about the shared data
- **WHEN** the user confirms deleting all app data
- **THEN** the app does not ask whether to remove the scenes, zones, device links and placed markers in Home Assistant
