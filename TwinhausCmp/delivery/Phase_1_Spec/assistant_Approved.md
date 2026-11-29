# Spec notes: assistant
OpenSpec-Change: assistant
Spec (draft): openspec/changes/assistant/specs/assistant/spec.md
Spec (after approval): openspec/specs/assistant/spec.md

## Summary
Menu > Chat and the microphone button: chat and voice with full control of the app through
Firebase and/or the Claude API ("The user decides"). The microphone button at home, room and
device level uses live mode and knows which room or device the user is looking at; the chat
offers live mode and record-then-answer while the input field is empty; with only the Claude
API, speech becomes text on the phone and the phone reads the answer aloud. The assistant is
off until switched on, asks first before hard-to-undo actions, lists every action with an undo
button, and moves the 3D view to what it changes. For everyone who uses the app and switches
the assistant on.
Requirements: 26   Scenarios: 76   openspec validate: PASS

## Notes
- notes/assistant.md (Handed over: notes/_app.md, the feature map row, wiki concepts/assistant.md and app-design.md, notes/house-view.md OQ-17, notes/settings.md)

## Screens
| Screen | Purpose | Design board(s) | States (loading / empty / error / content) |
|---|---|---|---|
| Chat (Menu > Chat) | Typed chat, two voice buttons while the field is empty, transcripts, written answers, action list with undo, OK before hard-to-undo actions (R-1, R-8 to R-12) | not named | empty / content / conversation list (R-24) / waiting for an answer / waiting for OK / recording / live / "Couldn't reach the assistant" (R-20) / microphone permission note, "Didn't catch that" (R-21) / Home Assistant not connected (R-19) / "The assistant is off" (R-16) / "Set up a provider in Settings" (R-17) |
| Microphone button (home, room, device level) | Live mode over the 3D view (R-5 to R-7, R-10, R-18) | not named | hidden (assistant off or no provider) / idle / live / permission note / "Didn't catch that" |

## Data and integrations mentioned in the notes
- Providers: Firebase AI Logic (the builder's own Firebase project, built in) and the Claude API
  (the user's own key from Settings); default provider picked in Settings (settings R-11).
- Sent to the provider while on: the user's words, room and device names, device states, and
  the room or device the user is looking at.
- Stored on the phone: assistant conversations (deletable in Settings > Privacy, settings R-17).
- The assistant acts through the same actions as the app's buttons ("one layer of actions used
  by buttons and assistant alike", app-design limits): devices, scenes, automations, renaming.
- Phone speech-to-text and read-aloud when only the Claude API is set up.

## Out of scope
- The Assistant on/off switch, the Claude key, Firebase in the build and the default provider
  (feature `settings`, R-6 to R-11); deleting conversations (settings R-17).
- Home Assistant's own assistant (Assist) as a local alternative: a wiki proposal, not chosen
  (the owner chose Firebase and/or the Claude API).
- Showing the microphone button itself in the house view layout (feature `house-view`).

## Open questions
(each question carries one tag in square brackets: blocking or non-blocking; the human changes it to resolved)
- OQ-1 [resolved]: Decided by the orchestrator (owner delegated): "The assistant is off" with a button to Settings > Assistant (R-16).
- OQ-2 [resolved]: Decided by the orchestrator (owner delegated): the microphone stays hidden and Chat says "Set up a provider in Settings" with a button there (R-17).
- OQ-3 [resolved]: Decided by the orchestrator (owner delegated): the Claude flow of R-10, turn by turn (speech to text on the phone, Claude answers, the phone reads it aloud) (R-10).
- OQ-4 [resolved]: Decided by the orchestrator (owner delegated): the default provider, Claude, with the R-10 flow; Firebase is not used unless it is the default (R-18).
- OQ-5 [resolved]: Decided by the orchestrator (owner delegated): answers are spoken aloud and both sides are shown as text while it runs (R-6.2, R-6.3).
- OQ-6 [resolved]: Decided by the orchestrator (owner delegated): tapping the microphone (or live) button again, or leaving the screen, ends it (R-6.4, R-6.5).
- OQ-7 [resolved]: Decided by the orchestrator (owner delegated): yes, in the stored conversations, with their action list and undo buttons (R-15.2).
- OQ-8 [resolved]: Decided by the orchestrator (owner delegated): no, it stays a written answer as R-9 says (R-9.3).
- OQ-9 [resolved]: Decided by the orchestrator (owner delegated): no; the assistant asks which room when a request needs one (R-7.3).
- OQ-10 [resolved]: Decided by the orchestrator (owner delegated): the whole house (R-7.4).
- OQ-11 [resolved]: Decided by the orchestrator (owner delegated): also deleting a zone and removing a device link (R-11.7, R-11.8).
- OQ-12 [resolved]: Decided by the orchestrator (owner delegated): the state before the action: devices as before (as for quick actions), a deleted item recreated, a created item removed, an old name back (R-12.3 to R-12.6).
- OQ-13 [resolved]: Decided by the orchestrator (owner delegated): as long as the action is shown in the chat (R-12.7).
- OQ-14 [resolved]: Decided by the orchestrator (owner delegated): to home level (R-13.3).
- OQ-15 [resolved]: Decided by the orchestrator (owner delegated): no; it moves only while the 3D view is on screen (R-13.4).
- OQ-16 [resolved]: Decided by the orchestrator (owner delegated): it still answers, says it can't change devices until Home Assistant reconnects, and takes no device action (R-19).
- OQ-17 [resolved]: Decided by the orchestrator (owner delegated): a short message "Couldn't reach the assistant", and the typed message stays so it can be sent again (R-20).
- OQ-18 [resolved]: Decided by the orchestrator (owner delegated): a short note why the microphone is needed with a link to the phone's settings (typing still works); "Didn't catch that" when nothing is understood, and nothing is sent (R-21).
- OQ-19 [resolved]: Decided by the orchestrator (owner delegated): the room or zone named or looked at, otherwise the assistant asks; it is saved at once and listed with undo (R-22).
- OQ-20 [resolved]: Decided by the orchestrator (owner delegated): no; it says it can only help with the home and the app, and it can do exactly what the app can do and nothing else (R-23).
- OQ-21 [resolved]: Decided by the orchestrator (owner delegated): a list of conversations with "New conversation"; the latest one is shown when Chat opens (R-24).
- OQ-22 [resolved]: Decided by the orchestrator (owner delegated): the same providers, acting on the example home and the fake Home Assistant (R-25).
- OQ-23 [resolved]: Decided by the orchestrator (owner delegated): English, like the app ("Actually, only do English") (R-26).
