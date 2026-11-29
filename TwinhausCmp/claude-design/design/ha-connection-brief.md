# ha-connection: brief

Product decisions taken from the approved spec
(`delivery/Phase_1_Spec/openspec/specs/ha-connection/spec.md`). Visual spec:
`01-ha-connection-spec.md`.

## What the feature is for

Connect the app to the user's own Home Assistant at first start, keep the connection
working, say plainly when it is not, and let the user see, change or switch it in Settings.

## Decisions from the spec

- There is no demo mode. The app starts with the setup and offers nothing else (R-1).
- One address, typed by the user, for home and away (R-3).
- The address is checked before any login. Four errors, each with its own plain sentence:
  can't reach, not a Home Assistant, certificate problem, version too old (R-2).
- A self-signed certificate can be trusted after a warning that shows its fingerprint; the
  trust is remembered for that address, and asked again when the certificate changes (R-2.5
  to R-2.10).
- Plain http is allowed. It is said once in the setup and as a line in Settings (R-4).
- The login is Home Assistant's own page; "Use a token instead" is the small second option (R-5, R-7).
- A cancelled or failed login returns to the address with a short reason and "Try again" (R-5.3, R-5.4).
- A rejected token says "Home Assistant didn't accept this token" and stays in the field (R-7.3).
- A user who is not an administrator can use the app; renaming is off, with a note (R-10).
- Connection lost: last known states, greyed, controls off from the first second.
  "Reconnecting..." for about 30 s, then "Not connected"; after 5 minutes the app stops and
  waits for a tap on the banner (R-11, R-12, R-18).
- A login that can't be renewed shows "Please log in again"; nothing is lost (R-19).
- A failed command reverts the model and shows a short message (R-13).
- Settings > Connection shows status, address, version and user, and offers change address
  and switch home. There is no log out (R-14 to R-17).
- Changing the address keeps links, scenes, zones, markers and automations; the same Home
  Assistant keeps the login (R-15, R-15.5).
- Scenes, zones, device links and markers are kept in Home Assistant (2026-11-29). So switch
  home asks nothing about them: they stay in the first Home Assistant, the phone's copy is
  deleted, and they are shown again after switching back. Nothing changes until the other
  home is connected (R-20; R-16 was removed).

## Design decisions added here

- The setup shows the home's model, greyed, with the form as the sheet (phone) or in the
  panel (tablet). The app's one rich element is there from the first second.
- Address and both ways to log in are one step.
- Switch home is a page that says where the data stays and has one button; it asks no question.
- The words: the screens say "Home Assistant", "address", "token", "home"; never "server",
  "instance", "URL" or "authenticate".

## Not drawn

- Home Assistant's login page: it is Home Assistant's, shown by the system browser.
- R-6 (the public page), R-8 (token refresh), R-9 (token storage): nothing on screen.
- The keyboard: the system draws it; the sheet stands on it.
