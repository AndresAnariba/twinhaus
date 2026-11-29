# speakers Specification

## Purpose
Menu > Speakers: one page where the user can "see their state, group, start stop etc." for every network speaker, and change speaker grouping in the app.

## Requirements

### Requirement: R-1 Speakers page in the menu
The menu SHALL have a Speakers entry that opens the Speakers page, which lists the speakers.

#### Scenario: R-1.1 Open the Speakers page
- **WHEN** the user picks Speakers in the menu
- **THEN** the Speakers page opens and lists the speakers

### Requirement: R-2 See each speaker's state
The Speakers page SHALL show the state of each speaker: what is playing (title and artist), the play/pause state, the volume and the grouping.

#### Scenario: R-2.1 Title and artist shown
- **WHEN** a speaker is playing a track with a title and an artist
- **THEN** the page shows that title and artist for the speaker

#### Scenario: R-2.2 Playing state shown
- **WHEN** a speaker is playing
- **THEN** the page shows it as playing

#### Scenario: R-2.3 Paused state shown
- **WHEN** a speaker is paused
- **THEN** the page shows it as paused

#### Scenario: R-2.4 Volume shown
- **WHEN** the Speakers page is shown
- **THEN** each speaker's current volume is shown

#### Scenario: R-2.5 Grouping shown
- **WHEN** two speakers are grouped in Home Assistant
- **THEN** the page shows that they are grouped together

#### Scenario: R-2.6 Speaker on its own shown ungrouped
- **WHEN** a speaker is not grouped with any other speaker
- **THEN** the page shows it on its own

### Requirement: R-3 State follows Home Assistant
The Speakers page SHALL show the current state Home Assistant reports, including changes made outside the app.

#### Scenario: R-3.1 Change made outside the app
- **WHEN** what a speaker plays changes outside the app while the Speakers page is open
- **THEN** the page shows the new title and artist

#### Scenario: R-3.2 Grouping changed outside the app
- **WHEN** the grouping of speakers changes outside the app while the Speakers page is open
- **THEN** the page shows the new grouping

### Requirement: R-4 Start and stop playback
The Speakers page SHALL let the user "start stop" playback of each speaker. Stop SHALL pause, and the button SHALL be worded "Pause", as for "Pause all speakers".

#### Scenario: R-4.1 Start a paused speaker
- **WHEN** the user starts a paused speaker
- **THEN** the app asks Home Assistant to play on that speaker

#### Scenario: R-4.2 Stop a playing speaker
- **WHEN** the user stops a playing speaker
- **THEN** the app asks Home Assistant to pause that speaker

#### Scenario: R-4.3 Stop is worded Pause
- **WHEN** a speaker is playing
- **THEN** its stop button is worded "Pause"

### Requirement: R-5 Volume
The Speakers page SHALL let the user control the volume of each speaker.

#### Scenario: R-5.1 Set the volume
- **WHEN** the user sets a speaker's volume
- **THEN** the app asks Home Assistant to set that speaker to that volume

### Requirement: R-6 Change grouping
The user SHALL be able to change speaker grouping in the app: add a speaker to another speaker's group and take a speaker out of its group.

#### Scenario: R-6.1 Add a speaker to a group
- **WHEN** the user adds a speaker to another speaker's group
- **THEN** the app asks Home Assistant to join that speaker to the group

#### Scenario: R-6.2 Take a speaker out of a group
- **WHEN** the user takes a speaker out of its group
- **THEN** the app asks Home Assistant to remove that speaker from the group

#### Scenario: R-6.3 New grouping shown
- **WHEN** Home Assistant confirms a grouping change
- **THEN** the page shows the new grouping

### Requirement: R-7 Change shown at once, then confirmed
Every change SHALL show at once, then be confirmed by Home Assistant.

#### Scenario: R-7.1 Change shown at once
- **WHEN** the user starts, stops, sets the volume of or regroups a speaker
- **THEN** the page shows the new state at once, before Home Assistant confirms it

#### Scenario: R-7.2 Confirmed state shown
- **WHEN** Home Assistant reports the speaker's state after the change
- **THEN** the page shows the state Home Assistant reports

### Requirement: R-8 Failed command
When a command to Home Assistant fails, the app SHALL revert the change and show a short message.

#### Scenario: R-8.1 Playback or volume reverted
- **WHEN** a start, stop or volume command for a speaker fails
- **THEN** the page shows the speaker's state from before the command

#### Scenario: R-8.2 Grouping reverted
- **WHEN** a grouping change fails
- **THEN** the page shows the grouping from before the change

#### Scenario: R-8.3 Short message
- **WHEN** a command for a speaker fails
- **THEN** a short message is shown

### Requirement: R-9 Home Assistant not reachable
While Home Assistant can't be reached, the Speakers page SHALL show the last known states, greyed, and its controls SHALL be disabled until it reconnects.

#### Scenario: R-9.1 Last known states greyed
- **WHEN** the connection to Home Assistant is lost
- **THEN** the Speakers page shows the last known state of each speaker, greyed

#### Scenario: R-9.2 Controls disabled
- **WHEN** the connection to Home Assistant is lost
- **THEN** start, stop, volume and grouping controls on the Speakers page are disabled

#### Scenario: R-9.3 Controls come back
- **WHEN** the app reconnects to Home Assistant
- **THEN** the controls on the Speakers page are enabled again

### Requirement: R-10 Which speakers are listed
The Speakers page SHALL list every speaker entity of the connected Home Assistant, including those "not in the model yet", each with its name and room.

#### Scenario: R-10.1 Speaker not in the model yet is listed
- **WHEN** Home Assistant has a speaker that is "not in the model yet"
- **THEN** the Speakers page lists it

#### Scenario: R-10.2 Name and room shown
- **WHEN** the Speakers page lists a speaker
- **THEN** it shows the speaker's name and its room

### Requirement: R-11 One card per speaker
The Speakers page SHALL show one card per speaker; grouped speakers SHALL share one card. Cards SHALL be ordered by room.

#### Scenario: R-11.1 One card for a speaker on its own
- **WHEN** a speaker is not grouped
- **THEN** it has its own card

#### Scenario: R-11.2 Grouped speakers share a card
- **WHEN** two speakers are grouped
- **THEN** they are shown on one shared card

#### Scenario: R-11.3 Cards ordered by room
- **WHEN** the Speakers page lists speakers of several rooms
- **THEN** the cards are ordered by room

### Requirement: R-12 Grouping sheet
Grouping SHALL be changed in a sheet "All speakers" with a check per speaker and its own volume, confirmed with "Apply".

#### Scenario: R-12.1 Sheet shows every speaker
- **WHEN** the user opens the "All speakers" sheet
- **THEN** it shows every speaker with a check and its own volume

#### Scenario: R-12.2 Apply groups the checked speakers
- **WHEN** the user checks speakers and taps "Apply"
- **THEN** the app asks Home Assistant to group the checked speakers

#### Scenario: R-12.3 Apply takes out an unchecked speaker
- **WHEN** the user unchecks a grouped speaker and taps "Apply"
- **THEN** the app asks Home Assistant to remove that speaker from the group

#### Scenario: R-12.4 Own volume in the sheet
- **WHEN** the user sets a speaker's volume in the sheet
- **THEN** the app asks Home Assistant to set that speaker's volume only

### Requirement: R-13 Volume of a group card
The volume of a shared group card SHALL change all speakers of the group together, keeping their differences.

#### Scenario: R-13.1 Group volume keeps differences
- **WHEN** the user raises the volume on a shared card whose speakers have different volumes
- **THEN** every speaker of the group gets louder and their differences stay the same

### Requirement: R-14 Track controls and now-playing view
Each card SHALL show previous/next and the cover; a now-playing view SHALL show progress, shuffle and repeat. Each control SHALL be shown only where the speaker supports it.

#### Scenario: R-14.1 Next track
- **WHEN** the user taps next on a card
- **THEN** the app asks Home Assistant to skip to the next track on that speaker

#### Scenario: R-14.2 Previous track
- **WHEN** the user taps previous on a card
- **THEN** the app asks Home Assistant to go to the previous track on that speaker

#### Scenario: R-14.3 Cover shown
- **WHEN** a speaker plays a track that has a cover
- **THEN** its card shows the cover

#### Scenario: R-14.4 Now-playing view shows progress
- **WHEN** the user opens the now-playing view of a playing speaker
- **THEN** it shows the progress of the track

#### Scenario: R-14.5 Shuffle
- **WHEN** the user switches shuffle in the now-playing view
- **THEN** the app asks Home Assistant to change shuffle on that speaker

#### Scenario: R-14.6 Repeat
- **WHEN** the user changes repeat in the now-playing view
- **THEN** the app asks Home Assistant to change repeat on that speaker

#### Scenario: R-14.7 Unsupported control hidden
- **WHEN** a speaker does not support a track control
- **THEN** that control is not shown for the speaker

### Requirement: R-15 Nothing playing and no speakers
A speaker with nothing playing SHALL show "Nothing playing". With no speakers, the page SHALL show "No speakers yet" with a link to Settings > Devices and model.

#### Scenario: R-15.1 Nothing playing
- **WHEN** a speaker has nothing to play
- **THEN** its card shows "Nothing playing"

#### Scenario: R-15.2 No speakers
- **WHEN** Home Assistant has no speakers
- **THEN** the page shows "No speakers yet" with a link to Settings > Devices and model

### Requirement: R-16 Unreachable speaker
A speaker that Home Assistant reports as unavailable while connected SHALL show "Unreachable" with its controls disabled; the other speakers SHALL stay usable.

#### Scenario: R-16.1 Unreachable shown
- **WHEN** Home Assistant reports a speaker as unavailable while connected
- **THEN** its card shows "Unreachable"

#### Scenario: R-16.2 Its controls disabled
- **WHEN** a speaker is shown as "Unreachable"
- **THEN** its controls are disabled

#### Scenario: R-16.3 Other speakers usable
- **WHEN** one speaker is shown as "Unreachable"
- **THEN** the controls of the other speakers stay enabled

### Requirement: R-17 Volume while dragging
While the user drags a volume control, the page SHALL follow the finger at once, and Home Assistant SHALL get the value when the finger lifts.

#### Scenario: R-17.1 Page follows the finger
- **WHEN** the user drags a volume control
- **THEN** the shown volume follows the finger at once

#### Scenario: R-17.2 Value sent when the finger lifts
- **WHEN** the user lifts the finger from a volume control
- **THEN** the app asks Home Assistant to set the volume to the value at that moment, and not before
