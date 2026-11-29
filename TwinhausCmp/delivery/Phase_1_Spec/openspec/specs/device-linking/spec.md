# device-linking Specification

## Purpose
Links the rooms and devices of the 3D model to Home Assistant areas and entities, keeps
those links on the phone, and offers the "Devices and model" page in Settings.

## Requirements

### Requirement: R-2 Linkable kinds
The app SHALL link "Four kinds": lamps, radiators, speakers, robot vacuum. Entities of any other kind MUST NOT be offered for linking.

#### Scenario: R-2.1 A linkable kind is offered
- **WHEN** Home Assistant has a lamp, a radiator, a speaker or a robot vacuum entity
- **THEN** that entity can be offered for linking

#### Scenario: R-2.2 Another kind is not offered
- **WHEN** Home Assistant has an entity that is not a lamp, radiator, speaker or robot vacuum
- **THEN** that entity is not offered for linking

### Requirement: R-4 Registries as the source
The setup SHALL read areas, devices and entities from the Home Assistant registries.

#### Scenario: R-4.1 Setup reads the registries
- **WHEN** the linking setup starts
- **THEN** the areas, devices and entities are read from the Home Assistant registries

### Requirement: R-5 Manifest entityId as a first guess
The manifest's entityId of a model device SHALL be used as a first guess for its link: "House file": the house file's entity first if it exists in Home Assistant; otherwise the name match.

#### Scenario: R-5.1 The manifest's entityId is the first guess
- **WHEN** a model device has an entityId in the manifest and that entity exists in Home Assistant
- **THEN** that entity is offered as the first guess for the model device

#### Scenario: R-5.2 Name match when the house file's entity does not exist
- **WHEN** a model device's entityId in the manifest does not exist in Home Assistant
- **THEN** the best name match is offered first

### Requirement: R-6 Rooms first
The setup SHALL link rooms first: each room matched to an area by name, confirmed or corrected. Devices are linked after the rooms. When a model room matches no area: "Pick any area": choose from all areas, or skip the room; its devices are then matched from all entities of that kind. Two model rooms can be linked to the same area (an open plan).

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

#### Scenario: R-6.5 Room without a match: pick any area
- **WHEN** a model room matches no area
- **THEN** the user can choose from all areas

#### Scenario: R-6.6 Room without a match: skip the room
- **WHEN** the user skips a model room that matches no area
- **THEN** the room stays without an area

#### Scenario: R-6.7 Devices of a skipped room
- **WHEN** a device of a skipped room is linked
- **THEN** its candidates are all entities of that kind in the home

#### Scenario: R-6.8 Two rooms linked to the same area
- **WHEN** the user links a second model room to an area that is already linked to a room
- **THEN** both rooms are linked to that area

### Requirement: R-7 Devices room by room
After the rooms, the setup SHALL link devices room by room, offering entities of the same kind in the matched area, best name match first.

#### Scenario: R-7.1 Devices are linked room by room
- **WHEN** the rooms step is done
- **THEN** the devices are presented one room at a time

#### Scenario: R-7.2 Only entities of the same kind in the matched area
- **WHEN** a model device of one kind is linked in a room that has a matched area
- **THEN** the candidates are the entities of the same kind in that room's matched area

#### Scenario: R-7.3 Best name match first
- **WHEN** several candidates are offered for a model device
- **THEN** the best name match is first

#### Scenario: R-7.4 Device match confirmed
- **WHEN** the user confirms a candidate for a model device
- **THEN** the model device is linked to that entity

### Requirement: R-8 When nothing matches well by name
When nothing matches well by name, the setup SHALL "Pick from list": the candidates of that kind, best guess first; the user picks or skips. The list is "Area, then all": the matched area's entities of that kind first, then the rest of the home. What counts as a good name match is set in the plan. When there is no candidate of that kind: "Nothing of this kind in Home Assistant", and the device is skipped.

#### Scenario: R-8.1 Candidates listed, best guess first
- **WHEN** no entity matches a model device well by name
- **THEN** a list of the candidates of that kind is shown with the best guess first

#### Scenario: R-8.2 User picks from the list
- **WHEN** the user picks an entity from that list
- **THEN** the model device is linked to that entity

#### Scenario: R-8.3 User skips
- **WHEN** the user skips the model device
- **THEN** the model device stays without a link

#### Scenario: R-8.4 Matched area first, then the rest of the home
- **WHEN** the list of candidates is shown for a device in a room with a matched area
- **THEN** the matched area's entities of that kind come first, followed by the entities of that kind in the rest of the home

#### Scenario: R-8.5 No candidate of that kind: message
- **WHEN** Home Assistant has no entity of the model device's kind
- **THEN** "Nothing of this kind in Home Assistant" is shown

#### Scenario: R-8.6 No candidate of that kind: device skipped
- **WHEN** Home Assistant has no entity of the model device's kind
- **THEN** the model device is skipped and stays without a link

### Requirement: R-9 Visual confirmation
Confirming SHALL be visual: the 3D view zooms to the device being confirmed.

#### Scenario: R-9.1 The view zooms to the device
- **WHEN** a model device is shown for confirmation
- **THEN** the 3D view zooms to that device

### Requirement: R-10 Confirming per kind
Confirming SHALL work "Per kind": a button flashes a real lamp, a speaker plays a short sound, the robot plays its locate sound, a radiator is confirmed by name and room. A lamp that can't flash gets an "On/off blink": switch it on and off twice, then back to how it was. A multi-bulb lamp flashes all its bulbs. A speaker's sound pauses, then resumes what was playing.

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

#### Scenario: R-10.5 Lamp that can't flash blinks on and off
- **WHEN** the user presses the flash button while confirming a lamp that does not support flashing
- **THEN** the real lamp is switched on and off twice

#### Scenario: R-10.6 Lamp is back to how it was after the blink
- **WHEN** the on/off blink of a lamp that can't flash ends
- **THEN** the lamp is back to how it was before the blink

#### Scenario: R-10.7 A multi-bulb lamp flashes all its bulbs
- **WHEN** the user presses the flash button while confirming a lamp with several linked entities
- **THEN** all its linked bulbs flash

#### Scenario: R-10.8 Speaker pauses what was playing
- **WHEN** the speaker being confirmed is playing something and plays the short sound
- **THEN** what was playing is paused for the sound

#### Scenario: R-10.9 Speaker resumes what was playing
- **WHEN** the short sound on a speaker that was playing something ends
- **THEN** what was playing resumes

### Requirement: R-11 Several entities for one model device
The app SHALL allow several entities to be linked to one model device ("App links many"), for example a lamp with several bulbs; the app treats them as one. Only lamps take several entities; one entity links to one model device only. When the linked bulbs differ: "On if any on": shown on, at the brightness and colour of the bulbs that are on.

#### Scenario: R-11.1 A second entity is linked to the same model device
- **WHEN** the user links another entity to a lamp in the model that already has a link
- **THEN** both entities are linked to that model device

#### Scenario: R-11.2 Shown as one device
- **WHEN** a model device has several linked entities
- **THEN** it is shown as one device

#### Scenario: R-11.3 One command reaches every linked entity
- **WHEN** the user switches a model device that has several linked entities
- **THEN** the command is sent to every linked entity

#### Scenario: R-11.4 Shown on if any bulb is on
- **WHEN** some of the entities linked to a lamp are on and others are off
- **THEN** the lamp is shown on

#### Scenario: R-11.5 Brightness and colour of the bulbs that are on
- **WHEN** some of the entities linked to a lamp are on and others are off
- **THEN** the lamp is shown at the brightness and colour of the bulbs that are on

#### Scenario: R-11.6 Only lamps take several entities
- **WHEN** the user tries to link a second entity to a model device that is not a lamp
- **THEN** the second entity is not linked to it

#### Scenario: R-11.7 One entity links to one model device only
- **WHEN** the user tries to link an entity that is already linked to a model device to another model device
- **THEN** the entity is not linked to the second model device as well

### Requirement: R-12 Leftovers on both sides
The app SHALL show the leftovers on both sides: model devices without entity, and entities without model device. They are shown at the end of the setup and on Devices and model.

#### Scenario: R-12.1 Model devices without entity
- **WHEN** a model device has no link
- **THEN** it is listed among the model devices without entity

#### Scenario: R-12.2 Entities without model device
- **WHEN** an entity of a linkable kind is linked to no model device
- **THEN** it is listed among the entities without model device

#### Scenario: R-12.3 Leftovers at the end of the setup
- **WHEN** the user reaches the end of the linking setup
- **THEN** the leftovers on both sides are shown

#### Scenario: R-12.4 Leftovers on Devices and model
- **WHEN** the user opens Settings > Devices and model
- **THEN** the leftovers on both sides are shown

### Requirement: R-13 Device added later in Home Assistant
A device added later in Home Assistant SHALL appear at once in its room's list as "not in the model yet" and can be controlled from the list. New entities are noticed by subscribing to registry update events. "Room lists": it appears in its room's panel and in Menu > Rooms; without an area, or with an area linked to no room, under "Other devices" in Devices and model.

#### Scenario: R-13.1 New entity appears at once in the room's panel
- **WHEN** an entity of a linkable kind is added in Home Assistant in an area linked to a room
- **THEN** it appears at once in that room's panel marked "not in the model yet"

#### Scenario: R-13.2 Controlled from the list
- **WHEN** the user controls a "not in the model yet" device from the room's list
- **THEN** the command is sent to that entity

#### Scenario: R-13.3 New entity appears in Menu > Rooms
- **WHEN** an entity of a linkable kind is added in Home Assistant in an area linked to a room
- **THEN** it appears under that room in Menu > Rooms marked "not in the model yet"

#### Scenario: R-13.4 New entity without an area
- **WHEN** an entity of a linkable kind is added in Home Assistant without an area
- **THEN** it appears under "Other devices" in Devices and model

#### Scenario: R-13.5 New entity in an area linked to no room
- **WHEN** an entity of a linkable kind is added in Home Assistant in an area that is linked to no room
- **THEN** it appears under "Other devices" in Devices and model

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
When the model is rebuilt with new devices, the app SHALL "Keep + ask new": existing links stay; the app asks only about new model devices. It asks with a "Banner": at the next start, "New devices in the model, link them"; it opens linking for those only. A link whose model device is gone is dropped; the entity shows as "not in the model yet".

#### Scenario: R-16.1 Existing links stay
- **WHEN** the model is rebuilt and a model device that was linked is still in it
- **THEN** its link stays

#### Scenario: R-16.2 Only new model devices are asked about
- **WHEN** the model is rebuilt with new model devices
- **THEN** the app asks only about the new model devices

#### Scenario: R-16.3 Banner at the next start
- **WHEN** the app starts for the first time after the model was rebuilt with new model devices
- **THEN** a banner says "New devices in the model, link them"

#### Scenario: R-16.4 Banner opens linking for the new devices only
- **WHEN** the user taps the banner "New devices in the model, link them"
- **THEN** linking opens for the new model devices only

#### Scenario: R-16.5 Link of a model device that is gone is dropped
- **WHEN** the model is rebuilt and a model device that was linked is no longer in it
- **THEN** its link is dropped

#### Scenario: R-16.6 Its entity shows as not in the model yet
- **WHEN** a link was dropped because its model device is no longer in the model
- **THEN** the entity shows as "not in the model yet"

### Requirement: R-17 Placing a marker
For a device the model does not have, the user SHALL be able to "Tap where it is": open the room, tap the spot; a plain marker appears there; it can be moved or removed. Placing starts "From the device": from a "not in the model yet" device, "Place in the house"; the marker is that device. The marker is removed only when the rebuilt model has that device ("When modelled"); the link moves to it. Tapping a placed marker opens the device like a device in the model.

#### Scenario: R-17.1 Tap the spot to place a marker
- **WHEN** the user, placing a marker, opens the room and taps a spot
- **THEN** a plain marker appears at that spot

#### Scenario: R-17.2 Move a marker
- **WHEN** the user moves a placed marker
- **THEN** the marker is shown at its new spot

#### Scenario: R-17.3 Remove a marker
- **WHEN** the user removes a placed marker
- **THEN** the marker is no longer shown

#### Scenario: R-17.4 Placing starts from the device
- **WHEN** the user chooses "Place in the house" on a "not in the model yet" device
- **THEN** placing a marker for that device starts

#### Scenario: R-17.5 The marker is that device
- **WHEN** a marker has been placed from a "not in the model yet" device
- **THEN** the marker stands for that device

#### Scenario: R-17.6 Marker removed when the rebuilt model has the device
- **WHEN** the model is rebuilt and the rebuilt model has the device of a placed marker
- **THEN** the marker is removed

#### Scenario: R-17.7 Link moves to the modelled device
- **WHEN** the model is rebuilt and the rebuilt model has the device of a placed marker
- **THEN** the link moves to that model device

#### Scenario: R-17.8 Marker stays when the rebuilt model lacks the device
- **WHEN** the model is rebuilt and the rebuilt model does not have the device of a placed marker
- **THEN** the marker stays

#### Scenario: R-17.9 Tapping a marker opens the device
- **WHEN** the user taps a placed marker
- **THEN** the device opens like a device in the model

### Requirement: R-18 Devices and model page
Settings > Devices and model SHALL offer the setup flow, all devices, their links, and renaming devices and rooms. Links can be changed later: "Change + remove": tap a device on Devices and model to relink or unlink it.

#### Scenario: R-18.1 Start the setup flow
- **WHEN** the user opens Settings > Devices and model
- **THEN** the linking setup can be started

#### Scenario: R-18.2 All devices with their links
- **WHEN** the user opens Settings > Devices and model
- **THEN** all devices are listed with their links

#### Scenario: R-18.3 Relink a device
- **WHEN** the user taps a device on Devices and model and links it to another entity
- **THEN** the device is linked to the new entity

#### Scenario: R-18.4 Unlink a device
- **WHEN** the user taps a device on Devices and model and removes its link
- **THEN** the device is no longer linked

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

### Requirement: R-20 Home Assistant unreadable during the setup
When Home Assistant is not reachable or the registries cannot be read during the setup, the app SHALL show "Message + retry": "Couldn't read your devices from Home Assistant" with Try again and Skip for now.

#### Scenario: R-20.1 Message shown
- **WHEN** Home Assistant is not reachable or the registries cannot be read during the linking setup
- **THEN** "Couldn't read your devices from Home Assistant" is shown with Try again and Skip for now

#### Scenario: R-20.2 Try again
- **WHEN** the user taps Try again
- **THEN** the registries are read again

#### Scenario: R-20.3 Skip for now
- **WHEN** the user taps Skip for now
- **THEN** the linking setup closes as when it is skipped

### Requirement: R-21 Names shown
The app SHALL show the Home Assistant names. A room linked to no area shows the model's name.

#### Scenario: R-21.1 A linked room shows its area's name
- **WHEN** a model room is linked to an area
- **THEN** the room is shown with the area's Home Assistant name

#### Scenario: R-21.2 A linked device shows its Home Assistant name
- **WHEN** a model device is linked
- **THEN** the device is shown with its Home Assistant name

#### Scenario: R-21.3 A room linked to no area shows the model's name
- **WHEN** a model room is linked to no area
- **THEN** the room is shown with the model's name

### Requirement: R-22 Not-linked model device
Tapping a not-linked model device SHALL offer "Link this device".

#### Scenario: R-22.1 Tap offers Link this device
- **WHEN** the user taps a model device that is not linked
- **THEN** "Link this device" is offered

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
