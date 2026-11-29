# 12 daylight: the house follows the real time of day

Boards: `dy-*` (11, `daylight.jsx`): one evening at home level as 5 stills, tablet 1, device
level 1, the app's mode against the house 2, not connected 2.
Requirement ids: R-1 to R-15 of `daylight`. Drawn: R-1, R-3, R-4, R-5.1, R-8, R-9, R-10, R-13,
R-14. Nothing of their own to draw (they say where the times come from, or what is absent;
they stand in sections 5 and 6): R-2, R-5.2, R-6, R-7, R-11, R-12, R-15.
New tokens: none made. Asked for (section 8): a `canvas-veil` that follows the ground through
the twilight.
New components: none. Local: `Twilight` (the stand-in), `Weather`, `HomePanel` (sample
content of other features), `Screen`.
Status: drawn 2026-11-29; waits for the design review and the owner.

Sections: 1 What the feature is on a screen, 2 The evening in five stills, 3 The twilight on a
board is a stand-in, 4 The ink on the ground, 5 Boards, 6 Interactions, 7 Motion, 8 Local
compositions and shared changes, 9 Raw values, 10 Decisions and open points.

The frame (menu button, mic, sheet, panel, banner) is `02-house-view-spec.md`; the home
panel's content is `10-quick-actions-spec.md`; the text on the ground is `11-weather-spec.md`.

## 1 What the feature is on a screen

Daylight has no control, no text, no icon and no page. It is three things that change
together, slowly, without the user doing anything:

| Part | By day | At night | Who draws it |
|---|---|---|---|
| the light of the model | day lighting | night lighting, as dark as today's night and not darker (R-4); lamps that are on stand out | the viewer (`setDaylight`) |
| the ground around the model | `canvas-day` | `canvas-night` | the viewer (`setBackground`, `setNightBackground`), R-13 |
| the native ink on the ground (text, status bar, menu button's shadow, mic) | `[data-house="day"]` | `[data-house="night"]` | the app, section 4 |

What is absent is part of the design: no Day/Night button at any level (R-5.1; the top right
corner of the house screen is empty unless the camera was moved, then it holds reset), no sun
dial or time control in a panel or in Settings (R-5.2), no sun disc, no moving shadows (R-6),
no grass, rain, snow, clouds or wind in the model (R-7). The card of sheet and panel follows
the app's mode and never the time of day (R-14).

## 2 The evening in five stills

The sample evening of the example home (`SUN`, `STILL` in `daylight.jsx`; the mock build's
fake Home Assistant reports sunrise 07:42 and sunset 16:24, R-15):

| Board | The sun's height | Night in the picture | Ink on the ground | Scenario |
|---|---|---|---|---|
| `dy-home-rest` | 21° (above 4°) | 0% | day | R-1.1, R-9.1, R-13.2 |
| `dy-home-dusk` | 1° | 27% | day | R-3.1, R-3.3 |
| `dy-home-turn` | -2° | 55% | day, just before it turns | R-3.3, R-9.3 |
| `dy-home-dusk-night` | -5° | 82% | night | R-2.1, R-3.3 |
| `dy-home-rest-night` | -18° (below -7°) | 100% | night | R-1.2, R-1.3, R-4.1, R-9.2, R-13.1 |

The morning is the same row of stills read upwards (R-2.2, R-3.2). In the summary the home
panel says "3 lights on" from dusk on: the lamps of the model are what glows as it gets dark.

## 3 The twilight on a board is a stand-in

The repository holds two renders of the example home: by day and at night. There is none of
the twilight. `Twilight` lays the night render over the day render and the night ground over
the day ground, both with the share of the table above. It shows **where** the light stands
between day and night and what the native ink does there. It does not show what the viewer
draws: the viewer fades its lights, not two pictures, and has its own curve between 4° and
-7°. The three twilight stills are therefore `check: "look"` in the visual check, never
`"pixel"`, and the implementer takes from them only the ground's tone and the ink.

The share is a straight line between the two heights of R-9; it only places the stills.

## 4 The ink on the ground

The ground passes through a mid grey between paper and slate. No ink reads well on every
grey, so the rule is:

1. **One turn.** The ink on the ground (`on-canvas`, `on-canvas-secondary`, `on-canvas-fill`,
   the status bar, the mic, the veil) is the day set while the ground is nearer to paper and
   the night set while it is nearer to slate. It turns once per twilight, at the ground where
   both inks read equally well: 57% night in a straight sRGB mix of `canvas-day` and
   `canvas-night`, the sun at about -2.3° on the boards' straight line. In the app the turn is
   bound to the daylight level the app sends to the viewer, not to a clock.
2. **Only the first ink in the twilight.** While the ground is between its two colours, every
   line of text on it uses `on-canvas`; `on-canvas-secondary` is used only on the full day or
   night ground (`Weather plain`). The second line keeps its smaller type, so the order of
   the lines stays readable.
3. **Card is not ground.** Menu button, sheet, panel and banner are card: they follow the
   app's mode (`[data-theme]`) and do not change in the twilight.
4. **The veil follows the ground.** Where a zoomed model runs under the status bar
   (`dy-device-dusk-night`), the veil behind the clock is the ground's own colour at that
   moment, not the day or the night value (section 8).

Contrast, measured on the straight mix: `on-canvas` on the ground is 14.6 by day and at
night, 7.9 at 27% night (`dy-home-dusk`), 4.1 at 55% (`dy-home-turn`), 3.8 at the turn itself
and 7.6 at 82% (`dy-home-dusk-night`). Around the turn the small lines are below 4.5 for the
few minutes the sun needs for about two degrees. No pair of inks does better on a mid grey
than about 4.6. The figure in `display` passes as large text throughout. See 10.2.

## 5 Boards

| Board | What is shown | Scenario |
|---|---|---|
| the five stills | section 2. Phone, home level, the sheet at rest; the top right corner is empty | R-1, R-3, R-5.1, R-9, R-13 |
| `dy-home-turn-tablet` | the still at -2° on a tablet: the panel is card and stays as it is, the mic carries the day ink. No text stands on the ground on a tablet (weather R-5) | R-3.3 |
| `dy-device-dusk-night` | device level at -5°, a lamp that is on: the model fills the screen and runs under the status bar, the veil is the twilight's ground, the lamp's light shows more than by day | R-8 |
| `dy-home-rest-dark` | dark mode by day: slate card over the day house on paper; the ink on the ground is the day set | R-14.1 |
| `dy-home-light-night` | light mode at night: paper card over the night house on slate; the ink on the ground is the night set | R-14.2 |
| `dy-home-offline` | not connected by day: banner, "Last known states", the model at `opacity-stale` as the foundation rules for device states, and under it the day lighting on the full day ground | R-10.2 |
| `dy-home-offline-night` | not connected, the last sunset received has passed: the same at night | R-10.1 |

`dy-home-rest-dark` and `dy-home-light-night` hold their mode whatever the gallery's switch
says. Room level is not drawn: it differs from device level only in the camera (R-8.1).

## 6 Interactions

- There is nothing to tap. The daylight is not a control and has no setting (R-5).
- Opening the app: the house appears in the lighting of that moment, also in the middle of
  the twilight, and the ink is the right set from the first frame. It never shows day first
  (R-1.3). The loading animation of house-view (the drawn plan) stands on the ground of that
  moment.
- While the app is open the level follows the sun's height (R-9); the height comes from the
  sunrise and sunset Home Assistant reports for the home (R-2), so it is the home's time of
  day, not the phone's (R-12), and it moves with the seasons (R-2.3).
- Not connected: the lighting goes on with the last times received (R-10). The model is
  faded as for every stale state, the ground is not, and the lighting under the fade is the
  real one.
- Never any sun data on this phone: sunrise 07:00, sunset 19:00 on the phone's clock, until
  the first data arrives (R-11). Nothing on the screen says so.
- Only the brightness follows the sun. The direction of light and shadows is the model's own
  and stays (R-6.1); a cloudy sky changes nothing (R-7.4).
- Home, room and device level share the one level (R-8); moving between them never changes it.
- The app's mode changes card and its text and nothing of model, ground or ink on it (R-14).

## 7 Motion

- **The twilight.** The level is sent again at least once a minute while the sun is between
  4° and -7°. One step is then under a sixtieth of the way from day to night, and the viewer
  fades each step over its own 0.6 s: the eye sees no step and no switch (R-3.1, R-3.2).
  Model and ground change together, as one material.
- **The turn of the ink.** One cross-fade of `dur-state` with `ease` for everything on the
  ground at once: text, status bar, mic, veil. It happens once per twilight; the sun does not
  come back, so it cannot flicker. The fade is short on purpose: half-way through it the ink
  is the ground's own grey.
- **Opening and coming back to the foreground.** No animation: the level is set with
  `animate: false` before the model is shown, the ink is set with it.
- **The first sun data replaces the fixed times (R-11.3)** and a new sunset of another day
  (R-2.3): if the level differs, it goes to the new value with the viewer's own 0.6 s fade,
  the ink with `dur-state` if it has to turn. This is the only moment the change can be seen
  as one.
- **Not connected:** as the twilight; the banner and the fade of the model are the
  connection's (`01-ha-connection-spec.md`).
- Reduced motion (system setting): the same, since nothing moves; the ink turns without the
  cross-fade.

## 8 Local compositions and shared changes

Local in `daylight.jsx`: `Twilight` (section 3), `Screen` (gives `HouseScreen` the stand-in as
`ground` and the veil of that ground), `Weather` and `HomePanel` (sample content).

Asked of the shared files (not made: other features were drawn at the same time):

| Change | Why |
|---|---|
| `tokens.css`: `canvas-veil` built from `canvas` (`color-mix` of the ground at 92%, fading out) instead of two fixed colours | the veil must be the ground's colour also between day and night; today the board overrides the variable for its twilight stills |
| `shared-house.jsx`: the weather line of `weather.jsx` (`Now`) as a shared component | daylight is the second feature that shows it on the ground (rule of two). Until then `Weather` here is a plain stack of the same words without the condition's icon |
| `02-house-view-spec.md`: the house screen has no Day/Night button; `ly-*`, `hv-*` boards show none already | says in the frame's own spec what R-5 removes from today's app |

## 9 Raw values

| Value | File | Reason |
|---|---|---|
| `#FFD9A8` | `daylight.jsx` | sample lamp light (device data), warm white, as in `components.jsx` |
| `92%` | `daylight.jsx` | `VEIL`: the share of the ground's colour in the veil, the 0.92 of `canvas-veil` in `tokens.css`, repeated because the token is fixed to day and night (section 8) |

Also raw, and not design values: `SUN`, `STILL` (the sample evening), `VIEW` (a stand-in for
the viewer's device camera), `GROUND` (which corner of the render is bare ground; magnified
it fills the board's ground, so the stand-in's ground and its model blend alike) and the
opacity of the night render in `Twilight` (the share of section 2).

## 10 Decisions and open points

1. The twilight stills are a blend of two renders, said so on purpose (section 3). A render of
   the example home in twilight would replace it; that is the renderer's to make, not a
   picture this folder may hold.
2. Open, for the owner: around the turn the small text on the ground is at 3.8 to 4.5 for a
   few minutes each twilight (section 4). Kept, because the alternative is a card behind the
   text, which would put a box on the ground that the design has nowhere else. A second
   answer would be to let the ground pass the middle faster than the model.
3. The ink turns once and quickly instead of fading with the ground: an ink that fades with
   the ground is the ground's colour at the middle and cannot be read at all.
4. Not connected: R-10.2 says the daylight is "not greyed". Read here as: the lighting and
   the ground stay the real ones; the model still takes the foundation's `opacity-stale`,
   which stands for the device states. If the owner means the model must not fade at all
   while not connected, that is a change of the foundation's rule, not of these boards.
5. The lighting needs the level without the sun's place: the app sends `setDaylight`, not
   `setSun`, which would also turn the shadows (R-6). The viewer's surroundings are the plain
   ground, not the garden (R-7.5), and no weather is sent to it (R-7). For the plan.
6. The straight line between 4° and -7° only places the stills; the viewer's curve decides
   in the app (R-9, "as the viewer already does").
7. Not drawn: the morning (the same stills), room level, the twilight in dark mode by day
   side and light mode by night side (the card does not change), the house with no sun data
   (it looks like `dy-home-rest` or `dy-home-rest-night`), the loading plan in twilight.
