/*
 * twinhaus feature boards: house-view. Section "house-view", prefix hv.
 * Spec: 02-house-view-spec.md. Brief: house-view-brief.md.
 * Uses the shared components of window.TH: the frame is HouseScreen, the device rows and the
 * lamp's panel are DeviceList and LampPanel. Local compositions (spec section 9): Plan (the
 * loading drawing), Weather, HomePanel with Place (a room or a zone in the home panel), ZonePanel,
 * Highlight, RoomPanel. The actions, the devices and a zone's content are sample content:
 * device-control, quick-actions, weather, scenes and zones draw their own boards.
 *
 * Boards (requirement ids)
 *   hv-home-rest               home level, default view (R-1.1, R-1.2, R-5.3, R-11.4, R-12.1, R-13.1)
 *   hv-home-rest-night         the same over the night house
 *   hv-home-pulled             the home panel pulled up: zones, then rooms A to Z, no lamp on (R-11.4, R-15.1, R-16.1, R-17.1, R-19.1, R-19.4, R-20)
 *   hv-home-pulled-night       the same with lamps on: entries on their light, a switch per room (R-15.1, R-15.2, R-16.1, R-19.2, R-19.3, R-20)
 *   hv-home-nozones-night      no zone made: the rooms only (R-15.3, R-16.1, R-20.3)
 *   hv-home-offline-night      the home panel while not connected: grey entries, switches disabled (R-15.1, R-16.1, ha-connection R-11)
 *   hv-home-rest-tablet        the panel beside the model, with the zones and the rooms (R-11.3, R-15.1, R-16.1, R-19.1, R-19.4, R-20)
 *   hv-home-rest-night-tablet  the same over the night house, lamps on (R-11.3, R-19.2, R-19.3)
 *   hv-home-zoomed             zoomed in at home level: the reset-camera button appears (R-6.1, R-6.4, R-7.1, R-7.2, R-7.3)
 *   hv-home-micoff             the assistant is off: no microphone button (R-12.4)
 *   hv-zone-rest               a zone open in the home panel: its scenes, its rooms set apart in the model (R-18.1, R-18.3 to R-18.6)
 *   hv-zone-rest-night         the same over the night house, the head tinted (R-18.1, R-18.3, R-18.4)
 *   hv-zone-pulled-night       the devices of the zone's rooms (R-18.1, R-18.2)
 *   hv-zone-rest-night-tablet  a zone open on a tablet (R-18.1 to R-18.4, R-11.3)
 *   hv-room-rest               room level, sheet at rest (R-2.1, R-2.2, R-4.2, R-5.2, R-11.1, R-12.2, R-13.2)
 *   hv-room-rest-night         the same over the night house
 *   hv-room-pulled             the sheet pulled up (R-11.2)
 *   hv-room-rest-tablet        room level on a tablet in landscape (R-11.3)
 *   hv-room-rest-night-tablet  the same over the night house
 *   hv-room-portrait-tablet    tablet in portrait: the phone layout (R-10.2, R-10.3, R-11)
 *   hv-room-landscape          phone in landscape: the panel beside the model (R-10.1, R-10.3)
 *   hv-device-rest             device level, close-up (R-3.1, R-3.2, R-3.3, R-4.1, R-5.1, R-12.3, R-13.3, R-14)
 *   hv-device-rest-night       the same over the night house
 *   hv-device-rest-tablet      device level on a tablet (R-11.3)
 *   hv-loading-outline         loading, frame 1: the outer wall is being drawn (R-8.1)
 *   hv-loading-plan            loading, frame 2: the plan is drawn, the rooms take turns (R-8.1, R-8.3)
 *   hv-loading-plan-night      the same on the night ground
 *   hv-loading-plan-tablet     the same on a tablet
 *   hv-loading-reveal          loading, frame 3: the model takes the place of the plan (R-8.2)
 *   hv-error-shown             the 3D house can't be shown (R-9.1, R-9.2, R-9.3, R-9.4)
 *   hv-error-shown-night       the same on the night ground
 *   hv-error-shown-tablet      the same on a tablet
 *   hv-menu-open-tablet        the menu on a tablet: a panel over a scrim (R-13.1)
 */
(function () {
  const v = TH.v;
  const {
    Icon, Text, IconButton, Switch, LightBands, SectionTitle, ActionTile, SceneTile, Snackbar, StatusBar, House, CanvasText, PanelHead, Scrim, Menu,
    HouseScreen, DeviceList, LampPanel
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------- */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B' };
  const WEATHER = { temperature: '7°', conditions: 'Light rain', detail: 'Sunset at 16:24' };
  const HOME = { title: 'Home', day: 'Lights off, heating off', night: '3 lights on, heating in 4 rooms', stale: 'Last known states' };
  const ACTIONS = [
    { icon: 'lamp', label: 'All lights off' },
    { icon: 'radiator', label: 'Radiators to low' },
    { icon: 'speaker', label: 'Pause speakers' },
    { icon: 'vacuum', label: 'Vacuum to dock' }
  ];
  /* The rooms of the model, A to Z (R-20.3). lights: the light of its lamps that are on at night, in the
     order of the lamps; by day no lamp is on. */
  const ROOMS = [
    { key: 'bathroom', name: 'Bathroom', lights: [] },
    { key: 'bedroom', name: 'Bedroom', lights: [LIGHT.amber] },
    { key: 'hall', name: 'Hall', lights: [] },
    { key: 'living', name: 'Living room', lights: [LIGHT.warm, LIGHT.neutral] },
    { key: 'office', name: 'Office', lights: [] }
  ];
  /* The zones the user made, in the order they were made (R-20.2). "Whole home" is not one of them (R-15.3).
     scenes: name and the lights of its lamps; active: the scene applied last (at night). */
  const ZONES = [
    {
      name: 'Day rooms', rooms: ['living', 'office'], line: 'Living room, Office', active: 'Evening',
      /* "Evening" is applied at night: the zone's lamps that are on show the lights it sets */
      scenes: [{ name: 'Evening', lights: [LIGHT.warm, LIGHT.neutral] }, { name: 'All bright', lights: [LIGHT.neutral] }]
    },
    { name: 'Night rooms', rooms: ['bedroom', 'bathroom'], line: 'Bedroom, Bathroom', scenes: [] }
  ];
  const COPY_HOME = { zones: 'Zones', rooms: 'Rooms' };
  const ROOM = { name: 'Living room', day: 'Lights off, 21.0°', night: '2 lights on, 19.5°, 2 speakers playing' };
  /* One device of the open room. day, night: summary, dot, control (switch-on | switch-off | play | pause | a target). */
  const DEVICES = [
    {
      kind: 'lamp', name: 'Floor lamp',
      day: { summary: 'Off', dot: { off: true }, control: 'switch-off' },
      night: { summary: 'On, 60%', level: '60%', dot: { color: LIGHT.warm }, control: 'switch-on' }
    },
    {
      kind: 'lamp', name: 'Dining pendant',
      day: { summary: 'Off', dot: { off: true }, control: 'switch-off' },
      night: { summary: 'On, 80%', level: '80%', dot: { color: LIGHT.neutral }, control: 'switch-on' }
    },
    {
      kind: 'lamp', name: 'Uplight',
      day: { summary: 'Off', dot: { off: true }, control: 'switch-off' },
      night: { summary: 'Off', dot: { off: true }, control: 'switch-off' }
    },
    {
      kind: 'lamp', name: 'Kitchen spots',
      day: { summary: 'Off', dot: { off: true }, control: 'switch-off' },
      night: { summary: 'Off', dot: { off: true }, control: 'switch-off' }
    },
    {
      kind: 'radiator', name: 'Radiator',
      day: { summary: 'Idle, now 21.0°', dot: { off: true }, target: '21.0°' },
      night: { summary: 'Heating, now 19.5°', dot: { tone: 'heat' }, target: '21.0°' }
    },
    {
      kind: 'speaker', name: 'Soundbar',
      day: { summary: 'Paused, 30%', dot: { off: true }, control: 'play' },
      night: { summary: 'Playing, 30%', dot: { tone: 'sound' }, control: 'pause' }
    },
    {
      kind: 'speaker', name: 'Kitchen speaker',
      day: { summary: 'Paused, 20%', dot: { off: true }, control: 'play' },
      night: { summary: 'Playing, 20%', dot: { tone: 'sound' }, control: 'pause' }
    }
  ];
  const AT_REST = 2;   /* devices the room's sheet holds at rest: one row of lamp tiles, a whole block */
  /* The devices of the zone that is open: its rooms in the order of the home panel. */
  const ZONE_DEVICES = [
    { room: 'Living room', count: 6 },   /* the first six of DEVICES */
    {
      room: 'Office', devices: [
        { kind: 'lamp', name: 'Desk lamp', day: { summary: 'Off', dot: { off: true }, control: 'switch-off' }, night: { summary: 'Off', dot: { off: true }, control: 'switch-off' } },
        {
          kind: 'speaker', name: 'Office speaker',
          day: { summary: 'Paused, 25%', dot: { off: true }, control: 'play' },
          night: { summary: 'Playing, 25%', dot: { tone: 'sound' }, control: 'pause' }
        }
      ]
    }
  ];
  const LAMP = { name: DEVICES[0].name, room: ROOM.name, color: LIGHT.warm, level: 0.6, levelText: '60%' };
  const MENU = ['Home', 'Rooms', 'Zones', 'Heating', 'Speakers', 'Vacuum', 'Automations', 'Chat'];
  const MENU_FOOTER = ['Settings'];
  const COPY = { error: 'The 3D house couldn\'t be shown on this device', retry: 'Try again' };

  /* The camera of a board: which point of the example home's render (0..1 of its width and height)
     stands in the middle of the free area, and how much closer than the home framing. Stand-ins
     for the viewer's own room and device cameras, not design values (spec section 10). */
  const VIEW = {
    room: { x: 0.33, y: 0.68, zoom: 1.9 },
    device: { x: 0.43, y: 0.79, zoom: 2.8 },
    zoomed: { x: 0.62, y: 0.4, zoom: 1.7 }
  };

  /* The plan of the example home, in metres between wall centres (docs/images/test-house-floor-plan.png),
     and where a metre lands in the render (1280 x 960, orthographic). The app projects the room
     polygons of manifest.json with the manifest's camera instead. Geometry, not design values. */
  const IMAGE = { w: 1280, h: 960 };
  const ISO = { origin: [68, 618], east: [60, -34.2], south: [60, 34.2] };
  const PLAN = {
    /* starts at the front door and goes once round the house */
    outer: [[6.9, 8], [11, 8], [11, 0], [0, 0], [0, 8], [5.9, 8]],
    /* inner walls in the order they are drawn; a door is a gap */
    inner: [
      [[5.6, 0], [5.6, 4.6]], [[5.6, 6], [5.6, 8]],
      [[5.6, 2.8], [6.1, 2.8]], [[6.95, 2.8], [11, 2.8]],
      [[7.2, 2.8], [7.2, 3.4]], [[7.2, 4.2], [7.2, 6.3]], [[7.2, 7.15], [7.2, 8]],
      [[7.2, 5], [11, 5]]
    ],
    /* the rooms in the order they take their turn while the app waits */
    rooms: {
      living: [[0, 0], [5.6, 0], [5.6, 8], [0, 8]],
      hall: [[5.6, 2.8], [7.2, 2.8], [7.2, 8], [5.6, 8]],
      bedroom: [[5.6, 0], [11, 0], [11, 2.8], [5.6, 2.8]],
      bathroom: [[7.2, 2.8], [11, 2.8], [11, 5], [7.2, 5]],
      office: [[7.2, 5], [11, 5], [11, 8], [7.2, 8]]
    }
  };
  /* The frames the boards show. drawn: part of the outer wall (0..1). inner: inner walls drawn. */
  const FRAME = {
    outline: { drawn: 0.62, inner: 0 },
    plan: { drawn: 1, inner: PLAN.inner.length, lit: 'bedroom' },
    /* the middle of the cross-fade: the lines half gone, the model half there (model: its opacity on this still, raw) */
    reveal: { drawn: 1, inner: PLAN.inner.length, quiet: true, model: 0.5 },
    error: { drawn: 1, inner: PLAN.inner.length, quiet: true }
  };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const turned = (size) => ({ w: size.h, h: size.w });

  /* ---- The plan: what the loading animation draws -------------------------------------------- */
  const px = ([x, y]) => [
    ISO.origin[0] + x * ISO.east[0] + y * ISO.south[0],
    ISO.origin[1] + x * ISO.east[1] + y * ISO.south[1]
  ];
  const path = (points) => points.map((p, i) => (i ? 'L' : 'M') + px(p).map((n) => n.toFixed(1)).join(' ')).join('');
  /* The first part of a line, by length: a still frame of a line that is being drawn. */
  function firstPart(points, part) {
    const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    let left = lengths.reduce((sum, n) => sum + n, 0) * part;
    const out = [points[0]];
    lengths.forEach((length, i) => {
      if (left <= 0) { return; }
      const t = Math.min(1, left / length);
      out.push([points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t]);
      left -= length;
    });
    return out;
  }

  /* frame: one of FRAME. The lines are ink on the ground, in the weight of the icon set. */
  function Plan({ box, frame }) {
    const line = { fill: 'none', strokeWidth: v('icon-stroke'), strokeLinecap: 'round', strokeLinejoin: 'round' };
    return (
      <div style={{ position: 'absolute', ...box }}>
        <svg viewBox={'0 0 ' + IMAGE.w + ' ' + IMAGE.h} aria-hidden="true" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
          {frame.lit ? <path d={path(PLAN.rooms[frame.lit]) + 'Z'} style={{ fill: v('on-canvas-fill'), stroke: 'none' }} /> : null}
          {PLAN.inner.slice(0, frame.inner).map((wall, i) => (
            <path key={i} d={path(wall)} vectorEffect="non-scaling-stroke" style={{ ...line, stroke: v('on-canvas-secondary') }} />
          ))}
          <path
            d={path(firstPart(PLAN.outer, frame.drawn))} vectorEffect="non-scaling-stroke"
            style={{ ...line, stroke: v(frame.quiet ? 'on-canvas-secondary' : 'on-canvas') }}
          />
        </svg>
      </div>
    );
  }

  /* ---- What stands on the ground and in the panels (sample content) --------------------------- */
  function Weather() {
    return (
      <div style={{ position: 'absolute', left: v('space-6'), top: 'calc(' + underControls + ' + ' + v('space-4') + ')' }}>
        <CanvasText role="display">{WEATHER.temperature}</CanvasText>
        <CanvasText role="label" style={{ marginTop: v('space-2') }}>{WEATHER.conditions}</CanvasText>
        <CanvasText role="caption" secondary>{WEATHER.detail}</CanvasText>
      </div>
    );
  }

  const grid = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') };
  const lightsOf = (keys, time) => (time === 'night' ? ROOMS.filter((room) => keys.indexOf(room.key) >= 0).reduce((all, room) => all.concat(room.lights), []) : []);
  const close = (lights) => <IconButton icon="close" kind="fill" over={lights.length ? 'light' : null} />;

  /* An entry of the home panel: a room or a zone by its name, on the light of its lamps that are on; no lamp
     on: a grey tile. lamps: the entry is a room and ends in the one switch for all its lamps. No icon, no
     brightness (R-19.4). A tap outside the switch opens the room, or the zone in the panel. */
  /* The name stands on the first light (LightBands); the other lights share the rest of the tile. A zone ends
     in the chevron: it opens, where an action tile acts. state: default | pressed | stale (not connected:
     grey, the switch disabled; no last known light is shown as light). */
  function Place({ name, lights, lamps, state = 'default' }) {
    const stale = state === 'stale';
    const tint = stale ? null : TH.light(lights);
    const label = <Text role="label" tone={tint ? 'on-light' : 'text'} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</Text>;
    return (
      <div style={{
        height: v('size-tile'), borderRadius: v('radius-sm'), display: 'flex', alignItems: 'center', gap: v('space-3'), position: 'relative', overflow: 'hidden',
        padding: '0 ' + v('space-3') + ' 0 ' + v('space-4'), background: v(state === 'pressed' ? 'fill-pressed' : 'fill'),
        boxShadow: tint ? 'inset 0 0 0 ' + v('border') + ' ' + v('hairline') : 'none'
      }}>
        {tint ? <LightBands lights={lights} style={{ top: 0 }} lead={<div style={{ visibility: 'hidden', padding: '0 ' + v('space-4') }}>{label}</div>} /> : null}
        <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>{label}</div>
        <span style={{ position: 'relative', display: 'flex' }}>
          {lamps ? <Switch on={Boolean(TH.light(lights))} over={tint ? 'light' : null} state={stale ? 'disabled' : 'default'} /> : <Icon name="chevron" tone={tint ? 'on-light' : 'text-tertiary'} />}
        </span>
      </div>
    );
  }

  /* places: the zones and the rooms under the actions (the sheet pulled up, the tablet's panel).
     zones: the zones the user made; none: the rooms only (R-15.3). */
  function HomePanel({ time, places, zones = ZONES, stale }) {
    const look = stale ? 'stale' : 'default';
    return (
      <div style={{ paddingBottom: places ? v('space-4') : 0 }}>
        <PanelHead title={HOME.title} summary={stale ? HOME.stale : HOME[time]} />
        <div style={grid}>
          {ACTIONS.map((action) => <ActionTile key={action.label} icon={action.icon} label={action.label} state={stale ? 'disabled' : 'default'} />)}
        </div>
        {places && zones.length ? <SectionTitle>{COPY_HOME.zones}</SectionTitle> : null}
        {places && zones.length ? (
          <div style={grid}>{zones.map((zone) => <Place key={zone.name} name={zone.name} lights={lightsOf(zone.rooms, time)} state={look} />)}</div>
        ) : null}
        {places ? <SectionTitle>{COPY_HOME.rooms}</SectionTitle> : null}
        {places ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
            {ROOMS.map((room) => <Place key={room.key} name={room.name} lights={lightsOf([room.key], time)} lamps state={look} />)}
          </div>
        ) : null}
      </div>
    );
  }

  /* A zone open in the home panel (R-18): its scenes as tiles to apply, then the devices of its rooms, room
     by room. The close button leaves the zone: the home panel is back. rest: the phone sheet at rest holds
     the head and the scenes. Sample content: zones draws its own boards. */
  function ZonePanel({ time, rest }) {
    const zone = ZONES[0];
    const lights = lightsOf(zone.rooms, time);
    const state = (device) => ({ kind: device.kind, name: device.name, ...device[time] });
    return (
      <div style={{ paddingBottom: rest ? 0 : v('space-4') }}>
        <PanelHead title={zone.name} summary={zone.line} light={lights} trailing={close(lights)} />
        <div style={grid}>
          {zone.scenes.map((scene) => (
            <SceneTile key={scene.name} name={scene.name} lights={scene.lights} state={time === 'night' && scene.name === zone.active ? 'active' : 'default'} />
          ))}
        </div>
        {rest ? null : ZONE_DEVICES.map((group) => (
          <div key={group.room}>
            <SectionTitle>{group.room}</SectionTitle>
            <DeviceList devices={(group.devices || DEVICES.slice(0, group.count)).map(state)} lamps="tiles" />
          </div>
        ))}
      </div>
    );
  }

  /* The rooms of the open zone as the viewer sets them apart (R-18.3): a stand-in drawn over the render. */
  function Highlight({ box, rooms }) {
    return (
      <div style={{ position: 'absolute', ...box }}>
        <svg viewBox={'0 0 ' + IMAGE.w + ' ' + IMAGE.h} aria-hidden="true" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
          {rooms.map((key) => (
            <path
              key={key} d={path(PLAN.rooms[key]) + 'Z'} vectorEffect="non-scaling-stroke"
              style={{ fill: v('on-canvas-fill'), stroke: v('on-canvas'), strokeWidth: v('border-focus'), strokeLinejoin: 'round' }}
            />
          ))}
        </svg>
      </div>
    );
  }

  /* The close button leaves the level: the room panel closes to home, the device panel to its room.
     count: how many devices the panel holds (the phone sheet at rest: the first row of lamp tiles). */
  function RoomPanel({ time, count = DEVICES.length }) {
    const shown = DEVICES.slice(0, count).map((device) => ({ kind: device.kind, name: device.name, ...device[time] }));
    const lights = lightsOf(['living'], time);
    return (
      <div>
        <PanelHead title={ROOM.name} summary={ROOM[time]} light={lights} trailing={close(lights)} />
        <DeviceList devices={shown} lamps="tiles" />
      </div>
    );
  }

  /* ---- Boards ------------------------------------------------------------------------------------ */
  /* The frame is the shared HouseScreen: the weather stands on the ground at home level only; the plan
     stands in the model's place while loading and when the 3D house can't be shown. */
  const weather = <Weather />;
  const error = <Snackbar text={COPY.error} action={COPY.retry} over="canvas" />;
  const plan = (frame) => (box) => <Plan box={box} frame={frame} />;
  const board = (title, covers, time, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = (title, covers, time, render) => board(title, covers, time, TH.SIZE.phone, render);
  const tablet = (title, covers, time, render) => board(title, covers, time, TH.SIZE.tablet, render);

  /* ---- Boards: home level ---------------------------------------------------------------------- */
  /* pulled: the sheet pulled up to the zones and the rooms. zones: the zones the user made. */
  const homePhone = (time, extra) => () => (
    <HouseScreen
      time={time} view={extra && extra.view} onCanvas={extra && (extra.view || extra.pulled) ? null : weather} reset={extra && extra.reset}
      mic={extra && extra.micOff ? false : 'idle'} peek={!(extra && extra.pulled)}
    >
      <HomePanel time={time} places={Boolean(extra && extra.pulled)} zones={extra && extra.zones} />
    </HouseScreen>
  );
  const homeTablet = (extra, time = 'day') => () => <HouseScreen tablet time={time} onCanvas={weather} {...extra}><HomePanel time={time} places /></HouseScreen>;
  TH.board('house-view', 'hv-home-rest', phone('Home level', 'R-1.1, R-1.2, R-5.3, R-11.4, R-12.1, R-13.1', 'day', homePhone('day')));
  TH.board('house-view', 'hv-home-rest-night', phone('Home level, night', 'R-1.1, R-1.2, R-12.1, R-13.1', 'night', homePhone('night')));
  TH.board('house-view', 'hv-home-pulled', phone('Home panel pulled up: zones and rooms', 'R-11.4, R-15.1, R-16.1, R-17.1, R-19.1, R-19.4, R-20', 'day', homePhone('day', { pulled: true })));
  TH.board('house-view', 'hv-home-pulled-night', phone('Home panel pulled up, lamps on', 'R-15.1, R-15.2, R-16.1, R-19.2, R-19.3, R-20', 'night', homePhone('night', { pulled: true })));
  TH.board('house-view', 'hv-home-nozones-night', phone('Home panel, no zone made: the rooms only', 'R-15.3, R-16.1, R-20.3', 'night', homePhone('night', { pulled: true, zones: [] })));
  TH.board('house-view', 'hv-home-offline-night', phone('Home panel, not connected', 'R-15.1, R-16.1, ha-connection R-11', 'night', () => (
    <HouseScreen time="night" stale banner="offline" mic="disabled" peek={false}><HomePanel time="night" places stale /></HouseScreen>
  )));
  TH.board('house-view', 'hv-home-rest-tablet', tablet('Home level, tablet', 'R-1.1, R-11.3, R-15.1, R-16.1, R-19.1, R-19.4, R-20', 'day', homeTablet()));
  TH.board('house-view', 'hv-home-rest-night-tablet', tablet('Home level, tablet, night', 'R-11.3, R-15.1, R-16.1, R-19.2, R-19.3, R-20', 'night', homeTablet(null, 'night')));
  TH.board('house-view', 'hv-home-zoomed', phone('Home level, zoomed in: reset camera', 'R-6.1, R-6.4, R-7.1, R-7.2, R-7.3', 'day', homePhone('day', { view: VIEW.zoomed, reset: true })));
  TH.board('house-view', 'hv-home-micoff', phone('Home level, assistant off', 'R-12.4', 'night', homePhone('night', { micOff: true })));

  /* ---- Boards: a zone open in the home panel ----------------------------------------------------- */
  /* The camera stays at home level; the zone's rooms are set apart in the model (a stand-in for the viewer). */
  const zoneMarks = (box) => <Highlight box={box} rooms={ZONES[0].rooms} />;
  const zoneLights = (time) => lightsOf(ZONES[0].rooms, time);
  const zonePhone = (time, pulled) => () => (
    <HouseScreen time={time} marks={zoneMarks} onCanvas={pulled ? null : weather} peek={!pulled} light={zoneLights(time)}><ZonePanel time={time} rest={!pulled} /></HouseScreen>
  );
  TH.board('house-view', 'hv-zone-rest', phone('A zone open in the home panel', 'R-18.1, R-18.3, R-18.4, R-18.5, R-18.6', 'day', zonePhone('day')));
  TH.board('house-view', 'hv-zone-rest-night', phone('A zone open, night', 'R-18.1, R-18.3, R-18.4', 'night', zonePhone('night')));
  TH.board('house-view', 'hv-zone-pulled-night', phone('A zone open, the devices of its rooms', 'R-18.1, R-18.2', 'night', zonePhone('night', true)));
  TH.board('house-view', 'hv-zone-rest-night-tablet', tablet('A zone open, tablet', 'R-18.1 to R-18.4, R-11.3', 'night', () => (
    <HouseScreen tablet time="night" marks={zoneMarks} onCanvas={weather} light={zoneLights('night')}><ZonePanel time="night" /></HouseScreen>
  )));

  /* ---- Boards: room level ---------------------------------------------------------------------- */
  const roomPhone = (time, extra) => () => (
    <HouseScreen time={time} view={VIEW.room} light={lightsOf(['living'], time)} {...extra}>
      <RoomPanel time={time} count={extra && extra.peek === false ? undefined : AT_REST} />
    </HouseScreen>
  );
  const roomTablet = (time) => () => (
    <HouseScreen tablet time={time} view={VIEW.room} light={lightsOf(['living'], time)}><RoomPanel time={time} /></HouseScreen>
  );
  TH.board('house-view', 'hv-room-rest', phone('Room level', 'R-2.1, R-2.2, R-4.2, R-5.2, R-11.1, R-12.2, R-13.2', 'day', roomPhone('day')));
  TH.board('house-view', 'hv-room-rest-night', phone('Room level, night', 'R-2.1, R-11.1, R-12.2, R-13.2', 'night', roomPhone('night')));
  TH.board('house-view', 'hv-room-pulled', phone('Room level, sheet pulled up', 'R-11.2', 'night', roomPhone('night', { peek: false })));
  TH.board('house-view', 'hv-room-rest-tablet', tablet('Room level, tablet', 'R-2.1, R-11.3', 'day', roomTablet('day')));
  TH.board('house-view', 'hv-room-rest-night-tablet', tablet('Room level, tablet, night', 'R-2.1, R-11.3', 'night', roomTablet('night')));
  /* Tablet in portrait: the phone layout, the sheet content-max wide and centred, the mic on its edge. */
  TH.board('house-view', 'hv-room-portrait-tablet', board('Room level, tablet in portrait', 'R-10.2, R-10.3, R-11', 'day', turned(TH.SIZE.tablet), roomPhone('day', { narrow: true })));
  TH.board('house-view', 'hv-room-landscape', board('Room level, phone in landscape', 'R-10.1, R-10.3', 'night', turned(TH.SIZE.phone), roomTablet('night')));

  /* ---- Boards: device level -------------------------------------------------------------------- */
  const devicePanel = (time) => <LampPanel lamp={LAMP} on={time === 'night'} more={false} />;
  const devicePhone = (time) => () => <HouseScreen time={time} view={VIEW.device}>{devicePanel(time)}</HouseScreen>;
  TH.board('house-view', 'hv-device-rest', phone('Device level', 'R-3.1, R-3.2, R-3.3, R-4.1, R-5.1, R-12.3, R-13.3, R-14', 'day', devicePhone('day')));
  TH.board('house-view', 'hv-device-rest-night', phone('Device level, night', 'R-3.1, R-3.3, R-12.3, R-13.3', 'night', devicePhone('night')));
  TH.board('house-view', 'hv-device-rest-tablet', tablet('Device level, tablet', 'R-3.3, R-11.3', 'night', () => (
    <HouseScreen tablet time="night" view={VIEW.device} fit>{devicePanel('night')}</HouseScreen>
  )));

  /* ---- Boards: the loading animation, as still frames (spec section 6 has the motion) ------------- */
  const loadingPhone = (time, frame) => () => (
    <HouseScreen
      time={time} onCanvas={weather}
      ground={(box) => (
        <div style={whole}>
          {frame === FRAME.reveal ? <House time={time} box={box} opacity={frame.model} /> : null}
          <Plan box={box} frame={frame} />
        </div>
      )}
    >
      <HomePanel time={time} />
    </HouseScreen>
  );
  TH.board('house-view', 'hv-loading-outline', phone('Loading 1: the outer wall is drawn', 'R-8.1', 'day', loadingPhone('day', FRAME.outline)));
  TH.board('house-view', 'hv-loading-plan', phone('Loading 2: the plan waits, room by room', 'R-8.1, R-8.3', 'day', loadingPhone('day', FRAME.plan)));
  TH.board('house-view', 'hv-loading-plan-night', phone('Loading 2, night', 'R-8.1, R-8.3', 'night', loadingPhone('night', FRAME.plan)));
  TH.board('house-view', 'hv-loading-plan-tablet', tablet('Loading 2, tablet', 'R-8.1', 'day', homeTablet({ ground: plan(FRAME.plan) })));
  TH.board('house-view', 'hv-loading-reveal', phone('Loading 3: the model takes the place of the plan', 'R-8.2', 'day', loadingPhone('day', FRAME.reveal)));

  /* ---- Boards: the 3D house can't be shown ----------------------------------------------------- */
  const errorPhone = (time) => () => (
    <HouseScreen time={time} ground={plan(FRAME.error)} onCanvas={weather} notice={error}><HomePanel time={time} /></HouseScreen>
  );
  TH.board('house-view', 'hv-error-shown', phone('The 3D house can\'t be shown', 'R-9.1, R-9.2, R-9.3, R-9.4', 'day', errorPhone('day')));
  TH.board('house-view', 'hv-error-shown-night', phone('The 3D house can\'t be shown, night', 'R-9.1, R-9.3', 'night', errorPhone('night')));
  TH.board('house-view', 'hv-error-shown-tablet', tablet('The 3D house can\'t be shown, tablet', 'R-9.1, R-9.3', 'day', homeTablet({ ground: plan(FRAME.error), notice: error })));

  /* ---- Board: the menu on a tablet --------------------------------------------------------------- */
  TH.board('house-view', 'hv-menu-open-tablet', tablet('Menu, tablet', 'R-13.1', 'day', homeTablet({
    over: <div style={whole}><Scrim /><Menu entries={MENU} footer={MENU_FOOTER} current="Home" /><StatusBar over="page" /></div>
  })));
})();
