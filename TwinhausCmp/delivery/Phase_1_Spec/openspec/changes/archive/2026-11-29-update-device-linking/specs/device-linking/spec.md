## REMOVED Requirements

### Requirement: R-1 When the linking setup runs
**Reason**: With links kept in Home Assistant, a user who is not an administrator can no longer link (OQ-26, decided), so scenario R-1.6 ("A non-administrator can link") no longer holds, and the setup does not start on a phone that finds links already there (OQ-27, decided).
**Migration**: Replaced by R-25 (when the linking setup runs) and R-26 (users who are not administrators). Nothing is built yet.

### Requirement: R-3 Link table kept per phone
**Reason**: The owner wants "linking" "synced through all devices from this house", kept in Home Assistant ("If it is doable through home assistant let's do it like that", notes/shared-storage-update.md, 2026-11-29). Its scenario R-3.2 ("A second phone links again") no longer holds.
**Migration**: Replaced by R-23 (links kept in Home Assistant). Nothing is built yet, so no stored links move.

## MODIFIED Requirements

### Requirement: R-19 Renaming in Home Assistant
Renaming a device or room in the app SHALL change the real name "In Home Assistant" (needs an administrator); otherwise renaming is disabled with a short note why. A device rename changes "The device": the Home Assistant device's name; a multi-bulb lamp: the app's name for the group (kept by the app in Home Assistant with the lamp's link and shared, OQ-28, decided; also needs an administrator) plus each device. A room linked to no area cannot be renamed. A failed rename keeps the old name with a short message.

#### Scenario: R-19.1 Administrator renames a device
- **WHEN** an administrator renames a device in the app
- **THEN** the Home Assistant device's name is changed

#### Scenario: R-19.2 Administrator renames a room
- **WHEN** an administrator renames a room in the app
- **THEN** the name of the room's linked area is changed in Home Assistant

#### Scenario: R-19.3 Renaming disabled for a non-administrator
- **WHEN** a user who is not an administrator opens a device or room on the Devices and model page
- **THEN** renaming is disabled and a short note says why

#### Scenario: R-19.4 Renaming a multi-bulb lamp's group
- **WHEN** an administrator renames a lamp that has several linked entities
- **THEN** the app's name for the group is changed

#### Scenario: R-19.8 Group name kept in the app
- **WHEN** an administrator renames a lamp that has several linked entities
- **THEN** the new group name is kept by the app, not as a Home Assistant device name

#### Scenario: R-19.9 Renaming a group needs an administrator
- **WHEN** a user who is not an administrator opens a lamp that has several linked entities
- **THEN** renaming the group is disabled

#### Scenario: R-19.10 A room linked to no area cannot be renamed
- **WHEN** the user opens a model room that is linked to no area
- **THEN** renaming the room is not offered

#### Scenario: R-19.5 Renaming each device of a multi-bulb lamp
- **WHEN** an administrator renames one of the devices of a lamp that has several linked entities
- **THEN** that Home Assistant device's name is changed

#### Scenario: R-19.6 Failed rename keeps the old name
- **WHEN** a rename fails
- **THEN** the old name stays

#### Scenario: R-19.7 Failed rename shows a short message
- **WHEN** a rename fails
- **THEN** a short message is shown

#### Scenario: R-19.11 Group name shared
- **WHEN** an administrator renames a multi-bulb lamp's group on one phone
- **THEN** another phone connected to the same Home Assistant shows the new group name

## ADDED Requirements

### Requirement: R-23 Links kept in Home Assistant
The links "model device -> Home Assistant entity" SHALL be kept in Home Assistant, so that every phone connected to the same Home Assistant shares them: "All created scenes, automations, linking, etc. Should be synced through all devices from this house"; "If it is doable through home assistant let's do it like that".

#### Scenario: R-23.1 A confirmed link is kept after a restart
- **WHEN** the user confirms a link and the app is restarted
- **THEN** the link is still there

#### Scenario: R-23.2 A second phone has the links of the first
- **WHEN** the app on a second phone connects to the same Home Assistant after links were confirmed on the first phone
- **THEN** the second phone has those links without linking again

#### Scenario: R-23.3 A link changed on one phone is changed on another phone
- **WHEN** the user relinks or unlinks a device on one phone
- **THEN** another phone connected to the same Home Assistant shows the device with the changed link

### Requirement: R-24 Placed markers are shared
A placed marker SHALL be kept in Home Assistant, so that every phone connected to the same Home Assistant shows it at the same spot (notes/shared-storage-update.md, handed over: "so markers are shared too").

#### Scenario: R-24.1 A marker placed on one phone is on another phone
- **WHEN** the user places a marker on one phone
- **THEN** another phone connected to the same Home Assistant shows the marker at the same spot

#### Scenario: R-24.2 A marker moved on one phone moves on another phone
- **WHEN** the user moves a placed marker on one phone
- **THEN** another phone connected to the same Home Assistant shows the marker at its new spot

#### Scenario: R-24.3 A marker removed on one phone is gone on another phone
- **WHEN** the user removes a placed marker on one phone
- **THEN** another phone connected to the same Home Assistant no longer shows the marker

### Requirement: R-25 When the linking setup runs
The linking setup SHALL run "Right after login" when the Home Assistant has no links yet; it can be skipped and finished later in Settings. Left halfway it "Restart"s: links confirmed earlier are kept and offered again. Skipping opens home level. When links already exist, the app SHALL open at home level with them and Settings > Devices and model still offers the setup (OQ-27, decided).

#### Scenario: R-25.1 Setup follows the Home Assistant setup
- **WHEN** the Home Assistant setup completes and that Home Assistant has no links yet
- **THEN** the linking setup starts

#### Scenario: R-25.2 Setup can be skipped
- **WHEN** the user skips the linking setup
- **THEN** the linking setup closes

#### Scenario: R-25.3 Setup can be finished later in Settings
- **WHEN** the user has skipped the linking setup and opens Settings > Devices and model
- **THEN** the linking setup can be started from there

#### Scenario: R-25.4 Setup left halfway starts over
- **WHEN** the user left the linking setup halfway and starts it again
- **THEN** the linking setup starts over

#### Scenario: R-25.5 Links confirmed earlier are kept on restart
- **WHEN** the user left the linking setup halfway after confirming some links and starts it again
- **THEN** the links confirmed earlier are kept

#### Scenario: R-25.6 Links confirmed earlier are offered again
- **WHEN** the restarted linking setup reaches a room or device whose link was confirmed earlier
- **THEN** that link is offered again

#### Scenario: R-25.7 Skipping opens home level
- **WHEN** the user skips the linking setup
- **THEN** the app opens at home level

#### Scenario: R-25.8 Links already there
- **WHEN** the Home Assistant setup completes and that Home Assistant already has links
- **THEN** the linking setup does not start and the app opens at home level with those links

#### Scenario: R-25.9 Setup still offered with links there
- **WHEN** links already exist and the user opens Settings > Devices and model
- **THEN** the linking setup can be started from there

### Requirement: R-26 Users who are not administrators
A user who is not a Home Assistant administrator SHALL see and use the shared links; the linking setup, relinking, unlinking and placing markers SHALL be disabled with a short note why (OQ-26, decided).

#### Scenario: R-26.1 Shared links used
- **WHEN** a user who is not an administrator opens the 3D house
- **THEN** the devices are linked as the shared links say

#### Scenario: R-26.2 Linking setup disabled with a note
- **WHEN** a user who is not an administrator opens Settings > Devices and model
- **THEN** starting the linking setup is disabled and a short note says why

#### Scenario: R-26.3 Relinking and unlinking disabled
- **WHEN** a user who is not an administrator taps a device on Devices and model
- **THEN** relinking and unlinking it are disabled

#### Scenario: R-26.4 Placing a marker disabled
- **WHEN** a user who is not an administrator opens a "not in the model yet" device
- **THEN** "Place in the house" is disabled

#### Scenario: R-26.5 No setup after login
- **WHEN** the Home Assistant setup of a user who is not an administrator completes
- **THEN** the linking setup does not start

### Requirement: R-27 The last saved change counts
When two phones change the same link or marker, the last one saved SHALL count; the other phone SHALL show it as soon as Home Assistant reports it (OQ-29, decided).

#### Scenario: R-27.1 Last save wins
- **WHEN** one phone links a model device to one entity and another phone then links it to a different entity
- **THEN** both phones show the model device linked to the entity the second phone chose

### Requirement: R-28 Links without a connection
While Home Assistant is not reachable, relinking, unlinking and placing markers SHALL be disabled until it is reachable again; the phone's copy of the links SHALL keep the 3D house working (OQ-30, decided).

#### Scenario: R-28.1 Relinking and unlinking disabled
- **WHEN** Home Assistant is not reachable and the user taps a device on Devices and model
- **THEN** relinking and unlinking it are disabled

#### Scenario: R-28.2 Placing a marker disabled
- **WHEN** Home Assistant is not reachable
- **THEN** placing, moving and removing a marker are disabled

#### Scenario: R-28.3 The phone's copy keeps the house working
- **WHEN** the app starts while Home Assistant is not reachable
- **THEN** the 3D house shows the devices with the links from the last connection
