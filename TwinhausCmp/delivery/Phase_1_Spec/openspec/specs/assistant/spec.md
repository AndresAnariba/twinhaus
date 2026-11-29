# assistant Specification

## Purpose
Lets the user chat and talk with an assistant that can do anything the app can do, through
Firebase and/or the Claude API, with confirmation for hard-to-undo actions and an undo for
every action.

## Requirements

### Requirement: R-1 Chat
Menu > Chat SHALL be "where we talk with the ai": the user types a message and gets a written answer.

#### Scenario: R-1.1 Typed message sent
- **WHEN** the assistant is on and the user types a message in Menu > Chat and sends it
- **THEN** the message is shown in the chat and sent to the assistant

#### Scenario: R-1.2 Written answer
- **WHEN** the assistant answers a typed message
- **THEN** the answer is shown as text in the chat

### Requirement: R-2 Full control of the app
The user SHALL be able to ask the assistant for anything the app can do ("turn all lights off", "create an automation", "make a scene that looks like a sunset"). The assistant has full control of the app.

#### Scenario: R-2.1 Turn all lights off
- **WHEN** the user asks "turn all lights off" and Home Assistant is connected
- **THEN** all lights are turned off

#### Scenario: R-2.2 Create an automation
- **WHEN** the user asks the assistant to create an automation and describes it
- **THEN** the described automation is created in the app

#### Scenario: R-2.3 Create a scene by describing it
- **WHEN** the user asks "make a scene that looks like a sunset"
- **THEN** a scene matching the description is created

### Requirement: R-3 Off until switched on
The assistant SHALL be off until the user switches it on (Settings > Assistant). While it is off, nothing MUST be sent to a provider.

#### Scenario: R-3.1 Nothing sent while off
- **WHEN** the assistant is off
- **THEN** no words, names or states are sent to any provider

#### Scenario: R-3.2 Microphone hidden while off
- **WHEN** the assistant is off
- **THEN** the microphone button is not shown at any level

### Requirement: R-4 What goes to the provider
When the assistant is on, the user's words and the names and states the assistant needs SHALL go to the chosen provider only (Google for Firebase, Anthropic for the Claude API).

#### Scenario: R-4.1 Only the chosen provider
- **WHEN** both providers are set up, the Claude API is the default and the user sends a message
- **THEN** the message goes to the Claude API and nothing goes to Firebase

### Requirement: R-5 Microphone button at every level
While the assistant is on and a provider is set up, the microphone button SHALL be shown "At any level": home, room and device.

#### Scenario: R-5.1 Home level
- **WHEN** the assistant is on and the user is at home level
- **THEN** the microphone button is shown

#### Scenario: R-5.2 Room level
- **WHEN** the assistant is on and the user is at room level
- **THEN** the microphone button is shown

#### Scenario: R-5.3 Device level
- **WHEN** the assistant is on and the user is at device level
- **THEN** the microphone button is shown

### Requirement: R-6 Microphone uses live mode
The microphone button SHALL use live mode ("In home use live mode"): a spoken conversation in real time. In live mode the answers SHALL be spoken aloud and both sides shown as text while it runs. Tapping the button again, or leaving the screen, SHALL end it.

#### Scenario: R-6.1 Live mode starts
- **WHEN** Firebase is the provider in use and the user taps the microphone button
- **THEN** a live spoken conversation with the assistant starts

#### Scenario: R-6.2 Answers spoken
- **WHEN** the assistant answers in live mode
- **THEN** the answer is spoken aloud

#### Scenario: R-6.3 Both sides shown as text
- **WHEN** live mode is running and the user or the assistant speaks
- **THEN** what was said is shown as text

#### Scenario: R-6.4 Ended by tapping again
- **WHEN** live mode is running and the user taps the microphone or live-mode button again
- **THEN** live mode ends

#### Scenario: R-6.5 Ended by leaving the screen
- **WHEN** live mode is running and the user leaves the screen
- **THEN** live mode ends

### Requirement: R-7 Knows where the user is looking
Live voice SHALL know which room or device the user is looking at; at home level it is the whole house. The typed chat in Menu > Chat SHALL know no room or device; the assistant asks which room when a request needs one.

#### Scenario: R-7.1 Room level
- **WHEN** the user is at room level in Room A and talks to the assistant with the microphone button
- **THEN** the assistant is told that the user is looking at Room A

#### Scenario: R-7.2 Device level
- **WHEN** the user is at device level on a lamp and talks to the assistant with the microphone button
- **THEN** the assistant is told that the user is looking at that lamp

#### Scenario: R-7.3 Typed chat asks which room
- **WHEN** the user types in Menu > Chat a request that needs a room without naming one
- **THEN** the assistant asks which room

#### Scenario: R-7.4 Home level
- **WHEN** the user is at home level and talks to the assistant with the microphone button
- **THEN** the assistant is told that the user is looking at the whole house

### Requirement: R-8 Voice modes in the chat
In the chat the user SHALL decide which voice mode is used: live mode or record-then-answer. "It has those two buttons available when no text has been written in the input field."

#### Scenario: R-8.1 Both buttons with an empty field
- **WHEN** the assistant is on, Menu > Chat is open and the input field is empty
- **THEN** a live-mode button and a record-then-answer button are shown

#### Scenario: R-8.2 Text written
- **WHEN** the user has written text in the input field
- **THEN** the two voice buttons are not shown

#### Scenario: R-8.3 Live mode from the chat
- **WHEN** Firebase is the provider in use and the user taps the live-mode button in the chat
- **THEN** a live spoken conversation with the assistant starts

### Requirement: R-9 Record then answer
Record-then-answer SHALL work as "speak, see the transcript, get a written answer", also when only the Claude API is set up.

#### Scenario: R-9.1 Transcript shown
- **WHEN** the user records a message with the record-then-answer button
- **THEN** the transcript of what the user said is shown in the chat

#### Scenario: R-9.2 Written answer
- **WHEN** the assistant answers a recorded message
- **THEN** the answer is shown as text in the chat

#### Scenario: R-9.3 Not read aloud with only the Claude API
- **WHEN** only the Claude API is set up and Claude answers a record-then-answer message
- **THEN** the answer is shown as text and not read aloud

### Requirement: R-10 Voice with only the Claude API
When Claude is the provider in use, live mode (the microphone button and the chat's live-mode button) SHALL work turn by turn: speech becomes text on the phone, Claude answers, and the phone reads the answer aloud.

#### Scenario: R-10.1 Speech becomes text on the phone
- **WHEN** only the Claude API is set up and the user speaks to the assistant with the microphone button
- **THEN** the speech is turned into text on the phone and only the text is sent to the Claude API

#### Scenario: R-10.2 Answer read aloud
- **WHEN** only the Claude API is set up and Claude answers a spoken message from the microphone button
- **THEN** the phone reads the answer aloud

#### Scenario: R-10.3 Live-mode button in the chat
- **WHEN** only the Claude API is set up and the user speaks after tapping the chat's live-mode button
- **THEN** the speech is turned into text on the phone, Claude answers, and the phone reads the answer aloud

### Requirement: R-11 Asks first before hard-to-undo actions
The assistant SHALL ask first before actions that are hard to undo (delete an automation, scene or zone, remove a device link, rename devices or rooms): it shows what it is about to do and waits for OK.

#### Scenario: R-11.1 Delete an automation
- **WHEN** the user asks the assistant to delete an automation
- **THEN** the assistant shows what it is about to do, waits for OK, and the automation is not deleted yet

#### Scenario: R-11.2 Delete a scene
- **WHEN** the user asks the assistant to delete a scene
- **THEN** the assistant shows what it is about to do, waits for OK, and the scene is not deleted yet

#### Scenario: R-11.3 Rename a device
- **WHEN** the user asks the assistant to rename a device
- **THEN** the assistant shows what it is about to do, waits for OK, and the device is not renamed yet

#### Scenario: R-11.4 Rename a room
- **WHEN** the user asks the assistant to rename a room
- **THEN** the assistant shows what it is about to do, waits for OK, and the room is not renamed yet

#### Scenario: R-11.5 OK given
- **WHEN** the assistant waits for OK on a hard-to-undo action and the user gives OK
- **THEN** the action is carried out

#### Scenario: R-11.6 OK not given
- **WHEN** the assistant waits for OK on a hard-to-undo action and the user declines
- **THEN** the action is not carried out

#### Scenario: R-11.7 Delete a zone
- **WHEN** the user asks the assistant to delete a zone
- **THEN** the assistant shows what it is about to do, waits for OK, and the zone is not deleted yet

#### Scenario: R-11.8 Remove a device link
- **WHEN** the user asks the assistant to remove a device link
- **THEN** the assistant shows what it is about to do, waits for OK, and the link is not removed yet

### Requirement: R-12 Actions listed with undo
Every action the assistant takes SHALL be listed in the chat with an undo button, usable as long as the action is shown in the chat. Undo restores the state before the action: devices as before (as for quick actions), a deleted item recreated, a created item removed, an old name back.

#### Scenario: R-12.1 Action listed
- **WHEN** the assistant takes an action
- **THEN** the action is listed in the chat with an undo button

#### Scenario: R-12.2 Undo
- **WHEN** the user taps the undo button of an action in the chat
- **THEN** the action is undone

#### Scenario: R-12.3 Devices as before
- **WHEN** the assistant turned off all lights and the user taps undo
- **THEN** only the lamps that were on are turned on again, each with its previous colour and brightness

#### Scenario: R-12.4 Deleted item recreated
- **WHEN** the assistant deleted a scene and the user taps undo
- **THEN** the scene is there again as it was

#### Scenario: R-12.5 Created item removed
- **WHEN** the assistant created an automation and the user taps undo
- **THEN** the automation is removed

#### Scenario: R-12.6 Old name back
- **WHEN** the assistant renamed a room and the user taps undo
- **THEN** the room has its old name again

#### Scenario: R-12.7 Undo while shown
- **WHEN** an action of the assistant is shown in the chat, later than other messages
- **THEN** its undo button can still be used

### Requirement: R-13 The 3D view follows the assistant
While the 3D view is on screen, it SHALL move to the room or device the assistant changes; when several rooms change at once, it goes to home level. It SHALL NOT move while the model is not shown.

#### Scenario: R-13.1 Device changed
- **WHEN** the 3D view is shown and the assistant changes a lamp in Room A
- **THEN** the 3D view moves to that lamp

#### Scenario: R-13.2 Room changed
- **WHEN** the 3D view is shown and the assistant changes Room A as a whole
- **THEN** the 3D view moves to Room A

#### Scenario: R-13.3 Several rooms changed
- **WHEN** the 3D view is shown at room level and the assistant turns all lights off
- **THEN** the 3D view goes to home level

#### Scenario: R-13.4 Model not shown
- **WHEN** the user is in Menu > Chat and the assistant changes a lamp
- **THEN** the 3D view does not move

### Requirement: R-14 Live feedback for assistant actions
A change made by the assistant SHALL show at once in the model, then be confirmed by Home Assistant. A failed command reverts the model and shows a short message.

#### Scenario: R-14.1 Shown at once
- **WHEN** the assistant switches a lamp on
- **THEN** the model shows the lamp on at once, before Home Assistant confirms

#### Scenario: R-14.2 Confirmed
- **WHEN** Home Assistant confirms the change made by the assistant
- **THEN** the model shows the confirmed state

#### Scenario: R-14.3 Failed command
- **WHEN** a command sent for the assistant fails
- **THEN** the model reverts and a short message is shown

### Requirement: R-15 Conversations stored on the phone
The assistant conversation SHALL be stored on the phone, so that Settings > Privacy can delete it (settings R-17). What is said with the microphone button SHALL go into the same single conversation in Menu > Chat (R-27), with its action list and undo buttons.

#### Scenario: R-15.1 Conversation stored
- **WHEN** the user sends a message to the assistant and it answers
- **THEN** the conversation is stored on the phone

#### Scenario: R-15.2 Microphone conversations in Chat
- **WHEN** the user talked to the assistant with the microphone button and then opens Menu > Chat
- **THEN** what was said is shown in the same conversation as the typed messages, with its actions and their undo buttons

#### Scenario: R-15.3 Deleted in Settings > Privacy
- **WHEN** the user deletes the assistant conversations in Settings > Privacy and then opens Menu > Chat
- **THEN** the conversation is empty

### Requirement: R-16 Chat while the assistant is off
While the assistant is off, Menu > Chat SHALL show "The assistant is off" with a button to Settings > Assistant.

#### Scenario: R-16.1 Off message
- **WHEN** the assistant is off and the user opens Menu > Chat
- **THEN** "The assistant is off" is shown with a button to Settings > Assistant

#### Scenario: R-16.2 Button to Settings
- **WHEN** the user taps the button under "The assistant is off"
- **THEN** Settings > Assistant is shown

### Requirement: R-17 No provider set up
When the assistant is on but no provider is set up (no Firebase in the build, no Claude key), the microphone button SHALL stay hidden and Chat SHALL say "Set up a provider in Settings" with a button there.

#### Scenario: R-17.1 Microphone hidden
- **WHEN** the assistant is on and no provider is set up
- **THEN** the microphone button is not shown at any level

#### Scenario: R-17.2 Chat message
- **WHEN** the assistant is on, no provider is set up and the user opens Menu > Chat
- **THEN** "Set up a provider in Settings" is shown with a button to Settings > Assistant

### Requirement: R-18 Live mode uses the default provider
Live mode SHALL use the default provider. With both providers set up and the Claude API as default, live mode uses Claude with the flow of R-10, and Firebase is not used.

#### Scenario: R-18.1 Claude as default
- **WHEN** both providers are set up, the Claude API is the default and the user taps the microphone button
- **THEN** live mode uses Claude with the flow of R-10 and nothing goes to Firebase

#### Scenario: R-18.2 Firebase as default
- **WHEN** both providers are set up, Firebase is the default and the user taps the microphone button
- **THEN** live mode uses Firebase

### Requirement: R-19 Home Assistant not connected
When Home Assistant is not connected, the assistant SHALL still answer, say it can't change devices until Home Assistant reconnects, and take no device action.

#### Scenario: R-19.1 Device request while not connected
- **WHEN** Home Assistant is not connected and the user asks the assistant to switch a lamp
- **THEN** the assistant says it can't change devices until Home Assistant reconnects and the lamp is not switched

### Requirement: R-20 Provider not reachable
When the provider can't be reached or returns an error, a short message "Couldn't reach the assistant" SHALL be shown, and the typed message stays so it can be sent again.

#### Scenario: R-20.1 Message shown
- **WHEN** the user sends a message and the provider can't be reached
- **THEN** "Couldn't reach the assistant" is shown

#### Scenario: R-20.2 Provider error
- **WHEN** the user sends a message and the provider returns an error
- **THEN** "Couldn't reach the assistant" is shown

#### Scenario: R-20.3 Typed message kept
- **WHEN** a typed message could not reach the provider
- **THEN** the message stays so the user can send it again

### Requirement: R-21 Microphone permission and nothing understood
When the user denies the microphone permission, a short note why the microphone is needed SHALL be shown with a link to the phone's settings, and typing still works. When nothing is understood, "Didn't catch that" SHALL be shown and nothing is sent.

#### Scenario: R-21.1 Permission denied
- **WHEN** the user denies the microphone permission
- **THEN** a short note why the microphone is needed is shown with a link to the phone's settings

#### Scenario: R-21.2 Typing still works
- **WHEN** the microphone permission is denied and the user types a message in Menu > Chat
- **THEN** the message is sent to the assistant

#### Scenario: R-21.3 Nothing understood
- **WHEN** the user speaks and nothing is understood
- **THEN** "Didn't catch that" is shown and nothing is sent to the provider

### Requirement: R-22 Scene made by describing it
A scene made by describing it SHALL belong to the room or zone named or looked at; otherwise the assistant asks. It is saved at once and listed with undo.

#### Scenario: R-22.1 Room named
- **WHEN** the user asks for a scene for Room A
- **THEN** the scene belongs to Room A

#### Scenario: R-22.2 Room looked at
- **WHEN** the user is at room level in Room A and asks with the microphone button for a scene without naming a room
- **THEN** the scene belongs to Room A

#### Scenario: R-22.3 No room or zone known
- **WHEN** the user asks for a scene without naming a room or zone and is not looking at one
- **THEN** the assistant asks which room or zone

#### Scenario: R-22.4 Saved at once
- **WHEN** the assistant creates a scene from a description
- **THEN** the scene is saved at once and listed in the chat with an undo button

### Requirement: R-23 Only the home and the app
The assistant SHALL do exactly what the app can do and nothing else. For requests outside the home and the app, it says it can only help with the home and the app.

#### Scenario: R-23.1 Request outside the app
- **WHEN** the user asks the assistant something unrelated to the home or the app
- **THEN** the assistant says it can only help with the home and the app

### Requirement: R-25 Mock build
In the mock build the assistant SHALL use the same providers, acting on the example home and the fake Home Assistant.

#### Scenario: R-25.1 Acts on the fake Home Assistant
- **WHEN** the app is the mock build and the user asks the assistant to switch a lamp
- **THEN** the lamp of the example home is switched in the fake Home Assistant

### Requirement: R-26 English answers
The assistant SHALL answer in English, like the app ("Actually, only do English").

#### Scenario: R-26.1 Answer in English
- **WHEN** the assistant answers a message
- **THEN** the answer is in English

### Requirement: R-27 One conversation only
Menu > Chat SHALL hold one conversation only: "there should only be one conversation". There SHALL be no list of conversations and no "New conversation".

#### Scenario: R-27.1 Chat opens the one conversation
- **WHEN** messages are stored and the user opens Menu > Chat
- **THEN** the one conversation is shown with its stored messages

#### Scenario: R-27.2 No list of conversations
- **WHEN** the user is in Menu > Chat
- **THEN** no list of conversations is offered

#### Scenario: R-27.3 No "New conversation"
- **WHEN** the user is in Menu > Chat
- **THEN** there is no "New conversation"

### Requirement: R-28 Date above the first message of the day
The chat SHALL show the date above the first message of each day: "Add also date above the first message of the day".

#### Scenario: R-28.1 Date above the first message of a day
- **WHEN** the conversation has a first message on a day
- **THEN** that day's date is shown above that message

#### Scenario: R-28.2 No date above later messages of the same day
- **WHEN** a message follows another message of the same day
- **THEN** no date is shown above it

#### Scenario: R-28.3 Date for a new day
- **WHEN** the user sends a message on a later day than the previous message
- **THEN** the new day's date is shown above the message

### Requirement: R-29 Time on every message
Every message in the chat SHALL show its time: "each message should have an hour". The time SHALL be in the time format chosen in Settings > Units (12-hour or 24-hour).

#### Scenario: R-29.1 Time on the user's message
- **WHEN** the user's message is shown in the chat
- **THEN** it shows the time it was sent

#### Scenario: R-29.2 Time on the assistant's answer
- **WHEN** the assistant's answer is shown in the chat
- **THEN** it shows the time it arrived

#### Scenario: R-29.3 Time in 12-hour format
- **WHEN** the user has chosen 12-hour in Settings > Units
- **THEN** the times of the messages are shown in 12-hour format

#### Scenario: R-29.4 Time in 24-hour format
- **WHEN** the user has chosen 24-hour in Settings > Units
- **THEN** the times of the messages are shown in 24-hour format

### Requirement: R-30 Waiting for the answer
While the assistant has not answered yet, the chat SHALL show a small waiting state: "Add also a loading state for when the LLM hasn't answered yet. Something modern and creative, and small." Its look is drawn by the designer.

#### Scenario: R-30.1 Waiting state shown
- **WHEN** the user has sent a message and the assistant has not answered yet
- **THEN** a small waiting state is shown in the chat

#### Scenario: R-30.2 Waiting state ends with the answer
- **WHEN** the waiting state is shown and the assistant's answer arrives
- **THEN** the waiting state is no longer shown and the answer is shown
