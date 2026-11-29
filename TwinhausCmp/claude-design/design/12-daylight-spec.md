# 12 daylight: the house follows the real time of day

Boards: `dy-*` (14, `daylight.jsx`): one evening at home level as 6 stills, 2 stills of variant
b for the owner's choice, tablet 1, device level 1, the app's mode against the house 2, not
connected 2.
Requirement ids: R-1 to R-15 of `daylight`. Drawn: R-1, R-3, R-4, R-5.1, R-8, R-9, R-10, R-13,
R-14. Nothing of their own to draw (they say where the times come from, or what is absent;
they stand in sections 5 and 6): R-2, R-5.2, R-6, R-7, R-11, R-12, R-15.
New tokens: none made. Asked for (section 8): a `canvas-veil` that follows the ground through
the twilight.
New components: none. Local: `Twilight` (the stand-in), `Weather`, `HomePanel` (sample
content of other features), `Screen`.
Status: drawn 2026-11-29; design review round 1 worked in (section 11); waits for the owner,
who chooses between `-a` and `-b` (10.2).

Sections: 1 What the feature is on a screen, 2 The evening in six stills, 3 The twilight on a
board is a stand-in, 4 The ink on the ground, 5 Boards, 6 Interactions, 7 Motion, 8 Local
compositions and shared changes, 9 Raw values, 10 Decisions and open points, 11 Design review
round 1.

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

## 2 The evening in six stills

The sample evening of the example home (`SUN`, `STILL` in `daylight.jsx`; the mock build's
fake Home Assistant reports sunrise 07:42 and sunset 16:24, R-15):

| Board | The sun's height | Night in the picture | Ink on the ground | Scenario |
|---|---|---|---|---|
| `dy-home-rest` | 21° (above 4°) | 0% | day | R-1.1, R-9.1, R-13.2 |
| `dy-home-dusk` | 1° | 27% | day | R-3.1, R-3.3 |
| `dy-home-turn-a` | -2° | 55% | day, just before it turns | R-3.3, R-9.3 |
| `dy-home-turned-night-a` | -2.5° | 59% | night, just after it has turned | R-3.3 |
| `dy-home-dusk-night` | -5° | 82% | night | R-2.1, R-3.3 |
| `dy-home-rest-night` | -18° (below -7°) | 100% | night | R-1.2, R-1.3, R-4.1, R-9.2, R-13.1 |

The morning is the same row of stills read upwards (R-2.2, R-3.2). In the summary the home
panel says "3 lights on" from dusk on: the lamps of the model are what glows as it gets dark.

The clock in the status bar reads 9:30 on every still. It is the fixed clock of the shared
frame (the system draws the real bar) and not the time of the still; the evening's sunset is
16:24. A clock per board is asked of the shared frame in section 8.

`dy-home-turn-a` and `dy-home-turned-night-a` are the two sides of the turn, half a degree of
sun apart, and are meant to be looked at side by side: they are the worst moment of the
feature for reading (section 4) and the one change of the evening that is a switch (section 7).

## 3 The twilight on a board is a stand-in

The repository holds two renders of the example home: by day and at night. There is none of
the twilight. `Twilight` lays the night render over the day render and the night ground over
the day ground, both with the share of the table above. It shows **where** the light stands
between day and night and what the native ink does there. It does not show what the viewer
draws: the viewer fades its lights, not two pictures, and has its own curve between 4° and
-7°. The twilight stills are therefore `check: "look"` in the visual check, never
`"pixel"`, and the implementer takes from them only the ink and that the ground lies between
its two colours.

**The ground's tone.** The viewer has two ground colours and no third: `setBackground` and
`setNightBackground`, mixed by the daylight level (`backgroundNow.lerp(...)` in the viewer's
`main.js`, which mixes in linear light). The boards blend two pictures, which mixes in sRGB.
Both run along the same line between `canvas-day` and `canvas-night` and differ only in how
far along it a given level stands; the app must match the viewer, not the board. On that line
the middle is a near-neutral grey in any colour space, because paper is slightly warm and
slate slightly cool and the two cancel: an `oklab` mix gives the same greys within a few
levels. A twilight ground with a tone of its own would need a third ground colour: a new
token and a new call of the bridge. Not invented here; see 10.8.

The share is a straight line between the two heights of R-9; it only places the stills.

## 4 The ink on the ground

The ground passes through a mid grey between paper and slate. No ink reads well on every
grey, so the rule is:

1. **One turn.** The ink on the ground (`on-canvas`, `on-canvas-secondary`, `on-canvas-fill`,
   the status bar, the mic, the veil) is the day set while the ground is nearer to paper and
   the night set while it is nearer to slate. It turns once per twilight, at the ground where
   both inks read equally well. That ground has a relative luminance of 0.195. On the
   boards (sRGB blend) it is 57% night, the sun at about -2.3° on the boards' straight line.
   In the viewer (linear mix) it is reached at daylight level 0.21, late in the fade: the
   ground stays light for most of it. In the app the turn is bound to the level sent to the
   viewer, not to a clock: night ink below 0.21, day ink from 0.21 up.
2. **Only the first ink in the twilight.** While the ground is between its two colours, every
   line of text on it uses `on-canvas`; `on-canvas-secondary` is used only on the full day or
   night ground (`Weather plain`). The second line keeps its smaller type, so the order of
   the lines stays readable.
3. **Card is not ground.** Menu button, sheet, panel and banner are card: they follow the
   app's mode (`[data-theme]`) and do not change in the twilight.
4. **The veil follows the ground.** Where a zoomed model runs under the status bar
   (`dy-device-dusk-night`), the veil behind the clock is the ground's own colour at that
   moment, not the day or the night value (section 8).

Contrast of `on-canvas` on the ground, calculated from the token values on the boards' mix
(not measured from a render):

| Still | Night in the ground | Ink | Contrast |
|---|---|---|---|
| `dy-home-rest`, `dy-home-rest-night` | 0%, 100% | day, night | 14.4 |
| `dy-home-dusk` | 27% | day | 8.2 |
| `dy-home-turn-a` | 55% | day | 4.1 |
| the turn itself | 57% | either | 3.8 |
| `dy-home-turned-night-a` | 59% | night | 4.1 |
| `dy-home-dusk-night` | 82% | night | 8.4 |

The small lines (`type-caption`: the wind, the status bar's clock) are below 4.5 while the
ground is between 51% and 63% night: about 1.3 degrees of sun, some minutes each twilight.
No pair of inks does better on a mid grey than about 4.6. The figure in `display` passes as
large text throughout.

**Variant b** (`dy-home-turn-b`, `dy-home-turned-night-b`; the owner chooses, 10.2): the
ground passes its middle three times faster than the model (`FAST`: the ground's share is
57% plus three times the model's distance from 57%, held between 0 and 100%). The ground is
then paper until the model is 38% night and slate from 71% on. At the same two moments the
ground is 50% and 63% night and the ink reads 4.7 and 4.6; the time below 4.5 falls to a
third, about 0.4 degrees of sun. The price: ground and model are no longer one material in
the twilight (the model is darker than its ground before the turn and lighter after it), and
the ground's whole change takes a third of the model's. The stand-in cannot give ground and
model two shares, because the render brings its own ground: a b still blends both with the
ground's share, 5 points off for the model, which the eye does not see. Compare a and b for
the ground's tone and the text only.

## 5 Boards

| Board | What is shown | Scenario |
|---|---|---|
| the six stills | section 2. Phone, home level, the sheet at rest; the top right corner is empty | R-1, R-3, R-5.1, R-9, R-13 |
| `dy-home-turn-b`, `dy-home-turned-night-b` | variant b of the two stills at the turn (section 4) | R-3.3 |
| `dy-home-turn-tablet` | the still at -2° on a tablet: the panel is card and stays as it is, the mic carries the day ink. No text stands on the ground on a tablet (weather R-5) | R-3.3 |
| `dy-device-dusk-night` | device level at -5°, the bedroom's floor lamp, on: the lamp is in the upper half of the picture with its lit shade, the model fills the screen and runs under the status bar, the veil is the twilight's ground | R-8 |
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
- **The turn of the ink: the one switch of the evening.** Everything else in the twilight is
  too slow to see; this is not. One cross-fade of `dur-state` with `ease` for everything on
  the ground at once: text, status bar, veil, and the mic, which is the largest thing that
  turns: a disc of `size-mic` going from slate with a paper glyph to paper with a slate glyph
  (`dy-home-turn-a` beside `dy-home-turned-night-a`). A user who looks at the screen at that
  moment sees the mic flip. It happens once per twilight; the sun does not come back, so it
  cannot flicker. The fade is short on purpose: half-way through it the ink is the ground's
  own grey and the mic would be invisible. See 10.3.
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
| `shared-house.jsx`: a clock for `HouseScreen` (`FRAME.time` is fixed at 9:30) | the stills of one evening could then read their own time instead of all 9:30 (section 2) |
| `02-house-view-spec.md`: the house screen has no Day/Night button; `ly-*`, `hv-*` boards show none already | says in the frame's own spec what R-5 removes from today's app |

## 9 Raw values

| Value | File | Reason |
|---|---|---|
| `#FFD9A8` | `daylight.jsx` | sample lamp light (device data), warm white, as in `components.jsx` |
| `92%` | `daylight.jsx` | `VEIL`: the share of the ground's colour in the veil, the 0.92 of `canvas-veil` in `tokens.css`, repeated because the token is fixed to day and night (section 8) |

Also raw, and not design values: `SUN`, `STILL` (the sample evening), `FAST` (variant b), `VIEW` (a stand-in for
the viewer's device camera), `GROUND` (which corner of the render is bare ground; magnified
it fills the board's ground, so the stand-in's ground and its model blend alike) and the
opacity of the night render in `Twilight` (the share of section 2).

## 10 Decisions and open points

1. The twilight stills are a blend of two renders, said so on purpose (section 3). A render of
   the example home in twilight would replace it; that is the renderer's to make, not a
   picture this folder may hold.
2. Open, for the owner, drawn as a pair: around the turn the small text on the ground is at
   3.8 to 4.5 for some minutes each twilight. (a) `dy-home-turn-a`, `dy-home-turned-night-a`:
   ground and model change as one material. (b) `dy-home-turn-b`, `dy-home-turned-night-b`:
   the ground passes the middle three times faster, a third of the time below 4.5, ground and
   model apart in the twilight (section 4). The designer's choice is (a): the weak minutes
   are few, and the house and its ground staying one thing is what the design is built on.
   After the choice the other pair is deleted. No card behind the text in either: it would
   put a box on the ground that the design has nowhere else. `dy-home-turn-tablet` is drawn
   as (a).
3. The ink turns once and quickly instead of fading with the ground: an ink that fades with
   the ground is the ground's colour at the middle and cannot be read at all. The mic turns
   with it, because the foundation makes the mic ground ink; it is the visible switch of the
   evening (section 7). For the owner to see in the pair of 10.2.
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
8. Open, for the owner: the ground at the middle of the twilight is a plain grey (section 3).
   It is what two ground colours give. A dusk tone of its own (a third ground colour between
   paper and slate) would need a new token and a new bridge call, and a decision whether the
   twilight may have a colour at all when the only colour on a screen is the state of the
   home. Not proposed by the designer.

## 11 Design review round 1 (2026-11-29)

| Finding | What was done |
|---|---|
| 1 pure grey ground | stays, with the reason in section 3: the viewer mixes its two ground colours in linear light and the boards must match the viewer; an `oklab` mix gives the same near-neutral greys. The turn is restated as a luminance and a daylight level (section 4), the contrasts recalculated. A toned twilight is 10.8, for the owner |
| 2 the worst moment not drawn | new still `dy-home-turned-night-a`: the night ink just after the turn, 59% night, 4.1 |
| 3 contrast at the turn | drawn as a pair: `dy-home-turn` is now `dy-home-turn-a`; variant b is `dy-home-turn-b` and `dy-home-turned-night-b` (section 4, 10.2) |
| 4 the lamp of the device board | `VIEW.device` stands on the bedroom's floor lamp, the one lit in the night render; `LAMP` is in the bedroom |
| 5 the mic is the switch | said in those words in section 7 and 10.3; the two stills exist side by side |
| 6 9:30 on every still | said in section 2; a clock for the shared frame asked for in section 8 |
