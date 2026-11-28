# Example home: notes from the reference pictures

Written by the reference analyst for the plan tracer and the model builder.
The home is invented. Everything here comes from the two pictures below and from the
renderer's public code (`spec/`, `renderer/twinhaus_blender/furniture.py`, `devices/`,
`materials.py`, `textures.py`, `renderer/houselib/geometry.py`). Nothing else was used.

Words used for the source of a value:

| Word | Meaning | Provenance in the house file |
|---|---|---|
| printed | a number or a word printed on the floor plan, its legend or its notes | `plan`, high |
| measured | read from the floor plan with the scale bar, good to about 0.02 m | `plan`, medium to high |
| style | printed on the style sheet | `photo` |
| estimate | not in the pictures; a standard value chosen here | `estimate` |

## 1. What the references are

- `docs/images/test-house-floor-plan.png` (1830 x 1145 px): the floor plan of an invented flat of 88 m2, north up, with dimension lines, furniture outlines, 15 numbered smart devices, a legend and notes.
- `docs/images/test-house-style.png` (1300 x 1186 px): a style sheet with 13 color swatches (each with a material and a hex color) and four lines about the mood.

### What they show

Floor plan:

- A north arrow (north is up), a scale bar of 5 m and a grid of small crosses every 1 m.
- Dimension lines between wall centers: 11.00 overall, 5.60 / 1.60 / 3.80 along the top, 8.00 overall, 2.80 / 2.20 / 3.00 along the right side.
- Five rooms with name and area: Living room + kitchen 44.8 m2, Bedroom 15.1 m2, Hall 8.3 m2, Bathroom 8.4 m2, Office 11.4 m2.
- 13 openings: seven windows, one glass door, the front door, three inner doors, one open passage. The four doors have swing arcs. Every opening has its width printed.
- 24 furniture outlines. 22 have a label. 8 have a printed size (6 with both sides, sideboard and shelf with the length only). The two small squares beside the bed have no label.
- 15 device markers: L1 to L7 (lamps), R1 to R4 (radiators), S1 to S3 (speakers), V1 (robot vacuum). The legend has one line of text per device.
- Notes: all measures in meters between wall centers; outer walls 0.30, inner walls 0.12 thick; ceiling height 2.50; doors 2.05 high; windows 1.30 high with the sill at 0.90 unless noted; pendants and the spot bar hang from the ceiling; furniture has standard heights.

Style sheet:

- Floor, wall, accent wall, kitchen, sofa, armchair, wood, bed linen, rug, metal and plant colors, each as a hex color with a few words about the material.
- Mood: bright and calm, soft daylight from the south-west, tidy, warm white lamp light in the evening.

### What they do not show

- No photo and no side view. No height of any piece of furniture. No look of a device beyond its legend line.
- No chairs anywhere (none at the dining table, none at the desk).
- Where hob, sink and wall units sit on the kitchen counter. Only the words "hob, sink, wall units" are printed.
- The size of the TV. It has no outline of its own, only the label "TV on sideboard 1.60".
- The height of the passage and of the glass door. The height of the two windows with a special sill.
- Which way the armchair faces. What kind of plants the two plants are.
- Which way the cone uplight L3 leans.
- Hex colors for: the blue-grey sofa cushions, the off-white bed linen, the light border of the rugs, the white of wardrobe and shoe cabinet, terracotta, brass, bathtub and WC.
- Which way the floor boards run. The color of the outside of the house.
- Any lamp in the hall or in the bathroom. The plan has none there.
- Device names or entity ids.

## 2. Layout

### Scale and coordinates

- Scale: the 5 m bar is 450 px long, so 90 px are 1 m. The crosses of the 1 m grid and the printed dimension chains agree with this.
- Suggested origin for the house file: the south-west corner of the outer wall centerlines. X goes east, Y goes north (as `spec/README.md` asks).
- With this origin the outer wall centerlines are the rectangle from (0, 0) to (11.00, 8.00). All positions below use it, in meters.
- Check: 5.60 + 1.60 + 3.80 = 11.00 and 2.80 + 2.20 + 3.00 = 8.00. The room areas calculated from the centerlines match the printed ones (44.80, 15.12, 8.32, 8.36, 11.40, sum 88.0).

### Walls (centerlines)

| Wall | Centerline | Thickness | Separates | Source |
|---|---|---|---|---|
| Outer wall | rectangle (0, 0) - (11.00, 0) - (11.00, 8.00) - (0, 8.00) | 0.30 | inside from outside | printed |
| A | x = 5.60, from y = 0 to y = 8.00 | 0.12 | living room from hall (y 0 to 5.20) and bedroom (y 5.20 to 8.00) | printed (5.60) |
| B | y = 5.20, from x = 5.60 to x = 11.00 | 0.12 | bedroom from hall (x 5.60 to 7.20) and bathroom (x 7.20 to 11.00) | printed (8.00 - 2.80) |
| C | x = 7.20, from y = 0 to y = 5.20 | 0.12 | hall from office (y 0 to 3.00) and bathroom (y 3.00 to 5.20) | printed (5.60 + 1.60) |
| D | y = 3.00, from x = 7.20 to x = 11.00 | 0.12 | bathroom from office | printed (3.00) |

Wall faces that furniture and devices stand against:

- Outer wall, inside faces: x = 0.15 (west), x = 10.85 (east), y = 0.15 (south), y = 7.85 (north).
- Wall A: x = 5.54 (living room side), x = 5.66 (hall and bedroom side).
- Wall B: y = 5.26 (bedroom side), y = 5.14 (hall and bathroom side).
- Wall C: x = 7.14 (hall side), x = 7.26 (bathroom and office side).
- Wall D: y = 3.06 (bathroom side), y = 2.94 (office side).

Hint for the plan tracer, from `geometry.py` (`side_finish`): the finish of a wall side is chosen once per wall segment, from the room that lies beside the middle of the segment. So a wall needs a new segment wherever another room starts beside it, and an accent wall needs a segment of its own:

- Outer wall: points at (5.60, 8.00), (5.60, 0), (7.20, 0), (11.00, 3.00) and (11.00, 5.20). The piece of the east wall from y = 5.20 to y = 8.00 is the bedroom's accent wall.
- Wall A: points at y = 5.20 and at y = 2.00. The piece from y = 0 to y = 2.00 is the living room's accent wall (behind the TV). The passage then starts exactly where the next segment starts.
- Wall B: a point at x = 7.20. Wall C: a point at y = 3.00.

### Rooms

| Suggested id | Name on the plan | x range | y range | Size between wall centers | Area printed |
|---|---|---|---|---|---|
| `living_room` | Living room + kitchen | 0 to 5.60 | 0 to 8.00 | 5.60 x 8.00 | 44.8 m2 |
| `bedroom` | Bedroom | 5.60 to 11.00 | 5.20 to 8.00 | 5.40 x 2.80 | 15.1 m2 |
| `hall` | Hall | 5.60 to 7.20 | 0 to 5.20 | 1.60 x 5.20 | 8.3 m2 |
| `bathroom` | Bathroom | 7.20 to 11.00 | 3.00 to 5.20 | 3.80 x 2.20 | 8.4 m2 |
| `office` | Office | 7.20 to 11.00 | 0 to 3.00 | 3.80 x 3.00 | 11.4 m2 |

The kitchen is the north end of the living room (counter along the north wall). The dining table stands in the middle. The sofa group is the south end.

Which rooms connect:

- Living room - hall: an open passage, 1.40 wide, no door.
- Hall - bedroom: a door, 0.85 wide.
- Hall - bathroom: a door, 0.80 wide.
- Hall - office: a door, 0.85 wide.
- Hall - outside: the front door in the south wall, 1.00 wide.
- Living room - outside: a glass door in the south wall, 1.60 wide.
- No other connections. The bedroom, the bathroom and the office are reached only from the hall.

### Openings

Widths are printed on the plan. The positions along the wall are measured. Heights and sills come from the plan's notes unless marked.

| Suggested id | Kind | Wall | From - to | Center | Width (printed) | Sill | Height |
|---|---|---|---|---|---|---|---|
| `kitchen_window` | window | north outer wall, living room | x 1.70 - 3.10 | x 2.40 | 1.40 | 1.10 (printed) | 1.10 (estimate, see section 7) |
| `bedroom_window` | window | north outer wall, bedroom | x 7.10 - 8.90 | x 8.00 | 1.80 | 0.90 | 1.30 |
| `living_window_north` | window | west outer wall, living room | y 4.60 - 6.20 | y 5.40 | 1.60 | 0.90 | 1.30 |
| `living_window_south` | window | west outer wall, living room | y 0.90 - 2.70 | y 1.80 | 1.80 | 0.90 | 1.30 |
| `glass_door` | glass door | south outer wall, living room | x 2.80 - 4.40 | x 3.60 | 1.60 | 0 | 2.05 (estimate: as the doors) |
| `front_door` | door | south outer wall, hall | x 5.90 - 6.90 | x 6.40 | 1.00 | 0 | 2.05 |
| `office_window_south` | window | south outer wall, office | x 9.00 - 10.20 | x 9.60 | 1.20 | 0.90 | 1.30 |
| `office_window_east` | window | east outer wall, office | y 0.80 - 2.20 | y 1.50 | 1.40 | 0.90 | 1.30 |
| `bathroom_window` | window | east outer wall, bathroom | y 3.70 - 4.50 | y 4.10 | 0.80 | 1.30 (printed) | 0.90 (estimate, see section 7) |
| `passage` | passage | wall A, living room - hall | y 2.00 - 3.40 | y 2.70 | 1.40 | 0 | 2.05 (estimate: as the doors) |
| `bedroom_door` | door | wall B, hall - bedroom | x 6.175 - 7.025 | x 6.60 | 0.85 | 0 | 2.05 |
| `bathroom_door` | door | wall C, hall - bathroom | y 3.60 - 4.40 | y 4.00 | 0.80 | 0 | 2.05 |
| `office_door` | door | wall C, hall - office | y 0.875 - 1.725 | y 1.30 | 0.85 | 0 | 2.05 |

Windows per wall, in short:

- North wall: the kitchen window over the counter, the bedroom window.
- West wall: two living room windows. The north one is level with the dining table. The south one is beside the sofa group, with radiator R1 under it.
- South wall: the glass door of the living room, the front door of the hall (in the middle of the hall's width), one office window.
- East wall: one office window (the desk stands under it), the small high bathroom window. The bedroom has no window in the east wall.

### Door swings (drawn on the plan)

| Door | Hinge | Opens into | Leaf when open |
|---|---|---|---|
| Front door | west jamb, x = 5.90 | the hall | points north, from (5.90, 0) to (5.90, 1.00). It sweeps over the south end of the runner. |
| Bedroom door | west jamb, x = 6.175 | the hall (not into the bedroom) | points south, from (6.175, 5.20) to (6.175, 4.35) |
| Bathroom door | south jamb, y = 3.60 | the bathroom | points east, from (7.20, 3.60) to (8.00, 3.60) |
| Office door | south jamb, y = 0.875 | the office | points east, from (7.20, 0.875) to (8.05, 0.875) |

- The glass door is drawn like a window, without a swing arc.
- The passage is drawn with dashed lines: an opening without a door.
- The renderer builds a door as an open gap without a leaf (`spec/house.schema.json`). The swings only tell where nothing may stand. Nothing on the plan stands in a swing.
- Tight spots: the robot dock V1 ends about 0.03 m west of the open bedroom door leaf. Radiator R4 hangs behind the open bathroom door leaf.

## 3. Materials and colors per room

All hex colors are printed on the style sheet. The swatches have exactly these colors.

| Room | Floor | Walls | Accent wall |
|---|---|---|---|
| Living room + kitchen | oak boards, warm and light, `#c9a274` | warm white, matt, `#f1ece3` | the wall behind the TV: vertical oak panelling, `#c08f5c` |
| Bedroom | oak boards, `#c9a274` | warm white, matt, `#f1ece3` | the wall behind the bed: sage green, `#a9b59c` |
| Hall | oak boards, `#c9a274` | warm white, matt, `#f1ece3` | none |
| Bathroom | large light stone tiles, `#dad6cd` | warm white, matt, `#f1ece3` | none |
| Office | oak boards, `#c9a274` | warm white, matt, `#f1ece3` | none |

Where the accent walls are (read from the plan):

- Behind the TV: the living room side of wall A (face x = 5.54), the piece between the south wall and the passage, y 0.15 to 2.00. The TV sideboard (y 0.30 to 1.90) fits exactly on it.
- Behind the bed: the inside of the east outer wall in the bedroom (face x = 10.85), y 5.26 to 7.85. The bed's head and both bedside tables stand against it.

Material names of the renderer that fit (from `materials.py` and `textures.py`):

| Surface | Renderer material | Note |
|---|---|---|
| Oak floor | `floor_oak` | its default color is exactly `#c9a274`; pattern: floor boards |
| Bathroom floor | a name that starts with `floor_stone` (pattern: large stone tiles 0.6 x 1.2 m), color `#dad6cd` | not in the default palette: it needs an entry in `render.palette`. Second choice: `floor_tile_light` (tiles 0.6 x 0.3 m, default `#dedad2`) with the color overridden |
| Walls | `wall_white` | default `#f3f0ea`; override it to `#f1ece3` in `render.palette` |
| Sage accent wall | no existing name | a new entry in `render.palette`, for example `wall_sage: #a9b59c` (plain color) |
| Oak panelling | a name that starts with `wall_wood_panel` (pattern: veneer wall panels 0.75 x 0.25 m), color `#c08f5c` | not in the default palette: it needs an entry in `render.palette`. `render.patternRotation` turns the pattern so the panels stand upright. Check by eye. |

Wall finishes go through `MaterialLibrary.get(name)`: a wall takes a material name, not a hex color. Accent walls are set with `wallOverrides` of the room, per wall segment.

## 4. Furniture

How to read the table:

- One row per outline on the plan (24), plus the TV, which is named in a label but has no outline.
- Footprint: the outline on the plan, x range and y range.
- Size is in the builder's order: width (along the front) x depth (front to back) x height. Width and depth are printed or measured. **Every height is an estimate** (the plan only says "standard heights").
- Rotation follows `spec/README.md`: 0 faces south, 90 faces east, 180 faces north, 270 faces west.
- Builder names and options are those of `furniture.py`.

| # | Room | Piece (label on the plan) | Builder | Footprint (x; y) | Center | Size w x d x h | Where it stands | Faces (rotation) | Color, material, options |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Living room | Kitchen counter ("hob, sink, wall units") | `kitchen_counter` | 0.25 - 4.45; 7.23 - 7.85 | (2.35, 7.54) | 4.20 x 0.62 printed; h 0.90 | back against the north wall, 0.10 from the west wall face | south (0) | fronts matt white `#f4f2ee` (`white_matte`); worktop oak (`worktop: "wood_oak"`); black handles (`handle: "bar"`, `handleMaterial: "metal_dark"`); `cols: 7`. Hob, sink and wall units: see section 7 |
| 2 | Living room | Tall unit | `cabinet` | 4.65 - 5.25; 7.23 - 7.85 | (4.95, 7.54) | 0.60 x 0.62 measured; h 2.07 | back against the north wall, 0.20 east of the counter, 0.29 from wall A | south (0) | matt white like the kitchen fronts (`white_matte`); `cols: 1`, `rows: 2`, `handle: "long"`, `handleMaterial: "metal_dark"` |
| 3 | Living room | Dining table | `dining_table` | 1.80 - 3.60; 4.95 - 5.85 | (2.70, 5.40) | 1.80 x 0.90 printed; h 0.75 | free in the room, long side east-west, level with the north-west window | (0) | oak `#c39a6b` (`wood_oak`). No chairs on the plan |
| 4 | Living room | Plant (west) | `plant` | 0.40 - 1.00; 3.20 - 3.80 | (0.70, 3.50) | 0.60 x 0.60 measured; h 1.30 | 0.25 from the west wall face, between the two west windows | - | green `#4f7a4a` (`plant_green`), pot `terracotta`; `style: "monstera"` (estimate) |
| 5 | Living room | Plant (east) | `plant` | 4.70 - 5.20; 3.60 - 4.10 | (4.95, 3.85) | 0.50 x 0.50 measured; h 1.10 | 0.34 from wall A, 0.20 north of the passage. Uplight L3 stands at its north-east corner | - | green `#4f7a4a` (`plant_green`), pot `terracotta`; `style: "fern"` or `"bush"` (estimate) |
| 6 | Living room | Armchair | `armchair` | 3.20 - 4.00; 2.70 - 3.50 | (3.60, 3.10) | 0.80 x 0.80 measured; h 0.80 | free in the room, 0.20 north of the rug, north of the coffee table | south (0), towards the coffee table (estimate; drawn square to the walls) | dark blue fabric `#34495e` on a wooden base: `material: "fabric_beige"` with `color: "#34495e"`; `style: "club"`, `base: "wood_oak"`. Other choice: `style: "shell"` with `shell` and `base` in `wood_oak` |
| 7 | Living room | Sofa | `sofa` | 1.825 - 2.775; 0.25 - 2.65 | (2.30, 1.45) | 2.40 x 0.95 measured; h 0.82 | free in the room, long side north-south, back to the west, south end 0.10 from the south wall face. Its front 0.57 m stand on the rug | east (90), towards coffee table and TV | sand fabric `#cdbfa6`: `material: "fabric_beige"` with `color: "#cdbfa6"`; `cushions: 3`; `pillows`: two blue-grey ones (no hex on the sheet, estimate `"fabric_grey:#8a9aab"`) |
| 8 | Living room | rug | `rug` | 2.20 - 4.60; 0.30 - 2.50 | (3.40, 1.40) | 2.40 x 2.20 measured; h 0.012 | on the floor under the sofa's front and the coffee table, 0.15 from the south wall face | (0) | wool, natural beige `#d9cdb8`: `material: "rug_wool"` with `color: "#d9cdb8"`; light border (no hex, estimate `border: "rug_wool:#ebe4d6"`) |
| 9 | Living room | Table (coffee table) | `coffee_table` | 3.35 - 3.95; 0.90 - 2.00 | (3.65, 1.45) | 0.60 x 1.10 measured; h 0.40 | on the rug, 0.57 east of the sofa, long side north-south, centered on the sofa | (0) | oak top: `material: "wood_oak"`; black metal frame: `frame: "metal_dark"` |
| 10 | Living room | TV on sideboard 1.60 (the sideboard) | `cabinet` | 5.08 - 5.53; 0.30 - 1.90 | (5.30, 1.10) | 1.60 printed x 0.45 measured; h 0.50 | back against wall A (the accent wall), between the south wall and the passage | west (270) | oak `#c39a6b` (`wood_oak`); `cols: 3`, `legs: 0.14`, `legStyle: "tapered"`, `handle: "knob"`, `handleMaterial: "metal_dark"` |
| 11 | Living room | the TV (no outline) | `tv` | on the sideboard | about (5.40, 1.10), z = top of the sideboard | 1.20 x 0.05 x 0.72, all estimates | on the sideboard, near the wall, centered on its length | west (270) | black (the builder's own colors) |
| 12 | Bedroom | Wardrobe | `cabinet` | 5.68 - 6.28; 5.92 - 7.82 | (5.98, 6.87) | 1.90 x 0.60 printed; h 2.10 | back against wall A, in the north-west corner of the bedroom | east (90) | white (style sheet: "wardrobe and shoe cabinet white"; `white_matte`); `cols: 4`, `handle: "long"`, `handleMaterial: "metal_dark"` |
| 13 | Bedroom | Bed | `bed` | 8.73 - 10.83; 5.65 - 7.45 | (9.78, 6.55) | 1.80 x 2.10 printed; headboard h 1.00 | head against the east wall (the accent wall), 0.40 from the north and 0.39 from the south wall face | foot end west (270) | oak frame and headboard: `material: "wood_oak"`; off-white linen (the builder's default mattress and pillows); rust blanket `#b5653c`: `blanket: "fabric_beige:#b5653c"` |
| 14 | Bedroom | small square, no label (bedside table, north) | `cabinet` | 10.42 - 10.82; 7.46 - 7.82 | (10.62, 7.64) | 0.36 x 0.40 measured; h 0.50 | in the north-east corner, at the east wall, between bed and north wall | west (270) | oak (`wood_oak`); `cols: 1`, `rows: 2`, `legs: 0.15`, `legStyle: "tapered"`, `handle: "knob"`, `handleMaterial: "metal_dark"` |
| 15 | Bedroom | small square, no label (bedside table, south) | `cabinet` | 10.42 - 10.82; 5.28 - 5.64 | (10.62, 5.46) | 0.36 x 0.40 measured; h 0.50 | in the south-east corner, at the east wall, between bed and wall B | west (270) | as number 14 |
| 16 | Bedroom | Dresser | `cabinet` | 7.30 - 8.50; 5.27 - 5.73 | (7.90, 5.50) | 1.20 x 0.45 measured; h 0.85 | back against wall B, 0.27 east of the bedroom door | north (180) | oak (`wood_oak`); `cols: 2`, `rows: 3`, `handle: "bar"`, `handleMaterial: "metal_dark"` |
| 17 | Bedroom | rug | `rug` | 7.30 - 8.70; 5.80 - 7.40 | (8.00, 6.60) | 1.40 x 1.60 measured; h 0.012 | on the floor west of the bed (0.03 gap), under pendant L5 | (0) | as number 8 |
| 18 | Hall | Shoe cabinet | `cabinet` | 6.78 - 7.13; 2.15 - 3.15 | (6.96, 2.65) | 1.00 x 0.35 measured; h 1.00 | back against wall C, between the office door and the bathroom door | west (270) | white (`white_matte`); `cols: 2`, `rows: 2`, `handle: "bar"`, `handleMaterial: "metal_dark"` |
| 19 | Hall | runner | `rug` | 6.00 - 6.80; 0.70 - 2.50 | (6.40, 1.60) | 0.80 x 1.80 measured; h 0.012 | in the middle of the hall's width, 0.55 inside the front door. Its east edge meets the front of the shoe cabinet | (0) | as number 8 |
| 20 | Bathroom | Bathtub | `bathtub` | 9.10 - 10.80; 4.35 - 5.10 | (9.95, 4.73) | 1.70 x 0.75 printed; h 0.58 | in the north-east corner: long side along wall B (0.04 gap), 0.05 from the east wall face | open side south (0) | white (the builder's `ceramic`; not on the style sheet). No shower screen on the plan |
| 21 | Bathroom | Washstand | `vanity` | 8.45 - 9.35; 3.08 - 3.56 | (8.90, 3.32) | 0.90 x 0.48 measured; h 0.85 | back against wall D, about in the middle of it | north (180) | oak: `material: "wood_oak"`; white bowl: `bowl: "ceramic"` (the builder's default bowl is teal); `tap` and `handle` in `brass` ("a little brass") |
| 22 | Bathroom | WC | `box` (no WC builder exists) | 10.10 - 10.50; 3.08 - 3.68 | (10.30, 3.38) | 0.40 x 0.60 measured; h 0.42 | back against wall D, 0.35 from the east wall face | north (180) | white: `material: "ceramic"` |
| 23 | Office | rug | `rug` | 8.20 - 9.80; 1.05 - 2.25 | (9.00, 1.65) | 1.60 x 1.20 measured; h 0.012 | in the middle of the room, 0.30 west of the desk, under pendant L6 | (0) | as number 8 |
| 24 | Office | Desk | `desk` | 10.10 - 10.80; 0.75 - 2.25 | (10.45, 1.50) | 1.50 x 0.70 printed; h 0.74 | long side along the east wall (0.05 gap), centered under the east window | the side to sit at faces west (270) | oak top: `material: "wood_oak"`; black frame: `frame: "metal_dark"`. No chair on the plan |
| 25 | Office | Shelf 1.40 | `shelf_open` | 7.40 - 8.80; 0.18 - 0.53 | (8.10, 0.35) | 1.40 printed x 0.35 measured; h about 1.00 (legend line of S2) | back against the south wall (0.03 gap), 0.14 from wall C, ends 0.20 before the south window | north (180) | black metal `#2e2d2c` (`metal_dark`, the builder's default); `shelves: 4` |

Notes on the builders:

- `shelf_open`: the surface of the top board is 0.07 m below the given height. A speaker on it stands at z = height - 0.07.
- `cabinet` without legs stands on a dark plinth of 0.07 m.
- `rug`: `main` is the field, `border` and `inner` are the two frames around it.
- `sofa`, `bed`, `armchair`: the piece's own `material` and `color` color the upholstery (`main`). Options such as `blanket` or `pillows` take a material spec: a palette name, `#rrggbb`, or `name:#rrggbb`.
- Furniture on other furniture (the TV) is placed with z = the height of the piece below it.

## 5. Devices

- One row per numbered device of the legend (15). Every device has an existing model. The model `lamp_tripod` is not used.
- Marker: the middle of the colored disc on the plan (measured). The disc is 0.26 m wide. Discs of wall devices are drawn 0.15 m off the wall.
- Origin: where the model's origin should go, as the model's docstring asks (wall devices: on the floor at the wall face; ceiling devices: z = ceiling height 2.50, printed).
- Rotation as in section 4: 0 faces south, 90 east, 180 north, 270 west.

| Id | Legend text (printed) | Kind | Room | Marker (x, y) | Where it stands or hangs | Model | Suggested origin (x, y, z), rotation, mount |
|---|---|---|---|---|---|---|---|
| L1 | Floor lamp, smoked glass shade | light | Living room | (0.60, 0.60) | on the floor in the south-west corner, 0.45 from both wall faces, south of radiator R1, behind the sofa | `lamp_floor_glass` | (0.60, 0.60, 0), rotation 0, floor |
| L2 | Pendant with a glass disc, over the dining table | light | Living room | (2.70, 5.40) | hangs over the middle of the dining table | `lamp_pendant_disc` | (2.70, 5.40, 2.50), rotation 0, ceiling |
| L3 | Small cone uplight on the floor, behind the plant | light | Living room | (5.25, 4.20) | on the floor at the north-east corner of the east plant, 0.29 from wall A | `lamp_spot_cone` | (5.25, 4.20, 0), rotation 90 (leans to wall A, estimate), floor |
| L4 | Ceiling spot bar with five spots, over the kitchen | light | Living room (kitchen end) | (2.35, 6.80) | on the ceiling, centered on the length of the counter, 0.43 south of its front edge | `lamp_spot_bar` | (2.35, 6.80, 2.50), rotation 0 (rail east-west, parallel to the counter), ceiling |
| L5 | Pendant, woven jute shade | light | Bedroom | (8.00, 6.60) | hangs over the middle of the bedroom rug, beside the bed | `lamp_pendant_woven` | (8.00, 6.60, 2.50), rotation 0, ceiling |
| L6 | Pendant, bamboo shade in two tiers | light | Office | (9.00, 1.65) | hangs over the middle of the office rug | `lamp_pendant_tiered` | (9.00, 1.65, 2.50), rotation 0, ceiling |
| L7 | Floor lamp, fabric shade | light | Bedroom | (7.20, 7.55) | on the floor 0.30 from the north wall face, at the west end of the window, between wardrobe and radiator R2 | `lamp_floor` | (7.20, 7.55, 0), rotation 0, floor |
| R1 | Long ribbed radiator with a stone shelf, under the window | climate | Living room | (0.30, 1.80) | at the west wall, under the south-west window (center y 1.80) | `radiator_column` | (0.15, 1.80, 0), rotation 90, floor (it stands on feet) |
| R2 | Panel radiator 1.00 m, under the window | climate | Bedroom | (8.00, 7.70) | on the north wall, under the bedroom window (center x 8.00) | `radiator_panel` | (8.00, 7.85, 0), rotation 0, wall |
| R3 | Wide panel radiator 1.40 m, under the window | climate | Office | (9.60, 0.30) | on the south wall, under the south window (center x 9.60) | `radiator_panel_wide` | (9.60, 0.15, 0), rotation 180, wall. See the note on the shelf below |
| R4 | Compact panel radiator 0.60 m | climate | Bathroom | (7.75, 3.20) | on wall D (the bathroom's south wall), between the door corner and the washstand; it covers x 7.45 to 8.05 | `radiator_panel_compact` | (7.75, 3.06, 0), rotation 180, wall |
| S1 | Soundbar on the sideboard, in front of the TV | media_player | Living room | (5.25, 0.70) | on top of the TV sideboard, on the room side of the TV | `speaker_soundbar` | (5.20, 1.10, top of the sideboard), rotation 270. See the note below |
| S2 | Cylinder speaker on the open shelf, about 1 m high | media_player | Office | (7.51, 0.35) | on the top board of the open shelf, at its west end | `speaker_cylinder` | (7.51, 0.35, top board of the shelf: about 0.93 for a shelf of 1.00), rotation 180 |
| S3 | Compact speaker on the kitchen counter | media_player | Living room (kitchen end) | (0.55, 7.55) | on the worktop, 0.30 from the west end of the counter, in the middle of its depth | `speaker_compact` | (0.55, 7.55, 0.90), rotation 0 |
| V1 | Robot vacuum on its dock, at the wall | vacuum | Hall | (5.81, 4.40) | on the floor at wall A (the hall's west wall), 1.00 north of the passage, just west of the bedroom door swing | `vacuum_station` | (5.66, 4.40, 0), rotation 90 (the robot looks east), floor |

Why each model fits (legend text against the model's docstring):

| Model | Docstring in short | Devices |
|---|---|---|
| `lamp_floor_glass` | floor lamp with a large smoked-glass shade, black base, oak pole, brass cap; 1.37 m high | L1 |
| `lamp_pendant_disc` | pendant with a coiled cord, a small dome and a wide clear glass disc, bulb below | L2 |
| `lamp_spot_cone` | small white uplight for the floor with an open cone that looks up and to the front | L3 |
| `lamp_spot_bar` | ceiling bar with a zigzag rail along X and five spot heads; 1.24 m long | L4 |
| `lamp_pendant_woven` | pendant with a wide lantern shade woven of jute cord | L5 |
| `lamp_pendant_tiered` | pendant with a two-tier woven bamboo shade | L6 |
| `lamp_floor` | floor lamp with a round base, a slim pole and a fabric drum shade; 1.55 m high | L7 |
| `radiator_column` | long, low column radiator, 2.0 m, with a stone shelf of 2.12 m on top | R1 |
| `radiator_panel` | panel radiator 1.0 x 0.6 m | R2 |
| `radiator_panel_wide` | panel radiator 1.4 x 0.5 m | R3 |
| `radiator_panel_compact` | panel radiator 0.6 x 0.6 m | R4 |
| `speaker_soundbar` | low black bar, 0.56 m long, stands on furniture in front of a TV | S1 |
| `speaker_cylinder` | black upright cylinder, 0.18 m high, stands on a shelf or sideboard | S2 |
| `speaker_compact` | small rounded upright box, 0.165 m high | S3 |
| `vacuum_station` | white tower with a ramp, the round robot parked in front; 0.48 m from the wall | V1 |

Notes for placing:

- **S1.** The marker sits 0.40 m south of the middle of the sideboard. The legend says "in front of the TV". The marker was probably moved so it does not cover the label. Suggested: center the TV and the soundbar on the sideboard (y 1.10), the soundbar about 0.20 m in front of the TV. A soundbar at the marker (y 0.70) would sit off-center, reach past the south end of a centered TV and meet one of its feet.
- **S2.** "About 1 m high" is read as the height of the shelf. The speaker stands on the top board, which is 0.07 m below the height given to `shelf_open`.
- **R3.** The thermostat head is at the model's +X end. With rotation 180 this end points west. The head then ends at x 8.785, and the shelf ends at x 8.80: they touch by about 1.5 cm. Moving R3 0.05 m east (center x 9.65) clears it and keeps it under the window.
- **R1.** The model is 2.0 m long, the window above it 1.80 m. The radiator covers y 0.80 to 2.80. Its thermostat head points north. The base of lamp L1 clears the shelf's south end by about 0.07 m.
- **R1 to R3.** With the sill at 0.90 all three fit under their windows (tops at 0.59, 0.72 and 0.62 m). R4 is not under a window.
- **L3.** The model's cone leans to its front. Suggested: it leans to wall A (rotation 90), so the light goes up the wall behind the plant. Other choice: it leans to the plant (rotation about 320).
- **V1.** Dock and robot cover x 5.66 to 6.14 and y 4.23 to 4.58.
- **Pendants.** The drop is fixed in each model. With z = 2.50 the lowest point is 1.52 m above the floor for L2 (0.77 m above a table of 0.75), 1.70 m for L5 and 1.80 m for L6.
- **No lamp** is drawn in the hall or in the bathroom. Do not add one.

## 6. Style

### Palette (style sheet, all printed)

| Hex | Used for | Material words on the sheet | Same or close in the renderer's palette |
|---|---|---|---|
| `#c9a274` | floor, all rooms but the bathroom | oak boards, warm and light | `floor_oak` (same color) |
| `#dad6cd` | floor, bathroom | large light stone tiles | `floor_tile_light` `#dedad2` (close) |
| `#f1ece3` | walls | warm white, matt | `wall_white` `#f3f0ea` (close) |
| `#a9b59c` | accent wall, bedroom, behind the bed | sage green | none |
| `#c08f5c` | accent wall, living room, behind the TV | vertical oak panelling | none |
| `#f4f2ee` | kitchen fronts | matt white, oak worktop | `white_matte` (same color) |
| `#cdbfa6` | sofa | sand-colored fabric, two blue-grey cushions | `fabric_beige` `#cdbca6` (close) |
| `#34495e` | armchair | dark blue fabric on a wooden base | none |
| `#c39a6b` | cabinets, sideboard, tables, bed frame | oak; wardrobe and shoe cabinet white | `wood_oak` (same color) |
| `#b5653c` | bed linen | off-white with a rust-colored blanket | none (`terracotta` `#b6714d` is near) |
| `#d9cdb8` | rugs | wool, natural beige with a light border | `rug_wool` `#b9a084` is darker: set the color |
| `#2e2d2c` | metal: shelf, lamp stands, handles | black, a little brass | `metal_dark` (same color) |
| `#4f7a4a` | plants | several, in terracotta pots | `plant_green` (same color) |

### Light

- "Soft daylight from the south-west, soft shadows."
- In the house file the sun direction is the direction the light comes from, counter-clockwise from east. South-west is azimuth 225.
- The renderer's defaults (azimuth 215, elevation 52, softness 12) already give soft light from the south-west.
- The light enters through the two west windows and the glass door of the living room.
- "In the evening the lamps give warm white light."

### Mood

- "Bright and calm. Warm woods, white walls, a few muted colors."
- "Tidy: the furniture that makes each room recognizable, no decoration."
- Three kinds of surface carry the look: white (walls, kitchen, wardrobe, shoe cabinet), oak (floor, furniture, panelling), and a few muted colors (sage wall, dark blue armchair, rust blanket, green plants, black metal).

## 7. Assumptions

The pictures do not say these things. Each line gives the suggested value. All are `estimate` unless marked.

Building:

1. **Origin.** South-west corner of the outer wall centerlines, as in section 2.
2. **Bathroom window height.** The notes say windows are 1.30 high. With the printed sill of 1.30 the top would be at 2.60, above the ceiling of 2.50. Suggested: 0.90 high, so the top is at 2.20 like the other windows. Confidence medium.
3. **Kitchen window height.** With the printed sill of 1.10 and 1.30 height the top would be at 2.40. That fits, but it is higher than every other window. Suggested: 1.10 high, top at 2.20. Confidence medium.
4. **Glass door.** 2.05 high like the doors, sill 0, type `glass_door`. No leaf, no swing.
5. **Passage.** 2.05 high like the doors.
6. **Floor boards.** They run north-south, along the long side of the living room (`patternRotation` 0 for `floor_oak`).
7. **Outside of the house.** Not shown. Keep the renderer's default.

Default view and wall heights:

8. **Camera.** Suggested: from the south-west (`render.camera.azimuth` 315). From there both accent walls face the viewer. So do the kitchen, the TV, the head of the bed, the desk, the bathtub and the shoe cabinet. From the renderer's default corner (south-east, 45) both accent walls, the TV and the bed would be seen from behind.
9. **Full-height walls.** With the camera in the south-west, the north outer wall and the east outer wall are at the back. Suggested: these two at full height (2.50). The north wall carries the wall units and the tall unit (tops at 2.07), so it must not be cut at 1 m. All other walls at the usual cut height (about 1.0 m).
10. **Wall behind the TV.** It is an inner wall. At 1.0 m only a low band of the panelling shows above the sideboard. A higher cut for this one segment (for example 1.5 m) shows more of it but hides part of the hall. Low confidence: decide by looking at the build.
11. **Devices behind front walls.** With the camera in the south-west, R1 (west wall), V1 (behind wall A), R3 and the shelf with S2 (south wall) and R4 (behind wall D) stand behind a wall. The cut height of these walls decides how well they are seen. If the camera stays in the south-east, the full-height walls are the north and the west outer wall instead.
12. **Sun.** Azimuth 225 (style sheet). Elevation and softness: the renderer's defaults. If the picture looks flat with sun and camera in the same corner, turn the sun by 15 to 20 degrees. It is still south-west.

Furniture:

13. **Heights.** Counter 0.90. Tall unit 2.07 (level with the top of the wall units). Dining table 0.75. Sofa 0.82. Armchair 0.80. Coffee table 0.40. TV sideboard 0.50. Wardrobe 2.10. Bed: headboard 1.00. Bedside tables 0.50. Dresser 0.85. Shoe cabinet 1.00. Bathtub 0.58. Washstand 0.85. WC 0.42. Desk 0.74. Shelf 1.00 ("about 1 m", legend). Rugs 0.012. Plants 1.30 (west) and 1.10 (east).
14. **Kitchen counter.** Sink under the window: `sink: 0.05` (plan x 2.40). Hob east of the window: `hob: 1.20` (plan x 3.55). Wall units west of the window: `wallCabinets: {"from": -2.10, "to": -0.70, "cols": 3}` (plan x 0.25 to 1.65), above speaker S3. No wall units in front of the window (plan x 1.70 to 3.10). No hood and no backsplash: neither is on the plan, and the window sill is only 0.20 above the worktop. The builder takes one range of wall units, so the piece east of the window (plan x 3.15 to 4.45) stays empty.
15. **TV.** 1.20 wide, 0.72 high, centered on the sideboard, facing west.
16. **Chairs.** None are drawn and the renderer has no chair builder. None are placed.
17. **Armchair.** Faces south, towards the coffee table. Style `club` on a base of `wood_oak`.
18. **Plants.** A large-leaved plant in the west (`monstera`), a bushy one in the east (`fern` or `bush`). Both in terracotta pots (style sheet).
19. **Bedside tables.** The two squares without a label beside the head of the bed are read as bedside tables. Confidence medium.
20. **WC.** No builder fits. A plain white `box` stands in for it.
21. **Colors without a hex on the style sheet.** Sofa cushions blue-grey `#8a9aab`. Rug border `#ebe4d6`. Bed linen: the builder's off-white defaults. Wardrobe and shoe cabinet: the white of the kitchen fronts `#f4f2ee`. Pots: the renderer's `terracotta`. Brass: the renderer's `brass`. Bathtub and WC: the renderer's `ceramic`.
22. **Accent walls.** Only the wall piece named in section 3 gets the accent finish, not the whole side of the room.

Devices:

23. **Ceiling devices.** z = 2.50 (printed ceiling height). The drop of each pendant is the model's own.
24. **Devices on furniture.** S1 at the height of the sideboard, S3 at the height of the counter, S2 on the top board of the shelf.
25. **Radiators.** At the wall face under the middle of their window (R1, R2, R3) or at the marker (R4). R3 may move 0.05 m east, see section 5.
26. **L3** leans to wall A. **S1** is centered in front of the TV. See section 5.
27. **Lamp color.** Warm white, about 2700 to 3000 K, as `emitter.defaultColor`, for example `#ffd6a5`.
28. **Names.** Room ids as in section 2. Entity ids are invented, for example: `light.example_living_floor_lamp` (L1), `light.example_dining_pendant` (L2), `light.example_plant_uplight` (L3), `light.example_kitchen_spots` (L4), `light.example_bedroom_pendant` (L5), `light.example_office_pendant` (L6), `light.example_bedroom_floor_lamp` (L7), `climate.example_living_room` (R1), `climate.example_bedroom` (R2), `climate.example_office` (R3), `climate.example_bathroom` (R4), `media_player.example_soundbar` (S1), `media_player.example_office_speaker` (S2), `media_player.example_kitchen_speaker` (S3), `vacuum.example_robot` (V1).

## 8. Geometry (plan tracer)

Written by the plan tracer. It describes `example-home.json` as it stands after tracing: walls, openings, rooms and the `render` settings. `furniture`, `decor` and `devices` are empty lists for the next agent. Sections 1 to 7 above are the analyst's and are unchanged. Where this section differs from them, it says so under "Corrections".

### Frame and origin

- Origin: the south-west corner of the outer wall centerlines. X goes east (right on the plan), Y goes north (up on the plan), Z goes up, Z = 0 is the top of the floor. The plan's north arrow points up, so no turn was needed.
- In the plan picture the origin is the pixel (170, 955). A plan point (x, y) in meters lies at pixel (170 + 90 x, 955 - 90 y).
- All measures are between wall centers, as the plan's notes say. Room outlines and wall lines therefore share the same coordinates.

### Scale and how it was derived

- The scale bar is 450 px long for 5 m: **90 px per meter**.
- Check with the walls as drawn: the west outer wall covers the pixels 156 to 184 (center 170) and the east one 1146 to 1174 (center 1160), so 990 px = 11.00 m. The north wall covers 221 to 249 (center 235) and the south wall 941 to 969 (center 955), so 720 px = 8.00 m. Both agree with the printed 11.00 and 8.00.
- Check with the inner walls: their centers are at pixel x = 674 and 818 and pixel y = 487 and 685. That gives x = 5.60 and 7.20, y = 5.20 and 3.00: exactly the printed chains 5.60 / 1.60 / 3.80 and 2.80 / 2.20 / 3.00.
- Check with the grid: the small crosses sit every 90 px, on whole meters of this frame.
- Openings: the middle of every gap in a wall was measured from the pixels. All 13 centers agree with the table in section 2 to 0.011 m or better. Widths are the printed ones. (The gaps of the windows are drawn 0.03 m narrower than printed, because the window outline is drawn inside the opening. The doors and the passage are drawn at their printed width.)

### Rooms

| Id | Name | Polygon (x, y) | Area from the polygon | Area printed | Difference |
|---|---|---|---|---|---|
| `living_room` | Living room + kitchen | (0, 0) (5.60, 0) (5.60, 8.00) (0, 8.00) | 44.80 m2 | 44.8 m2 | 0.00 |
| `bedroom` | Bedroom | (5.60, 5.20) (11.00, 5.20) (11.00, 8.00) (5.60, 8.00) | 15.12 m2 | 15.1 m2 | +0.02 |
| `hall` | Hall | (5.60, 0) (7.20, 0) (7.20, 5.20) (5.60, 5.20) | 8.32 m2 | 8.3 m2 | +0.02 |
| `bathroom` | Bathroom | (7.20, 3.00) (11.00, 3.00) (11.00, 5.20) (7.20, 5.20) | 8.36 m2 | 8.4 m2 | -0.04 |
| `office` | Office | (7.20, 0) (11.00, 0) (11.00, 3.00) (7.20, 3.00) | 11.40 m2 | 11.4 m2 | 0.00 |
| | Sum | | 88.00 m2 | 88 m2 (subtitle of the plan) | 0.00 |

Every room has `floorMaterial` and `wallFinish`. `haArea` is not set: the pictures name no Home Assistant areas. The agent that adds the devices may add invented ones together with the entity ids.

### Walls and segment numbers

How to read it:

- Segment `n` of a wall runs from `points[n]` to `points[n + 1]`. The outer wall is closed: its last segment runs back to the first point.
- The position of anything on a segment (an opening, a `decor` band) is the distance from the segment's start point, along the centerline. For a wall end that is trimmed at another wall, it still counts from the untrimmed point on that wall's centerline.
- "Left" and "right" are seen while walking from the start to the end of the segment. The outer wall runs counter-clockwise, so the rooms are always on its left.
- The node in `house.glb` is `wall_<wall id>_<segment>`.
- "Cut" is the height at which the segment is cut for the view. The real height of every wall is 2.50.

| Wall | Seg. | From -> to | Length | Left side | Right side | Cut | Openings |
|---|---|---|---|---|---|---|---|
| `outer` | 0 | (0, 0) -> (5.60, 0) | 5.60 | living room, white | outside | 1.0 | `glass_door` |
| `outer` | 1 | (5.60, 0) -> (7.20, 0) | 1.60 | hall, white | outside | 1.0 | `front_door` |
| `outer` | 2 | (7.20, 0) -> (11.00, 0) | 3.80 | office, white | outside | 1.0 | `office_window_south` |
| `outer` | 3 | (11.00, 0) -> (11.00, 3.00) | 3.00 | office, white | outside | 2.5 | `office_window_east` |
| `outer` | 4 | (11.00, 3.00) -> (11.00, 5.20) | 2.20 | bathroom, white | outside | 2.5 | `bathroom_window` |
| `outer` | 5 | (11.00, 5.20) -> (11.00, 8.00) | 2.80 | bedroom, **sage** (accent wall behind the bed) | outside | 2.5 | none |
| `outer` | 6 | (11.00, 8.00) -> (5.60, 8.00) | 5.40 | bedroom, white | outside | 2.5 | `bedroom_window` |
| `outer` | 7 | (5.60, 8.00) -> (0, 8.00) | 5.60 | living room (kitchen end), white | outside | 2.5 | `kitchen_window` |
| `outer` | 8 | (0, 8.00) -> (0, 0) | 8.00 | living room, white | outside | 1.0 | `living_window_north`, `living_window_south` |
| `inner_a` | 0 | (5.60, 0) -> (5.60, 1.94) | 1.94 | living room, **oak panelling** (accent wall behind the TV) | hall, white | 1.6 | none |
| `inner_a` | 1 | (5.60, 1.94) -> (5.60, 5.20) | 3.26 | living room, white | hall, white | 1.0 | `passage` |
| `inner_a` | 2 | (5.60, 5.20) -> (5.60, 8.00) | 2.80 | living room, white | bedroom, white | 1.0 | none |
| `inner_b` | 0 | (5.60, 5.20) -> (7.20, 5.20) | 1.60 | bedroom, white | hall, white | 1.0 | `bedroom_door` |
| `inner_b` | 1 | (7.20, 5.20) -> (11.00, 5.20) | 3.80 | bedroom, white | bathroom, white | 1.0 | none |
| `inner_c` | 0 | (7.20, 0) -> (7.20, 3.00) | 3.00 | hall, white | office, white | 1.0 | `office_door` |
| `inner_c` | 1 | (7.20, 3.00) -> (7.20, 5.20) | 2.20 | hall, white | bathroom, white | 1.0 | `bathroom_door` |
| `inner_d` | 0 | (7.20, 3.00) -> (11.00, 3.00) | 3.80 | bathroom, white | office, white | 1.0 | none |

- `inner_a` to `inner_d` are the walls A to D of section 2. The outer wall is 0.30 thick, the inner walls 0.12. The wall faces listed in section 2 are valid as they stand.
- Why the breaks: the build picks the finish of a wall side once per segment, from the room beside the middle of the segment. So a wall has a new segment wherever the room beside it changes, and each accent wall is a segment of its own.
- Inner wall ends lie on the centerline of the wall they meet. The build trims them to that wall's face.

### Openings

All 13 openings of the plan: seven windows, the glass door, the front door, three inner doors, the passage. Position is along the segment, to the middle of the opening.

| Id | Type | Wall, segment | Position | Width | Height | Sill | Where | Nodes |
|---|---|---|---|---|---|---|---|---|
| `glass_door` | `glass_door` | `outer` 0 | 3.60 | 1.60 | 2.05 | 0 | south wall, x 2.80 to 4.40 | `window_glass_door`, `threshold_glass_door` |
| `front_door` | `door` | `outer` 1 | 0.80 | 1.00 | 2.05 | 0 | south wall, x 5.90 to 6.90 | `threshold_front_door` |
| `office_window_south` | `window` | `outer` 2 | 2.40 | 1.20 | 1.30 | 0.90 | south wall, x 9.00 to 10.20 | `window_office_window_south` |
| `office_window_east` | `window` | `outer` 3 | 1.50 | 1.40 | 1.30 | 0.90 | east wall, y 0.80 to 2.20 | `window_office_window_east` |
| `bathroom_window` | `window` | `outer` 4 | 1.10 | 0.80 | **0.90** (corrected) | 1.30 | east wall, y 3.70 to 4.50 | `window_bathroom_window` |
| `bedroom_window` | `window` | `outer` 6 | 3.00 | 1.80 | 1.30 | 0.90 | north wall, x 7.10 to 8.90 | `window_bedroom_window` |
| `kitchen_window` | `window` | `outer` 7 | 3.20 | 1.40 | 1.30 | 1.10 | north wall, x 1.70 to 3.10 | `window_kitchen_window` |
| `living_window_north` | `window` | `outer` 8 | 2.60 | 1.60 | 1.30 | 0.90 | west wall, y 4.60 to 6.20 | `window_living_window_north` |
| `living_window_south` | `window` | `outer` 8 | 6.20 | 1.80 | 1.30 | 0.90 | west wall, y 0.90 to 2.70 | `window_living_window_south` |
| `passage` | `passage` | `inner_a` 1 | 0.76 | 1.40 | 2.05 (estimate) | 0 | wall A, y 2.00 to 3.40 | `threshold_passage` |
| `bedroom_door` | `door` | `inner_b` 0 | 1.00 | 0.85 | 2.05 | 0 | wall B, x 6.175 to 7.025 | `threshold_bedroom_door` |
| `office_door` | `door` | `inner_c` 0 | 1.30 | 0.85 | 2.05 | 0 | wall C, y 0.875 to 1.725 | `threshold_office_door` |
| `bathroom_door` | `door` | `inner_c` 1 | 1.00 | 0.80 | 2.05 | 0 | wall C, y 3.60 to 4.40 | `threshold_bathroom_door` |

Doors are open gaps with a frame and a threshold strip, without a leaf. The glass door is glass from the floor up. Windows in the walls cut at 1.0 show only the 0.10 m of glass between the sill (0.90) and the cut.

### Finishes

| Material name | Color | Used for | Pattern |
|---|---|---|---|
| `wall_white` | `#f1ece3` (style sheet; replaces the renderer's `#f3f0ea`) | `wallFinish` of every room, and the walls' own material (tops, window and door reveals) | none |
| `wall_sage` | `#a9b59c` (style sheet) | `bedroom`: override on `outer` segment 5 | none |
| `floor_oak_wall_panel` | `#c08f5c` (style sheet) | `living_room`: override on `inner_a` segment 0 | boards 0.19 m wide, standing upright |
| `floor_oak` | `#c9a274` (style sheet, same as the renderer's) | floor of living room, bedroom, hall, office | boards 0.19 m wide, running north-south |
| `floor_stone_light` | `#dad6cd` (style sheet) | floor of the bathroom | stone tiles 0.60 x 1.20, long side north-south |

- A wall finish is a material name. The renderer chooses the pattern by the start of the name (`textures.py`, `PATTERNS`).
- **The oak panelling does not use `wall_wood_panel`.** That pattern is panels 0.75 wide and 0.25 high, lying. With `patternRotation` 90 it does not stand up: the picture is turned but the tile sizes are not, so it becomes columns 0.75 wide made of lying slats. Tried in a small test room and looked at. The board pattern of the floors stands upright on a wall without any rotation (boards run along the height), so the accent wall uses a name that starts with `floor_oak`. The name is odd for a wall, but it is the only existing pattern that reads as vertical panelling. A plain vertical veneer without joints would be a name starting with `wood_` and `patternRotation` 90.
- `patternRotation` holds only `floor_oak: 0` (boards north-south). Do not use 90 for the boards: for the same reason as above it gives short, wide blocks, not boards that run east-west.
- The outside of the house keeps the renderer's default (`wall_exterior`).

### Cut heights, camera and sun

- `render.wallCutHeight` is 1.0, as the product vision asks.
- Default camera: azimuth 315 (from the south-west), elevation 35. From there both accent walls face the viewer.
- Full height (2.5): `outer` segments 3 to 7, the east and the north outer wall. They are at the back of the default view. Their windows show completely.
- `inner_a` segment 0 (the wall behind the TV) is cut at 1.6. Tried with stand-in boxes for sideboard and TV at 1.0, 1.4, 1.6 and 1.8: at 1.0 the TV (top at about 1.22) covers the panelling and stands out above the wall; at 1.6 a band of oak shows around the TV and the shoe cabinet behind it stays visible.
- Everything else is cut at 1.0: the south and west outer walls (in front) and the other inner walls.
- Sun: azimuth 225 (south-west, style sheet), elevation 52 and softness 12 (the renderer's defaults). Also tried 205 and 245 with a quick bake: the three pictures differ little. 225 is kept because it is what the style sheet says.

### Corrections

1. **Bathroom window height.** Printed: width 0.80 and "sill 1.30". The plan's notes give 1.30 as the window height, which would put the head at 2.60, above the ceiling of 2.50. That cannot be right. Only the height was changed, the printed sill stays: height 0.90, head at 2.20, the head height of all windows with the standard measures (0.90 + 1.30). Marked `estimate`, confidence low. The largest height that fits under the ceiling would be 1.20, with no wall left above the window.
2. **Kitchen window height: kept as printed.** Sill 1.10 (printed) and height 1.30 (plan's notes) put the head at 2.40, 0.10 under the ceiling. That is possible, so nothing was corrected. This differs from assumption 3 in section 7, which suggests 1.10.
3. **Accent wall behind the TV ends at y = 1.94, not 2.00.** The build refuses an opening that starts closer than half a wall thickness (0.06) to the start of its segment, also where the wall simply goes on straight. The passage starts at y = 2.00, so the segment with the passage has to start at 1.94. Result: the panelling is 1.79 m long (y 0.15 to 1.94), and the last 0.06 m before the passage is a white wall end, cut at 1.0. The sideboard (y 0.30 to 1.90) still fits on the panelled piece. This replaces the break at y = 2.00 suggested in section 2.
4. **Material of the panelling:** `floor_oak_wall_panel`, not a `wall_wood_panel` name (see "Finishes"). This replaces the suggestion in section 3.
5. **Glass door height** 2.05 is read from "Doors 2.05 high" and marked `plan`, confidence medium (section 7 lists it as an estimate). The value is the same.

Nothing else differs from sections 2 and 3: all wall lines, opening centers, widths and sills are as listed there.

### Checks

- `python tools/validate.py house --file examples/example-home/example-home.json`: valid.
- Geometry-only build (`--no-bake`), package and preview ran without errors: 5 rooms, 17 wall segments, 6 thresholds, 8 panes of glass (7 windows and the glass door).
- The traced walls were drawn over the plan picture: every wall piece and every gap lies on the drawn one.
- The built `house.glb` was read back: every floor, threshold and pane of glass has the plan's coordinates (for example `window_kitchen_window` x 1.70 to 3.10, `threshold_passage` y 2.00 to 3.40).
- Home view and a view from straight above, compared with the plan: same outline; five rooms in the right places; the glass door, the front door and one window in the south wall; two windows in the west wall; two in the north wall; two in the east wall; the passage in wall A; the bedroom door in wall B; the bathroom and office doors in wall C; sage on the inside of the east wall in the bedroom only; oak boards on the living room side of wall A between the south wall and the passage; north and east walls high, south and west walls low.
- A geometry-only build shows every surface that has a pattern (all floors, the oak panelling) in a flat light grey. The colors and patterns were therefore checked with a quick bake (`--lightmap-size 1024 --samples 24`).

### Assumptions (plan tracer)

All are `estimate` in the sense of section 7. The first four are in the house file's provenance notes too.

1. Passage height 2.05, like the doors. Not on the plan. At a cut of 1.0 it does not show.
2. Bathroom window height 0.90 (correction 1).
3. The note "Doors 2.05 high" is valid for the glass door.
4. The note "Windows 1.30 high" is valid for the kitchen window, which has its own sill (correction 2).
5. Floor thickness 0.08 (the renderer's default). Not on the plan and not visible in the views.
6. Camera from the south-west (315), elevation 35. Section 7, assumption 8.
7. Which walls keep their full height, and 1.6 for the wall behind the TV: choices for the look, not facts of the home.
8. Sun elevation 52 and softness 12.
9. Floor boards run north-south. Stone tiles lie with the long side north-south. The pictures show neither.
10. Only the wall piece behind the bed and the piece behind the TV are accent walls. Section 7, assumption 22.
11. No `haArea` on the rooms.

### For the next agent

- Use the wall ids and segment numbers of the table above. Wall faces: section 2.
- The panelled wall behind the TV is the west face of `inner_a` segment 0: x = 5.54, y 0.15 to 1.94, visible up to 1.6.
- What a front wall hides in the default view: behind a wall cut at the height h, a thing at the distance d from the wall's face is hidden up to about the height h - d (the camera looks at 45 degrees to the walls, 35 degrees above the floor). With the cut at 1.0, radiator R1 behind the west wall, radiator R3 and the lower part of the shelf behind the south wall, radiator R4 behind wall D and the robot dock V1 behind wall A will be hidden or mostly hidden. Check it once they are placed. `segmentCutHeights` of a wall lowers single segments. A window disappears when its segment is cut below the sill (0.90).
- To see colors and patterns, use the quick bake. A geometry-only build shows patterned surfaces in grey.

## 9. Furniture and devices (model builder)

Written by the model builder. It describes the lists `furniture` and `devices` of `example-home.json` as they stand. `decor` stays empty: the pictures show no painted wall shapes. Sections 1 to 8 are unchanged. Where this section differs from them or from the plan, it says so under "Deviations".

How to read the tables:

- Center: the middle of the footprint (x, y) and the height of the underside (z), in meters, in the frame of section 8.
- Rotation as in section 4: 0 faces south, 90 east, 180 north, 270 west.
- Size: width x depth x height in the builder's order.
- As built: the bounding box of the piece, read back from the built `house.glb`. It includes handles, flared arms and leaves, so it can be 1 to 3 cm larger than the outline on the plan.
- Provenance in the house file: every outline and every device marker is `plan`. Every height is an estimate ("standard heights" is all the plan says). Colors come from the style sheet unless the row says "estimate".

### Furniture

25 pieces: the 24 outlines of the plan and the TV, which the plan names in a label.

| # | Id | Builder | Center (x, y, z) | Rotation | Size w x d x h | As built (x; y) | Look |
|---|---|---|---|---|---|---|---|
| 1 | `kitchen_counter` | `kitchen_counter` | (2.35, 7.53, 0) | 0 | 4.20 x 0.62 x 0.90 | 0.25 - 4.45; 7.22 - 7.84 | `white_matte` fronts in 7 columns, black bar handles, worktop `wood_oak`, sink at plan x 2.40 (under the window), hob at plan x 3.55, wall units at plan x 0.25 to 1.45 (two doors, underside at 1.45, top at 2.07) |
| 2 | `tall_unit` | `cabinet` | (4.95, 7.53, 0) | 0 | 0.60 x 0.62 x 2.07 | 4.65 - 5.25; 7.20 - 7.84 | `white_matte`, one column with a low and a high door, long black handles |
| 3 | `dining_table` | `dining_table` | (2.70, 5.40, 0) | 0 | 1.80 x 0.90 x 0.75 | 1.80 - 3.60; 4.95 - 5.85 | `wood_oak` |
| 4 | `plant_west` | `plant` | (0.70, 3.50, 0) | 0 | 0.60 x 0.60 x 1.30 | 0.41 - 0.98; 3.22 - 3.84 | style `monstera`, `plant_green`, pot `terracotta` |
| 5 | `plant_east` | `plant` | (4.95, 3.85, 0) | 0 | 0.50 x 0.50 x 1.10 | 4.66 - 5.20; 3.59 - 4.17 | style `fern`, `plant_green`, pot `terracotta` |
| 6 | `armchair` | `armchair` | (3.60, 3.06, 0) | 0 | 0.80 x 0.80 x 0.80 | 3.21 - 4.00; 2.74 - 3.48 | style `shell`: cushions in fabric `#34495e`, shell and star base in `wood_oak` |
| 7 | `sofa` | `sofa` | (2.30, 1.45, 0) | 90 | 2.40 x 0.95 x 0.82 | 1.82 - 2.77; 0.23 - 2.67 | fabric `#cdbfa6`, 3 seat cushions, two scatter cushions `#8a9aab` (estimate), dark legs |
| 8 | `living_rug` | `rug` | (3.40, 1.40, 0) | 0 | 2.40 x 2.20 x 0.012 | 2.20 - 4.60; 0.30 - 2.50 | `rug_wool` in `#d9cdb8`, border `#ebe4d6` (estimate) |
| 9 | `coffee_table` | `coffee_table` | (3.65, 1.45, 0) | 90 | 1.10 x 0.60 x 0.40 | 3.35 - 3.95; 0.90 - 2.00 | top `wood_oak`, frame `metal_dark` |
| 10 | `tv_sideboard` | `cabinet` | (5.30, 1.10, 0) | 270 | 1.60 x 0.45 x 0.50 | 5.05 - 5.53; 0.30 - 1.90 | `wood_oak`, 3 doors with black knobs, tapered dark legs of 0.14 |
| 11 | `tv` | `tv` | (5.41, 1.10, 0.50) | 270 | 1.30 x 0.05 x 0.78 | 5.30 - 5.52; 0.45 - 1.75 | black, on the sideboard, screen to the west. Top at 1.28, under the cut of the panelled wall (1.6) |
| 12 | `wardrobe` | `cabinet` | (5.98, 6.87, 0) | 90 | 1.90 x 0.60 x 2.00 | 5.68 - 6.30; 5.92 - 7.82 | `white_matte`, 4 doors, long black handles |
| 13 | `bed` | `bed` | (9.78, 6.55, 0) | 270 | 1.80 x 2.10 x 1.00 | 8.73 - 10.83; 5.63 - 7.47 | frame and headboard `wood_oak`, off-white mattress and pillows (the builder's own), blanket `#b5653c` |
| 14 | `bedside_table_north` | `cabinet` | (10.62, 7.65, 0) | 270 | 0.34 x 0.40 x 0.50 | 10.40 - 10.82; 7.48 - 7.82 | `wood_oak`, 2 drawers with black knobs, tapered legs of 0.15 |
| 15 | `bedside_table_south` | `cabinet` | (10.62, 5.45, 0) | 270 | 0.34 x 0.40 x 0.50 | 10.40 - 10.82; 5.28 - 5.62 | as number 14 |
| 16 | `dresser` | `cabinet` | (7.90, 5.50, 0) | 180 | 1.20 x 0.45 x 0.85 | 7.30 - 8.50; 5.28 - 5.74 | `wood_oak`, 2 columns of 3 drawers, black bar handles |
| 17 | `bedroom_rug` | `rug` | (8.00, 6.60, 0) | 0 | 1.40 x 1.60 x 0.012 | 7.30 - 8.70; 5.80 - 7.40 | as number 8 |
| 18 | `shoe_cabinet` | `cabinet` | (6.95, 2.65, 0) | 270 | 1.00 x 0.35 x 0.90 | 6.76 - 7.13; 2.15 - 3.15 | `white_matte`, 2 x 2 fronts, black bar handles |
| 19 | `hall_runner` | `rug` | (6.40, 1.60, 0) | 0 | 0.80 x 1.80 x 0.012 | 6.00 - 6.80; 0.70 - 2.50 | as number 8 |
| 20 | `bathtub` | `bathtub` | (9.95, 4.725, 0) | 0 | 1.70 x 0.75 x 0.58 | 9.10 - 10.80; 4.35 - 5.10 | `ceramic` (estimate), no shower screen |
| 21 | `washstand` | `vanity` | (8.90, 3.32, 0) | 180 | 0.90 x 0.48 x 0.85 | 8.45 - 9.35; 3.08 - 3.56 | `wood_oak`, white bowl (`ceramic`, estimate), tap and handle `brass` |
| 22 | `wc` | `toilet` | (10.30, 3.38, 0) | 180 | 0.40 x 0.60 x 0.78 | 10.10 - 10.50; 3.08 - 3.68 | `ceramic` (estimate): floor-standing, cistern at wall D, seat at 0.42 |
| 23 | `office_rug` | `rug` | (9.00, 1.65, 0) | 0 | 1.60 x 1.20 x 0.012 | 8.20 - 9.80; 1.05 - 2.25 | as number 8 |
| 24 | `desk` | `desk` | (10.45, 1.50, 0) | 270 | 1.50 x 0.70 x 0.74 | 10.10 - 10.80; 0.75 - 2.25 | top `wood_oak`, frame `metal_dark` |
| 25 | `office_shelf` | `shelf_open` | (8.10, 0.355, 0) | 180 | 1.40 x 0.35 x 1.00 | 7.40 - 8.80; 0.18 - 0.53 | `metal_dark`, 4 boards, top board surface at 0.929 |

The builder `toilet` is new in `renderer/twinhaus_blender/furniture.py`: a pedestal, an oval bowl with the lid closed and a cistern with a flush button, default material `ceramic`, options `seat` and `button`. Size is the footprint and the height of the cistern. It is listed in `3d-house-renderer/README.md`.

### Devices

All 15 devices of the legend, each with the model of section 5. Entity ids and area ids are invented.

| Plan | Id | Entity id | Model | Origin (x, y, z) | Rotation | Mount | Light: intensity, range, color |
|---|---|---|---|---|---|---|---|
| L1 | `living_floor_lamp` | `light.example_living_floor_lamp` | `lamp_floor_glass` | (0.60, 0.60, 0) | 0 | floor | 1.5, 3.5, `#ffd6a5` |
| L2 | `dining_pendant` | `light.example_dining_pendant` | `lamp_pendant_disc` | (2.70, 5.40, 2.25) | 0 | ceiling | 1.5, 4.5, `#ffd6a5` |
| L3 | `plant_uplight` | `light.example_plant_uplight` | `lamp_spot_cone` | (5.25, 4.20, 0) | 90 | floor | 0.8, 2.5, `#ffd6a5` |
| L4 | `kitchen_spots` | `light.example_kitchen_spots` | `lamp_spot_bar` | (2.35, 6.80, 2.50) | 0 | ceiling | 4.0, 5.0, `#ffdfb8` |
| L5 | `bedroom_pendant` | `light.example_bedroom_pendant` | `lamp_pendant_woven` | (8.00, 6.60, 2.05) | 0 | ceiling | 2.0, 4.5, `#ffd6a5` |
| L6 | `office_pendant` | `light.example_office_pendant` | `lamp_pendant_tiered` | (9.00, 1.65, 1.95) | 0 | ceiling | 2.0, 4.5, `#ffd6a5` |
| L7 | `bedroom_floor_lamp` | `light.example_bedroom_floor_lamp` | `lamp_floor` | (7.20, 7.55, 0) | 0 | floor | 1.0, 3.5, `#ffd6a5` |
| R1 | `living_radiator` | `climate.example_living_room` | `radiator_column` | (0.15, 1.80, 0) | 90 | floor | |
| R2 | `bedroom_radiator` | `climate.example_bedroom` | `radiator_panel` | (8.00, 7.85, 0) | 0 | wall | |
| R3 | `office_radiator` | `climate.example_office` | `radiator_panel_wide` | (9.65, 0.15, 0) | 180 | wall | |
| R4 | `bathroom_radiator` | `climate.example_bathroom` | `radiator_panel_compact` | (7.75, 3.06, 0) | 180 | wall | |
| S1 | `soundbar` | `media_player.example_soundbar` | `speaker_soundbar` | (5.22, 0.70, 0.50) | 270 | on the sideboard | |
| S2 | `office_speaker` | `media_player.example_office_speaker` | `speaker_cylinder` | (7.51, 0.355, 0.929) | 180 | on the shelf's top board | |
| S3 | `kitchen_speaker` | `media_player.example_kitchen_speaker` | `speaker_compact` | (0.55, 7.55, 0.90) | 0 | on the worktop | |
| V1 | `robot_vacuum` | `vacuum.example_robot` | `vacuum_station` | (5.66, 4.40, 0) | 90 | floor | |

- Wall devices have their origin on the floor at the wall face, as their models ask. The thermostat heads point north (R1), east (R2) and west (R3, R4).
- Where the pendants hang: L2 has its glass disc at 1.35 and its lowest point (the bulb) at 1.28, 0.53 above the dining table. The shade of L5 reaches from 1.24 to 1.57, the shade of L6 from 1.24 to 1.68. The spot bar L4 is on the ceiling, its heads at about 2.30.
- L3 leans to wall A (rotation 90). Its light goes up the wall behind the plant.
- Rooms: `haArea` is now set, to `example_living_room`, `example_bedroom`, `example_hall`, `example_bathroom`, `example_office` (invented, as section 8 left it to this step).

### Deviations

From the plan:

1. **R3** is 0.05 east of the middle of its window (x 9.65 instead of 9.60). At 9.60 its thermostat head would cut 1.5 cm into the south-east post of the shelf. It still stands under the window.
2. **Bedside tables** are 0.34 wide instead of the measured 0.36. The builder's headboard is 2 cm wider than the bed on each side. The tables now stay 1 cm clear of it.
3. **Kitchen counter and tall unit** stand 1 cm in front of the north wall face (center y 7.53 instead of 7.54), so no two faces lie in one plane.
4. **Armchair**: its center is 0.04 south of the middle of the outline. The builder's shell chair does not sit in the middle of its footprint: it reaches 0.02 past the back and ends 0.08 before the front. Shifted this way, the chair lies inside the outline.
5. **S1** stands 3 cm nearer to the room than its marker (x 5.22 instead of 5.25), clear of the TV's feet. Its y is the marker's.
6. Nothing else: every other outline and marker is built where it was measured (to 1 cm).

From sections 4, 5 and 7:

7. **S1 stands at its marker, not in the middle of the sideboard** (section 5 and assumption 26 suggest the middle). The label "TV on sideboard 1.60" ends 0.07 before the outline, so a marker in the middle would not have covered it: there is no sign that the marker was moved. To keep "in front of the TV" true, the **TV is 1.30 wide and 0.78 high** (assumption 15: 1.20 x 0.72). It covers y 0.45 to 1.75, the soundbar y 0.42 to 0.98.
8. **Pendants hang lower than the ceiling** (assumption 23: z = 2.50): L2 at 2.25, L5 at 2.05, L6 at 1.95. The `add-device` skill asks for it: a lamp at its real height seems to float beyond its room in the cutaway view. The spot bar stays at 2.50: the north wall behind it has its full height.
9. **WC**: the new builder `toilet`, 0.78 high to the top of the cistern, instead of a `box` of 0.42 (assumption 20).
10. **Shoe cabinet 0.90 high** instead of 1.00. A white cabinet of 1.00 against a white wall cut at 1.00 reads as a part of the wall.
11. **Wardrobe 2.00 high** instead of 2.10. It stands between the camera and the floor lamp L7 and the radiator R2.
12. **Wall units**: plan x 0.25 to 1.45 with two doors of 0.60, in line with the base units below (assumption 14: 0.25 to 1.65 with three doors).
13. **Armchair**: style `shell` with shell and base in oak, the second choice of section 4. With `club` the wooden base is a disc under the seat and is hardly seen. The fabric is `fabric_grey` with the color `#34495e` (same pattern as `fabric_beige`).
14. **Tall unit**: `rowFractions` 1 : 1.6, a low door and a high door.
15. **Coffee table**: rotation 90 with size 1.10 x 0.60. Same footprint as in section 4.

### Checks

Done on a quick bake (`--lightmap-size 512 --samples 16 --lamp-size 256`) and, for the light, on one bake at twice that size (in a second temp folder).

- `python tools/validate.py house --file examples/example-home/example-home.json`: valid. The manifest of the build is valid too.
- **Positions.** The bounding box of every piece and every device was read back from the built models and drawn over the plan picture: each lies on its outline or marker. The same boxes were tested against each other, against the walls and against the doors, the passage and the window openings. Nothing stands in a wall or in an opening. The only boxes that overlap are things that stand on or under one another (the speakers on worktop and shelf; the shade of L1 above the end of R1's shelf, 0.5 m higher; the leaves of the east plant above L3, the lowest at 0.83).
- **On their furniture.** The soundbar's underside is at 0.500, the top of the sideboard. S2's is at 0.929, the top board of the shelf. S3's is at 0.900, the worktop.
- **Review sheets** (`tools/review_shots.py`: 39 views on 10 sheets, 32 close-ups on 8 sheets), all read.
- `python tools/check_lamps.py` and `python tools/check_gestures.py`: all checks passed (7 of 7 lamps baked, 4 ceiling lamps hidden in the home view).

What can be seen where:

| Device | Home view | Its room view |
|---|---|---|
| L1, L7, S1, S2, S3 | yes (of L7 only the shade, of L1 the shade and the upper part of the pole, of S1 the north half) | yes (of L7 still only the shade) |
| L3 | partly: it stands behind the east plant, as the plan says | partly, the same |
| L2, L4, L5, L6 | no: ceiling lamps show their light only | yes |
| R2 | half: the wardrobe stands in front of it | two thirds |
| R1, R3, R4, V1 | no: behind the west wall, the south wall, wall D and wall A (all cut at 1.0) | yes: the wall in front fades |

### What does not hold, or only partly

1. **Four devices are hidden in the home view** (table above). Section 8 foretold it. Lower cuts for single wall segments would show more, and would remove the windows of the west and south walls from the view. Not changed here: it is a choice for the look of the walls.
2. **The wardrobe hides the pole of L7 and a part of R2**, also in the bedroom view. It stands where the plan draws it, and its doors look away from the default camera: from the south-west it is a plain white block.
3. **Bare spots that the plan leaves bare:** no chairs at the dining table and at the desk; nothing on the walls. At night the hall, the bathroom and the TV corner stay dark: the plan has no lamp there.
4. **Baked shadow behind furniture.** A piece that stands against a wall that fades in a room view shows the side that the wall shaded: dark and, in a quick bake, speckled. Seen on the back of the wardrobe below 1.0 (bedroom view), on the west end of the kitchen counter and on the south arm of the sofa (living room view).
5. **Lamp light on the wrong surface in the quick bake.** With `--lamp-size 256` a strip of the bathroom floor lights up with the dining pendant and the kitchen spots, the office side of wall D glows with the bedroom lamps, and a strip of the west wall with the uplight. With `--lamp-size 512` all of these were gone except a faint patch from the uplight on the north wall of the bedroom. To be looked at in the final build.

### Assumptions (model builder)

All are `estimate` in the sense of section 7.

1. Heights: as assumption 13, except shoe cabinet 0.90, wardrobe 2.00 and WC 0.78.
2. Kitchen: sink under the window, hob east of it, one group of wall units west of the window, no hood, no oven front. The plan only names "hob, sink, wall units".
3. TV 1.30 x 0.78, 0.11 in front of the panelled wall, in the middle of the sideboard's length.
4. The WC is floor-standing with a cistern. The bathtub has no shower screen. The washstand's bowl is white.
5. The armchair faces south. The plants are a monstera (west) and a fern (east).
6. Lamp light: warm white `#ffd6a5` (about 2700 K), the kitchen spots a little cooler (`#ffdfb8`). Intensities were set by looking at the night views: the ceiling lamps 1.5 to 4.0 (the higher the lamp hangs, the more), the floor lamps 1.0 and 1.5, the uplight 0.8 because it stands 0.29 from its wall.
7. Heights of the hanging lamps, see "Deviations" 8.
8. L3 leans to wall A.
9. Entity ids and `haArea` ids are invented.

## 10. Visual check and changes after it

The `visual-qa` agent checked the full-quality build against both pictures (0 blockers,
4 major and 8 minor findings). Layout, openings, all furniture and all 15 devices match the
plan, and the palette matches the style sheet. Changed after the check:

| What | Before | After | Why |
|---|---|---|---|
| The four rugs | `rug_wool` (patterned field) | `fabric_beige` | The style sheet says plain natural wool; the pattern was the busiest surface in the room views |
| Wardrobe height | 2.00 | 1.80 | It hid the floor lamp L7 and half of radiator R2 |

Left as they are, and why:
- R1, R3, R4 and the dock V1 stand behind walls that are cut at 1.0 m, so the whole-house view
  does not show them at rest; their room views do. Lowering those walls would hide the windows.
- Hall and bathroom stay dark at night: the plan has no lamp there.
- The room views show a grey, mottled shadow on furniture behind a wall that fades. It is
  baked into the light from the wall's full height, so it is a renderer issue, not one of
  this house (it shows in every house).

## 11. Later changes

- **2026-11-28, the sun.** The viewer now shows the sun live (bridge 1.6): the lightmap holds
  the light of the sky only, and `render.sun` is the sun shown until an app sends the real
  one. With that, the sun of this home was moved from the south-west (azimuth 225, behind the
  default camera) to the east (azimuth 5, elevation 46). Seen from the default corner the light
  now comes from the side: walls, trees and furniture show a lit and a shaded side, and their
  shadows fall where they can be seen. No new bake is needed for a change of the sun.
- **2026-11-28, the orientation.** `site.upBearing` is 0: the plan is drawn with north up.
