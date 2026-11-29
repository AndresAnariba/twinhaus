# Design: assistant
Boards: claude-design/design/assistant.jsx (38 boards, `as-*`)   Visual spec: claude-design/design/16-assistant-spec.md
Brief: claude-design/design/assistant-brief.md   Design review: assistant_design-review.md (round 3, Verdict: pass; `as-mic-saying` was added after it, spec section 6)
Visual check config: delivery/Phase_2_Design/assistant.visual.json

Names: components and tokens are named as in `_system_Approved.md` (design names, every one "new" /
"missing", "none yet" in code). The code names of the theme tokens and the `App*` composables are
chosen in the foundation plan (phase 3); this file gives no code name of its own. Action names
below (SendMessage, ...) are proposals for the plan. `_inventory.md` does not exist:
`scripts/ds-inventory.sh` stops ("design system directory not found: core/designsystem/src/commonMain").
Units: 1 board px = 1 dp, type in sp. Rendered and looked at: all 38 boards at scale 1
(`claude-design/preview/out/as-map/`): the 22 page boards light and dark, the 16 house boards in
their own theme (day light, night dark); 60 renders.

## Mapping summary
- Reused components (base, `_system_Approved.md`): Page (AppBar, compact AppBar, Banner offline via
  `banner`), Text, Icon (mic, wave, close, external, alert, lamp, radiator, speaker), Mark (`TH.Mark`,
  with Mic), Button (primary, secondary, secondary `control-sm`, quiet, danger), IconButton (fill),
  Field (focus, placeholder), Row (`pad` space-2 and default, `leading` icon or node, `tone`, `divider`),
  Note (tone danger; plain), StateBlock (empty with action), Snackbar (over page), LightDot, Mic (idle,
  listening, thinking), HouseScreen (`beside`, `notice`, `stale`, `banner`, `fit`, `light`), PanelHead,
  ActionTile, Light surface `swatch()`.
- Shared domain components (sample content under the house; drawn by their own features): DeviceList
  (`lamps="tiles"`), LampTile, LampPanel.
- New components (feature-local in `feature:assistant`, built from base parts; spec section 9):
  - ChatHead (board `Head`): the answer's head, the Mark alone; drawing = the waiting state (R-30).
  - ChatFoot (board `Foot`): the time line under a message (R-29).
  - ChatDay (board `Day`): the centred date between two hairlines (R-28).
  - ActionSwatch (board `Swatch`): the lights an action touched as one disc (`swatch()`).
  - ChatBubble (board `Bubble`): the user's words; filled, outline (pending), `over` the house.
  - SaidMessage (board `Said`): ChatBubble at the right with its ChatFoot.
  - ActionCard (board `Deeds`): the actions of one answer, or the one action that waits for OK.
  - Conversation (board `Talk`): the list of days, messages, answers, cards; spacing rules below.
  - ChatBar (board `Bar`): field and voice buttons, typed, recording, live.
  - LiveCard (board `LiveCard`): live mode over the house.
- Missing tokens: none beyond the system mapping. Spec 10.13: the round of the waiting mark is
  `2 x dur-camera` (1400 ms), no token of its own (`dur-wait` would name it; not added).
- Raw values kept literal (spec section 11): sample lamp lights `#FFD9A8`, `#FFF4E8`, `#FF9A6B`,
  `#B79CFF` (device data; the app draws the device's own light); the waiting frame of Mark:
  `pathLength 100`, dash `32 68`, offset `-16` (a third of the outline, starting at the left wall);
  Mark path data `M12 21L4 17V10L8 2L16 6L20 10V17Z` and `M12 21V14M4 10L12 14L16 6M12 14L20 10`
  (24 grid, stroke `icon-stroke` 1.5, round caps and joins).
- Board frame only, not drawn by the app: the keyboard stand-in of `as-chat-typing` (34% of the
  board, `track`, "Keyboard, drawn by the system"); the app uses the IME inset.

## Page frame (every Chat screen)
As in `settings_Approved.md`, "Page frame": `page` background, AppBar with back (IconButton plain
48) and "Chat" in `type-headline`; no trailing action (one conversation, R-27). Compact AppBar (title
`type-title`) when the conversation is longer than the page (`-scrolled`, `-asks`) and on the
keyboard (`-typing`). Content column `content-max` 560, centred. Edge to edge, insets applied; the
ChatBar stands on the navigation bar inset (`space-2` above it; tablet `space-4` above the bottom),
and on the IME inset while the keyboard is open. The conversation fills the space between the
AppBar and the bar, stands at its foot (`space-6` above the bar) and grows upwards; it scrolls,
opening at its end (R-27.1).

## Conversation (Conversation, used on every chat board with messages)
- Two edges: blocks (bubble, card, date line, bar) on `space-4` from the column edge; text on the
  gutter `space-6`. Spacing before a part: `space-8` before a ChatDay and before the user's words;
  `space-4` after a ChatDay and before an answer; `space-3` before the card or note of an answer.
- ChatDay: Text `type-caption` `text-secondary`, centred; a `hairline` line `border` 1 high on each
  side, flex, gap `space-3`, padding 0 `space-4`. Written "Today", "Yesterday", otherwise the
  weekday and the date written out, "Wednesday, 25 November" (year added when not the current
  year; OQ-24, spec 16, section 2). Above the first message of a day only (R-28).
- SaidMessage: column aligned end, padding 0 `space-4` 0 (`space-4` + `space-12` = 64) at the left.
  ChatBubble: padding `space-3` `space-4`; corners `radius-md` 20, bottom right `radius-xs` 8; fill
  `inverse`, border `border` 1 `inverse`; Text `type-body` `text-on-inverse`. Pending (live, words
  being said): no fill, border `hairline-strong`, text `text-secondary`. `over` (house): pending fill
  `surface`; both `shadow-1`.
- ChatFoot: row, min height `size-icon` 24, margin top `space-1`, gap `space-2`, at the end with
  padding 0 `space-2` (user) / at the start with padding 0 `space-6` (answer): Icon mic `size-icon-sm`
  20 `text-secondary` when spoken, then `type-caption` `text-secondary`: "In Living room, 9:24" or
  "9:12". Pending words: the mic icon only, no time. Times follow Settings > Units: "9:12" / "21:40"
  or "9:12 AM" / "9:40 PM" (R-29.3, R-29.4), also inside answers and rows.
- ChatHead: row, min height `size-icon` 24, margin bottom `space-1`, padding 0 `space-6`; Mark
  `size-icon` (rest `text-secondary`; drawing: faint `hairline-strong`, stretch `text`). The answer's
  first part carries it; the time goes in the ChatFoot under the answer's last part.
- Answer words: Text `type-body` `text`, padding 0 `space-6`.
- ActionCard: `surface`, border `border` 1 `hairline`, no shadow, margin 0 `space-4`; `radius-sm` 12
  with one row, `radius-md` 20 with two or more rows or with buttons. One Row per action, `pad`
  space-2, divider between rows. Leading: failure Icon alert `size-icon` `danger`; lights ActionSwatch
  (`size-icon` 24 disc, `radius-full`, fill `swatch(lights)`, border `border` 1 `hairline-strong`);
  otherwise the kind's Icon `text-secondary`. Title `type-body`, subtitle `type-caption`
  `text-secondary`. Trailing: Button secondary `control-sm` "Undo".
  Row states: done (title `text`, Undo); undone (title `text-secondary`, "Undone, ...", no button);
  cancelled (title `text-secondary`, "Cancelled", no button); failed (alert, title only, no button).
  Asking first: the row worded as what will happen, no trailing; then a row of buttons at the end,
  gap `space-2`, padding `space-2` (top 0), margin top `space-2`: Button quiet "Cancel", then the
  action's button `size-control` 48 ("Delete" danger; "Rename", "Remove" primary, spec section 4).

## Chat bar (ChatBar, at the foot of every chat board with a conversation)
One row, gap `space-2`, aligned to the bottom, padding 0 `space-4`; every part `size-control` 48 high.
- empty: Field (no label, placeholder "Message" in `text-tertiary`, `radius-sm`, inset border
  `border` 1 `outline`) flex; IconButton fill mic ("Record a message"); IconButton fill wave ("Talk live").
- typed: Field in focus (border `border-focus` 2 `inverse`, caret), grows to four lines, then
  scrolls; Button primary "Send".
- recording: IconButton fill close ("Discard recording"); a box (flex, `fill`, `radius-sm`, padding 0
  `space-4`, gap `space-2`): Icon wave, "Recording" `type-body` flex, the time `type-label`
  `text-secondary` ("0:07"); Button primary "Send".
- live: the box with wave and "Listening" ("Speaking" while an answer is read aloud, not drawn);
  Button primary "End".
- A notice over the bar stands `space-2` above it (permission card, Snackbar).

## Screens

### Chat (conversation)
Board: assistant/as-chat-content, -waiting, -days, -undone, -scrolled, -asks, -confirm, -confirmed, -spoken, -failed, -offline, -unreachable (light, dark)
Spec: R-1.1, R-1.2, R-2.1 to R-2.3, R-7.3, R-11, R-12, R-13.4, R-14.3, R-15.2, R-19.1, R-20, R-22, R-23.1, R-27 to R-30
Size: 412x915 dp, render scale 2
Layout (stateless ChatContent): Page "Chat" > Conversation (column, bottom-aligned, scrolls) > ChatBar empty.
States:
- loading: none drawn; the stored conversation is local and opens at its end (R-27.1).
- content (`-content`): one day, two exchanges; a plain command answered by its ActionCard only,
  a scene by a sentence and its card (R-2.1, R-2.3, R-22.1).
- waiting (`-waiting`): the ChatHead with Mark drawing where the answer will stand; no words, no
  time, no dots (R-30.1). Screen reader: "The assistant is answering".
- days (`-days`): two ChatDays; 12-hour times (R-28, R-29.3).
- undone (`-undone`), confirm / confirmed (`-confirm`, `-confirmed`): ActionCard row states above.
- scrolled, asks: longer than the page, under the compact AppBar; one answer with two actions.
- spoken (`-spoken`): ChatFoot "mic, In Living room, 9:24" (R-15.2).
- error, command (`-failed`): ActionCard failed row "Couldn't turn on Desk lamp" (R-14.3).
- error, provider (`-unreachable`): the message stays; under it, padding 0 `space-6`, Note tone danger
  "Couldn't reach the assistant" / "This message was not sent", `space-2` lower Button secondary
  `control-sm` "Send again" (R-20).
- not connected (`-offline`): Banner offline at the end of the AppBar row; the answer "I can't
  change devices until Home Assistant reconnects.", no ActionCard (R-19.1).
Interactions:
- tap Send -> SendMessage(text): adds the words with their time, waiting state, sends to the
  provider in use only (R-1.1, R-4.1, R-18); nothing is sent while off (R-3.1)
- tap Undo -> UndoAction(action): the state before (R-12.3 to R-12.6), row becomes undone (R-12.2)
- tap Delete / Rename / Remove -> ConfirmAction; tap Cancel -> DeclineAction; typed or said OK / no answers too (R-11.5, R-11.6)
- tap Send again -> ResendMessage (R-20.3)
- the model never moves from Chat (R-13.4); back -> onBack
Motion: new words cross-fade in `dur-state`, the conversation moves up by their height in the same
time, no typing effect; a new ChatDay comes with its message. Waiting: the `text` stretch runs round
the outline, linear, one round in 2 x `dur-camera`, starting `dur-state` after Send; when the answer
comes it finishes its round, the Mark turns `text-secondary` in `dur-state`, the time cross-fades in.
Undo: the row cross-fades to undone in `dur-state`. Ease `ease`. Reduced motion: cross-fades only;
the waiting Mark stands still in the board's frame.

### Chat (empty, typing, voice)
Board: assistant/as-chat-empty, -typing, -recording, -recorded, -live, -permission, -unheard (light, dark)
Spec: R-1, R-4, R-6.2 to R-6.5, R-8, R-9, R-10.3, R-15.3, R-21
Size: 412x915 dp, render scale 2
Layout (stateless ChatContent):
- empty (`-empty`): at the foot, padding 0 `space-6`: Mark `size-icon` `text-secondary`, `space-3`
  lower "Ask for lights, scenes, heating or an automation" `type-title`; `space-3` lower three
  examples `type-body` `text-secondary`, gap `space-2`. `space-4` lower two Rows (default pad
  space-6): leading mic "Record a message" / "Speak, see your words, get a written answer"; leading
  wave "Talk live" / "A spoken conversation, answered aloud" (no divider after the last). Then
  `type-caption` `text-secondary`, padding `space-2` `space-6` 0: "Your words, and the rooms and
  devices they need, go to <provider>. The conversation is kept on this device; Settings > Privacy
  deletes it." (R-4, R-15.3)
- typing (`-typing`): ChatBar typed, page on the keyboard, compact AppBar, no navigation handle (R-8.2).
- recording (`-recording`): ChatBar recording (R-9.1). recorded (`-recorded`): the transcript as the
  user's ChatBubble with the mic icon in its ChatFoot, a written answer (R-9.2, R-9.3).
- live (`-live`): both sides as text; the words being said as the pending bubble; ChatBar live (R-6.2, R-6.3, R-8.3, R-10.3).
- permission (`-permission`): over the bar a card (`surface`, `hairline` edge, `radius-md`, padding
  `space-4` `space-2`): Note plain "twinhaus can't use the microphone" / "Recording and talking live
  need it. Typing works without.", `space-3` lower Button secondary `control-sm` with Icon external
  "Phone settings" (R-21.1, R-21.2).
- unheard (`-unheard`): Snackbar (over page) "Didn't catch that" `space-2` over the bar; nothing is added (R-21.3).
Interactions:
- typing replaces the two voice buttons with Send (R-8.1, R-8.2)
- tap mic -> StartRecording; Send -> SendRecording (speech to text, answer written, not read aloud) (R-9); close -> DiscardRecording
- tap wave -> StartLive; End, back or leaving the page -> EndLive (R-6.4, R-6.5, R-8.3); Claude API: turn by turn on the phone (R-10)
- tap Phone settings -> graph lambda onOpenAppSystemSettings (R-21.1)
Motion: the bar's parts cross-fade in `dur-state`, box and buttons do not move; the recording time
counts, nothing pulses; the pending bubble fills with `inverse` in `dur-state` when sent, keeping its
size and place; snackbar in `dur-state`. Reduced motion: cross-fades only.

### Chat (off, no provider)
Board: assistant/as-chat-off, as-chat-noprovider (light, dark)   Spec: R-3.1, R-16.1, R-16.2, R-17.2
Size: 412x915 dp, render scale 2
Layout: Page "Chat" > StateBlock (padding `space-6`, gap `space-2`; title `type-title`, body
`type-body` `text-secondary`, Button secondary "Assistant settings" `space-4` lower); no ChatBar.
- off: "The assistant is off" / "While it is off, nothing is sent to a provider."
- no provider: "Set up a provider in Settings" / "The assistant runs on Firebase or on your own
  Claude API key. This build has no Firebase, and no key is stored."
Interactions: tap Assistant settings -> graph lambda onOpenAssistantSettings (R-16.2, R-17.2); back -> onBack
Motion: none of its own (page transition as every page).

### Chat (tablet)
Board: assistant/as-chat-content-tablet (light, dark)   Spec: R-1, R-12.1, R-29
Size: 1280x800 dp, render scale 2
Layout: as the phone in the centred column `content-max` 560; the ChatBar as wide as the column,
`space-4` above the bottom; no navigation handle. Other states follow the phone (not drawn).

### Live mode over the house (microphone button)
Board: assistant/as-mic-hidden-night, -listening, -listening-night, -saying, -heard-night, -answer-night, -several, -scene-night, -confirm-night, -unheard, -permission, -unreachable, -offline-night, -failed-night, -listening-night-tablet, -answer-night-tablet
Spec: R-2.1, R-2.3, R-3.2, R-5 to R-7, R-10, R-11.2, R-11.5, R-11.6, R-12.1, R-13.1 to R-13.3, R-14, R-17.1, R-19.1, R-20.1, R-20.2, R-21.1, R-21.3, R-22.2, R-22.4
Size: 412x915 dp (phone), 1280x800 dp (tablet), render scale 2; day boards light theme, night boards dark
Layout (the house screen of house-view; this feature adds LiveCard and drives Mic):
- Phone: the LiveCard (flex) and Mic on one bottom line in the Sheet's notice line, `space-4` above
  the sheet, gap `space-4`, aligned to the bottom (the board passes Mic inside the notice; spec 9).
- Tablet: HouseScreen `beside`: LiveCard `panel-width` 400 wide, `space-4` left of Mic at the bottom
  right of the model's area; the SidePanel on the right.
- LiveCard: `surface`, `hairline` edge `border` 1, `shadow-1`, padding `space-3` `space-4`, min
  height `size-mic` 64, content centred vertically; `radius-sm` for one state or one line,
  `radius-md` with an action, buttons or a state with a button.
  - state: `type-label` + `type-caption` `text-secondary` ("Listening" / "Looking at Living room");
    failure: Icon alert `size-icon-sm` `danger` first, gap `space-2`.
  - answer: `type-body` `text`; action row `space-2` lower, min height `size-control-sm` 36, gap
    `space-2`: one lamp LightDot (`size-dot` 12), several lights ActionSwatch at `size-icon-sm`, else
    the kind's Icon `size-icon-sm`; title `type-label` flex; Button secondary `control-sm` "Undo".
  - asking first: lead + `type-caption` `text-secondary` "Living room, 3 lamps"; `space-1` lower the
    question `type-body`; `space-3` lower Cancel (quiet) and "Delete" (danger) at the end, gap `space-2`.
  - state with a way out: `space-3` lower Button secondary `control-sm` with external "Phone settings".
  - the user's words: ChatBubble `over`, alone at the right of the card's column (`-saying` pending,
    `-heard-night` filled) or `space-2` above the card (`-offline-night`); no time, no mic icon.
- Mic: idle (`-permission`, `-unreachable`), listening (ring `on-canvas-fill`, disc stepped in by
  `space-2`, wave), thinking (`-heard-night`: Mark drawing on="ink"); hidden when off or no provider
  (`-hidden-night`, R-3.2, R-17.1). Not connected: stays idle/working (R-19).
States: as the board list: home and room level listening (R-5.1, R-5.2, R-7.1, R-7.4); words being
said and heard (R-6.3, R-10.1); the view moved to the lamp, panel at the new level (R-13.1, R-14.1);
several rooms at home level (R-13.3); a scene for the room (R-22.2); asking first (R-11.2); "Didn't
catch that" / "Still listening" (R-21.3); "Voice needs the microphone" (R-21.1); "Couldn't reach the
assistant" / "Tap the microphone to try again", live mode ended (R-20); not connected: model stale,
Banner offline, the answer only (R-19.1); a failed command: panel back at the old level, failed row (R-14.3).
Interactions:
- tap Mic -> StartLive(place looked at: house, room or device) (R-5, R-7); tap again or leave -> EndLive, the card leaves (R-6.4, R-6.5)
- an action -> optimistic setDeviceState, then Home Assistant; failure reverts (R-14); the camera moves to the device (panel opens), room, or home level (R-13.1 to R-13.3)
- Undo, Cancel, Delete as in Chat (R-11, R-12); Phone settings -> onOpenAppSystemSettings (R-21.1)
- everything said goes into the one conversation (R-15.2)
Motion: the card comes and goes in `dur-state` and grows by cross-fading its content; Mic keeps its
place; the bubble grows with the words, fills in `dur-state`, moves up by the card's height in
`dur-state`; the listening ring is still; thinking draws the Mark as the waiting state; the model
moves in `dur-camera`, the panel cross-fades with it. Reduced motion: cross-fades only.

## Variants
Masks in px at scale 2. Status bar: phone [0, 0, 824, 64], tablet [0, 0, 2560, 64]. Phone navigation
handle: [0, 1782, 824, 1830]. `as-chat-typing` has no handle; its keyboard stand-in is masked
[0, 1206, 824, 1830] (34% of 915 dp). `pixel` for chat boards whose lines are all single and whose
data is fixed (the fixtures use FIRST, TALK, DID, DAY, COPY, PROVIDER "Firebase"); `look` where a
paragraph wraps (line breaks depend on the text engine) and for every house board (3D view, WebView,
not in the screenshot test; status bar masked only, as device-control). `-waiting` is `pixel` with
reduced motion on, which holds the Mark in the board's frame.

| name | board | theme | state | check | masks (besides status, nav) |
|---|---|---|---|---|---|
| chat-empty / -dark | assistant/as-chat-empty | light / dark | empty | look | - |
| chat-typing / -dark | assistant/as-chat-typing | light / dark | typed | look | keyboard; no nav |
| chat-waiting / -dark | assistant/as-chat-waiting | light / dark | waiting | pixel | - |
| chat-content / -dark | assistant/as-chat-content | light / dark | content | look | - |
| chat-days / -dark | assistant/as-chat-days | light / dark | two days | look | - |
| chat-undone / -dark | assistant/as-chat-undone | light / dark | undone | look | - |
| chat-scrolled / -dark | assistant/as-chat-scrolled | light / dark | scrolled | look | - |
| chat-asks / -dark | assistant/as-chat-asks | light / dark | asks | look | - |
| chat-confirm / -dark | assistant/as-chat-confirm | light / dark | waits for OK | pixel | - |
| chat-confirmed / -dark | assistant/as-chat-confirmed | light / dark | cancelled, done | pixel | - |
| chat-recording / -dark | assistant/as-chat-recording | light / dark | recording | look | - |
| chat-recorded / -dark | assistant/as-chat-recorded | light / dark | transcript | look | - |
| chat-live / -dark | assistant/as-chat-live | light / dark | live | pixel | - |
| chat-spoken / -dark | assistant/as-chat-spoken | light / dark | from the mic button | pixel | - |
| chat-unreachable / -dark | assistant/as-chat-unreachable | light / dark | error | pixel | - |
| chat-permission / -dark | assistant/as-chat-permission | light / dark | permission | look | - |
| chat-unheard / -dark | assistant/as-chat-unheard | light / dark | snackbar | look | - |
| chat-offline / -dark | assistant/as-chat-offline | light / dark | not connected | look | - |
| chat-failed / -dark | assistant/as-chat-failed | light / dark | command failed | pixel | - |
| chat-off / -dark | assistant/as-chat-off | light / dark | off | pixel | - |
| chat-noprovider / -dark | assistant/as-chat-noprovider | light / dark | no provider | look | - |
| chat-tablet / -dark | assistant/as-chat-content-tablet | light / dark | tablet | look | no nav |
| mic-hidden-night | assistant/as-mic-hidden-night | dark | hidden | look | status only |
| mic-listening | assistant/as-mic-listening | light | home level | look | status only |
| mic-listening-night | assistant/as-mic-listening-night | dark | room level | look | status only |
| mic-saying | assistant/as-mic-saying | light | words being said | look | status only |
| mic-heard-night | assistant/as-mic-heard-night | dark | thinking | look | status only |
| mic-answer-night | assistant/as-mic-answer-night | dark | answer, action | look | status only |
| mic-several | assistant/as-mic-several | light | home level | look | status only |
| mic-scene-night | assistant/as-mic-scene-night | dark | scene | look | status only |
| mic-confirm-night | assistant/as-mic-confirm-night | dark | waits for OK | look | status only |
| mic-unheard | assistant/as-mic-unheard | light | didn't catch | look | status only |
| mic-permission | assistant/as-mic-permission | light | permission | look | status only |
| mic-unreachable | assistant/as-mic-unreachable | light | error | look | status only |
| mic-offline-night | assistant/as-mic-offline-night | dark | not connected | look | status only |
| mic-failed-night | assistant/as-mic-failed-night | dark | command failed | look | status only |
| mic-listening-night-tablet | assistant/as-mic-listening-night-tablet | dark | tablet | look | status only |
| mic-answer-night-tablet | assistant/as-mic-answer-night-tablet | dark | tablet | look | status only |

## Notes and open points (non-blocking)
- Shared changes the visual spec asks for (section 9), for the phase-3 plan, not made here: Sheet
  notice and Mic on one bottom line; `Page nav={false}`; Field without a label (on the board the empty
  label still takes `space-1` above the field; the app's ChatBar Field has no label space); a page
  with a fixed foot; `Mic state="speaking"`; a card on a page as a shared part (third use, with
  speakers); `SceneTile`'s swatch with a size (ActionSwatch); foundation 8 "Mic disabled: not
  connected" contradicts R-19 (the Mic stays working).
- Spec gaps carried (spec 10.8, 10.9): the Mic while a zone is open; Undo while the device is
  unreachable or not connected. Not drawn: "Speaking" in the bar, live mode at device level before
  an answer, the waiting state in live mode in Chat, Rename / Remove buttons (primary) on a card.
- Added copy not in the spec (spec 10.11): everything in `COPY` of `assistant.jsx` except "The
  assistant is off", "Set up a provider in Settings", "Couldn't reach the assistant", "Didn't catch that".
- Spec notes OQ-24 to OQ-29 are non-blocking; the boards follow OQ-24 for the date ("Today",
  "Yesterday", then the written-out date), accepted 2026-11-29 (spec 16, section 2).
- Seen on the renders, not fixed here (feature mode does not redraw): on the tablet the first
  ChatDay stands close under the headline; on `-scrolled` and `-asks` the conversation is cut at the
  compact AppBar's edge with no divider.
- Samples, not data: names, times, lights and answers.
