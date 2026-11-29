# 16 assistant: Chat, and live voice over the house

Boards: `as-*` (38, `assistant.jsx`): Chat 21, tablet page 1, the microphone button over the
house 14, tablet house 2.
Requirement ids: R-1 to R-30 of `assistant` (R-3.1, R-4.1, R-13.2, R-13.4, R-18, R-25 and
R-26 have no board of their own: they are behaviour, section 7).
New tokens: none.
New components: shared `Mark` (`icons.jsx`, 2026-11-29: also the `Mic`'s `thinking`). Local:
`Head`, `Foot`, `Day`, `Swatch`, `Bubble`, `Said`, `Deeds`, `Talk`, `Bar`, `Chat`, `LiveCard`. Shared changes
asked for and made: section 9.
Status: drawn 2026-11-29; design review rounds 1 and 2 and the spec update (one conversation,
dates, times, the waiting state) worked in; round 2 redrew the body of the conversation (actions
led by the home's light); waits for the
design review and the owner. 2026-11-29, owner change: the user's words back in a bubble
at the right (section 2). 2026-11-29, owner change: the date in the middle, the time under
every message (section 2). 2026-11-29, decided by the orchestrator (owner delegated): over
the house the user's words stand in the chat's bubble too (section 6, `as-mic-saying` new).
2026-11-30 (orchestrator): the date as OQ-24 accepted it ("Today", "Yesterday", then written
out); the conversation starts under the whole AppBar; the compact AppBar's hairline (section 1).

Sections: 1 Chat, 2 A conversation, 3 The bar, 4 Asking first, 5 The waiting state, 6 Live
mode over the house, 7 Interactions, 8 Motion, 9 Local compositions and gaps, 10 Decisions and
open points, 11 Raw values.

Chat is a page; live mode is drawn on house screens (`00-foundation-spec.md`, section 9). Page
boards are rendered in both themes; house boards in the light theme by day and the dark theme
at night.

## 1 Chat (`as-chat-*`)

`Page` "Chat" with no action in the AppBar: there is one conversation (R-27), no list and no
"New conversation". The conversation stands at the foot of the page's column, `space-6` above
the bar (section 3), and grows upwards, as a conversation does; a longer one runs under the
compact AppBar (`as-chat-scrolled`), which then stands on a `hairline` (`border`, the screen's
width) so the words do not slide into the name. The conversation never stands in the space of
the large name: it starts under the whole AppBar, with `space-4` more at its top, so a date at
the top stands `space-8` under the name, as a date stands under the day before (2026-11-30).
The bar stands at the foot, above the navigation bar.

| Board | State | Scenario |
|---|---|---|
| `as-chat-empty` | the conversation is empty (first use, or deleted in Settings > Privacy), at the foot: the mark (`Mark`, `size-icon`), "Ask for lights, scenes, heating or an automation" in `title`, three of the owner's examples one per line in `body` `text-secondary`, `space-2` apart; two rows that say what the two voice buttons under them do; in `caption` where the words go (naming the provider in use) and where the conversation is kept | R-1, R-4, R-8.1, R-15.3 |
| `as-chat-typing` | text in the field (focus), "Send" in place of the two voice buttons, the page on the keyboard under the compact AppBar | R-1.1, R-8.2 |
| `as-chat-waiting` | the message with its time, then the waiting state where the answer will stand (section 5) | R-1.1, R-30.1 |
| `as-chat-content` | the one conversation: the date, two exchanges, each message with its time; a plain command is answered by its card only, a scene by a sentence that adds what the card does not | R-1.2, R-2.1, R-2.3, R-12.1, R-22.1, R-22.4, R-27, R-28.1, R-28.2, R-29.1, R-29.2, R-29.4, R-30.2 |
| `as-chat-days` | two days before today: "Wednesday, 25 November" above an automation made that evening, "Yesterday" above a command; times in 12-hour format | R-2.2, R-28.1 to R-28.3, R-29.3 |
| `as-chat-undone` | the first action undone: its row in `text-secondary`, "Undone, the 3 lamps are on again", no button; the later ones keep "Undo" | R-12.2, R-12.3, R-12.5, R-12.7 |
| `as-chat-scrolled` | the end of a long conversation, no date in sight, under the compact AppBar on its hairline; one answer with two actions, each with its own "Undo" | R-12.1, R-12.7, R-27.1, R-28.2 |
| `as-chat-asks` | "Which room or zone is it for?"; and "I can only help with the home and the app."; longer than the page, so it runs under the compact AppBar on its hairline | R-7.3, R-22.3, R-23.1 |
| `as-chat-confirm`, `as-chat-confirmed` | section 4 | R-11, R-12.4, R-12.6 |
| `as-chat-recording` | the bar while recording | R-8.1, R-9.1 |
| `as-chat-recorded` | the transcript as the user's words with the `mic` icon before the time under the bubble, a written answer | R-9.1 to R-9.3 |
| `as-chat-live` | live mode: both sides as text, the words being said in `text-secondary` with the `mic` icon and without a time yet, the bar "Listening" and "End" | R-6.2 to R-6.4, R-8.3, R-10.3 |
| `as-chat-spoken` | what was said with the microphone button, in the one conversation: under the words the `mic` icon and "In Living room, 9:24"; the action, led by the lamp's light, with "Undo" | R-15.2 |
| `as-chat-unreachable` | the message stays; under it a `Note` in `danger` "Couldn't reach the assistant", "This message was not sent", button "Send again" | R-20.1 to R-20.3 |
| `as-chat-permission` | over the bar a card (`radius-md`, on the bar's `space-4` edge, padding `space-4` top and bottom and `space-2` at the sides, as the rows of `Deeds`, so its words stand on the gutter): "twinhaus can't use the microphone", "Recording and talking live need it. Typing works without.", button "Phone settings" with `external` | R-21.1, R-21.2 |
| `as-chat-unheard` | a `Snackbar` "Didn't catch that" over the bar; nothing is added to the conversation | R-21.3 |
| `as-chat-offline` | the quiet banner at the end of the AppBar's row, as on every page; the assistant answers "I can't change devices until Home Assistant reconnects." and lists no action | R-19.1 |
| `as-chat-failed` | the card alone, its row led by `alert` in `danger`: "Couldn't turn on Desk lamp", no "Undo", no sentence that repeats it | R-14.3 |
| `as-chat-off` | `StateBlock` "The assistant is off", "While it is off, nothing is sent to a provider.", button "Assistant settings"; no bar | R-3.1, R-16.1, R-16.2 |
| `as-chat-noprovider` | `StateBlock` "Set up a provider in Settings" with the reason and the same button | R-17.2 |
| `as-chat-content-tablet` | the conversation in the column of `content-max`, the bar under it as wide as the column; "Today" `space-8` or more under the name (the scene answered by its card alone, so the day fits under the name) | R-1, R-12.1, R-29 |

## 2 A conversation (`Talk`)

A conversation here is a log of the home: one exchange after another, what the user asked in
a bubble at the right, answered by what the home did on the left. Who speaks is told by side
and by material at a glance: the user's words in a bubble of ink, the assistant's on the page
under its mark. No picture of who speaks, no name over a line. Two edges only: every block (a
card, a notice, the bubble, the bar) stands on `space-4` from the page's edge; every text on
the page stands on the gutter, `space-6`.

Why the bubble: the owner, 2026-11-29, after the redraw that set the user's words as a
heading on the page: "I dont like the chat. Now you can't tell what message came from me and
what from the assistant. My message should be inside a bouble as it was before." The rest of
that redraw stays (the answer under the mark, the action rows led by the light, the dates,
the waiting mark, one conversation).

Where the date and the times stand: the owner, 2026-11-29: "Put the date in the middle, not to
the left. Also the time should be below the message." So the date is centred between two
hairlines, and every time stands in a line under its message (`Foot`): at the right under the
user's bubble, at the left under the assistant's answer. The mark stays over the answer
(`Head`): it says who answers before the words do, and it is where the waiting state stands,
so nothing moves when the answer comes (section 5). Under the answer it would only repeat what
the side already says.

- The date (`Day`), above the first message of each day (R-28): the date in `caption`
  `text-secondary` in the middle of the column ("Today"), a `hairline` on each
  side from the block edge (`space-4`) to `space-3` before the words. Never above a later
  message of the same day.
- The user's words (`Said`): a bubble at the right, on the block edge (`space-4`), as wide as
  the words and never nearer the left edge than `space-4` + `space-12`, so a long message
  still reads as the right side. Fill `inverse`, words in `body` `text-on-inverse` (the same
  ink pair as the primary button: one material for "mine"), padding `space-3` top and bottom
  and `space-4` at the sides, so the bubble is as tall as a control on one line. Shape:
  `radius-md` on three corners and `radius-xs` on the bottom right, the corner over its
  foot, so the bubble points down to its time instead of carrying a tail. Under it (`Foot`),
  at the right, `space-2` in from the bubble's edge, on a line `size-icon` high (the height of
  the answer's `Head`, so both sides keep one rhythm) and `space-1` below the bubble, the time
  it was sent in `caption` `text-secondary` (R-29.1). Spoken words have the `mic` icon
  (`icon-sm`, `text-secondary`) first, `space-2` before the time, and, when held with the
  microphone button, the place looked at ("In Living room, 9:24"). Words still being said
  (live mode, `as-chat-live`) are an outline of the same shape: no fill, a `border` of
  `hairline-strong`, the words in `text-secondary`, the `mic` icon under it and no time yet;
  when they are sent the bubble fills and the time comes in beside the icon.
- The assistant's answer starts with its head (`Head`): the mark alone (`Mark`, `size-icon`,
  `text-secondary`) on the gutter; `space-1` under it, the answer. Under the last part of the
  answer (its words, its card, or the card that asks first), the foot (`Foot`): `space-1`
  lower, on a line `size-icon` high, the time it arrived in `caption` `text-secondary` on the
  gutter (R-29.2).
- The answer's words: `body` in `text` directly on the page, on the gutter. A plain command
  has no sentence, only its card; a sentence says what the card does not.
- Its actions (`Deeds`): a card (`surface`, `hairline` edge, no shadow) on the block edge,
  `radius-sm` while it holds one row, `radius-md` from two rows or with buttons (section 4),
  one `Row` (`pad="space-2"`) per action, so the lead and the text stand on the gutter, a
  hairline between rows. A row is led by what it changed in the home, as the live card is:
  the lights it touched as `Swatch`, the glossy disc of `SceneTile` (`TH.swatch`) at
  `size-icon` with a `hairline-strong` edge: one lamp by its light, several lamps by the
  lights of the lamps that were on (for "All lights off" the lights that "Undo" brings
  back), a scene by its lamps' lights. Only a device without a light (`radiator`, `speaker`,
  `vacuum`), or a lamp whose light the action did not touch (a rename), is led by the kind's
  icon in `text-secondary`. Title: what was done, in the app's words; second line: what it
  touched, in `caption`, no dot (the lead is the light). At the end the `secondary`
  `control-sm` button "Undo".
- Times follow Settings > Units (R-29.3, R-29.4): "9:12" or "21:40" in 24-hour, "9:12 AM" or
  "9:40 PM" in 12-hour. Times inside the content follow the same setting: in an answer ("at
  9:00 AM") and in a row ("weekdays 7:00 AM").
- Space says who follows whom: `space-8` before a date and before the user's words (a new
  exchange), `space-4` after a date and before an answer, `space-3` before the card or note
  that belongs to it.

| Row | Look |
|---|---|
| done | title `text`, "Undo" |
| undone | title `text-secondary`, second line "Undone" and what is back, no button |
| OK not given | title `text-secondary`, second line "Cancelled", no button |
| failed | `alert` in `danger`, the short message as title, no second line, no button |

The only colour in a conversation is the home's: the lights an action touched, a warning.
The page stays quiet around them, so they are what the eye finds first when the
conversation is scrolled.

## 3 The bar (`Bar`)

One line, gap `space-2`, `space-4` from the page's edges (on a tablet the column's), every
part `size-control` high, `space-2` above the navigation bar.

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
scene Evening", "Living room, 3 lamps"), then `space-2`, and at the right the quiet `Button`
"Cancel" and the button that does it, named by the action ("Delete" in `danger`; "Rename",
"Remove" as primary), `space-2` from the card's edges. Nothing has happened yet. Typing or
saying OK or no answers it too.

The two buttons of the decision are `size-control`; the "Undo" that stands in a row
afterwards is `control-sm`. The difference is meant: a decision is the one thing to do on the
card, "Undo" is one of many rows that can stay for a long time.

Afterwards the card is a record: OK given, the row of the done action with "Undo" ("Scene
Evening deleted"); OK not given, the row in `text-secondary` with "Cancelled".

Over the house the live card asks the same way: its first line is the action it is about,
`Swatch` (or the light dot, or the kind's icon) at `icon-sm` and "Living room, 3 lamps" in
`caption` `text-secondary`; `space-1` under it the question in `body`; `space-3` under that
the two buttons at the right.

## 5 The waiting state (`as-chat-waiting`)

While the answer has not come (R-30.1), the head of the answer already stands where the answer
will be: the mark alone, without a time, being drawn. Nothing else: no word, no dots, no
bubble.

- The mark is the model of a house as a line drawing in the box of an icon (`size-icon`): its
  outline, and the three lines inside that make it a building.
- Waiting, the whole drawing is faint (`hairline-strong`) and a stretch of the outline, a
  third of its length, is drawn in `text` and runs round the outline, the way the plan of the
  house is drawn while the model loads (house-view, `hv-loading-plan`). The board shows one
  frame: the stretch on the left wall and the back of the roof.
- When the answer comes (R-30.2) the drawing is complete: the whole mark turns
  `text-secondary`, the answer comes in under it and the time under the answer. The mark
  stays as the head of that answer; nothing moves.
- A screen reader hears "The assistant is answering".

The mark is the same in every answer's head and over the empty conversation, so the waiting
state is that mark not yet finished, not a separate thing.

## 6 Live mode over the house (`as-mic-*`)

The house screen stays as it is: the model, the panel of the level, the microphone button on
the sheet's edge. Live mode adds one thing, the live card (`LiveCard`), left of the button,
both on one bottom line: on a phone in the sheet's notice line `space-4` above the sheet, on a
tablet at the bottom right of the model's area where the button is, the card `panel-width`
wide (`HouseScreen beside`). The card stands `space-4` from the button's edge; the `listening`
ring lies inside `size-mic`, so the gap is the same in every state.

The live card: `surface`, `hairline` edge, `shadow-1`, padding `space-3` and `space-4`, at
least `size-mic` high; `radius-sm` while it shows one state or one line, `radius-md` when it
holds more (an answer and an action, a question with buttons, a state with a button). It holds
the last thing each side said, never a list: the conversation is in Chat (R-15.2).

The user's words over the house are the chat's bubble (`Bubble`, section 2: `inverse` fill,
`body` in `text-on-inverse`, padding `space-3` and `space-4`, `radius-md` with `radius-xs` at
the bottom right), so Chat and the house read the same way (decided by the orchestrator, the
owner delegated it, 2026-11-29). The bubble is the user's side and the card the assistant's:
the bubble stands on its own at the right of the card's column, toward the button, never
inside the card. Alone (`as-mic-saying`, `as-mic-heard-night`) it is all there is, on the
bottom line, no card; with an answer (`as-mic-offline-night`) it stands `space-2` above the
card. No time and no `mic` icon over the house: the card shows none, and the compact pair
stays two objects. Words still being said are the outline of the same shape, a `border` of
`hairline-strong` and the words in `text-secondary`; over the house the outline takes the
card's `surface` as its fill (in Chat it has none), because a clear outline on the model
would not read by day or at night. Both take `shadow-1`, as the card does. When the user
stops speaking the outline fills with `inverse`. When an action comes the bubble leaves: the
answer and the action say it.

| Content | Look |
|---|---|
| a state | `label`, with one line in `caption` `text-secondary`: "Listening" and what it looks at ("Looking at the whole house", "Looking at Living room", "Looking at Floor lamp") |
| a failure | the state led by `alert` at `icon-sm` in `danger`, `space-2` apart; the line under the words |
| the user's words | the bubble above, outside the card (see above): the outline while being said, filled once said |
| the answer | `body` in `text`; it is also spoken |
| an action | one line, `space-2` lower: one lamp's `LightDot`; the `Swatch` of several lamps' lights (the lamps that were on) or of a scene's; or the icon of a device without a light (`icon-sm`), the action in `label`, "Undo". The user's words are left out then: the answer and the action say it |
| asking first | section 4 |
| a state with a way out | the state, then `space-3` lower the `secondary` `control-sm` button with `external` ("Phone settings") |

The microphone button: `idle` when live mode is off, `listening` while it runs, `thinking`
while the answer is on its way (turn by turn with the Claude API, R-10).

| Board | State | Scenario |
|---|---|---|
| `as-mic-hidden-night` | the assistant is off or no provider is set up: no button | R-3.2, R-17.1 |
| `as-mic-listening`, `-night`, `-night-tablet` | live mode started at home level and at room level | R-5.1, R-5.2, R-6.1, R-7.1, R-7.4 |
| `as-mic-saying` | the user's words while they are said, room level by day: the outline bubble alone, the button `listening` | R-6.3 |
| `as-mic-heard-night` | the user's words in the filled bubble alone, the button `thinking` | R-6.3, R-10.1 |
| `as-mic-answer-night`, `-tablet` | the view has moved to the lamp and its panel is open: answer, action, "Undo"; the panel shows the new level | R-5.3, R-6.2, R-7.2, R-10.2, R-12.1, R-13.1, R-14.1, R-14.2 |
| `as-mic-several` | "All lights off" asked at room level: the view is back at home level | R-2.1, R-13.3 |
| `as-mic-scene-night` | a scene described at room level is saved for that room | R-2.3, R-22.2, R-22.4 |
| `as-mic-confirm-night` | asking first | R-11.2, R-11.5, R-11.6 |
| `as-mic-unheard` | "Didn't catch that", "Still listening" | R-21.3 |
| `as-mic-permission` | the button `idle`, the live card: "Voice needs the microphone", "twinhaus is not allowed to use it", "Phone settings" | R-21.1 |
| `as-mic-unreachable` | live mode has ended, the button `idle`: "Couldn't reach the assistant" led by `alert`, "Tap the microphone to try again" | R-20.1, R-20.2 |
| `as-mic-offline-night` | not connected: the model stale, the banner, the button still works; the user's words in the bubble above the card "I can't change devices until Home Assistant reconnects." | R-19.1 |
| `as-mic-failed-night` | the command failed: the panel is back at the old level, the card says so with `alert` in `danger` | R-14.3 |

## 7 Interactions

- Menu > Chat opens the one conversation with its stored messages, at its end (R-27.1).
  "Send" adds the words to the conversation and sends them to the provider in use, and to no
  other (R-1.1, R-4.1, R-18). While the assistant is off nothing is sent (R-3.1).
- A message gets its time when it is sent, an answer when it arrives (R-29.1, R-29.2); the
  format follows Settings > Units (R-29.3, R-29.4). The first message on a new day gets the
  date above it (R-28.3).
- The waiting state stands from "Send" until the answer arrives (R-30); for a recording, from
  "Send"; in live mode in Chat, from the end of the user's words.
- The two voice buttons show only while the field is empty (R-8.1, R-8.2). `mic` records:
  "Send" turns the recording into the user's words and sends them; the answer is written and
  not read aloud (R-9). `wave` starts live mode: answers are spoken, both sides are written
  as they are said; "End", back or leaving the page ends it (R-6.4, R-6.5, R-8.3). With the
  Claude API it goes turn by turn: speech becomes text on the phone, the answer is read aloud
  by the phone (R-10).
- The microphone button starts live mode at the level the user is at; the assistant is told
  the room or the device, at home level the whole house (R-7). A second tap, or leaving the
  screen, ends it; the live card leaves with it. What was said goes into the one conversation
  in Chat (R-15.2). Chat knows no place and asks (R-7.3).
- An action shows in the model at once and is then confirmed by Home Assistant; when it
  fails the model goes back and the row or the card says so (R-14).
- While the model is on screen it moves to what the assistant changes: to a device (its
  panel opens), to a room, or to home level when several rooms change (R-13.1 to R-13.3). In
  Chat nothing moves (R-13.4).
- "Undo" brings back the state from before: devices as they were, a deleted thing back, a
  created thing gone, an old name back (R-12.3 to R-12.6). It works as long as the action is
  shown in the conversation (R-12.7). The row then says "Undone".
- "Cancel" or "no" leaves everything as it is; the button of the action, "OK" or "yes" does
  it (R-11.5, R-11.6).
- "Send again" sends the message that did not get through (R-20.3). "Phone settings" opens
  the app's page in the system settings (R-21.1). "Assistant settings" opens Settings >
  Assistant (R-16.2, R-17.2). Settings > Privacy deletes the conversation; Chat is then empty
  (R-15.3).
- The mock build shows the same screens on the example home (R-25). Answers are in English
  (R-26).

## 8 Motion

- The waiting state (section 5): the stretch in `text` runs round the outline without
  stopping, at an even speed, one round in two `dur-camera` (`calc(2 * var(--dur-camera))`),
  linear; it starts `dur-state` after "Send", so a quick answer never shows it. When the
  answer comes the stretch runs to the end of its round, the drawing turns `text-secondary` in
  `dur-state`, the time cross-fades in under the answer.
- New words come in with a cross-fade in `dur-state`; the conversation moves up by their
  height in the same time. An answer is written as it arrives, without a typing effect of
  its own. A new date comes in with the message under it. In live mode the outline of the
  words being said fills with `inverse` in `dur-state` when they are sent; the bubble keeps
  its size and place.
- The bar changes mode by cross-fading its parts in `dur-state`; the box and the buttons do
  not move. The time of a recording counts; nothing pulses.
- The live card comes and goes in `dur-state` and grows by cross-fading its content; the
  microphone button keeps its place. The bubble over the house grows with the words as they
  are said, fills with `inverse` in `dur-state` when they are sent, and moves up by the
  card's height in `dur-state` when the answer's card comes in under it. Its `listening` ring is still; in `thinking` the mark
  on the button is drawn as in the waiting state (section 5, the same round and the same
  reduced motion).
- The model moves in `dur-camera`, the panel cross-fades with it (foundation, section 7).
- "Undo": the row cross-fades to "Undone" in `dur-state`.
- Reduced motion: cross-fades only. The waiting mark stands still, faint, with the stretch in
  `text` where the board shows it; it turns `text-secondary` when the answer comes.

## 9 Local compositions and gaps

Local in `assistant.jsx`: `Head`, `Foot`, `Day`, `Swatch`, `Bubble` (the bubble alone, used by
`Said` and `LiveCard`; `over` gives the outline the `surface` fill and both `shadow-1`), `Said`,
`Deeds`, `Talk`, `Bar`, `Chat`, `LiveCard`. The panels under the house (`PANEL`) are sample content. Shared: `Mark`
(`icons.jsx`, `TH.Mark drawing size on`), moved there 2026-11-29 for the `Mic`.

Shared changes made (2026-11-29, `00-foundation-spec.md`, section 8):

| Change | Now |
|---|---|
| `Mic state="thinking"`: the waiting mark of section 5 in place of the `Spinner` | `Mark drawing on="ink"`: the button's own ink (white on ink by day, ink on white at night), the faint drawing at `opacity-disabled` of it (`as-mic-heard-night`, `cp-floating-states`) |
| `Mic` `listening`: the ring inside `size-mic` | the disc steps in by `space-2` and the ring of `on-canvas-fill` fills the rest; every gap round the button is the same in every state, and the live card stands `space-4` from it |
| `HouseScreen beside`: on a tablet the notice beside the mic, `panel-width` wide, `space-4` before it | the tablet boards pass the live card as the notice; the board-local placement (`onCanvas`) is gone |

Shared changes still asked for (not made in this pass):

| Change | Why |
|---|---|
| `Sheet notice` and the mic on one bottom line (`alignItems: flex-end`) | a notice taller than the mic lifts the mic, which is centred on it; the phone boards pass the mic inside the notice to keep it in place |
| `Page nav={false}` (or `bottom`) | a page on the keyboard; `as-chat-typing` passes `tablet` to take the navigation handle away |
| `Field` without a label | the bar's field has none; the empty label still takes `space-1` |
| a page with a foot that stays (the bar) and content that stands on it | drawn here with absolute parts |
| `Mic state="speaking"` | while an answer is read aloud the button shows `listening` |
| a card on a page as a shared part | also asked for by speakers; `Deeds` and the permission card are the third use |
| `SceneTile`'s swatch as a part with a size | `Swatch` is the same drawing at `size-icon` |
| foundation, section 8, `Mic` "disabled: not connected" | R-19 keeps the assistant answering while Home Assistant is not connected, so the button stays `idle` |

## 10 Decisions and open points

1. For the owner: over the house, live mode is one card beside the button with the last
   words of each side, not a transcript over the model and not a second sheet. The house and
   the panel stay in use; the conversation is in Chat.
2. For the owner: the button that gives OK is named by the action ("Delete", "Rename"), not
   "OK"; "OK" can be typed or said.
3. For the owner: the waiting state is the assistant's mark being drawn (section 5), the
   same motif as the loading of the house. It is the head of the answer that is coming, so
   nothing jumps when the answer arrives.
4. For the owner: the two voice buttons are icons (`mic`, `wave`); the empty conversation
   says in words what each does.
5. R-20.3 is drawn as: the message stays in the conversation with "Send again", not back in
   the field.
6. The live card names what the assistant looks at when live mode starts, so R-7 can be
   seen.
7. The date follows OQ-24 (accepted 2026-11-29): "Today", "Yesterday", otherwise the weekday and
   the date written out, "Wednesday, 25 November"; the year is added when it is not the current
   year. Replaces the earlier "never Today" (2026-11-30).
8. Spec gap: what the microphone button does while a zone is open in the home panel (the
   zone as the place looked at would fit R-22). Not drawn.
9. Spec gap: undoing an action whose device is unreachable or while not connected. Not
   drawn; the failed row of section 2 would fit.
10. The offline banner stands at the end of the AppBar's row as on every page: with no action
    in Chat's AppBar it has the room (the cause of review finding 13 is gone). Not moved to a
    line of its own, which no other page has.
11. Added copy, not in the spec: everything in `COPY` of `assistant.jsx` except "The
    assistant is off", "Set up a provider in Settings", "Couldn't reach the assistant" and
    "Didn't catch that".
12. Not drawn: "Speaking" in the bar; live mode at device level before an answer; the
    waiting state in live mode in Chat (the same head); the weather on the ground at home
    level (weather's boards); a quick-action tile shown as switched after the assistant's
    "All lights off"; Chat by day and night makes no difference (no house).
13. The round of the waiting state has no token of its own; it is two `dur-camera`. A token
    `dur-wait` would name it; not added (draw mode adds no tokens).

## 11 Raw values

Sample lamp lights (device data, the same values as `components.jsx`), and the frame of the
waiting state.

| Value | File | What |
|---|---|---|
| `#FFD9A8` | `assistant.jsx` | sample lamp light, warm white |
| `#FFF4E8` | `assistant.jsx` | sample lamp light, neutral white |
| `#FF9A6B` | `assistant.jsx` | sample lamp light, amber |
| `#B79CFF` | `assistant.jsx` | sample lamp light, violet |
| `pathLength="100"`, `strokeDasharray="32 68"`, `strokeDashoffset="-16"` | `icons.jsx` (`Mark`) | the waiting mark: the stretch in ink is a third of the outline; the board's frame starts it at the left wall |
