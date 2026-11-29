# 03 settings: the entries, mode, units, assistant, about, privacy

Boards: `set-*` (22, `settings.jsx`): list 3, mode 1, units 1, assistant 9, about 1,
licences 1, privacy 6.
Requirement ids: R-1 to R-20 of `settings` (R-3 has nothing to draw: there is no language
choice; R-4 and R-5 are the rows that open `hc-connection-*` and the page of device-linking).
New tokens: none.
New components: none in the shared files. Local compositions that should move there:
`Page`, `Masked`, `Notice` (section 9).
Status: drawn 2026-11-29 on the foundation that passed design review; waits for the
design review and the owner.

Sections: 1 Settings, 2 Light and dark mode, 3 Units, 4 Assistant, 5 About and licences,
6 Privacy, 7 Deleting, 8 Motion, 9 Local compositions and gaps, 10 Decisions and open
points, 11 Raw values.

Every screen is a page (`00-foundation-spec.md`, section 9): `AppBar` with back and the
name as `headline`, rows directly on `page`, gutter `space-6`; on a tablet one column of
`content-max`, centred. No house on these screens. Each board is rendered in both themes.

## 1 Settings (`set-list-*`)

Seven rows with a chevron, in three groups, `space-6` between the groups, a `hairline`
between the rows of a group, no group names and no icons (the menu is words only too).

| Group | Rows | Value before the chevron |
|---|---|---|
| the home | Connection; Devices and model | "Connected" |
| the app | Light and dark mode; Units; Assistant | "System"; "°C, km/h, 24-hour"; "Off" or "On" |
| about the app | Privacy; About | none |

| Board | State | Scenario |
|---|---|---|
| `set-list-content` | content | R-1.1; Connection opens `hc-connection-*` (R-4.1), Devices and model opens the page of device-linking (R-5.1) |
| `set-list-offline` | Home Assistant not connected | the quiet banner "Not connected" stands in the `AppBar`; the Connection row then shows no value, so the sentence is said once. Every row stays enabled (R-20.1 to R-20.3) |
| `set-list-content-tablet` | tablet | the same rows in one column |

## 2 Light and dark mode (`set-mode-content`)

Three choice rows: "System" with the line "Follows the phone", "Light", "Dark". The chosen
one carries the check, the others the ring (`Row trailing="check"` / `"choice"`). System is
chosen until the user picks another (R-2.1). Under the rows, `space-4` lower, one `caption`
line: "The house keeps its own day and night, whatever you choose here."

- A tap applies the choice at once; there is no save (R-2.5, R-2.6, R-20.1).
- On System the app follows the phone, also when the phone changes while the app is open
  (R-2.2, R-2.3). A forced choice is remembered after a restart.
- One board: a board with "Dark" chosen would be wrong in the light render.

## 3 Units (`set-units-content`)

Three blocks, `space-6` apart: a `label` ("Temperature", "Wind speed", "Time format") and,
`space-2` under it, a `Segmented` with the choices (°C, °F; km/h, m/s, mph; 24-hour,
12-hour). Last a `caption` line: "Each one follows your phone's region until you change it."

- Before the user chooses, each control shows the unit of the phone's region; °C when the
  phone gives none (R-12.1, R-12.4, R-13.4, R-14.3). There is no fourth choice "automatic".
- A tap applies at once, everywhere a value is shown or set (R-12.2, R-12.3, R-12.5, R-13.1
  to R-13.3, R-14.1, R-14.2, R-14.4).

## 4 Assistant (`set-assistant-*`)

Top to bottom:
- Row "Use the assistant" with the only `Switch` of the page (R-6.4). While it is on, the
  line under it names what is used: "Uses Firebase", "Uses the Claude API" or "Uses Firebase
  and the Claude API" (R-6.5, R-7.2). Off: no line.
- `SectionTitle` "Providers".
- Row "Firebase": "Built into this app". No field, no action (R-7.1). In a build without
  it: the name in `text-tertiary` and the line "Not included in this build" in
  `text-secondary`, so the reason stays readable (R-7.3).
- The Claude key, one of:
  - no key: `Field` "Claude API key", placeholder "Paste your key", help "Your own key from
    Anthropic. It is checked, then kept in this phone's keystore.", `Button` primary, full
    width "Save key", disabled while the field is empty.
  - key stored: Row "Claude API", "Your own key", at its end the key as four round marks and
    its last four characters in `text-secondary` (R-9.1); under it two `control-sm` buttons,
    secondary "Replace" and quiet "Remove". Nothing shows the key in full (R-9.2).
- Only with both providers set up: `SectionTitle` "Default provider", a `Segmented`
  "Firebase" / "Claude API", and the `caption` "Firebase handles live voice." (R-11.1).
  Firebase is chosen until the user picks (R-11.3). With one provider it is not there (R-11.4).

A pasted key is shown as marks and its last four characters from the moment it is in the field.

| Board | State | What is shown | Scenario |
|---|---|---|---|
| `set-assistant-nokey` | switch off, Firebase built in, no key | empty field, "Save key" disabled | R-6.1, R-6.4, R-7.1 |
| `set-assistant-checking` | the test call runs | "Save key" `loading`; the field keeps the key, no second spinner | R-8.3 |
| `set-assistant-rejected` | key rejected | field `error`: "Anthropic didn't accept this key"; the field stays filled | R-8.4 |
| `set-assistant-unreachable` | no connection | `Notice` in `caution`: "Couldn't check the key, no connection" / "The key isn't saved. Try again when the phone is online."; the field stays filled, not marked as wrong | R-8.5 |
| `set-assistant-stored` | key stored, build without Firebase | masked key, Replace, Remove, no default choice | R-8.1, R-9.1, R-9.2, R-6.5, R-11.4 |
| `set-assistant-replace` | after "Replace" | the stored key stays in its row; under it `Field` "New Claude API key" in focus, "Save key", quiet "Cancel". The old key is replaced only when the new one is accepted | R-10.1 |
| `set-assistant-nofirebase` | build without Firebase, no key | Firebase greyed with its reason | R-7.3 |
| `set-assistant-both` | both set up | default provider, Firebase chosen | R-11.1, R-11.3, R-7.2 |
| `set-assistant-remove` | after "Remove" | `Dialog` "Remove the Claude key?", "The key is deleted from this phone. The assistant then uses Firebase only.", "Cancel" / `danger` "Remove" | R-10.2 to R-10.4 |

Interactions:
- The switch flips at once (R-6.2, R-6.3); it works while Home Assistant is not connected (R-20.2).
- "Save key": `set-assistant-checking`, then stored (`-stored` or `-both`), rejected or not
  reachable. Typing in the field clears the error or the notice.
- A tap on a part of "Default provider" makes it the default at once (R-11.2).
- "Remove" confirmed: the row is replaced by the empty field and the default choice leaves
  (R-10.2). In a build without Firebase the dialog's second sentence is left out.

## 5 About and licences (`set-about-content`, `set-licences-content`)

About: two rows with a value, "Version" and "Build" (R-15.1); `space-6` lower three rows:
"Open-source licences" with a chevron, "Source code" ("The repository on GitHub"), "Report a
problem" ("The issues on GitHub"); then a `caption`: "The last two open in the phone's
browser." (R-15.3, R-15.4). The two links carry no chevron: they leave the app.

Licences (R-15.2): one row per library, the licence's name under it, a chevron. A row opens
the licence's text: a page with the library's name in the compact `AppBar` and the text in
`caption`, not drawn. The four rows on the board are a sample.

## 6 Privacy (`set-privacy-content`, `set-privacy-off`)

Three short blocks, `space-4` apart, each a `label` and under it `body` in `text-secondary`:

| Block | Text | Scenario |
|---|---|---|
| To your Home Assistant | "The commands for your devices and the automations you make here. The app reads the state of your devices from it." | R-16.1 |
| To the assistant's provider | on: "What you say or type to the assistant, with the rooms and devices it needs for an answer, goes to Firebase." (the chosen provider is named). Off: "The assistant is off, so nothing goes to a provider." | R-16.2, R-16.4 |
| Nothing else leaves the phone | "Scenes, links, conversations and settings are kept on this phone." | R-16.3 |

`space-6` lower two rows without a chevron (they open a dialog, not a page): "Delete
conversations" and, in `danger`, "Delete all app data". The spec asks for buttons; rows are
used so that a filled red button does not stand on the page at rest. Both work while Home
Assistant is not connected (R-20.3).

## 7 Deleting (`set-privacy-conversations`, `-deleteall`, `-automations`, `-notremoved`)

Each is a `Dialog` over `Scrim`, the confirm button in `danger`.

| Board | Title, body | Buttons | Scenario |
|---|---|---|---|
| `set-privacy-conversations` | "Delete all conversations?" | Cancel / Delete | R-17.1 to R-17.3 |
| `set-privacy-deleteall` | "Delete all app data?" / "Links, scenes, automations, conversations, settings, the connection, its login and the Claude key are deleted from this phone. The app starts again with the setup." | Cancel / Delete everything | R-18.1 to R-18.3 |
| `set-privacy-automations` | "Remove the automations in Home Assistant too?" / "3 automations from this app run in Home Assistant. If you keep them, they go on running there." | Keep / Remove | R-19.1 to R-19.3 |

- "Delete everything" deletes nothing yet when automations from the app are in Home
  Assistant: the second dialog comes first (R-19.1). Without such automations it deletes.
- "Keep" and "Remove" both delete the data on the phone; they differ in Home Assistant only.
  Back or a tap on the scrim leaves without deleting.
- After the delete the app shows the first-start setup, `hc-setup-empty` (R-18.4).
- `set-privacy-notremoved` (R-19.4, R-19.5): "Remove" was chosen and Home Assistant could
  not be reached. A page without back: `headline` "App data deleted", `body` "Home Assistant
  couldn't be reached, so the automations there couldn't be removed. They go on running
  until you delete them in Home Assistant.", `Button` primary, full width "Start setup".
  It is shown once and the app does not try again.

## 8 Motion

- Pages come and go like every page of the app; dialogs and the scrim in `dur-panel`.
- Switch, segmented control, check and ring change in `dur-state`. A new mode cross-fades
  the whole app in `dur-state`.
- Key field: error, notice, and the change between field and stored row cross-fade in
  `dur-state`; the rows below move in the same time. Spinner: one turn a second.
- Reduced motion: cross-fades only.

## 9 Local compositions and gaps

Made in `settings.jsx` from shared parts.

| Name | Made of | Move to the shared file |
|---|---|---|
| `Page` | `StatusBar`, `AppBar`, `Banner`, `NavHandle`, a dialog over `Scrim` | now: `ha-connection.jsx` has the same frame |
| `Masked` | round marks of `space-2`, gap `space-1`, then text | now: `ha-connection.jsx` masks its token the same way |
| `Notice` | `Icon` offline `icon-sm`, `Text` label and caption in `caution` | now, as one component with the `Note` of `ha-connection.jsx` (an `icon` prop) |

Gaps in the shared components:
- `Dialog` has no one-button form and no `loading` on its confirm button; the delete that
  waits for Home Assistant is therefore not drawn in progress.
- There is no icon for "opens outside the app"; the two links in About say it in words.

## 10 Decisions and open points

1. The spec left these to the design: a forced mode is remembered; System follows the phone
   while the app is open; Settings shows no language choice; the mode does not change the
   ground around the house, which follows the house's day and night; the order of the entries
   (section 1).
2. For the owner: "Light and dark mode" and "Units" are pages of their own, as the Screens
   table lists them. Both would also fit on the Settings page itself as segmented controls,
   one tap less. Say so and they move.
3. For the owner: the delete actions in Privacy are rows, not buttons (section 6).
4. Open (assistant feature): the sentence on what goes to the provider is a sample; the
   assistant's spec decides what is sent. The words "Firebase" and "Claude API" are the
   spec's; a plainer name for Firebase is a product decision.
5. Open (spec gap): the switch can be on with no provider set up (build without Firebase, no
   key). Drawn: the switch stays usable and no line stands under it; what the mic then does
   belongs to the assistant feature.
6. Open (spec gap): R-19.4 covers "Remove" while Home Assistant is not reachable. Whether the
   second dialog is asked at all when the app already knows it is not connected is not said;
   drawn as asked, then `set-privacy-notremoved`.
7. The number of automations in `set-privacy-automations` (3) and the licence list are samples.

## 11 Raw values

None.
