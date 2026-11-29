# assistant: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/assistant/spec.md`). Visual spec: `16-assistant-spec.md`.

## What the feature is for

Asking the home for anything the app can do, by typing or by voice: in Menu > Chat, and with
the microphone button over the house, where the assistant knows what the user is looking at.

## Decisions from the spec

- Menu > Chat: typed messages and written answers (R-1). The assistant can do what the app
  can do and nothing else (R-2, R-23); it answers in English (R-26).
- Off until switched on in Settings; while off nothing is sent and there is no microphone
  button (R-3, R-16). No provider: the same, with "Set up a provider in Settings" (R-17).
- Words, names and states go to the provider in use only: Firebase or the Claude API (R-4,
  R-18).
- The microphone button at home, room and device level starts live mode: spoken answers,
  both sides shown as text, ended by a second tap or by leaving (R-5, R-6). It knows the
  room or device looked at (R-7).
- In Chat two voice buttons show while the field is empty: live mode, and record then answer
  (R-8, R-9). With the Claude API voice goes turn by turn on the phone (R-10).
- Before a hard-to-undo action it shows what it is about to do and waits for OK (R-11).
- Every action is listed with an undo button that works as long as it is shown (R-12).
- The 3D view moves to what the assistant changes, and shows the change at once (R-13, R-14).
- Conversations stay on the phone, also those held with the microphone button; there is a
  list with "New conversation" (R-15, R-24).
- Not connected to Home Assistant it still answers and changes nothing (R-19). "Couldn't
  reach the assistant" keeps the message (R-20). A note for a denied microphone; "Didn't
  catch that" (R-21).
- A described scene belongs to the room or zone named or looked at, else it asks (R-22).

## Design decisions added here

- A conversation is words on paper: the user's in a block of fill at the right, the
  assistant's directly on the page. No bubbles in two colours, no figure, no sparkle.
- What the assistant did is a card under its answer, one row per action in the app's own
  words, each with "Undo". The card is the record: undone, cancelled and failed are rows too.
- The only colour is the home's: a made scene shows its lights as a swatch, a changed lamp
  its light as a dot.
- Over the house live mode is one card beside the microphone button with the last words of
  each side; the model and the panel stay in use.
- The live card says what the assistant is looking at when it starts to listen.
- The button that gives OK is named by what it does.
- A new conversation says what can be asked, what the two voice buttons do, and where the
  words go.
- The words: "assistant", "conversation", "record", "talk live", "Undo"; never "AI", "bot",
  "prompt", "session".

## Not drawn

- Settings > Assistant and Settings > Privacy (settings).
- The microphone button at rest in the layout (house-view).
- The microphone button while a zone is open; undo that fails.
