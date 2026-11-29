/*
 * twinhaus feature boards: zones. Section "zones", prefix zn.
 * Spec: 13-zones-spec.md. Brief: zones-brief.md.
 * Uses the shared components of window.TH: the frame of a house screen (HouseScreen), Page, PanelHead, Row,
 * SectionTitle, Reason, Field, SceneTile, ActionTile, DeviceList, Dialog, Snackbar.
 * Local compositions (spec section 7): ZonePlan, Marked, ZoneList, PickPanel, Scenes, ZonePanel.
 * The scene editor and the list behind "Edit" belong to scenes; zones in the home panel to house-view.
 *
 * Boards (requirement ids)
 *   zn-list-content            Zones: "Whole home" first, then the created zones in the order made (R-1.1, R-1.2, R-1.4, R-16.1)
 *   zn-list-only               no zone created yet: only "Whole home" (R-1.3, R-5.1)
 *   zn-list-offline            not connected: the zones of the last connection, no new one (R-14.1, R-14.3)
 *   zn-list-limited            not an administrator: the zones are listed, no new one (R-18.1, R-18.2)
 *   zn-list-long               a long name: one line, cut with an ellipsis (R-1.1)
 *   zn-list-content-tablet     tablet: one column (R-1.1)
 *   zn-pick-empty              a new zone: nothing tapped, no name, saving disabled (R-2.6, R-3.1, R-3.2, R-8.1)
 *   zn-pick-one                one room tapped: marked in the house, saving still disabled (R-2.1, R-2.3, R-2.5, R-8.1)
 *   zn-pick-picked-night       two rooms and a name: it can be saved (R-2.1, R-2.2, R-2.4, R-2.5, R-4.1)
 *   zn-pick-typing             the keyboard is open: the form stands on it, the house stays in view (R-3)
 *   zn-pick-taken              the name is already used: not saved, a short message (R-9.1, R-9.2)
 *   zn-pick-shared             two rooms share an area: added and removed together (R-17.2, R-17.3)
 *   zn-pick-noarea             a tap on a room that goes with no area: not added, a short note (R-17.1)
 *   zn-pick-list-night         pulled up: every room as a choice row, the second way to pick (R-2.1, R-2.4, R-17.1)
 *   zn-pick-saving             Home Assistant is asked (R-2.2, R-16.1)
 *   zn-pick-leave              leaving without saving asks first (R-10.1, R-10.2)
 *   zn-edit-content-night      edit a created zone: its name and rooms, the same flow (R-11.1, R-11.2)
 *   zn-pick-picked-tablet      tablet: the form and the rooms beside the house (R-2, R-3, R-8)
 *   zn-zone-rest               a zone: its rooms marked in the house, its scenes to apply (R-7.1, R-12.3)
 *   zn-zone-rest-night         the same at night, one scene applied: the head in the light of its lamps (R-7.1, R-12.3)
 *   zn-zone-pulled-night       pulled up: scenes, then the devices of its rooms by room, lamps as tiles (R-7.1, R-12.1, R-12.2)
 *   zn-zone-end-night          scrolled to the end: the last devices, "Edit zone", "Delete zone" (R-6.1, R-11, R-12.1)
 *   zn-zone-noscenes           a zone without scenes of its own (R-7.2)
 *   zn-zone-whole              "Whole home": every room (R-5.1, R-5.2)
 *   zn-zone-wholeend-night     the end of "Whole home": nothing to edit or delete (R-5.3, R-5.4)
 *   zn-zone-offline-night      not connected: last known states, scenes and controls disabled (R-14.3)
 *   zn-zone-offlineend-night   the end of it: editing and deleting disabled, with the reason (R-14.2, R-14.4)
 *   zn-zone-limited-night      not an administrator: editing and deleting disabled, with the reason (R-18.3)
 *   zn-zone-failed-night       a command failed: the state is back, a short message (R-12.2)
 *   zn-zone-delete-night       deleting asks first and says what goes with it (R-6.3, R-6.4)
 *   zn-zone-pulled-night-tablet tablet: the zone's panel beside the house (R-7.1, R-12)
 */
(function () {
  const v = TH.v;
  const {
    Icon, Text, Button, IconButton, Field, Row, SectionTitle, Reason, ActionTile, SceneTile, Snackbar, Dialog, Scrim,
    PanelHead, Page, HouseScreen, DeviceList
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home in the evening, all invented) ---- */
  /* Lights of lamps: device data, as in scenes.jsx (warm, neutral, amber, violet, ember). */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B', violet: '#B79CFF', ember: '#FFB46B' };
  const USER = { limited: 'Sam' };
  /* The rooms of the model in the order of Menu > Rooms (by name). */
  const ROOMS = { bathroom: 'Bathroom', bedroom: 'Bedroom', hall: 'Hall', living: 'Living room', office: 'Office' };
  const ALL = Object.keys(ROOMS);
  /* The rooms in metres between wall centres and where a metre lands in the render (as in vacuum.jsx and
     device-control.jsx). box: the part of the render the plan of a row shows. Geometry, not design values. */
  const IMAGE = { w: 1280, h: 960 };
  const ISO = { origin: [68, 618], east: [60, -34.2], south: [60, 34.2], box: '48 222 1180 690' };
  const PLAN = {
    living: [[0, 0], [5.6, 0], [5.6, 8], [0, 8]],
    hall: [[5.6, 2.8], [7.2, 2.8], [7.2, 8], [5.6, 8]],
    bedroom: [[5.6, 0], [11, 0], [11, 2.8], [5.6, 2.8]],
    bathroom: [[7.2, 2.8], [11, 2.8], [11, 5], [7.2, 5]],
    office: [[7.2, 5], [11, 5], [11, 8], [7.2, 8]]
  };

  const OFF = { summary: 'Off', dot: { off: true }, control: 'switch-off' };
  /* A lamp that is on. level: the short summary of its tile (as in rooms.jsx). color: its colour, or its white. */
  const on = (level, color) => ({ summary: 'On, ' + level, level: level, dot: { color: color }, control: 'switch-on' });
  const PLAYING = 'Paper Lanterns, The Low Tide';   /* what the two speakers of the living room play: title, artist */
  /* The devices of every room in the shape of the shared DeviceList, as Menu > Rooms lists them: lamps as tiles
     (lamps="tiles"), the other devices as rows. A device that is not in the model yet stands with its room like
     the others (spec 3). These are the evening's states: by day the zone's lamps are off (as in house-view), and
     no device shows on a day board. */
  const DEVICES = {
    bathroom: [],
    bedroom: [
      { kind: 'lamp', name: 'Bedside lamp', ...on('30%', LIGHT.warm) },
      { kind: 'radiator', name: 'Window radiator', summary: 'Idle, now 18.5°', dot: { off: true }, target: '18.0°' },
      { kind: 'speaker', name: 'Bedroom speaker', summary: 'Paused, 15%', dot: { off: true }, control: 'play' }
    ],
    hall: [
      { kind: 'lamp', name: 'Ceiling light', ...on('50%', LIGHT.neutral) },
      { kind: 'vacuum', name: 'Robot vacuum', summary: 'Cleaning, 62% battery', dot: { tone: 'clean' } },
      { kind: 'lamp', name: 'Coat rack light', ...OFF }
    ],
    living: [
      { kind: 'lamp', name: 'Floor lamp', ...on('60%', LIGHT.warm) },
      { kind: 'lamp', name: 'Dining pendant', ...on('80%', LIGHT.neutral) },
      { kind: 'lamp', name: 'Kitchen spots', ...on('70%', LIGHT.neutral) },
      { kind: 'lamp', name: 'Uplight', summary: 'Unreachable', dot: { off: true }, control: 'switch-off', blocked: true },
      { kind: 'radiator', name: 'Radiator', summary: 'Heating, now 19.5°', dot: { tone: 'heat' }, target: '21.0°' },
      { kind: 'speaker', name: 'Soundbar', summary: 'Playing, 30%, with Kitchen speaker', detail: PLAYING, dot: { tone: 'sound' }, control: 'pause' },
      { kind: 'speaker', name: 'Kitchen speaker', summary: 'Playing, 20%, with Soundbar', detail: PLAYING, dot: { tone: 'sound' }, control: 'pause' }
    ],
    office: [
      { kind: 'lamp', name: 'Desk lamp', ...OFF },
      { kind: 'radiator', name: 'Desk radiator', summary: 'Heating, now 19.0°', dot: { tone: 'heat' }, target: '20.0°' },
      { kind: 'speaker', name: 'Desk speaker', summary: 'Playing, 40%', detail: 'Morning Line, Radio North', dot: { tone: 'sound' }, control: 'pause' }
    ]
  };
  /* A zone: its name and rooms (in the order of ROOMS); builtIn: "Whole home", not stored, never edited.
     scenes: its own, name and the lights of their lamps, in the order made; active: the one applied last (shown
     on the night boards, where the lamps are on). The scenes are the ones of scenes.jsx (SCENES.whole and
     SCENES.zone), light for light, so a scene's swatch is the same on both boards. */
  const ZONES = {
    whole: {
      name: 'Whole home', builtIn: true, rooms: ALL, active: 'Dusk',
      scenes: [
        { name: 'Morning', lights: [LIGHT.neutral, LIGHT.neutral, LIGHT.warm] },
        { name: 'Dusk', lights: [LIGHT.warm, LIGHT.amber, LIGHT.warm] },
        { name: 'Good night', lights: [LIGHT.ember] }
      ]
    },
    living: {
      name: 'Living area', rooms: ['hall', 'living'], active: 'Guests',
      scenes: [
        { name: 'Movie night', lights: [LIGHT.violet, LIGHT.amber] },
        { name: 'Guests', lights: [LIGHT.neutral, LIGHT.warm, LIGHT.amber, LIGHT.violet] },
        { name: 'Tidy up', lights: [LIGHT.neutral] }
      ]
    },
    quiet: { name: 'Quiet side', rooms: ['bathroom', 'bedroom', 'office'], scenes: [] },
    long: { name: 'Living room, hall and office when guests stay over', rooms: ['hall', 'living', 'office'], scenes: [] }
  };
  /* Menu > Zones: "Whole home", then the created zones in the order they were made. */
  const LISTS = { content: ['whole', 'living', 'quiet'], only: ['whole'], long: ['whole', 'long', 'quiet'] };
  /* How many devices (lamp tiles and rows) the pulled-up sheet holds before the list goes on under the edge,
     how many the tablet's panel holds (the last one runs under the panel's edge), and the device the stills of
     the end of a zone start at ("Kitchen spots" and "Uplight" of the living room: one line of tiles). */
  const SHOWN = 7;
  const SHOWN_TABLET = 9;
  const END = { living: 5, whole: 8 };

  /* One entry per state of creating or editing a zone. picked: the rooms in the order tapped. name: what is in
     the field. field: the Field state. button: the state of "Save zone". error, note: what stands in the message
     place instead of the help line. noArea: a room that goes with no area on this board. notice: a snackbar. */
  const DRAFT = ['living', 'office'];
  const PICK = {
    empty: { title: 'New zone', name: '', picked: [], button: 'disabled' },
    one: { title: 'New zone', name: '', picked: ['living'], button: 'disabled' },
    picked: { title: 'New zone', name: 'Daytime', picked: DRAFT },
    typing: { title: 'New zone', name: 'Dayt', picked: DRAFT, field: 'focus', keyboard: true },
    taken: { title: 'New zone', name: 'Quiet side', picked: DRAFT, field: 'error', error: 'Another zone already has this name' },
    shared: { title: 'New zone', name: '', picked: ['bedroom', 'office'], button: 'disabled', note: 'Bedroom and Office share an area, so they go together' },
    noarea: {
      title: 'New zone', name: 'Daytime', picked: DRAFT, noArea: 'bathroom',
      notice: 'Bathroom goes with no area in Home Assistant, so it can\'t be in a zone'
    },
    list: { title: 'New zone', name: 'Daytime', picked: DRAFT, noArea: 'bathroom' },
    saving: { title: 'New zone', name: 'Daytime', picked: DRAFT, button: 'loading' },
    edit: { title: 'Edit zone', name: 'Living area', picked: ['hall', 'living'], button: 'disabled', note: 'No changes yet' }
  };
  const KEYBOARD = { height: '34%', label: 'Keyboard, drawn by the system' };

  const COPY = {
    zones: 'Zones', everyRoom: 'Every room', newZone: 'New zone',
    onlyBody: 'A zone is two or more rooms that go together, with scenes of its own',
    /* One sentence under a row or a field: no period at its end (as in rooms). */
    listOffline: 'Home Assistant isn\'t connected, so zones can\'t be created or changed',
    listLimited: USER.limited + ' is not an administrator in Home Assistant, so zones can\'t be created or changed from the app',
    pickHint: 'Tap its rooms in the house', name: 'Name', help: 'A zone needs a name and two or more rooms', save: 'Save zone',
    takenRoom: 'A room already has this name',   /* the other message of R-9; not on a board */
    rooms: 'Rooms', noAreaRow: 'Goes with no area in Home Assistant, so it can\'t be in a zone',
    leaveTitle: 'Discard this zone?', leaveBody: 'It hasn\'t been saved', discard: 'Discard', keep: 'Keep editing',
    /* Leaving the editing of a zone with changes (R-10); not on a board. */
    leaveEditTitle: 'Discard the changes?', leaveEditBody: 'Living area stays as it was',
    scenes: 'Scenes', edit: 'Edit', add: 'Add scene', noScenes: 'No scenes yet', stale: 'Last known states',
    editZone: 'Edit zone', editLine: 'Name and rooms', deleteZone: 'Delete zone', manage: 'Edit or delete zone',
    zoneOffline: 'Home Assistant isn\'t connected, so the zone can\'t be changed',
    zoneLimited: USER.limited + ' is not an administrator in Home Assistant, so the zone can\'t be changed from the app',
    deleteTitle: 'Delete Living area?', deleteBody: 'Its 3 scenes are deleted with it. The rooms stay',
    deleteBare: 'The rooms stay',   /* a zone without scenes; not on a board */
    failed: 'Couldn\'t switch off Floor lamp'
  };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const gutter = '0 ' + v('space-6');
  const oneLine = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
  const BLANK = ' ';   /* keeps a line that has nothing to say, so nothing under it moves */
  const names = (rooms) => rooms.map((key) => ROOMS[key]).join(', ');
  const at = ([x, y]) => (ISO.origin[0] + x * ISO.east[0] + y * ISO.south[0]).toFixed(1) + ' ' + (ISO.origin[1] + x * ISO.east[1] + y * ISO.south[1]).toFixed(1);
  const outline = (key) => 'M' + PLAN[key].map(at).join('L') + 'Z';
  /* The edge around several rooms together, in metres: the walls between two of them are left out, so rooms
     that touch are one shape. The rooms of the example home are rectangles; the viewer does this on the model. */
  function around(rooms) {
    const sorted = (index) => Array.from(new Set(ALL.flatMap((key) => PLAN[key].map((point) => point[index])))).sort((a, b) => a - b);
    const xs = sorted(0);
    const ys = sorted(1);
    const boxes = rooms.map((key) => PLAN[key]).map((points) => ({
      x0: Math.min(...points.map((p) => p[0])), x1: Math.max(...points.map((p) => p[0])),
      y0: Math.min(...points.map((p) => p[1])), y1: Math.max(...points.map((p) => p[1]))
    }));
    const inside = (i, j) => i >= 0 && j >= 0 && i < xs.length - 1 && j < ys.length - 1
      && boxes.some((b) => xs[i] >= b.x0 && xs[i + 1] <= b.x1 && ys[j] >= b.y0 && ys[j + 1] <= b.y1);
    const edges = [];
    xs.slice(0, -1).forEach((x, i) => ys.slice(0, -1).forEach((y, j) => {
      if (!inside(i, j)) { return; }
      if (!inside(i, j - 1)) { edges.push([[x, y], [xs[i + 1], y]]); }
      if (!inside(i, j + 1)) { edges.push([[x, ys[j + 1]], [xs[i + 1], ys[j + 1]]]); }
      if (!inside(i - 1, j)) { edges.push([[x, y], [x, ys[j + 1]]]); }
      if (!inside(i + 1, j)) { edges.push([[xs[i + 1], y], [xs[i + 1], ys[j + 1]]]); }
    }));
    return edges;
  }

  /* The lights of the zone's lamps that are on, for its tinted head (PanelHead light) and the sheet's top zone:
     at night only, and none while not connected (as lightsOf in rooms.jsx and device-control.jsx). */
  const lightsOf = (rooms, time, stale) => (stale || time !== 'night' ? [] : rooms.reduce((all, key) => all.concat(DEVICES[key]), [])
    .filter((device) => device.control === 'switch-on' && device.dot.color && !device.blocked)
    .map((device) => device.dot.color));

  /* ---- Local compositions ---------------------------------------------------------------------- */
  /* Which rooms a zone is: the plan as the model shows it, the zone's rooms in ink, as one shape. */
  function ZonePlan({ rooms }) {
    const inside = (key) => rooms.indexOf(key) >= 0;
    const line = { stroke: v('outline'), strokeWidth: v('border'), strokeLinejoin: 'round', fill: 'none' };
    return (
      <svg viewBox={ISO.box} aria-hidden="true" style={{ width: v('size-tile'), flex: 'none' }}>
        {ALL.filter((key) => !inside(key)).map((key) => <path key={key} d={outline(key)} vectorEffect="non-scaling-stroke" style={line} />)}
        {ALL.filter(inside).map((key) => <path key={key} d={outline(key)} vectorEffect="non-scaling-stroke" style={{ ...line, stroke: v('text'), fill: v('text') }} />)}
      </svg>
    );
  }

  /* The rooms of a zone as the viewer marks them: a stand-in drawn over the render, in the ink of the ground
     (a zone is no state of the home, so it takes no state colour). stale: with the model. */
  function Marked({ box, rooms, stale }) {
    const edge = around(rooms).map(([from, to]) => 'M' + at(from) + 'L' + at(to)).join('');
    return (
      <div style={{ position: 'absolute', ...box, opacity: stale ? v('opacity-stale') : 1 }}>
        <svg viewBox={'0 0 ' + IMAGE.w + ' ' + IMAGE.h} aria-hidden="true" style={{ width: '100%', height: '100%' }}>
          <path d={rooms.map(outline).join('')} style={{ fill: v('on-canvas-fill'), stroke: 'none' }} />
          <path d={edge} vectorEffect="non-scaling-stroke" style={{ fill: 'none', stroke: v('on-canvas'), strokeWidth: v('border-focus'), strokeLinecap: 'round' }} />
        </svg>
      </div>
    );
  }

  /* ---- Menu > Zones ------------------------------------------------------------------------------- */
  /* state: content | offline | limited. Under the last zone: what a zone is while none was created, or why
     no zone can be created now. */
  function ZoneList({ list = 'content', state = 'content' }) {
    const ids = LISTS[list];
    const why = state === 'offline' ? COPY.listOffline : state === 'limited' ? COPY.listLimited : null;
    return (
      <div>
        {ids.map((id, i) => (
          <Row
            key={id} title={ZONES[id].name} subtitle={ZONES[id].builtIn ? COPY.everyRoom : names(ZONES[id].rooms)}
            divider={i < ids.length - 1 || Boolean(why)}
            trailing={(
              <span style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
                <ZonePlan rooms={ZONES[id].rooms} /><Icon name="chevron" tone="text-tertiary" />
              </span>
            )}
          />
        ))}
        {why ? <div style={{ paddingTop: v('space-2') }}><Reason title={COPY.newZone} body={why} /></div> : null}
        {list === 'only' && !why ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: v('space-4'), padding: v('space-6') }}>
            <Text role="body" tone="text-secondary">{COPY.onlyBody}</Text>
            <Button kind="secondary" size="control-sm">{COPY.newZone}</Button>
          </div>
        ) : null}
      </div>
    );
  }

  /* ---- Create or edit a zone: the panel over the house --------------------------------------------- */
  /* The head names what is made and, under it, the rooms tapped so far. Between the field and the button
     stands one line, always: the help line, an error or a note, so "Save zone" never moves. rooms: the pulled-up sheet and the tablet's panel go on with every room as a choice
     row: the sure way to pick, and the one a screen reader has. */
  function PickPanel({ state, rooms, pulled }) {
    const p = PICK[state];
    /* The help stands only while what it asks for is missing; the line keeps its height when it is empty. */
    const line = p.error || p.note || (p.name && p.picked.length > 1 ? BLANK : COPY.help);
    const hairline = { position: 'absolute', left: v('space-6'), right: v('space-6'), bottom: 0, height: v('border'), background: v('hairline') };
    const body = (
      <div>
        <div style={{ padding: gutter }}>
          <Field label={COPY.name} value={p.name} state={p.field || 'default'} />
          <Text role="caption" tone={p.error ? 'danger' : 'text-secondary'} style={{ ...oneLine, margin: v('space-2') + ' 0 ' + v('space-4') }}>{line}</Text>
          <Button full state={p.button || 'default'}>{COPY.save}</Button>
        </div>
        {rooms ? (
          <div style={{ paddingBottom: v('space-2') }}>
            <SectionTitle>{COPY.rooms}</SectionTitle>
            {ALL.map((key, i) => (key === p.noArea ? (
              <div key={key} style={{ position: 'relative', minHeight: v('size-row'), display: 'flex', alignItems: 'center' }}>
                <Reason title={ROOMS[key]} body={COPY.noAreaRow} />
                {i < ALL.length - 1 ? <div style={hairline} /> : null}
              </div>
            ) : <Row key={key} title={ROOMS[key]} trailing={p.picked.indexOf(key) < 0 ? 'choice' : 'check'} divider={i < ALL.length - 1} />))}
          </div>
        ) : null}
      </div>
    );
    return (
      <div>
        <PanelHead title={p.title} summary={p.picked.length ? names(p.picked) : COPY.pickHint} />
        {pulled ? <Pulled>{body}</Pulled> : body}
      </div>
    );
  }

  /* ---- A zone: the panel over the house ------------------------------------------------------------- */
  /* The zone's own scenes as tiles, a tap applies one; then "Add scene". rest: the phone sheet at rest holds
     the first line of the grid only. active: the scene applied last. */
  /* limited: not an administrator. Scenes are applied, never added or changed (scenes R-33.2): "Add scene" and
     "Edit" are disabled; the reason stands where scenes are listed (sc-list-limited). */
  function Scenes({ zone, active, stale, rest, limited }) {
    const tiles = zone.scenes.map((scene) => (
      <SceneTile key={scene.name} name={scene.name} lights={scene.lights} state={stale ? 'disabled' : scene.name === active ? 'active' : 'default'} />
    )).concat(<ActionTile key="add" icon="plus" label={COPY.add} state={limited ? 'disabled' : 'default'} />);
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingRight: v('space-2') }}>
          <div style={{ flex: 1 }}><SectionTitle>{COPY.scenes}</SectionTitle></div>
          {zone.scenes.length ? <Button kind="quiet" size="control-sm" state={limited ? 'disabled' : 'default'}>{COPY.edit}</Button> : null}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), alignItems: 'center', padding: gutter }}>
          {rest ? tiles.slice(0, 2) : tiles}
          {zone.scenes.length ? null : <Text role="caption" tone="text-secondary" style={{ paddingLeft: v('space-2') }}>{COPY.noScenes}</Text>}
        </div>
      </div>
    );
  }

  /* The devices of the zone's rooms, room by room; a room without devices has no section. count: how many
     rows a still holds; the list then goes on under the edge. skip: the still has scrolled past that many
     rows; a room whose first rows are gone has its name above the edge. */
  function sections(rooms, count, skip) {
    const out = [];
    let left = count === undefined ? Infinity : count;
    let gone = skip || 0;
    rooms.forEach((key) => {
      const start = Math.min(gone, DEVICES[key].length);
      const list = DEVICES[key].slice(start, start + left);
      gone -= start;
      if (list.length) {
        out.push({ key: key, name: start ? null : ROOMS[key], devices: list, more: start + list.length < DEVICES[key].length });
        left -= list.length;
      }
    });
    return out;
  }

  /* part: what a still of the panel shows.
       rest    the phone sheet at rest: the head and the first line of scenes
       pulled  the sheet pulled up: every scene, then the first devices
       all     the tablet's panel: the same, with the devices running under the panel's edge
       end     the pulled-up sheet scrolled to its end: the head stays; under it the last devices (from END)
               and, for a created zone, "Edit zone" and "Delete zone"
     state: content | offline | limited. */
  /* The pulled-up sheet has one height on every board of this file: what stands under the head of
     zn-zone-pulled-night (every scene of "Living area" and SHOWN devices). A shorter still leaves surface
     under its last thing. */
  function Pulled({ children }) {
    const zone = ZONES.living;
    return (
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ opacity: 0 }}>
          <Scenes zone={zone} />
          {sections(zone.rooms, SHOWN).map((section) => (
            <div key={section.key}><SectionTitle>{section.name}</SectionTitle><DeviceList devices={section.devices} more={section.more} lamps="tiles" /></div>
          ))}
        </div>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>{children}</div>
      </div>
    );
  }

  function ZonePanel({ id, time = 'night', part = 'rest', state = 'content' }) {
    const zone = ZONES[id];
    const stale = state === 'offline';
    const why = stale ? COPY.zoneOffline : state === 'limited' ? COPY.zoneLimited : null;
    const devices = (count, skip) => sections(zone.rooms, count, skip).map((section) => (
      <div key={section.key}>
        {section.name ? <SectionTitle>{section.name}</SectionTitle> : null}
        <DeviceList devices={section.devices} stale={stale} more={section.more} lamps="tiles" />
      </div>
    ));
    const upper = (
      <div>
        <Scenes zone={zone} active={time === 'night' ? zone.active : null} stale={stale} rest={part === 'rest'} limited={state === 'limited'} />
        {part === 'rest' ? null : devices(part === 'all' ? SHOWN_TABLET : SHOWN)}
      </div>
    );
    const manage = zone.builtIn ? null : (
      <div style={{ marginTop: v('space-6') }}>
        {why ? <Reason title={COPY.manage} body={why} /> : (
          <div>
            <Row title={COPY.editZone} subtitle={COPY.editLine} trailing="chevron" />
            <Row title={COPY.deleteZone} tone="danger" divider={false} />
          </div>
        )}
      </div>
    );
    return (
      <div>
        <PanelHead title={zone.name} summary={stale ? COPY.stale : zone.builtIn ? COPY.everyRoom : names(zone.rooms)} light={lightsOf(zone.rooms, time, stale)} />
        {part === 'end' ? <Pulled><div style={{ paddingBottom: v('space-2') }}>{devices(undefined, END[id])}{manage}</div></Pulled> : part === 'pulled' ? <Pulled>{upper}</Pulled> : upper}
      </div>
    );
  }

  /* ---- Boards ---------------------------------------------------------------------------------------- */
  const board = (title, covers, time, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = (title, covers, time, render) => board(title, covers, time, TH.SIZE.phone, render);
  const tablet = (title, covers, time, render) => board(title, covers, time, TH.SIZE.tablet, render);
  const page = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.phone, render: render });
  /* A question on top of a house screen: a dialog centred on a scrim. */
  const ask = (dialog) => (
    <div style={whole}>
      <Scrim />
      <div style={{ ...whole, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{dialog}</div>
    </div>
  );

  /* Menu > Zones. The "+" is the page's one action; it steps back when no zone can be created. */
  const list = (extra) => () => {
    const e = extra || {};
    const blocked = e.state === 'offline' || e.state === 'limited';
    return (
      <Page
        title={COPY.zones} tablet={e.tablet} banner={e.state === 'offline' ? 'offline' : null}
        trailing={<IconButton icon="plus" state={blocked ? 'disabled' : 'default'} />}
      >
        <ZoneList list={e.list} state={e.state} />
      </Page>
    );
  };
  TH.board('zones', 'zn-list-content', page('Zones', 'R-1.1, R-1.2, R-1.4, R-16.1', list()));
  TH.board('zones', 'zn-list-only', page('Zones: no zone created yet', 'R-1.3, R-5.1', list({ list: 'only' })));
  TH.board('zones', 'zn-list-offline', page('Zones: not connected', 'R-14.1, R-14.3', list({ state: 'offline' })));
  TH.board('zones', 'zn-list-limited', page('Zones: not an administrator', 'R-18.1, R-18.2', list({ state: 'limited' })));
  TH.board('zones', 'zn-list-long', page('Zones: a long name', 'R-1.1', list({ list: 'long' })));
  TH.board('zones', 'zn-list-content-tablet', { ...page('Zones, tablet', 'R-1.1', list({ tablet: true })), size: TH.SIZE.tablet });

  /* Create or edit a zone: a house screen at home level, so every room can be tapped; back leaves it. The
     assistant's button is away while a zone is made. With the keyboard open the sheet stands on it. */
  const pick = (time, state, extra) => () => {
    const p = PICK[state];
    const e = extra || {};
    return (
      <HouseScreen
        time={time} left="back" mic={false} peek={false} fit={Boolean(p.keyboard)} bottom={p.keyboard ? KEYBOARD.height : null}
        marks={(box) => <Marked box={box} rooms={p.picked} />}
        notice={p.notice ? <Snackbar text={p.notice} over="canvas" /> : null} over={e.over}
      >
        <PickPanel state={state} rooms={e.rooms} pulled={e.rooms} />
      </HouseScreen>
    );
  };
  /* The keyboard is the system's: a plain block in its place, under the screen the app lays out. */
  const typing = (time, state) => () => (
    <div style={whole}>
      {pick(time, state)()}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: KEYBOARD.height, background: v('track'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text role="caption">{KEYBOARD.label}</Text>
      </div>
    </div>
  );
  TH.board('zones', 'zn-pick-empty', phone('New zone: nothing tapped yet', 'R-2.6, R-3.1, R-3.2, R-8.1', 'day', pick('day', 'empty')));
  TH.board('zones', 'zn-pick-one', phone('New zone: one room', 'R-2.1, R-2.3, R-2.5, R-8.1', 'day', pick('day', 'one')));
  TH.board('zones', 'zn-pick-picked-night', phone('New zone: two rooms and a name', 'R-2.1, R-2.2, R-2.4, R-2.5, R-4.1', 'night', pick('night', 'picked')));
  TH.board('zones', 'zn-pick-typing', phone('New zone: typing the name', 'R-3', 'day', typing('day', 'typing')));
  TH.board('zones', 'zn-pick-taken', phone('New zone: the name is already used', 'R-9.1, R-9.2', 'day', pick('day', 'taken')));
  TH.board('zones', 'zn-pick-shared', phone('New zone: two rooms share an area', 'R-17.2, R-17.3', 'day', pick('day', 'shared')));
  TH.board('zones', 'zn-pick-noarea', phone('New zone: a room that goes with no area', 'R-17.1', 'day', pick('day', 'noarea')));
  TH.board('zones', 'zn-pick-list-night', phone('New zone: the rooms as a list', 'R-2.1, R-2.4, R-17.1', 'night', pick('night', 'list', { rooms: true })));
  TH.board('zones', 'zn-pick-saving', phone('New zone: saving', 'R-2.2, R-16.1', 'day', pick('day', 'saving')));
  TH.board('zones', 'zn-pick-leave', phone('New zone: leaving asks first', 'R-10.1, R-10.2', 'day', pick('day', 'picked', {
    over: ask(<Dialog title={COPY.leaveTitle} body={COPY.leaveBody} confirm={COPY.discard} cancel={COPY.keep} danger />)
  })));
  TH.board('zones', 'zn-edit-content-night', phone('Edit zone', 'R-11.1, R-11.2', 'night', pick('night', 'edit')));
  TH.board('zones', 'zn-pick-picked-tablet', tablet('New zone, tablet', 'R-2, R-3, R-8', 'day', () => (
    <HouseScreen tablet time="day" left="back" mic={false} marks={(box) => <Marked box={box} rooms={PICK.picked.picked} />}>
      <PickPanel state="picked" rooms />
    </HouseScreen>
  )));

  /* A zone: a house screen at home level with the zone's rooms marked; back leaves it.
     extra: part, state, notice, over. */
  const zone = (time, id, extra) => () => {
    const e = extra || {};
    const stale = e.state === 'offline';
    return (
      <HouseScreen
        time={time} left="back" stale={stale} peek={!e.part} banner={stale ? 'offline' : null} mic={stale ? 'disabled' : 'idle'}
        light={lightsOf(ZONES[id].rooms, time, stale)}
        marks={(box) => <Marked box={box} rooms={ZONES[id].rooms} stale={stale} />}
        notice={e.notice ? <Snackbar text={e.notice} over="canvas" /> : null} over={e.over}
      >
        <ZonePanel id={id} time={time} part={e.part} state={e.state} />
      </HouseScreen>
    );
  };
  TH.board('zones', 'zn-zone-rest', phone('A zone', 'R-7.1, R-12.3', 'day', zone('day', 'living')));
  TH.board('zones', 'zn-zone-rest-night', phone('A zone, night: a scene applied', 'R-7.1, R-12.3', 'night', zone('night', 'living')));
  TH.board('zones', 'zn-zone-pulled-night', phone('A zone: scenes and devices', 'R-7.1, R-12.1, R-12.2', 'night', zone('night', 'living', { part: 'pulled' })));
  TH.board('zones', 'zn-zone-end-night', phone('A zone: the end, edit and delete', 'R-6.1, R-11, R-12.1', 'night', zone('night', 'living', { part: 'end' })));
  TH.board('zones', 'zn-zone-noscenes', phone('A zone without scenes', 'R-7.2', 'day', zone('day', 'quiet')));
  TH.board('zones', 'zn-zone-whole', phone('Whole home', 'R-5.1, R-5.2', 'day', zone('day', 'whole')));
  TH.board('zones', 'zn-zone-wholeend-night', phone('Whole home: the end, nothing to edit or delete', 'R-5.3, R-5.4', 'night', zone('night', 'whole', { part: 'end' })));
  TH.board('zones', 'zn-zone-offline-night', phone('A zone: not connected', 'R-14.3', 'night', zone('night', 'living', { part: 'pulled', state: 'offline' })));
  TH.board('zones', 'zn-zone-offlineend-night', phone('A zone: not connected, the end', 'R-14.2, R-14.4', 'night', zone('night', 'living', { part: 'end', state: 'offline' })));
  TH.board('zones', 'zn-zone-limited-night', phone('A zone: not an administrator', 'R-18.3', 'night', zone('night', 'living', { part: 'end', state: 'limited' })));
  TH.board('zones', 'zn-zone-failed-night', phone('A zone: a command failed', 'R-12.2', 'night', zone('night', 'living', { part: 'pulled', notice: COPY.failed })));
  TH.board('zones', 'zn-zone-delete-night', phone('A zone: delete asks first', 'R-6.3, R-6.4', 'night', zone('night', 'living', {
    part: 'end', over: ask(<Dialog title={COPY.deleteTitle} body={COPY.deleteBody} confirm={COPY.deleteZone} danger />)
  })));
  TH.board('zones', 'zn-zone-pulled-night-tablet', tablet('A zone, tablet', 'R-7.1, R-12', 'night', () => (
    <HouseScreen tablet time="night" left="back" light={lightsOf(ZONES.living.rooms, 'night')} marks={(box) => <Marked box={box} rooms={ZONES.living.rooms} />}>
      <ZonePanel id="living" part="all" />
    </HouseScreen>
  )));
})();
