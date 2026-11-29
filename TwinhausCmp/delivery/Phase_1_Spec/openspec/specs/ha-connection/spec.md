# ha-connection Specification

## Purpose
Lets the user connect the app to their Home Assistant at first start, keeps that connection
working at home and away, and lets them see, change or switch it later in Settings.

## Requirements

### Requirement: R-1 Setup at first start
The app SHALL start with the Home Assistant setup when no Home Assistant is connected. There is no demo mode.

#### Scenario: R-1.1 First start shows the setup
- **WHEN** the app starts and no Home Assistant has been connected
- **THEN** the Home Assistant setup is shown

#### Scenario: R-1.2 No demo mode
- **WHEN** the setup is shown
- **THEN** it offers no way to use the app without connecting a Home Assistant

#### Scenario: R-1.3 Later starts skip the setup
- **WHEN** the app starts and a Home Assistant is connected
- **THEN** the app opens at home level and the setup is not shown

### Requirement: R-2 Check the address first
The app SHALL check the typed address before opening the login page. When the check fails, the app SHALL say what is wrong in plain words and let the user fix it. Each of these errors has its own message: can't reach; not Home Assistant; certificate problem (invalid or self-signed); Home Assistant version too old (older than the oldest version that has every interface the app uses, set in the plan).

#### Scenario: R-2.1 Address cannot be reached
- **WHEN** the user enters an address that can't be reached
- **THEN** the app says in plain words that the address can't be reached, the login page is not opened, and the address stays editable

#### Scenario: R-2.2 Address is not a Home Assistant
- **WHEN** the user enters an address that answers but isn't a Home Assistant
- **THEN** the app says in plain words that the address isn't a Home Assistant, the login page is not opened, and the address stays editable

#### Scenario: R-2.4 Invalid certificate
- **WHEN** the user enters an https address whose certificate is invalid
- **THEN** the app shows the certificate-problem message, the login page is not opened, and the address stays editable

#### Scenario: R-2.5 Self-signed certificate
- **WHEN** the user enters an https address whose certificate is self-signed
- **THEN** the app shows the certificate-problem message with a warning and the certificate fingerprint, and offers to trust it

#### Scenario: R-2.7 Self-signed certificate trusted
- **WHEN** the user trusts the self-signed certificate
- **THEN** the app continues to the login

#### Scenario: R-2.8 Trust remembered for that address
- **WHEN** the user has trusted a self-signed certificate and the app connects to that address again with the same certificate
- **THEN** the app does not ask again

#### Scenario: R-2.9 Trust not given
- **WHEN** the user does not trust the self-signed certificate during setup
- **THEN** the user stays on the address step and can edit it, and no login opens

#### Scenario: R-2.10 Trusted certificate changes
- **WHEN** the self-signed certificate at a trusted address changes
- **THEN** the app stops, shows the new fingerprint with a warning and asks to trust it again

#### Scenario: R-2.6 Home Assistant version too old
- **WHEN** the user enters the address of a Home Assistant whose version is too old
- **THEN** the app shows the version-too-old message, the login page is not opened, and the address stays editable

#### Scenario: R-2.3 Address is a reachable Home Assistant
- **WHEN** the user enters the address of a reachable Home Assistant
- **THEN** the app continues to the login

### Requirement: R-3 One address at home and away
The app SHALL use one Home Assistant address, entered by the user, that works at home and away.

#### Scenario: R-3.1 Single address
- **WHEN** a Home Assistant is connected
- **THEN** the app holds exactly one address for it, the one the user entered

### Requirement: R-4 Plain http allowed with warning
The app SHALL allow plain http addresses and SHALL show that the connection is not encrypted: once during setup and as a line in the Settings connection entry.

#### Scenario: R-4.1 Plain http address in setup
- **WHEN** the user enters an address that starts with http://
- **THEN** the app accepts it and shows once that the connection is not encrypted

#### Scenario: R-4.2 https address
- **WHEN** the user enters an address that starts with https://
- **THEN** no warning about an unencrypted connection is shown

#### Scenario: R-4.3 Plain http line in Settings
- **WHEN** the user opens the connection entry while the address starts with http://
- **THEN** a line says that the connection is not encrypted

### Requirement: R-5 Browser login by default
The app SHALL log in on Home Assistant's own page by default, and SHALL get its token from that login.

#### Scenario: R-5.1 Login page is the default
- **WHEN** the address check succeeds
- **THEN** Home Assistant's own login page is opened

#### Scenario: R-5.2 Successful browser login
- **WHEN** the user logs in on Home Assistant's page
- **THEN** the app gets a token and is connected

#### Scenario: R-5.3 Browser login cancelled
- **WHEN** the user cancels the browser login
- **THEN** the app goes back to the address step with a short reason and "try again", and the token option stays visible

#### Scenario: R-5.4 Browser login failed
- **WHEN** the browser login fails
- **THEN** the app goes back to the address step with a short reason and "try again", and the token option stays visible

### Requirement: R-6 Public page that names the app
For the browser login the app SHALL identify itself to Home Assistant by a public page (its client_id) that declares the redirect address. The page SHALL be a one-page site from this public repository on GitHub Pages.

#### Scenario: R-6.1 Login identifies the app by the public page (manual)
- **WHEN** Home Assistant's login page is opened from the app
- **THEN** the page Home Assistant shows the app as is the GitHub Pages site of this repository

### Requirement: R-7 Use a token instead
The setup SHALL offer "use a token instead" as a small second option, where the user pastes a long-lived token.

#### Scenario: R-7.1 Option is offered
- **WHEN** the address check succeeds
- **THEN** a small "use a token instead" option is offered next to the browser login

#### Scenario: R-7.2 Pasted token connects
- **WHEN** the user chooses "use a token instead" and pastes a valid long-lived token
- **THEN** the app is connected

#### Scenario: R-7.3 Pasted token rejected
- **WHEN** Home Assistant does not accept the pasted token
- **THEN** the app says "Home Assistant didn't accept this token" and the field stays filled so the user can fix it

### Requirement: R-8 Token refresh
The app SHALL refresh its token itself, without asking the user to log in again while the refresh works.

#### Scenario: R-8.1 Token is refreshed
- **WHEN** the token obtained from the browser login expires
- **THEN** the app gets a fresh token and stays connected without asking the user

### Requirement: R-9 Token storage
The Home Assistant token MUST live in the platform keystore and MUST NOT appear in code, resources or logs.

#### Scenario: R-9.1 Token kept in the keystore
- **WHEN** the app gets a token by either login
- **THEN** the token is stored in the platform keystore

#### Scenario: R-9.2 Token never logged
- **WHEN** the app connects, refreshes its token or fails to connect
- **THEN** no log line contains the token

### Requirement: R-10 User who is not an administrator
When the logged-in user is not a Home Assistant administrator the app SHALL work, and renaming SHALL be disabled with a short note why.

#### Scenario: R-10.1 Non-administrator can use the app
- **WHEN** a user who is not a Home Assistant administrator logs in
- **THEN** the app is connected and works

#### Scenario: R-10.2 Renaming disabled with a note
- **WHEN** a user who is not a Home Assistant administrator is connected
- **THEN** renaming is disabled and a short note says why

#### Scenario: R-10.3 Administrator can rename
- **WHEN** a Home Assistant administrator is connected
- **THEN** renaming is available

### Requirement: R-11 Home Assistant not reachable
From the first second the connection is lost, the app SHALL show the last known states, greyed, and SHALL disable controls until it reconnects. When retrying has not succeeded after about 30 s, the banner SHALL turn into "Not connected".

#### Scenario: R-11.1 Last known states greyed at once
- **WHEN** the connection is lost
- **THEN** the last known states are shown, greyed, from the first second

#### Scenario: R-11.2 Banner turns into Not connected
- **WHEN** the app has retried for about 30 s without success
- **THEN** the banner changes from "Reconnecting..." to "Not connected"

#### Scenario: R-11.3 Controls disabled at once
- **WHEN** the connection is lost
- **THEN** controls are disabled from the first second

### Requirement: R-12 Automatic reconnect
When the connection drops while the app is in use, the app SHALL retry in the background, the banner SHALL show "Reconnecting..." while it retries, and controls SHALL come back when it is connected.

#### Scenario: R-12.1 Retry in the background
- **WHEN** the connection drops while the app is in use
- **THEN** the app retries the connection without the user doing anything

#### Scenario: R-12.2 Banner shows Reconnecting
- **WHEN** the app is retrying and about 30 s have not yet passed
- **THEN** the banner shows "Reconnecting..."

#### Scenario: R-12.3 Controls come back
- **WHEN** a retry succeeds
- **THEN** controls are enabled again

### Requirement: R-18 Retries stop after 5 minutes
The app SHALL stop retrying after 5 minutes without success and then wait for the user to tap the banner.

#### Scenario: R-18.1 Retrying stops
- **WHEN** the app has retried for 5 minutes without success
- **THEN** the app stops retrying

#### Scenario: R-18.2 Tapping the banner retries
- **WHEN** the app has stopped retrying and the user taps the banner
- **THEN** the app tries to connect again

### Requirement: R-13 Failed command
When a command to Home Assistant fails, the app SHALL revert the model and show a short message.

#### Scenario: R-13.1 Model reverted
- **WHEN** a command sent to Home Assistant fails
- **THEN** the model goes back to the state before the command

#### Scenario: R-13.2 Short message
- **WHEN** a command sent to Home Assistant fails
- **THEN** a short message is shown

### Requirement: R-14 Connection status in Settings
The connection entry in Settings SHALL show the status: connected or not, the address, the Home Assistant version and the user name.

#### Scenario: R-14.1 Status while connected
- **WHEN** the user opens the connection entry while connected
- **THEN** it shows connected, the address, the Home Assistant version and the user name

#### Scenario: R-14.2 Status while not connected
- **WHEN** the user opens the connection entry while Home Assistant can't be reached
- **THEN** it shows not connected and the address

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

### Requirement: R-17 No separate log out
The connection entry SHALL NOT offer a separate log out button; "switch home" logs out.

#### Scenario: R-17.1 No log out button
- **WHEN** the user opens the connection entry
- **THEN** it offers see status, change address and switch home, and no log out button

### Requirement: R-19 Login can no longer be renewed
When the login can no longer be renewed (for example a revoked token), the app SHALL show a banner "Please log in again"; tapping it SHALL open the login, and links, scenes and automations SHALL stay.

#### Scenario: R-19.1 Banner shown
- **WHEN** the app's login can no longer be renewed
- **THEN** a banner "Please log in again" is shown

#### Scenario: R-19.2 Tapping opens the login
- **WHEN** the user taps the "Please log in again" banner
- **THEN** the login opens

#### Scenario: R-19.3 Data stays
- **WHEN** the user logs in again after the banner
- **THEN** the links, scenes and automations are still there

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
