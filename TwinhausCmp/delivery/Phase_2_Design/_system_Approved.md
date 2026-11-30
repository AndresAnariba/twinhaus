# Design system mapping
Source: `claude-design/design/tokens.css` and the shared component files `icons.jsx`,
`shared-ui.jsx`, `shared-house.jsx`, `light.js` (boards `fd-*`, `cp-*`, `ly-*`; spec
`claude-design/design/00-foundation-spec.md`). Inventory: `_inventory.md` does not exist:
`scripts/ds-inventory.sh` stops with "design system directory not found:
core/designsystem/src/commonMain". `core:designsystem` has no code yet, so every token is
**missing** and every component is **new**. No code names are given here: the names of the
theme tokens and of the `App*` composables are chosen in the foundation plan (phase 3, with the
ADR that section 13.5 of the architecture asks for). Code token column: "none yet" until then.

Units: the boards are drawn at 1 CSS px = 1 dp (`TH.SIZE` in dp); type sizes map to sp.
Feature abbreviations: hc ha-connection, hv house-view, set settings, dl device-linking,
dc device-control, rm rooms, ht heating, sp speakers, qa quick-actions, vc vacuum, wt weather,
dy daylight, au automations, zn zones, as assistant, sc scenes.

## Tokens

### Three axes (spec section 2)
Theme (light, dark: the app's setting) sets the roles of "Theme roles". House (day, night: the
time of day in the model) sets the roles of "Ground roles", independent of the theme. Size
(phone, tablet) changes layout only. The theme therefore needs two independent switches.

### Materials (primitives; the roles below refer to them)
| kind | tokens.css variable or value | code token | status |
|---|---|---|---|
| color | --paper-0 #FDFCFA | none yet | missing |
| color | --paper-100 #F4F1EC (ground of the day render) | none yet | missing |
| color | --paper-300 #D5D0C6 | none yet | missing |
| color | --paper-500 #B5B2AB | none yet | missing |
| color | --slate-400 #878A95 | none yet | missing |
| color | --slate-500 #595D6A | none yet | missing |
| color | --slate-600 #3A3E4C | none yet | missing |
| color | --slate-700 #292C37 | none yet | missing |
| color | --slate-800 #1E2028 (ground of the night render) | none yet | missing |

### Theme roles (light / dark)
| kind | tokens.css variable or value (light / dark) | code token | status |
|---|---|---|---|
| color | --page (#F4F1EC / #1E2028) | none yet | missing |
| color | --surface (#FDFCFA / #292C37) | none yet | missing |
| color | --raised (#FDFCFA / #3A3E4C) | none yet | missing |
| color | --fill (rgb 30 32 40 a0.05 / rgb 244 241 236 a0.07) | none yet | missing |
| color | --fill-pressed (rgb 30 32 40 a0.11 / rgb 244 241 236 a0.14) | none yet | missing |
| color | --track (#D5D0C6 / #595D6A) | none yet | missing |
| color | --inverse (#1E2028 / #F4F1EC) | none yet | missing |
| color | --text (#1E2028 / #F4F1EC) | none yet | missing |
| color | --text-secondary (#595D6A / #B5B2AB) | none yet | missing |
| color | --text-tertiary (#878A95 / #878A95) | none yet | missing |
| color | --text-on-inverse (#F4F1EC / #1E2028) | none yet | missing |
| color | --hairline (rgb 30 32 40 a0.10 / rgb 244 241 236 a0.10) | none yet | missing |
| color | --hairline-strong (rgb 30 32 40 a0.28 / rgb 244 241 236 a0.30) | none yet | missing |
| color | --scrim (rgb 30 32 40 a0.36 / rgb 10 11 14 a0.52) | none yet | missing |
| color | --knob (#FDFCFA / #FDFCFA) | none yet | missing |
| color | --outline (#878A95 / #878A95) | none yet | missing |
| color | --heat (#B04A08 / #F0A566) | none yet | missing |
| color | --sound (#2C66A8 / #8FBAEC) | none yet | missing |
| color | --clean (#1C7566 / #6FCDB9) | none yet | missing |
| color | --danger (#B0203C / #F28B82) | none yet | missing |
| color | --caution (#6A6400 / #E3B95F) | none yet | missing |

### Ground roles (house day / night, independent of the theme)
| kind | tokens.css variable or value (day / night) | code token | status |
|---|---|---|---|
| color | --canvas (#F4F1EC / #1E2028); also sent to the viewer with setBackground / setNightBackground | none yet | missing |
| color | --on-canvas (#1E2028 / #F4F1EC) | none yet | missing |
| color | --on-canvas-secondary (#595D6A / #B5B2AB) | none yet | missing |
| color | --on-canvas-fill (rgb 30 32 40 a0.14 / rgb 244 241 236 a0.18) | none yet | missing |
| gradient | --canvas-veil: vertical, canvas colour a0.92 at 0% and 50%, a0 at 100% (day rgb 244 241 236, night rgb 30 32 40) | none yet | missing |

### A lamp's light (the same in both themes and both houses)
| kind | tokens.css variable or value | code token | status |
|---|---|---|---|
| color | --light-white #FFFFFF | none yet | missing |
| color | --on-light #1E2028 (ink on a lamp's light; 4.5:1 or more, lowest 4.79:1) | none yet | missing |
| color | --on-light-fill rgb 30 32 40 a0.10 | none yet | missing |
| gradient | --gradient-hue: horizontal, #FF5A4F 0%, #FFC14F 17%, #B6E36A 33%, #5FE0C0 50%, #5FA8FF 67%, #B07CFF 83%, #FF5A9E 100% | none yet | missing |
| gradient | --gradient-kelvin: horizontal, #FFB46B 0%, #FFD9B0 45%, #FFF4E8 70%, #E6EEFF 100% | none yet | missing |
| number | --light-top-l 0.12, --light-top-l-min 0.74, --light-top-c 2.2 | none yet | missing |
| number | --light-deep-l 0.24, --light-deep-l-min 0.66, --light-deep-c 2.6 | none yet | missing |
| number | --light-c-min 0.11, --light-c-max 0.17 | none yet | missing |
| number | light.js raw values: STEPS 16, NEAR 60 (deg), WIDTH 1, LIFT 0.04, ROWS 16, NO_HUE 0.005 (spec section 10) | none yet | missing |

### Typography (family Jost; figures tabular everywhere; sentence case)
| kind | tokens.css variable or value | code token | status |
|---|---|---|---|
| type | --type-display: weight 300, 64 sp, line 64, tracking -1 px | none yet | missing |
| type | --type-headline: weight 400, 30 sp, line 36, tracking 0 | none yet | missing |
| type | --type-title: weight 500, 22 sp, line 28, tracking 0 | none yet | missing |
| type | --type-body: weight 400, 17 sp, line 24, tracking 0 | none yet | missing |
| type | --type-label: weight 500, 15 sp, line 20, tracking 0 | none yet | missing |
| type | --type-caption: weight 400, 13 sp, line 18, tracking 0.15 px | none yet | missing |

### Spacing, radii, sizes
| kind | tokens.css variable or value | code token | status |
|---|---|---|---|
| spacing | --space-1 4, -2 8, -3 12, -4 16, -6 24, -8 32, -12 48 (dp) | none yet | missing |
| radius | --radius-xs 8, -sm 12, -md 20, -lg 28, -full 999 (a circle) | none yet | missing |
| size | --border 1, --border-focus 2 | none yet | missing |
| size | --size-touch 48, --size-control 48, --size-control-sm 36, --size-row 64, --size-tile 56, --size-mic 64 | none yet | missing |
| size | --size-icon 24, --size-icon-sm 20, --icon-stroke 1.5 | none yet | missing |
| size | --size-dot 12, --size-thumb 28, --size-track 4, --size-swatch 40, --size-picker 176 | none yet | missing |
| size | --size-switch-w 52, --size-switch-h 32, --size-switch-knob 24, --size-handle-w 36, --size-handle-h 4 | none yet | missing |
| size | --panel-width 400, --sheet-peek 264, --menu-width 320, --dialog-width 328, --content-max 560 | none yet | missing |
| size | --board-status 32, --board-nav 24: board frame only, not tokens; the app uses the system insets | not mapped | n/a |
| opacity | --opacity-disabled 0.38, --opacity-stale 0.5 (the model only, never text) | none yet | missing |

### Elevation (light / dark)
| kind | tokens.css variable or value | code token | status |
|---|---|---|---|
| shadow | --shadow-1: 0 1 2 rgb(30 32 40 a0.10) + 0 2 8 rgb(30 32 40 a0.08) / 0 1 2 black a0.30 + 0 2 8 black a0.24 | none yet | missing |
| shadow | --shadow-2: 0 2 4 rgb(30 32 40 a0.06) + 0 12 32 rgb(30 32 40 a0.14) / 0 2 4 black a0.24 + 0 12 32 black a0.40 | none yet | missing |

### Motion
| kind | tokens.css variable or value | code token | status |
|---|---|---|---|
| easing | --ease cubic-bezier(0.2, 0, 0, 1), the only curve | none yet | missing |
| duration | --dur-press 100 ms, --dur-state 200 ms, --dur-panel 320 ms, --dur-camera 700 ms | none yet | missing |
| scale | --press-scale 0.97 | none yet | missing |
| motion | spinner: one turn per second, linear; reduced motion: no scale, no slide, cross-fade in dur-state (spec section 7) | none yet | missing |

## Base components (used by two or more features)
Generic building blocks only (architecture section 03). "Used by" counts direct use on the
feature boards; "via" names the shared component that draws it.

| component | used by | code composable | status | notes |
|---|---|---|---|---|
| Text (type roles) | as au dl hc ht hv rm sc set sp vc wt zn | none yet | new | the typography of the theme, not a component of its own |
| Icon (24 grid, line, stroke 1.5) | as hv rm sp wt zn, via every control | none yet | new | icon set in Notes |
| Spinner | dl; via Button, Switch, Banner | none yet | new | still arc on the board, turns in the app |
| Button | as au dc dl hc ht rm sc set sp vc zn | none yet | new | kind primary, secondary, quiet, danger; size control, control-sm; states default, pressed, disabled (primary and danger flat), loading; tone; icon; full width |
| IconButton | as au dc dl ht hv qa rm sc sp vc wt zn | none yet | new | kind plain, fill, float; over="light" |
| Switch | au hv sc set sp vc; via LampTile, Place | none yet | new | on, off, disabled, loading; over="light" |
| Segmented | au dl set sp vc; via ColorPicker | none yet | new | |
| Slider, LabeledSlider | sp (Slider), sc sp (LabeledSlider); via the lamp panel | none yet | new | plain track or a gradient track with a light dot in the thumb |
| ControlLabel | sp vc | none yet | new | caption in text-secondary |
| ColorPicker | via the lamp panel (as dc dy hv rm sc) | none yet | new | colour field (hue over white) and warmth track, swatches |
| LightDot | as au ht rm sp vc; via DeviceRow, LampTile | none yet | new | a light, a state tone, off (flat), stale |
| Field | as au dl hc rm sc set zn | none yet | new | default, focus, error, disabled; trailing |
| Row, SectionTitle | Row: as au dc dl dy hc ht qa rm sc set sp vc zn; SectionTitle: au dc dl dy hv qa rm sc set vc wt zn | none yet | new | Row trailing chevron, external, check, choice, node; states default, pressed, selected, disabled, stale |
| Reason | au dl rm sc vc zn | none yet | new | |
| ActionTile | as dl dy hc hv qa rm sc wt zn | none yet | new | default, pressed, active, switched, disabled |
| StateBlock | as au dc dl ht sc sp vc | none yet | new | empty, error |
| Dialog | au dl hc sc set vc zn | none yet | new | two actions, a list of actions, one action, loading |
| Note | as au dl hc rm vc | none yet | new | |
| Masked | hc set | none yet | new | a secret shown as dots and its last characters |
| Banner | dl; via Page and HouseScreen (banner) in most features | none yet | new | reconnecting, offline, retry, login, or a feature's text; over page or canvas |
| Snackbar | as dc hc ht hv qa rm sc sp vc zn | none yet | new | over page or canvas |
| Scrim | hc hv rm sc wt zn | none yet | new | |
| Sheet, SidePanel | Sheet: rm sp wt; SidePanel: rm wt; both via HouseScreen in 11 features | none yet | new | the panel over the house: sheet on a phone, card beside the model on a tablet |
| PanelHead | as dc dl dy hc hv qa sc sp vc wt zn | none yet | new | light: the lamps' lights in the panel's top zone only, the words on `surface` (chosen 2026-11-30, `dc-room-colour-night-b`; foundation spec 11.12) |
| AppBar, Page | Page: as au dl hc ht rm sc set sp vc zn; AppBar: ht rm, via Page | none yet | new | a page that is not the house |
| HouseScreen (StatusBar, TopControls, CanvasText) | as dc dl dy hc hv qa sc vc wt zn; StatusBar also ht hv rm; CanvasText hv wt | none yet | new | the frame of a house screen; the 3D view is a slot (architecture section 14), never inside the component |
| Mic (with Mark) | as; via HouseScreen in 11 features | none yet | new | idle, listening, thinking (the mark drawn), off, disabled |
| Menu | hv | none yet | new | one feature today; base only if the plan puts navigation outside house-view (OQ-5: the architect decides) |
| Light surface: light(), swatch(), LightBands | as sc (swatch); hv (LightBands); via PanelHead, AppBar, LampTile, SceneTile, Place | none yet | new | OKLCH blend of a list of colours (light.js); generic: it knows colours, not lamps |

SkeletonRows: kept as a base component although no feature board uses it yet (specimen on
`cp-placeholder-states` only; the weather spec keeps its own placeholder, device-linking a
spinner). Decided in OQ-4. No Stepper: a value with minus and plus is two IconButtons (OQ-6).

### Shared, but domain components (not `core:designsystem`)
Used by two or more features but they know the home's domain, so section 03 keeps them out of
the design system. Where they live is decided by the architect (OQ-1).

| component | used by | notes |
|---|---|---|
| DeviceRow, DeviceControl, DeviceList | DeviceList: as dc ht hv qa rm sc zn; DeviceRow: dl sc; DeviceControl: sc | lamp, radiator, speaker, vacuum rows; lamps="tiles" in as dc hv rm sc |
| LampTile | via DeviceList lamps="tiles" (as dc hv rm sc) | a lamp on its own light |
| LampPanel | as dc dy hv rm sc | |
| RadiatorPanel, SpeakerPanel, VacuumPanel | dc | one feature each today; shared by the design files only |
| SceneTile | hv rm sc zn | |
| Place | hv wt | a room or zone in the home panel |
| Now | Now: dy hv ly qa wt | the weather now on the ground top left, phone and tablet |

## Notes
- **Font:** Jost 5.3.0 (SIL OFL 1.1, `claude-design/vendor/LICENSE-jost-5.3.0.txt`), weights
  300, 400, 500, tabular figures. The design folder holds the web build (variable woff2,
  latin); the app needs a font format its resources accept (the TTF of the same 5.3.0
  release), with the licence. The plan pins the file.
- **Icon set:** one line set, 24 x 24, stroke 1.5, round caps and joins, colour from the text
  beside it; path data in `claude-design/design/icons.jsx`: menu, back, close, chevron, check,
  external, plus, minus, undo, reset, power, mic, wave, lamp, radiator, speaker, vacuum, sun,
  thermometer, play, pause, previous, next, alert, offline; 15 weather conditions by Home
  Assistant's name (14 drawings; `sunny` is `sun`) (`TH.CONDITIONS`); the assistant's mark (`TH.Mark`). Drawn as vector
  resources from the same path data, not taken from an icon library.
- **Elevation:** two tinted, two-layer shadows paired with a hairline edge; not tonal
  elevation. On the night ground the surface step and the hairline carry the edge.
- **Colour math:** a lamp's light as a surface is worked out in OKLCH (`light.js`), from the
  `light-*` numbers and the raw values above; the code port must give the same colours for the
  pixel check.
- **What is not a token:** the board frame (`board-status`, `board-nav`), board sizes in
  `th-core.js`, sample lamp colours in `components.jsx` (device data).
- Rendered and looked at for this mapping: `cp-buttons-states`, `cp-light-states`,
  `cp-device-states` (light), `cp-panels-states` (dark); after the choices of 2026-11-30:
  `ly-home-mixed-night-a`, `dc-room-colour-night-b`, `dc-room-rest-night`, `dy-home-turn-a`,
  `dy-home-turned-night-a`, `hv-room-rest-night-tablet`, `hv-zone-rest-night`, `sc-room-pulled-night`,
  `cp-light-states` (light).

## Open questions
All resolved. Source for each: `delivery/Phase_1_Spec/notes/_app.md`, "Answers", decided by the
orchestrator (owner delegated, 2026-11-30). Applied in `claude-design/` the same day
(`00-foundation-spec.md` 11.5, 11.6, 11.11, 11.12; `05-device-control-spec.md` 11.13;
`12-daylight-spec.md` 10.2).
- OQ-1 [resolved, note for the architect, not blocking]: where the shared domain components live
  (DeviceList and its rows, LampTile, LampPanel, the three other device panels, SceneTile, Place,
  Now) is decided by the architect in the foundation plan: rule of two, and an ADR if it needs a
  new core module. They stay out of `core:designsystem` (architecture section 03).
- OQ-2 [resolved]: `ly-home-mixed-night-a`: when theme and house disagree, the sheet, the panel
  and the floating buttons follow the app theme; the ground follows the house. Variant b is
  deleted; the kept board keeps its id (ids are stable; the folder rules name no renaming).
- OQ-3 [resolved]: `dc-room-colour-night-b` (the reviewer's recommendation): a lit room or zone
  head has the lights in the top zone only, the words on `surface`; `dc-room-colour-night` and
  the prop `PanelHead band` are deleted and every lit head (dc, hv, sc, as) draws this way.
  `dy-home-turn-a` and `dy-home-turned-night-a` (the designer's recommendation); variant b, its
  boards and its raw value `FAST` are deleted. Ids kept.
- OQ-4 [resolved]: SkeletonRows stays a base component.
- OQ-5 [resolved, note for the architect, not blocking]: whether Menu is base is decided with the
  navigation in the foundation plan.
- OQ-6 [resolved]: no Stepper; minus and plus IconButtons.
- OQ-7 [resolved]: the contrast of `on-light` stays unchecked by `check.py`; the lowest value,
  4.79:1, is accepted as stated.
