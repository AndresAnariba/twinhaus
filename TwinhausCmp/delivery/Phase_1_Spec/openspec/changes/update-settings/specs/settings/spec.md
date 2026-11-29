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
