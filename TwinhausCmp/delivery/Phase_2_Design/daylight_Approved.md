# Design: daylight
Boards: claude-design/design/daylight.jsx (12 boards, `dy-*`)   Visual spec: claude-design/design/12-daylight-spec.md
Brief: claude-design/design/daylight-brief.md   Spec notes: delivery/Phase_1_Spec/daylight_Approved.md (R-1 to R-15)
Visual check config: delivery/Phase_2_Design/daylight.visual.json   System: delivery/Phase_2_Design/_system_Approved.md

Units: 1 board px = 1 dp, type in sp; `board-status` and `board-nav` are the board's frame (the app uses the
system insets, edge to edge). `_inventory.md` does not exist (`scripts/ds-inventory.sh`: "design system
directory not found"): no token or `App*` composable has a code name yet; names below are those of
`_system_Approved.md`. The spec's Screens table names no board, so this maps all of `daylight.jsx`.
Rendered and looked at, scale 2 (`claude-design/preview/out/dy-map/`): all 12 boards, day-ink boards light,
night-ink boards dark, `dy-home-rest-dark` dark, `dy-home-light-night` light (both hold their own mode).

## Mapping summary
- Reused base components: HouseScreen (StatusBar, TopControls; house axis `day`/`night` drives the ground
  ink), Sheet, SidePanel, PanelHead, ActionTile, SectionTitle, Row (`chevron`), Banner (`offline`),
  Mic (`idle`, `disabled`), IconButton (`fill`, in LampPanel), Switch, Slider, Text, Icon.
- Reused shared domain components (outside `core:designsystem`, system OQ-1): Now (`plain` in the twilight:
  both lines `on-canvas`; `shared-house.jsx`), LampPanel. Sample content of other features: the home panel
  (house-view `HomePanel`, quick-actions tiles), the weather line (weather `Now`).
- New components: none. The feature draws nothing of its own (spec 1). `Twilight` is a board stand-in for the
  viewer (a blend of the day and night renders, spec 3) and is not built.
- Change asked of a base component (spec 8; for the plan, not made here): HouseScreen's ground and its
  StatusBar veil must take the ground's colour of the moment, not only the `day`/`night` value.
- Missing tokens:
  - `canvas-veil` between day and night: tokens.css has it only as two fixed gradients (day rgb 244 241 236,
    night rgb 30 32 40, a0.92 at 0% and 50%, a0 at 100%). Needed: the same gradient built from the current
    ground colour (spec 4.4, 8). Board: `dy-device-dusk-night` (overrides `--canvas-veil` locally).
  - The twilight ground is not a token: it is the viewer's mix of `canvas` day `#F4F1EC` and night `#1E2028`
    by the daylight level, in linear light (`setBackground`, `setNightBackground`; spec 3). The app's ground
    behind the 3D slot must use the same mix; the boards mix in sRGB and only place the stills.
- Raw values kept literal: `#FFD9A8` (sample lamp light, device data, LampPanel); `92%` (`VEIL`, the alpha of
  `canvas-veil`, repeated because the token is fixed to day and night; spec 9).
- Behaviour values from the spec (not design tokens; for the plan): day above 4°, night below -7° (R-9,
  `SUN.day`, `SUN.night`); ink turn at daylight level 0.21 (night ink below, day ink from 0.21 up; ground
  luminance 0.195; spec 4.1); level resent at least once a minute in the twilight (spec 7); fallback sunrise
  07:00 and sunset 19:00 (R-11); mock sunrise 07:42, sunset 16:24 (R-15, `SUN`); stills' sun heights
  `STILL` 21, 1, -2, -2.5, -5, -18 (fixtures only).
- Viewer calls (bridge 1.5, `core:houseviewer`): `setDaylight(level, { animate })` (`animate: false` on open
  and on return to the foreground; default 0.6 s fade otherwise), `setBackground(canvas day)`,
  `setNightBackground(canvas night)`, `setSurroundings("none")` (R-7.5). Never `setSun` (it would move the
  shadows, R-6) and never `setWeather` (R-7). The 4° to -7° curve that `setSun` applies inside the viewer
  must be reproduced by the app to get the level (spec 10.5, 10.6): for the plan.

## Screens

### Home level, day and night
Boards: daylight/dy-home-rest (light, day), daylight/dy-home-rest-night (dark, night)
Spec: R-1.1, R-1.2, R-1.3, R-4.1, R-5.1, R-6.1, R-7, R-9.1, R-9.2, R-13.1, R-13.2
Size: 412x915 dp, render scale 2
Layout (house-view's home screen, `house-view_Approved.md` "Home level"; nothing added by daylight):
- 3D slot full screen on `canvas` (day `#F4F1EC` / night `#1E2028`); model: viewer at level 1 / 0.
- TopControls: menu button only. The top right corner is empty: no Day/Night button (R-5.1); reset appears
  there only after a camera move (house-view).
- Now at left `space-6` under the controls (weather mapping), ink `on-canvas` + `on-canvas-secondary`.
- Mic `idle`, `size-mic`, in the ground ink (day: slate disc, paper glyph; night: paper disc, slate glyph;
  the Mic component's own colours, unchanged by daylight).
- Sheet at rest with the home panel (card: follows the app's mode, R-14).
States: content only; loading and error are house-view's (the loading plan stands on the ground of that
moment, spec 6). No sun data yet: looks like one of these two (R-11, nothing says so).
Interactions: none (R-5). Opening: level set with `animate: false` before the model shows, ink with it;
never day first (R-1.3).
Motion: none at rest.
Variants:
| name | board | theme | state | check | masks (px at render scale) |
|---|---|---|---|---|---|
| home-rest | daylight/dy-home-rest | light | content | pixel | status [0,0,824,64], model [0,430,824,1048], nav [0,1782,824,1830] |
| home-rest-night | daylight/dy-home-rest-night | dark | content | pixel | same |

### Home level, the twilight (four stills of one evening)
Boards: daylight/dy-home-dusk (light, sun 1°, 27% night, day ink), dy-home-turn-a (light, -2°, 55%, day ink,
just before the turn), dy-home-turned-night-a (dark, -2.5°, 59%, night ink, just after), dy-home-dusk-night
(dark, -5°, 82%, night ink)   Spec: R-2.1, R-3.1, R-3.3, R-9.3
Size: 412x915 dp, render scale 2
Layout: as "Home level, day and night", with:
- Ground: between `canvas` day and night (the viewer's mix by level; not a token, see summary).
- Ink on the ground: one set at a time, `[data-house]` day while level >= 0.21, night below (spec 4.1):
  StatusBar, Now, menu button's shadow, Mic. Card (menu button face, sheet) follows the app mode (spec 4.3).
- Now `plain`: while the ground is between its two colours, both lines in `on-canvas` (the wind line keeps
  `type-caption`); `on-canvas-secondary` only on the full day or night ground (spec 4.2).
- Home panel summary "3 lights on, heating in 4 rooms" (sample data; the lamps glow in the model).
States: content only.
Interactions: none (R-5). The level follows the sun's height from Home Assistant's sunrise and sunset for the
home (R-2, R-12), the same at every level of the app (R-8).
Motion: level resent at least once a minute between 4° and -7°; each step fades in the viewer's 0.6 s, so no
step is seen (R-3.1, R-3.2). The ink turn is the one visible switch: one cross-fade `dur-state` (200 ms)
`ease` for all ground ink at once, the Mic flipping slate to paper (turn-a beside turned-night-a). Reduced
motion: the ink turns without the cross-fade. New sun data or a new day (R-2.3, R-11.3): level with the 0.6 s
fade, ink with `dur-state` if it turns.
Contrast (spec 4, calculated): `on-canvas` 3.8 at the turn, 4.1 on turn-a and turned-night-a; captions under
4.5 for about 1.3° of sun; accepted (owner delegated, spec 10.2).
Variants:
| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| home-dusk | daylight/dy-home-dusk | light | content | look | - |
| home-turn | daylight/dy-home-turn-a | light | content | look | - |
| home-turned-night | daylight/dy-home-turned-night-a | dark | content | look | - |
| home-dusk-night | daylight/dy-home-dusk-night | dark | content | look | - |
`look`: the twilight on a board is a blend of two renders, never what the viewer draws (spec 3); the
implementer takes from these only the ink set and that the ground lies between its two colours.

### Home level, twilight on a tablet
Board: daylight/dy-home-turn-tablet (light, sun -2°, day ink)   Spec: R-3.3
Size: 1280x800 dp, render scale 2
Layout: house-view's tablet home: 3D slot beside a SidePanel (`panel-width`, card, follows the app mode) with
the home panel and Rooms (Row `chevron`); menu button top left; Mic left of the panel on the ground ink. No
text on the ground on a tablet (weather R-5), so only StatusBar, menu shadow and Mic turn with the ink.
States, Interactions, Motion: as the phone twilight.
Variants:
| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| home-turn-tablet | daylight/dy-home-turn-tablet | light | content | look | - |

### Device level, twilight
Board: daylight/dy-device-dusk-night (dark, sun -5°, night ink)   Spec: R-8
Size: 412x915 dp, render scale 2
Layout: house-view's device level (`house-view_Approved.md` "Device level"): 3D close-up of the bedroom's
floor lamp (lit), StatusBar with the veil, menu button, Mic; Sheet with LampPanel (sample content of
device-control: PanelHead "Floor lamp"/"Bedroom", close `fill`; Switch on; Brightness slider 60% with the
lamp's light `#FFD9A8` in the thumb).
- Veil behind the status bar: the ground's colour of the moment at 92% (missing token, summary).
States: content only. Same daylight level as home and room level (R-8; room level not drawn, spec 5).
Interactions: none of daylight's own; device level's are house-view's and device-control's.
Motion: moving between levels never changes the level (R-8).
Note: in the render the top of the screen is bare ground, so the twilight veil does not show (design review
round 2, open point 1); the rule holds wherever the model runs under the bar.
Variants:
| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| device-dusk-night | daylight/dy-device-dusk-night | dark | content | look | - |

### The app's mode does not change the house
Boards: daylight/dy-home-rest-dark (dark mode by day), daylight/dy-home-light-night (light mode at night)
Spec: R-14.1, R-14.2
Size: 412x915 dp, render scale 2
Layout: as "Home level, day and night". Card (menu button face, Sheet, ActionTile, PanelHead) follows the app
mode (`[data-theme]`); model, ground and ground ink (StatusBar, Now, Mic) follow the house (`[data-house]`).
Two independent switches in the theme (system "Three axes").
States: content only.
Interactions: switching light/dark in Settings changes card and its text only (R-14).
Motion: none of daylight's own.
Variants:
| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| home-rest-dark | daylight/dy-home-rest-dark | dark | content | pixel | status [0,0,824,64], model [0,430,824,1048], nav [0,1782,824,1830] |
| home-light-night | daylight/dy-home-light-night | light | content | pixel | same |

### Not connected
Boards: daylight/dy-home-offline (light, by day), daylight/dy-home-offline-night (dark, after the last sunset
received)   Spec: R-10.1, R-10.2
Size: 412x915 dp, render scale 2
Layout: house-view's not-connected home: Banner `offline` ("Not connected") under the menu button on the
ground; no weather line (weather's to draw); summary "Last known states"; ActionTiles `disabled`; Mic
`disabled`. The model at `opacity-stale` (0.5, device states, foundation rule); the ground stays full and the
lighting under the fade is the real one (day / night), not greyed.
States: content only.
Interactions: the level goes on with the last sunrise and sunset received (R-10).
Motion: as the twilight; banner and fade are the connection's (`01-ha-connection-spec.md`).
Variants:
| name | board | theme | state | check | masks |
|---|---|---|---|---|---|
| home-offline | daylight/dy-home-offline | light | content | pixel | status [0,0,824,64], model [0,430,824,1048], nav [0,1782,824,1830] |
| home-offline-night | daylight/dy-home-offline-night | dark | content | pixel | same |

## Open points (not blocking this mapping)
1. `dy-device-dusk-night` does not show the twilight veil its spec row names (review round 2, open 1): move
   `VIEW.device` or strike the veil from spec 4.4, 5 and 8 (a draw-mode change).
2. For the owner: what "not greyed" means for the model while not connected (spec 10.4); the plain grey ground
   at mid twilight (spec 10.8).
3. Asked of the shared files (spec 8): `canvas-veil` built from `canvas`; a clock for HouseScreen (all stills
   read 9:30; masked in the check).
