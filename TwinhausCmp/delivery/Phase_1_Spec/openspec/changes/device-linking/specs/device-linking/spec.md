# Spec Delta

## Purpose

Links the rooms and devices of the 3D model to Home Assistant areas and entities, keeps
those links on the phone, and offers the "Devices and model" page in Settings.

## ADDED Requirements

### Requirement: R-1 When the linking setup runs
The linking setup SHALL run "Right after login": straight after the Home Assistant setup. It can be skipped and finished later in Settings.

#### Scenario: R-1.1 Setup follows the Home Assistant setup
- **WHEN** the Home Assistant setup completes
- **THEN** the linking setup starts

#### Scenario: R-1.2 Setup can be skipped
- **WHEN** the user skips the linking setup
- **THEN** the linking setup closes

#### Scenario: R-1.3 Setup can be finished later in Settings
- **WHEN** the user has skipped the linking setup and opens Settings > Devices and model
- **THEN** the linking setup can be started from there

### Requirement: R-2 Linkable kinds
The app SHALL link "Four kinds": lamps, radiators, speakers, robot vacuum. Entities of any other kind MUST NOT be offered for linking.

#### Scenario: R-2.1 A linkable kind is offered
- **WHEN** Home Assistant has a lamp, a radiator, a speaker or a robot vacuum entity
- **THEN** that entity can be offered for linking

#### Scenario: R-2.2 Another kind is not offered
- **WHEN** Home Assistant has an entity that is not a lamp, radiator, speaker or robot vacuum
- **THEN** that entity is not offered for linking

### Requirement: R-3 Link table kept per phone
The link table "model device -> Home Assistant entity" SHALL live in the app, kept per phone, in the phone's private storage; a second phone links again.

#### Scenario: R-3.1 A confirmed link is kept on the phone
- **WHEN** the user confirms a link and the app is restarted
- **THEN** the link is still there

#### Scenario: R-3.2 A second phone links again
- **WHEN** the app on a second phone connects to the same Home Assistant
- **THEN** it has no links from the first phone and the user links again on that phone

### Requirement: R-4 Registries as the source
The setup SHALL read areas, devices and entities from the Home Assistant registries.

#### Scenario: R-4.1 Setup reads the registries
- **WHEN** the linking setup starts
- **THEN** the areas, devices and entities are read from the Home Assistant registries

### Requirement: R-5 Manifest entityId as a first guess
The manifest's entityId of a model device SHALL be used as a first guess for its link.

#### Scenario: R-5.1 The manifest's entityId is the first guess
- **WHEN** a model device has an entityId in the manifest and that entity exists in Home Assistant
- **THEN** that entity is offered as the first guess for the model device

### Requirement: R-6 Rooms first
The setup SHALL link rooms first: each room matched to an area by name, confirmed or corrected. Devices are linked after the rooms.

#### Scenario: R-6.1 Rooms come before devices
- **WHEN** the linking setup starts
- **THEN** the rooms step is shown before any device is linked

#### Scenario: R-6.2 Room matched to an area by name
- **WHEN** a model room's name matches the name of a Home Assistant area
- **THEN** that area is suggested for the room

#### Scenario: R-6.3 Room match confirmed
- **WHEN** the user confirms the suggested area for a room
- **THEN** the room is linked to that area

#### Scenario: R-6.4 Room match corrected
- **WHEN** the user corrects the suggestion and chooses a different area for a room
- **THEN** the room is linked to the area the user chose

### Requirement: R-7 Devices room by room
After the rooms, the setup SHALL link devices room by room, offering entities of the same kind in the matched area, best name match first.

#### Scenario: R-7.1 Devices are linked room by room
- **WHEN** the rooms step is done
- **THEN** the devices are presented one room at a time

#### Scenario: R-7.2 Only entities of the same kind in the matched area
- **WHEN** a model device of one kind is linked in a room
- **THEN** the candidates are the entities of the same kind in that room's matched area

#### Scenario: R-7.3 Best name match first
- **WHEN** several candidates are offered for a model device
- **THEN** the best name match is first

#### Scenario: R-7.4 Device match confirmed
- **WHEN** the user confirms a candidate for a model device
- **THEN** the model device is linked to that entity

### Requirement: R-8 When nothing matches well by name
When nothing matches well by name, the setup SHALL "Pick from list": the candidates of that kind, best guess first; the user picks or skips.

#### Scenario: R-8.1 Candidates listed, best guess first
- **WHEN** no entity matches a model device well by name
- **THEN** a list of the candidates of that kind is shown with the best guess first

#### Scenario: R-8.2 User picks from the list
- **WHEN** the user picks an entity from that list
- **THEN** the model device is linked to that entity

#### Scenario: R-8.3 User skips
- **WHEN** the user skips the model device
- **THEN** the model device stays without a link

### Requirement: R-9 Visual confirmation
Confirming SHALL be visual: the 3D view zooms to the device being confirmed.

#### Scenario: R-9.1 The view zooms to the device
- **WHEN** a model device is shown for confirmation
- **THEN** the 3D view zooms to that device

### Requirement: R-10 Confirming per kind
Confirming SHALL work "Per kind": a button flashes a real lamp, a speaker plays a short sound, the robot plays its locate sound, a radiator is confirmed by name and room.

#### Scenario: R-10.1 Flash a lamp
- **WHEN** the user presses the flash button while confirming a lamp that supports flashing
- **THEN** the real lamp is flashed with light.turn_on and flash: short

#### Scenario: R-10.2 Speaker plays a short sound
- **WHEN** the user asks to hear the speaker being confirmed
- **THEN** the real speaker plays a short sound

#### Scenario: R-10.3 Robot plays its locate sound
- **WHEN** the user asks to hear the robot vacuum being confirmed
- **THEN** the real robot vacuum plays its locate sound

#### Scenario: R-10.4 Radiator by name and room
- **WHEN** a radiator is shown for confirmation
- **THEN** the candidate is shown with its name and its room

### Requirement: R-11 Several entities for one model device
The app SHALL allow several entities to be linked to one model device ("App links many"), for example a lamp with several bulbs; the app treats them as one.

#### Scenario: R-11.1 A second entity is linked to the same model device
- **WHEN** the user links another entity to a model device that already has a link
- **THEN** both entities are linked to that model device

#### Scenario: R-11.2 Shown as one device
- **WHEN** a model device has several linked entities
- **THEN** it is shown as one device

#### Scenario: R-11.3 One command reaches every linked entity
- **WHEN** the user switches a model device that has several linked entities
- **THEN** the command is sent to every linked entity

### Requirement: R-12 Leftovers on both sides
The app SHALL show the leftovers on both sides: model devices without entity, and entities without model device.

#### Scenario: R-12.1 Model devices without entity
- **WHEN** a model device has no link
- **THEN** it is listed among the model devices without entity

#### Scenario: R-12.2 Entities without model device
- **WHEN** an entity of a linkable kind is linked to no model device
- **THEN** it is listed among the entities without model device

### Requirement: R-13 Device added later in Home Assistant
A device added later in Home Assistant SHALL appear at once in its room's list as "not in the model yet" and can be controlled from the list. New entities are noticed by subscribing to registry update events.

#### Scenario: R-13.1 New entity appears at once
- **WHEN** an entity of a linkable kind is added in Home Assistant in an area linked to a room
- **THEN** it appears at once in that room's list marked "not in the model yet"

#### Scenario: R-13.2 Controlled from the list
- **WHEN** the user controls a "not in the model yet" device from the room's list
- **THEN** the command is sent to that entity

### Requirement: R-14 Renamed in Home Assistant
When an entity is renamed in Home Assistant, the link SHALL be kept by the registry id.

#### Scenario: R-14.1 Link survives a rename
- **WHEN** a linked entity is renamed in Home Assistant
- **THEN** the model device stays linked to it

### Requirement: R-15 Removed in Home Assistant
When a linked entity is removed in Home Assistant, the model device SHALL show as "not linked" until the next rebuild.

#### Scenario: R-15.1 Removed entity leaves the model device not linked
- **WHEN** the entity linked to a model device is removed in Home Assistant
- **THEN** the model device shows as "not linked"

### Requirement: R-16 Model rebuilt with new devices
When the model is rebuilt with new devices, the app SHALL "Keep + ask new": existing links stay; the app asks only about new model devices.

#### Scenario: R-16.1 Existing links stay
- **WHEN** the model is rebuilt and a model device that was linked is still in it
- **THEN** its link stays

#### Scenario: R-16.2 Only new model devices are asked about
- **WHEN** the model is rebuilt with new model devices
- **THEN** the app asks only about the new model devices

### Requirement: R-17 Placing a marker
For a device the model does not have, the user SHALL be able to "Tap where it is": open the room, tap the spot; a plain marker appears there until the model is rebuilt; it can be moved or removed.

#### Scenario: R-17.1 Tap the spot to place a marker
- **WHEN** the user, placing a marker, opens the room and taps a spot
- **THEN** a plain marker appears at that spot

#### Scenario: R-17.2 Move a marker
- **WHEN** the user moves a placed marker
- **THEN** the marker is shown at its new spot

#### Scenario: R-17.3 Remove a marker
- **WHEN** the user removes a placed marker
- **THEN** the marker is no longer shown

### Requirement: R-18 Devices and model page
Settings > Devices and model SHALL offer the setup flow, all devices, their links, and renaming devices and rooms.

#### Scenario: R-18.1 Start the setup flow
- **WHEN** the user opens Settings > Devices and model
- **THEN** the linking setup can be started

#### Scenario: R-18.2 All devices with their links
- **WHEN** the user opens Settings > Devices and model
- **THEN** all devices are listed with their links

### Requirement: R-19 Renaming in Home Assistant
Renaming a device or room in the app SHALL change the real name "In Home Assistant" (needs an administrator). For a user who is not an administrator, renaming is disabled with a short note why.

#### Scenario: R-19.1 Administrator renames a device
- **WHEN** an administrator renames a device in the app
- **THEN** the device's name is changed in Home Assistant

#### Scenario: R-19.2 Administrator renames a room
- **WHEN** an administrator renames a room in the app
- **THEN** the name of the room's linked area is changed in Home Assistant

#### Scenario: R-19.3 Renaming disabled for a non-administrator
- **WHEN** a user who is not an administrator opens a device or room on the Devices and model page
- **THEN** renaming is disabled and a short note says why
