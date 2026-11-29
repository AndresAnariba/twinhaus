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
- One conversation only, kept on the phone; what is said with the microphone button goes
  into it too. No list of conversations, no "New conversation" (R-15, R-27).
- A date above the first message of each day, a time on every message in the format of
  Settings > Units (R-28, R-29). A small waiting state until the answer comes (R-30).
- Not connected to Home Assistant it still answers and changes nothing (R-19). "Couldn't
  reach the assistant" keeps the message (R-20). A note for a denied microphone; "Didn't
  catch that" (R-21).
- A described scene belongs to the room or zone named or looked at, else it asks (R-22).

## Design decisions added here

- A conversation is a log of the home: the user's words stand in a bubble of ink at the
  right, the assistant answers under its mark directly on the page. Who said what is clear at
  a glance. The owner, 2026-11-29, on the redraw without bubbles: "Now you can't tell what
  message came from me and what from the assistant. My message should be inside a bouble as
  it was before." No figure, no name over a line, no sparkle.
- The date stands in the middle and every time under its message: at the right under the
  user's bubble (with the mic icon and the room when spoken), at the left under the answer.
  The owner, 2026-11-29: "Put the date in the middle, not to the left. Also the time should
  be below the message." The mark stays over the answer: it says who answers and is where the
  waiting state stands.
- What the assistant did is a card under its answer, one row per action in the app's own
  words, each with "Undo". The card is the record: undone, cancelled and failed are rows too.
- The only colour is the home's: every action that touched lights is led by them as a
  swatch (one lamp's light, the lamps that were on, a scene's lamps); a device without a
  light by its kind's icon.
- Over the house live mode is one card beside the microphone button with the last words of
  each side; the model and the panel stay in use.
- Over the house the user's words stand in the same bubble as in Chat, on their own above the
  assistant's card: the outline while they are said, filled once said. Asked whether the live
  card should get the bubble, the owner said "You decide how it should look in home view
  assistant"; the orchestrator decided yes (2026-11-29), so Chat and the house read the same way.
- The live card says what the assistant is looking at when it starts to listen.
- The button that gives OK is named by what it does.
- The empty conversation says what can be asked, what the two voice buttons do, and where the
  words go; it stands at the foot, beside the buttons, as a conversation does.
- The assistant's mark is the model of a house as a line drawing; it heads every answer with
  its time under it. Waiting is that mark being drawn, the way the plan is drawn while the house loads:
  small, in place of the answer, no dots and no word.
- The words: "assistant", "conversation", "record", "talk live", "Undo"; never "AI", "bot",
  "prompt", "session".

## Not drawn

- Settings > Assistant and Settings > Privacy (settings).
- The microphone button at rest in the layout (house-view).
- The microphone button while a zone is open; undo that fails.
