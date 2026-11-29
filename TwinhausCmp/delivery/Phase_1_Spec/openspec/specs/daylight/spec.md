# daylight Specification

## Purpose
Lights the 3D house like the real time of day at the home: day lighting by day, night
lighting by night, changing gradually around the real sunrise and sunset, with no button.

## Requirements

### Requirement: R-1 The house shows the real time of day
The 3D house SHALL always show the real time of day ("the model always shows the real time of day"): day lighting by day and night lighting by night ("Day/night only").

#### Scenario: R-1.1 Day lighting by day
- **WHEN** the 3D house is shown while the sun is up at the home
- **THEN** the house is shown with day lighting

#### Scenario: R-1.2 Night lighting by night
- **WHEN** the 3D house is shown while the sun is down at the home
- **THEN** the house is shown with night lighting

#### Scenario: R-1.3 Opened at night
- **WHEN** the user opens the app at night
- **THEN** the 3D house is shown with night lighting from the start, not with day lighting first

### Requirement: R-2 Real sunrise and sunset from Home Assistant
The app SHALL take the home's sunrise and sunset from the connected Home Assistant: "Night at the real sundown, day at the real sunrise."

#### Scenario: R-2.1 Night after the real sunset
- **WHEN** the time of day passes the sunset that Home Assistant reports for the home
- **THEN** the 3D house reaches night lighting after the twilight

#### Scenario: R-2.2 Day after the real sunrise
- **WHEN** the time of day passes the sunrise that Home Assistant reports for the home
- **THEN** the 3D house reaches day lighting after the twilight

#### Scenario: R-2.3 Sunrise and sunset move with the seasons
- **WHEN** Home Assistant reports a different sunset time than on the day before
- **THEN** the 3D house turns to night at the new time

### Requirement: R-3 Gradual change with a short twilight
The change between day and night SHALL be "Gradual": "the house slowly gets darker towards sunset and lighter after sunrise, with a short twilight". It SHALL happen while the app is open, without the user doing anything.

#### Scenario: R-3.1 Darker towards sunset
- **WHEN** the app stays open on the 3D house through sunset
- **THEN** the house gets darker in steps too small to see as a switch, until it shows night lighting

#### Scenario: R-3.2 Lighter after sunrise
- **WHEN** the app stays open on the 3D house through sunrise
- **THEN** the house gets lighter in steps too small to see as a switch, until it shows day lighting

#### Scenario: R-3.3 Twilight between day and night
- **WHEN** the 3D house is shown during the twilight around sunset or sunrise
- **THEN** the lighting lies between the day lighting and the night lighting

### Requirement: R-4 Night darkness as it is now
Night lighting SHALL be as dark as the night of the app's current Day/Night button ("As it is now"), not darker.

#### Scenario: R-4.1 Night look matches today's night (manual)
- **WHEN** the 3D house shows night lighting
- **THEN** it is as dark as the night look of today's Day/Night button, not darker

### Requirement: R-5 No Day/Night button
The app SHALL NOT offer a Day/Night button ("Day/Night button: remove it") or any manual control for the sun or the time of day ("Manual weather controls: drop them").

#### Scenario: R-5.1 No Day/Night button
- **WHEN** the 3D house is shown at any level
- **THEN** no Day/Night button is shown

#### Scenario: R-5.2 No manual sun or time control
- **WHEN** the user looks through the 3D house screen, its panels and Settings
- **THEN** there is no control that sets the sun, the daylight or the time of day of the 3D house

### Requirement: R-6 The sun is not drawn at its real position
The sun SHALL NOT be drawn at its real position on the model ("the sun is not drawn at its real position on the model"): only the brightness of day, twilight and night follows the time of day.

#### Scenario: R-6.1 Light direction stays the same during the day
- **WHEN** the sun moves across the sky during the day
- **THEN** the direction of the light and the shadows in the 3D house stays the same

### Requirement: R-7 No weather and no grass in the 3D house
The 3D house SHALL NOT show grass or weather: "In the first version of the app there wont be grass or rain or whatever. ... It will just not be in the 3d house render". No clouds, rain, snow or wind are shown in it.

#### Scenario: R-7.1 No rain in the house
- **WHEN** Home Assistant reports rain at the home
- **THEN** the 3D house shows no rain

#### Scenario: R-7.2 No snow in the house
- **WHEN** Home Assistant reports snow at the home
- **THEN** the 3D house shows no snow

#### Scenario: R-7.3 No wind in the house
- **WHEN** Home Assistant reports strong wind at the home
- **THEN** nothing in the 3D house moves with the wind

#### Scenario: R-7.4 Clouds do not change the daylight
- **WHEN** Home Assistant reports a cloudy sky by day
- **THEN** the 3D house shows the same day lighting as on a clear day

#### Scenario: R-7.5 No grass around the house
- **WHEN** the 3D house is shown
- **THEN** no grass is shown around the house

### Requirement: R-8 Daylight at every level
Because the model always shows the real time of day, the day and night lighting SHALL apply at home, room and device level.

#### Scenario: R-8.1 Room level at night
- **WHEN** the user opens a room at night
- **THEN** the room is shown with night lighting

#### Scenario: R-8.2 Device level by day
- **WHEN** the user opens a device by day
- **THEN** the device level is shown with day lighting

### Requirement: R-9 Day, twilight and night follow the sun's height
Day, twilight and night SHALL follow the height of the sun at the home, as the viewer already does: day while the sun is above 4 degrees, night while it is below -7 degrees, twilight between (decided by the orchestrator, owner delegated, OQ-1).

#### Scenario: R-9.1 Sun above 4 degrees
- **WHEN** the sun stands 5 degrees above the horizon at the home
- **THEN** the 3D house shows day lighting

#### Scenario: R-9.2 Sun below -7 degrees
- **WHEN** the sun stands 8 degrees below the horizon at the home
- **THEN** the 3D house shows night lighting

#### Scenario: R-9.3 Sun between 4 and -7 degrees
- **WHEN** the sun stands at the horizon at the home
- **THEN** the 3D house shows twilight lighting, between day and night

### Requirement: R-10 Daylight while not connected
While Home Assistant is not connected, the daylight SHALL keep following the clock with the last sunrise and sunset received, and SHALL NOT be greyed like the device states (OQ-2).

#### Scenario: R-10.1 Sunset while not connected
- **WHEN** Home Assistant is not connected and the time passes the last sunset received
- **THEN** the 3D house turns to night lighting

#### Scenario: R-10.2 Daylight not greyed
- **WHEN** Home Assistant is not connected by day
- **THEN** the 3D house shows day lighting, not greyed

### Requirement: R-11 No sun data yet
When the app has never received sun data on this phone, it SHALL work out the lighting from the phone's clock with a fixed sunrise at 07:00 and sunset at 19:00 until Home Assistant sends real data (OQ-3).

#### Scenario: R-11.1 No sun data at 20:00
- **WHEN** no sun data was ever received and the phone's clock shows 20:00
- **THEN** the 3D house shows night lighting

#### Scenario: R-11.2 No sun data at 12:00
- **WHEN** no sun data was ever received and the phone's clock shows 12:00
- **THEN** the 3D house shows day lighting

#### Scenario: R-11.3 Real data replaces the fixed times
- **WHEN** Home Assistant sends sun data for the first time
- **THEN** the lighting follows that data instead of the fixed times

### Requirement: R-12 The home's time of day
The 3D house SHALL show the home's time of day, also when the phone is in another time zone, because the sun data comes from the home's Home Assistant (OQ-4).

#### Scenario: R-12.1 Phone in another time zone
- **WHEN** it is night at the home and day where the phone is
- **THEN** the 3D house shows night lighting

### Requirement: R-13 Background follows day and night
The background around the house SHALL fade with the house between day and night, as today's Day/Night button does (OQ-5).

#### Scenario: R-13.1 Background at night
- **WHEN** the 3D house shows night lighting
- **THEN** the background around the house shows its night look

#### Scenario: R-13.2 Background by day
- **WHEN** the 3D house shows day lighting
- **THEN** the background around the house shows its day look

### Requirement: R-14 Light and dark mode do not change the daylight
The app's light and dark mode SHALL NOT change the lighting of the 3D house; it changes only the native UI. The 3D house follows only the time of day (OQ-6).

#### Scenario: R-14.1 Dark mode by day
- **WHEN** the app is in dark mode by day
- **THEN** the 3D house shows day lighting

#### Scenario: R-14.2 Light mode at night
- **WHEN** the app is in light mode at night
- **THEN** the 3D house shows night lighting

### Requirement: R-15 Sun data in the mock build
In the mock build the fake Home Assistant SHALL report an invented sunrise and sunset for the example home, so the mock build goes through day, twilight and night like the real one (OQ-7).

#### Scenario: R-15.1 Mock build at night
- **WHEN** the mock build runs and the time is after the fake Home Assistant's sunset
- **THEN** the 3D house shows night lighting
