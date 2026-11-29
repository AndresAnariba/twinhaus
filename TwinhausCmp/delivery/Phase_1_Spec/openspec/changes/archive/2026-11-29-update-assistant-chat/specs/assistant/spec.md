## REMOVED Requirements

### Requirement: R-24 Several conversations
**Reason**: The owner wants one conversation: "Also there should only be one conversation" (notes/owner-review-update.md, 2026-11-29).
**Migration**: Replaced by R-27 (one conversation only). Nothing is built yet, so no stored conversations move.

## MODIFIED Requirements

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

## ADDED Requirements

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
