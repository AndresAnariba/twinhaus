# 16 assistant: Chat, and live voice over the house

Boards: `as-*` (38, `assistant.jsx`): Chat 20, Conversations 1, tablet pages 2, the
microphone button over the house 13, tablet house 2.
Requirement ids: R-1 to R-26 of `assistant` (R-3.1, R-4.1, R-13.2, R-13.4, R-18, R-25 and
R-26 have no board of their own: they are behaviour, section 7).
New tokens: none.
New components: none shared. Local: `Swatch`, `Said`, `Deeds`, `Talk`, `Bar`, `Chat`,
`LiveCard`. Shared changes asked for: section 9.
Status: drawn 2026-11-29; waits for the design review and the owner.

Sections: 1 Chat, 2 A conversation, 3 The bar, 4 Asking first, 5 Conversations, 6 Live mode
over the house, 7 Interactions, 8 Motion, 9 Local compositions and gaps, 10 Decisions and
open points, 11 Raw values.

Chat and Conversations are pages; live mode is drawn on house screens
(`00-foundation-spec.md`, section 9). Page boards are rendered in both themes; house boards
in the light theme by day and the dark theme at night.

## 1 Chat (`as-chat-*`)

`Page` "Chat" with one action at the end of the AppBar's row, the quiet `control-sm` button
"Conversations". The conversation stands in the page's column; the bar (section 3) stands at
the foot, above the navigation bar, on `page`. A conversation shorter than the page starts
under the headline; a longer one stands at its end under the compact AppBar
(`as-chat-scrolled`) and scrolls under the bar's upper edge.

| Board | State | Scenario |
|---|---|---|
| `as-chat-empty` | a new conversation: "Ask for anything the app can do" in `title`, three of the owner's examples in `body` `text-secondary`, two rows that say what the voice buttons do (they start the same thing), and in `caption` where the words go, naming the provider in use | R-1, R-4, R-8.1, R-24.2 |
| `as-chat-typing` | text in the field (focus), "Send" in place of the two voice buttons, the page on the keyboard | R-1.1, R-8.2 |
| `as-chat-waiting` | the message, then a `Spinner` and "Thinking" in `caption` where the answer will stand | R-1.1 |
| `as-chat-content` | three answers, each with its action and "Undo": lights off, a scene from a description, an automation | R-1.2, R-2.1 to R-2.3, R-12.1, R-22.1, R-22.4 |
| `as-chat-undone` | the first action undone: its row in `text-secondary`, "Undone, the 3 lamps are on again", no button; the later ones keep "Undo" | R-12.2, R-12.3, R-12.5, R-12.7 |
| `as-chat-scrolled` | the end of a long conversation; one answer with two actions, each with its own "Undo" | R-12.1, R-12.7, R-24.1 |
| `as-chat-asks` | "Which room or zone is it for?"; and "I can only help with the home and the app." | R-7.3, R-22.3, R-23.1 |
| `as-chat-confirm`, `as-chat-confirmed` | section 4 | R-11, R-12.4, R-12.6 |
| `as-chat-recording` | the bar while recording | R-8.1, R-9.1 |
| `as-chat-recorded` | the transcript as the user's words with the `mic` icon, a written answer | R-9.1 to R-9.3 |
| `as-chat-live` | live mode: both sides as text, the words being said in `text-secondary`, the bar "Listening" and "End" | R-6.2 to R-6.4, R-8.3, R-10.3 |
| `as-chat-spoken` | a conversation held with the microphone button: a line "By voice, at Living room" in `caption`, the words with the `mic` icon, the action with "Undo" | R-15.2 |
| `as-chat-unreachable` | the message stays; under it a `Note` in `danger` "Couldn't reach the assistant", "This message was not sent", button "Send again" | R-20.1 to R-20.3 |
| `as-chat-permission` | over the bar a card: "twinhaus can't use the microphone", "Recording and talking live need it. Typing works without.", button "Phone settings" with `external` | R-21.1, R-21.2 |
| `as-chat-unheard` | a `Snackbar` "Didn't catch that" over the bar; nothing is added to the conversation | R-21.3 |
| `as-chat-offline` | the quiet banner in the AppBar; the assistant answers "I can't change devices until Home Assistant reconnects." and lists no action | R-19.1 |
| `as-chat-failed` | the answer, then a row led by `alert` in `danger`: "Couldn't turn on Desk lamp", no "Undo" | R-14.3 |
| `as-chat-off` | `StateBlock` "The assistant is off", "While it is off, nothing is sent to a provider.", button "Assistant settings"; no bar, no "Conversations" | R-3.1, R-16.1, R-16.2 |
| `as-chat-noprovider` | `StateBlock` "Set up a provider in Settings" with the reason and the same button | R-17.2 |

## 2 A conversation (`Talk`)

No bubbles in two colours, no pictures of who speaks, no name over a line.

- The user's words (`Said`): a block of `fill`, `radius-sm`, padding `space-3` and `space-4`,
  at the right, `space-2` from the page's edge and at most 80% wide; `body`. Spoken words
  start with the icon `mic` (`icon-sm`, `text-secondary`); words still being said are
  `text-secondary`.
- The assistant's words: `body` in `text` directly on the page, on the gutter (`space-6`).
- Its actions (`Deeds`): a card (`surface`, `hairline` edge, `radius-md`, no shadow)
  `space-2` inside the page's edges, one `Row` (`pad="space-4"`) per action with a hairline
  between them, so the card's content stands on the gutter. A row is led by the kind of
  device (`lamp`, `radiator`, `speaker`, `vacuum`) in `text-secondary`, or for a scene by
  `Swatch`: the lights of its lamps as flat bands in a round of `size-icon` with a
  `hairline-strong` edge (`TH.light`). Title: what was done, in the app's words; second line:
  what it touched, with a `LightDot` in a lamp's light where one lamp changed. At the end the
  `secondary` `control-sm` button "Undo".
- Space says who follows whom: `space-6` before the user's words, `space-4` before an
  answer, `space-3` before the card or note that belongs to it.

| Row | Look |
|---|---|
| done | title `text`, "Undo" |
| undone | title `text-secondary`, second line "Undone" and what is back, no button |
| OK not given | title `text-secondary`, second line "Cancelled", no button |
| failed | `alert` in `danger`, the short message as title, no second line, no button |

The only colour in a conversation is the home's: a scene's lights, a lamp's light, a
warning.

## 3 The bar (`Bar`)

One line, gap `space-2`, `space-4` from the page's edges, every part `size-control` high.

| Mode | Parts |
|---|---|
| empty | `Field` with the placeholder "Message"; `IconButton` `fill` `mic` (record, then answer); `IconButton` `fill` `wave` (live mode) |
| typed | the `Field` in focus; primary `Button` "Send" |
| recording | `IconButton` `fill` `close` (throws the recording away); a box of `fill`, `radius-sm`: `wave`, "Recording" in `body`, the time in `label` `text-secondary`; primary "Send" |
| live | the box with `wave` and "Listening" (or "Speaking" while an answer is read aloud); primary "End" |

Names for a screen reader: "Record a message", "Talk live", "Discard recording". The field
grows with its text up to four lines; then it scrolls.

## 4 Asking first (`as-chat-confirm`, `as-chat-confirmed`, `as-mic-confirm-night`)

Before deleting an automation, a scene or a zone, removing a device link, or renaming a
device or a room, the assistant asks in one sentence and shows the card with the one action
it is about to take: the same row as a done action, worded as what will happen ("Delete the
scene Evening", "Living room, 3 lamps"), and under it, at the right, the quiet `Button`
"Cancel" and the button that does it, named by the action ("Delete" in `danger`; "Rename",
"Remove" as primary). Nothing has happened yet. Typing or saying OK or no answers it too.

Afterwards the card is a record: OK given, the row of the done action with "Undo" ("Scene
Evening deleted"); OK not given, the row in `text-secondary` with "Cancelled".

## 5 Conversations (`as-list-content`, `-tablet`)

`Page` "Conversations" (back returns to Chat) with the page's one action "New conversation".
Rows, newest first: the first words of the conversation on one line; under them when, "by
voice at" and the place for one held with the microphone button, and how many actions. A tap
opens it. Last a line in `caption`: "Conversations are kept on this phone. Settings > Privacy
deletes them." Chat opens with the newest conversation (R-24.1).

## 6 Live mode over the house (`as-mic-*`)

The house screen stays as it is: the model, the panel of the level, the microphone button on
the sheet's edge. Live mode adds one thing, the live card (`LiveCard`), in the line of the
button: on a phone left of it, `space-4` apart, both standing on one bottom line `space-4`
above the sheet; on a tablet at the bottom left of the model's area (the notice's place), the
button at the bottom right.

The live card: `surface`, `hairline` edge, `radius-md`, `shadow-1`, padding `space-3` and
`space-4`, at least `size-mic` high. It holds the last thing each side said, never a list:
the full conversation is in Chat (R-15.2).

| Content | Look |
|---|---|
| a state | `label`, with one line in `caption` `text-secondary`: "Listening" and what it looks at ("Looking at the whole house", "Looking at Living room", "Looking at Floor lamp") |
| the user's words | `text-secondary`: `body` until the answer comes, then `caption` above it |
| the answer | `body` in `text`; it is also spoken |
| an action | one line, `space-2` lower: a lamp's `LightDot`, a scene's `Swatch` or the device's icon (`icon-sm`), the action in `label`, "Undo" |
| asking first | the question as the answer, then "Cancel" and the button that does it |

The microphone button: `idle` when live mode is off, `listening` while it runs, `thinking`
while the answer is on its way (turn by turn with the Claude API, R-10).

| Board | State | Scenario |
|---|---|---|
| `as-mic-hidden-night` | the assistant is off or no provider is set up: no button | R-3.2, R-17.1 |
| `as-mic-listening`, `-night`, `-night-tablet` | live mode started at home level and at room level | R-5.1, R-5.2, R-6.1, R-7.1, R-7.4 |
| `as-mic-heard-night` | the user's words, the button `thinking` | R-6.3, R-10.1 |
| `as-mic-answer-night`, `-tablet` | the view has moved to the lamp and its panel is open: answer, action, "Undo"; the panel shows the new level | R-5.3, R-6.2, R-7.2, R-10.2, R-12.1, R-13.1, R-14.1, R-14.2 |
| `as-mic-several` | "All lights off" asked at room level: the view is back at home level | R-2.1, R-13.3 |
| `as-mic-scene-night` | a scene described at room level is saved for that room | R-2.3, R-22.2, R-22.4 |
| `as-mic-confirm-night` | asking first | R-11.2, R-11.5, R-11.6 |
| `as-mic-unheard` | "Didn't catch that", "Still listening" | R-21.3 |
| `as-mic-permission` | the button `idle`, a `Snackbar over="canvas"` "Voice needs the microphone" with "Phone settings" | R-21.1 |
| `as-mic-unreachable` | live mode has ended: "Couldn't reach the assistant", "Tap the microphone to try again" | R-20.1, R-20.2 |
| `as-mic-offline-night` | not connected: the model stale, the banner, the button still works; "I can't change devices until Home Assistant reconnects." | R-19.1 |
| `as-mic-failed-night` | the command failed: the panel is back at the old level, the card says so with `alert` in `danger` | R-14.3 |

## 7 Interactions

- Menu > Chat opens the newest conversation (R-24.1). "Send" adds the words to the
  conversation and sends them to the provider in use, and to no other (R-1.1, R-4.1,
  R-18). While the assistant is off nothing is sent (R-3.1).
- The two voice buttons show only while the field is empty (R-8.1, R-8.2). `mic` records:
  "Send" turns the recording into the user's words and sends them; the answer is written and
  not read aloud (R-9). `wave` starts live mode: answers are spoken, both sides are written
  as they are said; "End", back or leaving the page ends it (R-6.4, R-6.5, R-8.3). With the
  Claude API it goes turn by turn: speech becomes text on the phone, the answer is read aloud
  by the phone (R-10).
- The microphone button starts live mode at the level the user is at; the assistant is told
  the room or the device, at home level the whole house (R-7). A second tap, or leaving the
  screen, ends it; the live card leaves with it. Chat knows no place and asks (R-7.3).
- An action shows in the model at once and is then confirmed by Home Assistant; when it
  fails the model goes back and the row or the card says so (R-14).
- While the model is on screen it moves to what the assistant changes: to a device (its
  panel opens), to a room, or to home level when several rooms change (R-13.1 to R-13.3). In
  Chat nothing moves (R-13.4).
- "Undo" brings back the state from before: devices as they were, a deleted thing back, a
  created thing gone, an old name back (R-12.3 to R-12.6). It works as long as the action is
  shown, also in an earlier conversation (R-12.7). The row then says "Undone".
- "Cancel" or "no" leaves everything as it is; the button of the action, "OK" or "yes" does
  it (R-11.5, R-11.6).
- "Send again" sends the message that did not get through (R-20.3). "Phone settings" opens
  the app's page in the system settings (R-21.1). "Assistant settings" opens Settings >
  Assistant (R-16.2, R-17.2).
- "New conversation" starts an empty one and shows it; the others stay in the list (R-24.2).
- The mock build shows the same screens on the example home (R-25). Answers are in English
  (R-26).

## 8 Motion

- New words come in with a cross-fade in `dur-state`; the conversation moves up by their
  height in the same time. An answer is written as it arrives, without a typing effect of
  its own.
- The bar changes mode by cross-fading its parts in `dur-state`; the box and the buttons do
  not move. The time of a recording counts; nothing pulses.
- The live card comes and goes in `dur-state` and grows by cross-fading its content; the
  microphone button keeps its place. Its `listening` ring is still; the spinner of
  `thinking` turns.
- The model moves in `dur-camera`, the panel cross-fades with it (foundation, section 7).
- "Undo": the row cross-fades to "Undone" in `dur-state`.
- Reduced motion: cross-fades only.

## 9 Local compositions and gaps

Local in `assistant.jsx`: `Swatch`, `Said`, `Deeds`, `Talk`, `Bar`, `Chat`, `LiveCard`. The
panels under the house (`PANEL`) are sample content.

Shared changes asked for (not made: the shared files were not edited in this pass):

| Change | Why |
|---|---|
| `Sheet notice` and the mic on one bottom line (`alignItems: flex-end`) | a notice taller than the mic lifts the mic, which is centred on it; the phone boards pass the mic inside the notice to keep it in place |
| `Page nav={false}` (or `bottom`) | a page on the keyboard; `as-chat-typing` passes `tablet` to take the navigation handle away |
| `Field` without a label | the bar's field has none; the empty label still takes `space-1` |
| a page's content with a foot that stays (the bar) and a list that ends on it | drawn here with absolute parts |
| `Mic state="speaking"` | while an answer is read aloud the button shows `listening` |
| a card on a page as a shared part | also asked for by speakers; `Deeds` and the permission card are the third use |
| the list-and-detail panes of `rooms.jsx` and `heating.jsx` on `TH` | Conversations beside the conversation on a tablet; without them the tablet keeps one column |
| `SceneTile`'s swatch as a part with a size | `Swatch` is the same drawing at `size-icon` |
| foundation, section 8, `Mic` "disabled: not connected" | R-19 keeps the assistant answering while Home Assistant is not connected, so the button stays `idle` |

## 10 Decisions and open points

1. For the owner: over the house, live mode is one card beside the button with the last
   words of each side, not a transcript over the model and not a second sheet. The house and
   the panel stay in use; the whole conversation is in Chat.
2. For the owner: the button that gives OK is named by the action ("Delete", "Rename"), not
   "OK"; "OK" can be typed or said.
3. For the owner: "New conversation" is on the Conversations page, two taps from a
   conversation, because a page has one action and Chat's is the list.
4. For the owner: the two voice buttons are icons (`mic`, `wave`); a new conversation says
   in words what each does.
5. R-20.3 is drawn as: the message stays in the conversation with "Send again", not back in
   the field.
6. The live card names what the assistant looks at when live mode starts, so R-7 can be
   seen.
7. Spec gap: what the microphone button does while a zone is open in the home panel (the
   zone as the place looked at would fit R-22). Not drawn.
8. Spec gap: undoing an action whose device is unreachable or while not connected. Not
   drawn; the failed row of section 2 would fit.
9. Open: with the compact AppBar, the banner and "Conversations" leave no room for the name
   "Chat" at 360 wide. Not drawn.
10. Added copy, not in the spec: everything in `COPY` of `assistant.jsx` except "The
    assistant is off", "Set up a provider in Settings", "Couldn't reach the assistant",
    "Didn't catch that" and "New conversation".
11. Not drawn: "Speaking" in the bar; live mode at device level before an answer; the
    weather on the ground at home level (weather's boards); a quick-action tile shown as
    switched after the assistant's "All lights off"; Chat by day and night makes no
    difference (no house).

## 11 Raw values

Sample lamp lights (device data, the same values as `components.jsx`).

| Value | File | What |
|---|---|---|
| `#FFD9A8` | `assistant.jsx` | sample lamp light, warm white |
| `#FFF4E8` | `assistant.jsx` | sample lamp light, neutral white |
| `#FF9A6B` | `assistant.jsx` | sample lamp light, amber |
| `#B79CFF` | `assistant.jsx` | sample lamp light, violet |
