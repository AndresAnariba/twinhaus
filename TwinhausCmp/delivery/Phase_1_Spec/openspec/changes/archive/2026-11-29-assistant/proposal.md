# Proposal

## Why

The owner wants "a chat where the owner can ask for anything the app can do" ("turn all lights
off", "create an automation", "make a scene that looks like a sunset"), with voice, and "I need
logic and ai into it, so i can chat with it". The assistant has full control of the app.

## What Changes

- Menu > Chat: a chat with typed messages and written answers, plus two voice buttons (live
  mode and record-then-answer) while the input field is empty; "the user decides".
- The microphone button at home, room and device level uses live mode and knows which room or
  device the user is looking at; it is hidden while the assistant is off.
- Providers: Firebase and/or the Claude API, "The user decides"; with only the Claude API,
  speech becomes text on the phone, Claude answers, the phone reads the answer aloud.
- Safety: the assistant asks first before actions that are hard to undo, and every action is
  listed in the chat with an undo button.
- The 3D view moves to the room or device the assistant changes; changes show at once in the
  model, then are confirmed by Home Assistant.
- Privacy: words, names and states go to the chosen provider only after the user switches the
  assistant on.

## Capabilities

### New Capabilities
- `assistant`: chat and voice with full app control through the chosen provider.

### Modified Capabilities
- None. Switching the assistant on, the Claude key, the default provider and deleting
  conversations stay in `settings`.

## Impact

Depends on every feature before it in the feature map: the assistant uses the same actions as
the app's buttons. Out of scope: the Settings > Assistant page (feature `settings`), Home
Assistant's own assistant (Assist), which was a proposal and not chosen.
