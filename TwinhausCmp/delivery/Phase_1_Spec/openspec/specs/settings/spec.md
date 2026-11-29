# settings Specification

## Purpose
Lets the user choose light or dark mode and units, set up the assistant and its providers,
see what leaves the phone and delete stored data, and reach the connection entry and the
"Devices and model" page.

## Requirements

### Requirement: R-1 Settings entries
Settings SHALL contain these entries: light and dark mode, Assistant, Units, About, Privacy, the connection entry (ha-connection) and "Devices and model" (device-linking).

#### Scenario: R-1.1 Settings lists its entries
- **WHEN** the user opens Menu > Settings
- **THEN** the entries light and dark mode, Assistant, Units, About, Privacy, connection and "Devices and model" are shown

### Requirement: R-2 Light and dark mode
Settings SHALL offer "System, light, dark". By default the app follows the phone; the user can force light or dark.

#### Scenario: R-2.1 Default is System
- **WHEN** the user has not chosen a mode
- **THEN** the mode is System

#### Scenario: R-2.2 System follows a dark phone
- **WHEN** the mode is System and the phone is in dark mode
- **THEN** the app is shown in dark mode

#### Scenario: R-2.3 System follows a light phone
- **WHEN** the mode is System and the phone is in light mode
- **THEN** the app is shown in light mode

#### Scenario: R-2.5 Forced light
- **WHEN** the user chooses light and the phone is in dark mode
- **THEN** the app is shown in light mode

#### Scenario: R-2.6 Forced dark
- **WHEN** the user chooses dark and the phone is in light mode
- **THEN** the app is shown in dark mode

### Requirement: R-3 English only
The app SHALL be in English only ("Actually, only do English").

#### Scenario: R-3.1 Phone in another language
- **WHEN** the phone's language is not English
- **THEN** the app's text is shown in English

### Requirement: R-4 Connection entry
Settings SHALL host the connection entry of the feature ha-connection (status, change address, switch home; a "not encrypted" line for http).

#### Scenario: R-4.1 Open the connection entry
- **WHEN** the user taps the connection entry in Settings
- **THEN** the connection entry of ha-connection is shown

### Requirement: R-5 Devices and model entry
Settings SHALL host the "Devices and model" page of the feature device-linking.

#### Scenario: R-5.1 Open Devices and model
- **WHEN** the user taps "Devices and model" in Settings
- **THEN** the "Devices and model" page is shown

### Requirement: R-6 Assistant switch
Settings > Assistant SHALL have one switch only: Assistant on/off. The assistant is off until the user switches it on. When it is on, whichever providers are set up are used.

#### Scenario: R-6.1 Off at first
- **WHEN** the user has never switched the assistant on
- **THEN** the assistant switch is off

#### Scenario: R-6.2 Switch on
- **WHEN** the user switches the assistant on
- **THEN** the assistant is on

#### Scenario: R-6.3 Switch off
- **WHEN** the assistant is on and the user switches it off
- **THEN** the assistant is off

#### Scenario: R-6.4 One switch only
- **WHEN** the user opens Settings > Assistant
- **THEN** the Assistant on/off is the only assistant switch; there is no separate switch per provider

#### Scenario: R-6.5 Set-up providers are used
- **WHEN** the assistant is switched on and only the Claude API is set up
- **THEN** the assistant uses the Claude API

### Requirement: R-7 Firebase is built in
The builder's own Firebase project SHALL be built into the app at build time and is switched on and off with the Assistant switch. Settings MUST NOT ask the user for Firebase details. In a build without a Firebase project, Firebase SHALL be shown greyed with "not included in this build".

#### Scenario: R-7.1 No Firebase details in Settings
- **WHEN** the user opens Settings > Assistant
- **THEN** no field for entering Firebase details is shown

#### Scenario: R-7.2 Firebase follows the Assistant switch
- **WHEN** the build contains the builder's Firebase project and the user switches the assistant on
- **THEN** Firebase is used by the assistant

#### Scenario: R-7.3 Build without a Firebase project
- **WHEN** the build contains no Firebase project and the user opens Settings > Assistant
- **THEN** Firebase is shown greyed with "not included in this build"

### Requirement: R-8 Claude API key entry
Settings > Assistant SHALL let the user paste their own Claude API key. The app SHALL check the key first with a quick test call; a rejected key shows "Anthropic didn't accept this key" and the field stays filled; when the check can't reach Anthropic, "Couldn't check the key, no connection" is shown and the key is not saved. The key SHALL be kept in the phone's keystore.

#### Scenario: R-8.1 Key accepted
- **WHEN** no Claude key is stored, the user pastes a key and saves it, and the test call accepts it
- **THEN** the key is stored and the Claude API counts as set up

#### Scenario: R-8.2 Key kept in the keystore
- **WHEN** the user saves a Claude key that the test call accepts
- **THEN** the key is kept in the phone's keystore

#### Scenario: R-8.3 Key checked first
- **WHEN** the user pastes a key and saves it
- **THEN** a quick test call checks the key before it is stored

#### Scenario: R-8.4 Key rejected
- **WHEN** the test call rejects the pasted key
- **THEN** "Anthropic didn't accept this key" is shown, the field stays filled and the key is not stored

#### Scenario: R-8.5 Anthropic not reachable
- **WHEN** the user pastes a key and saves it and the test call can't reach Anthropic
- **THEN** "Couldn't check the key, no connection" is shown and the key is not saved, so the user can try again later

### Requirement: R-9 Claude key masked
Once entered, the Claude API key SHALL be shown as •••• plus the last 4 characters and MUST never be shown in full.

#### Scenario: R-9.1 Masked display
- **WHEN** a Claude key is stored and the user opens Settings > Assistant
- **THEN** the key is shown as •••• followed by its last 4 characters

#### Scenario: R-9.2 Never shown in full
- **WHEN** a Claude key is stored
- **THEN** Settings offers no way to show the full key

### Requirement: R-10 Replace or remove the Claude key
The stored Claude API key SHALL be replaceable and removable. Removing it asks first.

#### Scenario: R-10.1 Replace the key
- **WHEN** a Claude key is stored and the user pastes a new key that the test call accepts and saves it
- **THEN** the new key replaces the old one and the masked display shows the new key's last 4 characters

#### Scenario: R-10.2 Remove the key
- **WHEN** a Claude key is stored and the user removes it and confirms
- **THEN** the key is deleted from the phone and the Claude API no longer counts as set up

#### Scenario: R-10.3 Removing asks first
- **WHEN** a Claude key is stored and the user taps remove
- **THEN** a confirmation is asked and the key is not deleted yet

#### Scenario: R-10.4 Removing cancelled
- **WHEN** the user cancels the confirmation for removing the key
- **THEN** the key stays stored

### Requirement: R-11 Default assistant provider
With both providers set up (Firebase and the Claude API), the user SHALL pick a default provider in Settings. Until one is picked, the default is Firebase, because it handles live voice. With only one provider set up, no default choice is shown.

#### Scenario: R-11.1 Choice offered with both providers
- **WHEN** Firebase and the Claude API are both set up and the user opens Settings > Assistant
- **THEN** a choice of default provider between Firebase and the Claude API is offered

#### Scenario: R-11.2 Picked provider is the default
- **WHEN** both providers are set up and the user picks the Claude API as default
- **THEN** the assistant uses the Claude API by default

#### Scenario: R-11.3 Firebase until a default is picked
- **WHEN** both providers are set up and the user has not picked a default
- **THEN** the default provider is Firebase

#### Scenario: R-11.4 No choice with one provider
- **WHEN** only one provider is set up and the user opens Settings > Assistant
- **THEN** no default-provider choice is shown

### Requirement: R-12 Temperature unit
Settings > Units SHALL offer temperature in °C or °F; it follows the phone's region until changed, and is °C when the phone gives no unit. Temperatures SHALL be shown and set in the chosen unit everywhere.

#### Scenario: R-12.1 Default follows the phone
- **WHEN** the user has not chosen a temperature unit
- **THEN** temperatures are shown in the temperature unit of the phone's region

#### Scenario: R-12.2 Fahrenheit chosen
- **WHEN** the user chooses °F
- **THEN** temperatures are shown in °F

#### Scenario: R-12.3 Celsius chosen
- **WHEN** the user chooses °C
- **THEN** temperatures are shown in °C

#### Scenario: R-12.4 Phone gives no unit
- **WHEN** the user has not chosen a temperature unit and the phone gives no temperature unit
- **THEN** temperatures are shown in °C

#### Scenario: R-12.5 Temperatures are set in the chosen unit
- **WHEN** the user has chosen °F and sets a temperature anywhere in the app
- **THEN** the temperature is set in °F

### Requirement: R-13 Wind speed unit
Settings > Units SHALL offer wind speed in km/h, m/s or mph; it follows the phone's region until changed.

#### Scenario: R-13.1 km/h chosen
- **WHEN** the user chooses km/h
- **THEN** wind speeds are shown in km/h

#### Scenario: R-13.2 m/s chosen
- **WHEN** the user chooses m/s
- **THEN** wind speeds are shown in m/s

#### Scenario: R-13.3 mph chosen
- **WHEN** the user chooses mph
- **THEN** wind speeds are shown in mph

#### Scenario: R-13.4 Default follows the phone
- **WHEN** the user has not chosen a wind speed unit
- **THEN** wind speeds are shown in the wind speed unit of the phone's region

### Requirement: R-14 Time format
Settings > Units SHALL offer the time format 24-hour or 12-hour; it follows the phone's region until changed. Times SHALL be shown and set in the chosen format everywhere.

#### Scenario: R-14.1 24-hour chosen
- **WHEN** the user chooses 24-hour
- **THEN** times are shown in 24-hour format

#### Scenario: R-14.2 12-hour chosen
- **WHEN** the user chooses 12-hour
- **THEN** times are shown in 12-hour format

#### Scenario: R-14.3 Default follows the phone
- **WHEN** the user has not chosen a time format
- **THEN** times are shown in the time format of the phone's region

#### Scenario: R-14.4 Times are set in the chosen format
- **WHEN** the user has chosen 12-hour and sets a time anywhere in the app
- **THEN** the time is set in 12-hour format

### Requirement: R-15 About
Settings > About SHALL show the app version and build, the open-source licences, a link to the GitHub repository, and "Report a problem" linking to GitHub issues. Both links open in the phone's browser.

#### Scenario: R-15.1 Version and build
- **WHEN** the user opens Settings > About
- **THEN** the app version and build are shown

#### Scenario: R-15.2 Open-source licences
- **WHEN** the user opens the open-source licences in About
- **THEN** the open-source licences are shown

#### Scenario: R-15.3 Repository link
- **WHEN** the user taps the link to the repository in About
- **THEN** the GitHub repository opens in the phone's browser

#### Scenario: R-15.4 Report a problem
- **WHEN** the user taps "Report a problem" in About
- **THEN** the repository's GitHub issues open in the phone's browser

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

### Requirement: R-17 Delete assistant conversations
Settings > Privacy SHALL have a button to delete the stored assistant conversations. It asks first: "Delete all conversations?" with Delete / Cancel.

#### Scenario: R-17.1 Conversations deleted
- **WHEN** assistant conversations are stored and the user taps the button and then Delete
- **THEN** no assistant conversation is stored on the phone any more

#### Scenario: R-17.2 Asks first
- **WHEN** the user taps the button to delete the assistant conversations
- **THEN** "Delete all conversations?" is asked with Delete / Cancel and nothing is deleted yet

#### Scenario: R-17.3 Cancelled
- **WHEN** the user taps Cancel on "Delete all conversations?"
- **THEN** the stored conversations stay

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

### Requirement: R-19 Automations in Home Assistant on delete all
When all app data is deleted and automations are already in Home Assistant, the app SHALL ask whether to remove them in Home Assistant too. If Home Assistant is not reachable, deleting is allowed: it deletes on the phone and tells the user once that the automations in Home Assistant couldn't be removed; there is no later retry.

#### Scenario: R-19.1 Asks about Home Assistant
- **WHEN** the user confirms deleting all app data and automations from the app are in Home Assistant
- **THEN** the app asks whether to remove them in Home Assistant too

#### Scenario: R-19.2 Removed in Home Assistant too
- **WHEN** the user chooses to remove the automations in Home Assistant too and Home Assistant is reachable
- **THEN** those automations are removed in Home Assistant

#### Scenario: R-19.3 Kept in Home Assistant
- **WHEN** the user chooses not to remove the automations in Home Assistant
- **THEN** those automations stay in Home Assistant

#### Scenario: R-19.4 Home Assistant not reachable
- **WHEN** the user deletes all app data, chooses to remove the automations in Home Assistant too, and Home Assistant is not reachable
- **THEN** the data on the phone is deleted and the user is told the automations in Home Assistant couldn't be removed

#### Scenario: R-19.5 No later retry
- **WHEN** the automations in Home Assistant couldn't be removed during delete all and Home Assistant becomes reachable again
- **THEN** the app does not try to remove them again

### Requirement: R-20 Settings without a Home Assistant connection
Settings SHALL work while Home Assistant is not connected: theme, units, assistant, privacy, about and the connection entry all work; only things that need Home Assistant (renaming, removing automations there) wait.

#### Scenario: R-20.1 Theme and units while not connected
- **WHEN** Home Assistant is not connected and the user changes the light and dark mode or a unit
- **THEN** the change is applied

#### Scenario: R-20.2 Assistant settings while not connected
- **WHEN** Home Assistant is not connected and the user switches the assistant on or off
- **THEN** the change is applied

#### Scenario: R-20.3 About, privacy and connection entry while not connected
- **WHEN** Home Assistant is not connected and the user opens About, Privacy or the connection entry
- **THEN** it is shown and works
