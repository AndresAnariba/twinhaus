/*
 * twinhaus feature boards: device-control. Section "device-control", prefix dc.
 * Spec: 05-device-control-spec.md. Brief: device-control-brief.md.
 * Uses the shared components of window.TH: the frame of a house screen (HouseScreen), the device rows
 * (DeviceList) and the device panels (LampPanel, RadiatorPanel, SpeakerPanel, VacuumPanel) are shared.
 * Local compositions (spec section 9): RoomPanel, PickPanel, Picked.
 *
 * Boards (requirement ids)
 *   dc-room-rest                  room panel at rest, everything off: grey lamp tiles, a plain head (R-1.1, R-2.2, R-19.1, R-23.3, R-24.2)
 *   dc-room-rest-night            the same over the night house, lamps on: tiles in their light, the head tinted (R-1.1, R-2.1, R-23.4, R-24.1, R-25)
 *   dc-room-pulled-night          every device of the room (R-1.1, R-1.2, R-2.1, R-2.2, R-3.1, R-3.3, R-4.1 to R-4.4, R-20.1, R-23.3 to R-23.5, R-25)
 *   dc-room-colour-night          lamps with a colour (R-23.1, R-23.2, R-24.1)
 *   dc-room-colour-night-b        variant for the owner's choice: the lights in the panel's top zone only, the words on surface (R-23.1, R-24.1)
 *   dc-room-on                  lamps on in the light theme over the day house: a white lamp's tile beside a lamp that is off (R-2.1, R-2.2, R-23.4, R-24.1)
 *   dc-room-rest-tablet           the panel beside the model (R-1.1, R-1.2)
 *   dc-room-rest-night-tablet     the same over the night house (R-1 to R-4, R-20.1)
 *   dc-room-fahrenheit-night      temperatures in the other unit (R-3.2)
 *   dc-room-hall-night            a room with the robot vacuum (R-5.1, R-5.2, R-1.2)
 *   dc-room-empty                 a room without devices (R-1.3)
 *   dc-room-offline-night         not connected: last known states (ha-connection R-11)
 *   dc-lamp-rest                  lamp, off (R-6.1, R-7.1, R-19.1)
 *   dc-lamp-rest-night            lamp, on: switch and brightness at rest (R-7.2, R-7.3, R-13.1, R-14.1)
 *   dc-lamp-colour-night          pulled up, colour (R-7.4, R-14.1)
 *   dc-lamp-white-night           pulled up, colour temperature (R-7.5)
 *   dc-lamp-warmth-night          a lamp without colour (R-7.6)
 *   dc-lamp-colour-night-tablet   lamp on a tablet, every control (R-7, R-8.1)
 *   dc-lamp-plain-night-tablet    a lamp with brightness only (R-7.6, R-7.7)
 *   dc-lamp-unreachable           an unavailable lamp (R-20.2)
 *   dc-lamp-failed                a failed or unconfirmed command (R-13.3, ha-connection R-13)
 *   dc-lamp-offline-night         not connected (ha-connection R-11)
 *   dc-lamp-unplaced-night        a lamp that is not in the model yet: the room stays in view (R-22.1)
 *   dc-radiator-rest              radiator, idle (R-9.1, R-9.8)
 *   dc-radiator-rest-night        radiator, heating, with its off switch (R-9.1, R-9.2, R-9.5, R-9.6)
 *   dc-radiator-max-night         at its maximum, a radiator without an off mode (R-9.4, R-9.7)
 *   dc-radiator-off               switched off (R-9.6)
 *   dc-radiator-fahrenheit        target in the other unit (R-9.3)
 *   dc-radiator-rest-night-tablet radiator on a tablet (R-9)
 *   dc-speaker-rest               speaker, paused (R-10.3)
 *   dc-speaker-rest-night         speaker, playing (R-10.1, R-10.2, R-10.4, R-10.5, R-10.6)
 *   dc-speaker-pulled-night       with its group (R-10.8)
 *   dc-speaker-alone-night        a speaker without previous and next, not grouped (R-10.7)
 *   dc-speaker-rest-night-tablet  speaker on a tablet (R-10)
 *   dc-vacuum-rest                robot vacuum, docked (R-11.4, R-21.2)
 *   dc-vacuum-rest-night          robot vacuum, cleaning (R-21.1)
 *   dc-vacuum-pulled-night        mode, suction and water level (R-12.1 to R-12.3, R-12.5, R-12.6)
 *   dc-vacuum-basic-night         a robot with suction only that cannot clean single rooms (R-11.7, R-12.4)
 *   dc-vacuum-pick-night          "Pick rooms" is on, nothing picked (R-11.4, R-11.5)
 *   dc-vacuum-picked              two rooms picked, by day (R-11.1, R-11.2, R-11.3)
 *   dc-vacuum-list-night          the mode's sheet pulled up: every room as a choice row (R-11.1, R-11.2, R-11.3)
 *   dc-vacuum-picked-night-tablet the same on a tablet (R-11.1, R-11.3)
 *   dc-vacuum-rest-night-tablet   robot vacuum on a tablet (R-11, R-12, R-21)
 */
(function () {
  const v = TH.v;
  const {
    Button, Row, SectionTitle, StateBlock, Snackbar, PanelHead, IconButton, HouseScreen,
    DeviceList, LampPanel, RadiatorPanel, SpeakerPanel, VacuumPanel
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------- */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B', sky: '#8FC8FF', violet: '#B79CFF', leaf: '#9BE0B0' };
  const SWATCHES = [LIGHT.warm, LIGHT.neutral, LIGHT.amber, LIGHT.sky, LIGHT.violet, LIGHT.leaf];
  /* The same temperatures in both units: {now}, {idle} and {target} in the texts below. */
  const TEMP = { c: { now: '19.5°', idle: '21.0°', target: '21.0°' }, f: { now: '67°', idle: '70°', target: '70°' } };
  const TRACK = { title: 'Paper Lanterns', artist: 'The Low Tide' };
  const OFF = { summary: 'Off', dot: { off: true }, control: 'switch-off' };
  /* A lamp that is on. level: the short summary of its tile in the room's panel. light: its colour, or the
     white of its colour temperature; a lamp that reports neither is shown warm white (R-23.5). */
  const lit = (level, light) => ({ summary: 'On, ' + level, level: level, dot: { color: light }, control: 'switch-on' });
  /* day, night: summary, dot, control (switch-on | switch-off | play | pause) or target; detail: a second line;
     blocked: Home Assistant reports the device as unavailable. unplaced: devices that are not in the model yet.
     colour: the same evening after a scene with colours was applied (dc-room-colour-night); a device without
     it is as at night. */
  const ROOMS = {
    living: {
      name: 'Living room', day: 'Lights off, {idle}', night: '4 lights on, {now}, 2 speakers playing', colour: '5 lights on, {now}, 2 speakers playing',
      devices: [
        { kind: 'lamp', name: 'Floor lamp', day: OFF, night: lit('60%', LIGHT.warm), colour: lit('60%', LIGHT.amber) },
        { kind: 'lamp', name: 'Dining pendant', day: OFF, night: lit('80%', LIGHT.neutral) },
        { kind: 'lamp', name: 'Kitchen spots', day: OFF, night: lit('70%', LIGHT.warm) },
        { kind: 'lamp', name: 'Uplight', day: OFF, night: { summary: 'Unreachable', dot: { off: true }, control: 'switch-off', blocked: true }, colour: lit('40%', LIGHT.sky) },
        {
          kind: 'radiator', name: 'Radiator',
          day: { summary: 'Idle, now {idle}', dot: { off: true }, target: '{target}' },
          night: { summary: 'Heating, now {now}', dot: { tone: 'heat' }, target: '{target}' }
        },
        {
          kind: 'speaker', name: 'Soundbar',
          day: { summary: 'Paused, 30%', dot: { off: true }, control: 'play' },
          night: { summary: 'Playing, 30%, with Kitchen speaker', detail: TRACK.title + ', ' + TRACK.artist, dot: { tone: 'sound' }, control: 'pause' }
        },
        {
          kind: 'speaker', name: 'Kitchen speaker',
          day: { summary: 'Paused, 20%', dot: { off: true }, control: 'play' },
          night: { summary: 'Playing, 20%, with Soundbar', detail: TRACK.title + ', ' + TRACK.artist, dot: { tone: 'sound' }, control: 'pause' }
        }
      ],
      unplaced: [
        { kind: 'lamp', name: 'Shelf light', day: OFF, night: lit('40%', LIGHT.amber) }
      ]
    },
    hall: {
      name: 'Hall', day: 'Lights off', night: '1 light on, robot cleaning',
      devices: [
        { kind: 'lamp', name: 'Ceiling light', day: OFF, night: lit('50%', LIGHT.neutral) },
        {
          kind: 'vacuum', name: 'Robot vacuum',
          day: { summary: 'Docked, 100% battery', dot: { off: true } },
          night: { summary: 'Cleaning, 62% battery', dot: { tone: 'clean' } }
        }
      ],
      unplaced: [{ kind: 'lamp', name: 'Coat rack light', day: OFF, night: OFF }]
    },
    bathroom: { name: 'Bathroom', day: null, night: null, devices: [], unplaced: [] }
  };
  /* modes: what the lamp's supported colour modes allow. x, y: the thumb in the colour field; kelvin: 0..1 of the lamp's own range. */
  const LAMPS = {
    floor: { name: 'Floor lamp', room: 'Living room', modes: ['Colour', 'White'], mode: 'White', color: LIGHT.warm, kelvin: 0.12, kelvinText: '2700 K', level: 0.6, levelText: '60%' },
    amber: { name: 'Floor lamp', room: 'Living room', modes: ['Colour', 'White'], mode: 'Colour', color: LIGHT.amber, x: 0.08, y: 0.3, level: 0.6, levelText: '60%' },
    pendant: { name: 'Dining pendant', room: 'Living room', modes: ['White'], color: LIGHT.neutral, kelvin: 0.42, kelvinText: '4000 K', level: 0.8, levelText: '80%' },
    spots: { name: 'Kitchen spots', room: 'Living room', modes: [], color: LIGHT.warm, level: 0.7, levelText: '70%' },
    shelf: { name: 'Shelf light', room: 'Living room, not in the model yet', modes: ['Colour', 'White'], mode: 'Colour', color: LIGHT.amber, x: 0.08, y: 0.3, level: 0.4, levelText: '40%' }
  };
  /* The bedroom's radiator; the one in ROOMS.living is another device (it stands behind the front wall in the render). */
  const RADIATOR = { name: 'Window radiator', room: 'Bedroom' };
  /* target: the large figure. off: the radiator has an off mode. on: false = switched off. top: at its maximum. */
  const RADIATORS = {
    idle: { ...RADIATOR, target: '21.0°', note: 'Idle, now 21.0°', dot: { off: true }, off: true, on: true },
    heating: { ...RADIATOR, target: '21.0°', note: 'Heating, now 19.5°', dot: { tone: 'heat' }, off: true, on: true },
    max: { ...RADIATOR, target: '30.0°', note: 'Heating, now 19.5°', dot: { tone: 'heat' }, off: false, on: true, top: true },
    off: { ...RADIATOR, target: '21.0°', note: 'Now 19.5°', dot: { off: true }, off: true, on: false },
    fahrenheit: { ...RADIATOR, target: '70°', note: 'Idle, now 70°', dot: { off: true }, off: true, on: true }
  };
  /* skip: the speaker offers previous and next. group: the speakers it plays with. */
  const SPEAKERS = {
    paused: { name: 'Soundbar', room: 'Living room', track: TRACK, playing: false, skip: true, volume: 0.3, volumeText: '30%', group: null },
    playing: { name: 'Soundbar', room: 'Living room', track: TRACK, playing: true, skip: true, volume: 0.3, volumeText: '30%', group: 'Kitchen speaker' },
    alone: { name: 'Kitchen speaker', room: 'Living room', track: TRACK, playing: true, skip: false, volume: 0.2, volumeText: '20%', group: null }
  };
  /* pick: the integration can clean selected rooms. choices: only what the integration has, with its levels in its order. */
  const CHOICES = [
    { label: 'Mode', options: ['Vacuum', 'Mop', 'Both'], value: 'Both' },
    { label: 'Suction', options: ['Silent', 'Standard', 'Strong', 'Turbo'], value: 'Standard' },
    { label: 'Water', options: ['Low', 'Medium', 'High'], value: 'Medium' }
  ];
  const ROBOT = { name: 'Robot vacuum', room: 'Hall' };
  /* stop, dock: whether the button does anything in this state (stop while cleaning or returning, dock while not docked). */
  const ROBOTS = {
    docked: { ...ROBOT, state: 'Docked', battery: '100% battery', dot: { off: true }, pick: true, stop: false, dock: false, choices: CHOICES },
    cleaning: { ...ROBOT, state: 'Cleaning', battery: '62% battery', dot: { tone: 'clean' }, pick: true, stop: true, dock: true, choices: CHOICES },
    basic: {
      ...ROBOT, state: 'Cleaning', battery: '62% battery', dot: { tone: 'clean' }, pick: false, stop: true, dock: true,
      choices: [{ label: 'Suction', options: ['Quiet', 'Normal', 'Max'], value: 'Normal' }]
    }
  };
  const PICKED = ['living', 'bedroom'];
  const AT_REST = 2;   /* devices the room's sheet holds at rest: one row of lamp tiles */
  /* The words inside the device panels (On, Brightness, Stop, ...) are the shared panels' own. */
  const COPY = {
    staleRoom: 'Last known states', unplaced: 'Not in the model yet',
    emptyTitle: 'No devices in this room yet', emptyBody: 'Link a device to this room and it shows up here', emptyAction: 'Devices and model',
    pick: 'Pick rooms', pickHelp: 'Tap the rooms the robot should clean', clean: 'Clean rooms', cancel: 'Cancel',
    failed: 'Couldn\'t switch on Floor lamp'
  };

  /* The camera of a board: which point of the example home's render stands in the middle of the free
     area and how much closer than the home framing. Stand-ins for the viewer's cameras (spec section 10). */
  const VIEW = {
    living: { x: 0.33, y: 0.68, zoom: 1.9 }, hall: { x: 0.606, y: 0.608, zoom: 2.2 }, bathroom: { x: 0.66, y: 0.46, zoom: 2.2 },
    floor: { x: 0.43, y: 0.79, zoom: 2.8 }, pendant: { x: 0.3, y: 0.58, zoom: 2.8 }, spots: { x: 0.2, y: 0.49, zoom: 2.8 },
    radiator: { x: 0.44, y: 0.32, zoom: 2.8 }, soundbar: { x: 0.645, y: 0.667, zoom: 2.8 }, kitchen: { x: 0.14, y: 0.55, zoom: 2.8 }, robot: { x: 0.545, y: 0.546, zoom: 2.8 }
  };
  /* The rooms of the example home in metres and where a metre lands in the render (as in house-view.jsx).
     The app asks the viewer to mark the picked rooms; geometry, not design values. */
  const IMAGE = { w: 1280, h: 960 };
  const ISO = { origin: [68, 618], east: [60, -34.2], south: [60, 34.2] };
  const PLAN = {
    living: { name: 'Living room', outline: [[0, 0], [5.6, 0], [5.6, 8], [0, 8]] },
    bedroom: { name: 'Bedroom', outline: [[5.6, 0], [11, 0], [11, 2.8], [5.6, 2.8]] },
    bathroom: { name: 'Bathroom', outline: [[7.2, 2.8], [11, 2.8], [11, 5], [7.2, 5]] },
    office: { name: 'Office', outline: [[7.2, 5], [11, 5], [11, 8], [7.2, 8]] },
    hall: { name: 'Hall', outline: [[5.6, 2.8], [7.2, 2.8], [7.2, 8], [5.6, 8]] }
  };
  const MARK = 0.3;   /* how strongly the stand-in tints a picked room; the viewer's own value in the app */

  const fill = (text, unit) => text && text.replace(/\{(\w+)\}/g, (all, key) => TEMP[unit][key]);

  /* ---- Room panel ---------------------------------------------------------------------------------- */
  /* time: which state of the sample data. stale: not connected, every row shows its last known state. */
  const at = (device, time) => device[time] || device.night;
  /* The light of the room's lamps that are on, in the order of the lamps: what tints the head (R-24). None
     while not connected: a last known light is not shown as light. */
  const lightsOf = (room, time, stale) => (stale ? [] : room.devices.concat(room.unplaced)
    .map((device) => at(device, time))
    .filter((state) => state.control === 'switch-on' && state.dot.color && !state.blocked)
    .map((state) => state.dot.color));

  /* rest: the phone sheet at rest holds the head and the first two lamps (one row of tiles, a whole block). */
  /* band="top": variant -b for the owner's choice: the lights in the panel's top zone only, the words on surface. */
  function RoomPanel({ room, time, unit = 'c', stale, rest, band }) {
    const rows = (list) => list.map((device) => ({
      kind: device.kind, name: device.name, ...at(device, time), summary: fill(at(device, time).summary, unit), target: fill(at(device, time).target, unit)
    }));
    const none = !room.devices.length && !room.unplaced.length;
    const lights = lightsOf(room, time, stale);
    return (
      <div>
        <PanelHead
          title={room.name} summary={stale ? COPY.staleRoom : fill(room[time] || room.night, unit)} light={lights} band={band}
          trailing={<IconButton icon="close" kind="fill" over={lights.length && !band ? 'light' : null} />}
        />
        {none ? <StateBlock title={COPY.emptyTitle} body={COPY.emptyBody} action={COPY.emptyAction} /> : null}
        <DeviceList devices={rows(room.devices).slice(0, rest ? AT_REST : undefined)} stale={stale} lamps="tiles" />
        {room.unplaced.length && !rest ? <SectionTitle>{COPY.unplaced}</SectionTitle> : null}
        {rest ? null : <DeviceList devices={rows(room.unplaced)} stale={stale} lamps="tiles" />}
      </div>
    );
  }

  /* ---- "Pick rooms" -------------------------------------------------------------------------------- */
  /* The mode is on. picked: keys of PLAN. "Clean n rooms" starts the cleaning, "Cancel" leaves the mode
     without it. Under the buttons every room as a choice row: the sure way to pick, and the one a screen
     reader has. On the phone sheet at rest the list runs to the edge like any list. */
  function PickPanel({ picked, rest }) {
    const names = picked.map((key) => PLAN[key].name);
    /* rest: the phone sheet at rest holds the head, the buttons and one whole row; the others wait under the edge */
    const keys = Object.keys(PLAN).slice(0, rest ? 1 : undefined);
    return (
      <div>
        <PanelHead title={COPY.pick} summary={names.length ? names.join(', ') : COPY.pickHelp} />
        <div style={{ padding: '0 ' + v('space-6') + ' ' + v('space-2'), display: 'flex', gap: v('space-2') }}>
          <div style={{ flex: 1 }}>
            <Button full state={names.length ? 'default' : 'disabled'}>{names.length ? 'Clean ' + names.length + ' rooms' : COPY.clean}</Button>
          </div>
          <Button kind="secondary">{COPY.cancel}</Button>
        </div>
        {keys.map((key, i) => (
          <Row key={key} title={PLAN[key].name} trailing={picked.indexOf(key) < 0 ? 'choice' : 'check'} divider={Boolean(rest) || i < keys.length - 1} />
        ))}
      </div>
    );
  }

  /* The picked rooms as the viewer marks them: a stand-in drawn over the render. */
  function Picked({ box, picked }) {
    const at = ([x, y]) => (ISO.origin[0] + x * ISO.east[0] + y * ISO.south[0]).toFixed(1) + ' ' + (ISO.origin[1] + x * ISO.east[1] + y * ISO.south[1]).toFixed(1);
    return (
      <div style={{ position: 'absolute', ...box }}>
        <svg viewBox={'0 0 ' + IMAGE.w + ' ' + IMAGE.h} aria-hidden="true" style={{ width: '100%', height: '100%' }}>
          {picked.map((key) => (
            <path
              key={key} d={'M' + PLAN[key].outline.map(at).join('L') + 'Z'} vectorEffect="non-scaling-stroke"
              style={{ fill: v('clean'), fillOpacity: MARK, stroke: v('clean'), strokeWidth: v('border-focus'), strokeLinejoin: 'round' }}
            />
          ))}
        </svg>
      </div>
    );
  }

  /* ---- Boards ---------------------------------------------------------------------------------------- */
  const board = (title, covers, time, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = (title, covers, time, render) => board(title, covers, time, TH.SIZE.phone, render);
  const tablet = (title, covers, time, render) => board(title, covers, time, TH.SIZE.tablet, render);
  /* A device on a phone: the sheet at rest ends on the panel's first block; pulled, it is as tall as its content. */
  const devicePhone = (time, view, pulled, panel) => () => <HouseScreen time={time} view={VIEW[view]} peek={!pulled}>{panel}</HouseScreen>;
  const deviceTablet = (view, panel) => () => <HouseScreen tablet time="night" view={VIEW[view]} fit>{panel}</HouseScreen>;

  /* Room panel */
  const roomPhone = (key, time, extra) => () => {
    const data = (extra && extra.data) || time;
    const stale = extra && extra.stale;
    const pulled = Boolean(extra && extra.pulled);
    return (
      <HouseScreen
        time={time} view={VIEW[key]} stale={stale} peek={!pulled} light={lightsOf(ROOMS[key], data, stale)}
        banner={stale ? 'offline' : null} mic={stale ? 'disabled' : 'idle'}
      >
        <RoomPanel room={ROOMS[key]} time={data} unit={extra && extra.unit} stale={stale} rest={!pulled} band={extra && extra.band} />
      </HouseScreen>
    );
  };
  const roomTablet = (time) => () => (
    <HouseScreen tablet time={time} view={VIEW.living} light={lightsOf(ROOMS.living, time)}><RoomPanel room={ROOMS.living} time={time} /></HouseScreen>
  );
  TH.board('device-control', 'dc-room-rest', phone('Room panel', 'R-1.1, R-2.2, R-19.1, R-23.3, R-24.2', 'day', roomPhone('living', 'day')));
  TH.board('device-control', 'dc-room-rest-night', phone('Room panel, night', 'R-1.1, R-2.1, R-23.4, R-24.1, R-25', 'night', roomPhone('living', 'night')));
  TH.board('device-control', 'dc-room-pulled-night', phone('Room panel, every device', 'R-1.1, R-1.2, R-2.1, R-2.2, R-3.1, R-3.3, R-4.1 to R-4.4, R-20.1, R-23.3 to R-23.5, R-25', 'night', roomPhone('living', 'night', { pulled: true })));
  TH.board('device-control', 'dc-room-colour-night', phone('Room panel, lamps in colour', 'R-23.1, R-23.2, R-24.1', 'night', roomPhone('living', 'night', { pulled: true, data: 'colour' })));
  TH.board('device-control', 'dc-room-colour-night-b', phone('Room panel, lamps in colour: variant b, the lights in the top zone only', 'R-23.1, R-24.1', 'night', roomPhone('living', 'night', { pulled: true, data: 'colour', band: 'top' })));
  TH.board('device-control', 'dc-room-on', phone('Room panel, lamps on by day', 'R-2.1, R-2.2, R-23.4, R-24.1', 'day', roomPhone('living', 'day', { pulled: true, data: 'night' })));
  TH.board('device-control', 'dc-room-rest-tablet', tablet('Room panel, tablet', 'R-1.1, R-1.2', 'day', roomTablet('day')));
  TH.board('device-control', 'dc-room-rest-night-tablet', tablet('Room panel, tablet, night', 'R-1 to R-4, R-20.1', 'night', roomTablet('night')));
  TH.board('device-control', 'dc-room-fahrenheit-night', phone('Room panel, temperatures in °F', 'R-3.2', 'night', roomPhone('living', 'night', { pulled: true, unit: 'f' })));
  TH.board('device-control', 'dc-room-hall-night', phone('Room panel, the robot vacuum', 'R-5.1, R-5.2, R-1.2', 'night', roomPhone('hall', 'night', { pulled: true })));
  TH.board('device-control', 'dc-room-empty', phone('Room without devices', 'R-1.3', 'day', () => (
    <HouseScreen time="day" view={VIEW.bathroom} peek={false} handle={false}><RoomPanel room={ROOMS.bathroom} time="day" /></HouseScreen>
  )));
  TH.board('device-control', 'dc-room-offline-night', phone('Room panel, not connected', 'ha-connection R-11', 'night', roomPhone('living', 'night', { stale: true })));

  /* Lamp */
  const lampPhone = (time, key, extra) => () => {
    const stale = Boolean(extra && extra.blocked === 'stale');
    return (
      <HouseScreen
        time={time} view={VIEW[(extra && extra.view) || 'floor']} stale={stale} peek={!(extra && extra.pulled)}
        banner={stale ? 'reconnecting' : null} mic={stale ? 'disabled' : 'idle'} notice={extra && extra.notice}
      >
        <LampPanel lamp={LAMPS[key]} on={time === 'night'} blocked={extra && extra.blocked} more={Boolean(extra && extra.pulled)} swatches={SWATCHES} />
      </HouseScreen>
    );
  };
  const lampTablet = (key, view) => deviceTablet(view, <LampPanel lamp={LAMPS[key]} on swatches={SWATCHES} />);
  TH.board('device-control', 'dc-lamp-rest', phone('Lamp, off', 'R-6.1, R-7.1, R-19.1', 'day', lampPhone('day', 'floor')));
  TH.board('device-control', 'dc-lamp-rest-night', phone('Lamp, on', 'R-7.2, R-7.3, R-13.1, R-14.1', 'night', lampPhone('night', 'floor')));
  TH.board('device-control', 'dc-lamp-colour-night', phone('Lamp, colour', 'R-7.4, R-14.1', 'night', lampPhone('night', 'amber', { pulled: true })));
  TH.board('device-control', 'dc-lamp-white-night', phone('Lamp, colour temperature', 'R-7.5', 'night', lampPhone('night', 'floor', { pulled: true })));
  TH.board('device-control', 'dc-lamp-warmth-night', phone('Lamp without colour', 'R-7.6', 'night', lampPhone('night', 'pendant', { pulled: true, view: 'pendant' })));
  TH.board('device-control', 'dc-lamp-colour-night-tablet', tablet('Lamp, tablet', 'R-7, R-8.1', 'night', lampTablet('amber', 'floor')));
  TH.board('device-control', 'dc-lamp-plain-night-tablet', tablet('Lamp with brightness only, tablet', 'R-7.6, R-7.7', 'night', lampTablet('spots', 'spots')));
  TH.board('device-control', 'dc-lamp-unreachable', phone('Lamp, unreachable', 'R-20.2', 'day', lampPhone('day', 'floor', { blocked: 'unreachable' })));
  TH.board('device-control', 'dc-lamp-failed', phone('Lamp, a command failed', 'R-13.3, ha-connection R-13', 'day', lampPhone('day', 'floor', { notice: <Snackbar text={COPY.failed} over="canvas" /> })));
  TH.board('device-control', 'dc-lamp-offline-night', phone('Lamp, not connected', 'ha-connection R-11', 'night', lampPhone('night', 'floor', { blocked: 'stale' })));
  TH.board('device-control', 'dc-lamp-unplaced-night', phone('Lamp that is not in the model yet', 'R-22.1', 'night', lampPhone('night', 'shelf', { view: 'living' })));

  /* Radiator */
  const radiatorPhone = (time, key) => devicePhone(time, 'radiator', false, <RadiatorPanel radiator={RADIATORS[key]} />);
  TH.board('device-control', 'dc-radiator-rest', phone('Radiator, idle', 'R-9.1, R-9.8', 'day', radiatorPhone('day', 'idle')));
  TH.board('device-control', 'dc-radiator-rest-night', phone('Radiator, heating', 'R-9.1, R-9.2, R-9.5, R-9.6', 'night', radiatorPhone('night', 'heating')));
  TH.board('device-control', 'dc-radiator-max-night', phone('Radiator at its maximum, no off mode', 'R-9.4, R-9.7', 'night', radiatorPhone('night', 'max')));
  TH.board('device-control', 'dc-radiator-off', phone('Radiator, switched off', 'R-9.6', 'day', radiatorPhone('day', 'off')));
  TH.board('device-control', 'dc-radiator-fahrenheit', phone('Radiator, target in °F', 'R-9.3', 'day', radiatorPhone('day', 'fahrenheit')));
  TH.board('device-control', 'dc-radiator-rest-night-tablet', tablet('Radiator, tablet', 'R-9', 'night', deviceTablet('radiator', <RadiatorPanel radiator={RADIATORS.heating} />)));

  /* Speaker */
  const speakerPhone = (time, key, pulled) => devicePhone(
    time, key === 'alone' ? 'kitchen' : 'soundbar', pulled, <SpeakerPanel speaker={SPEAKERS[key]} more={Boolean(pulled)} />
  );
  TH.board('device-control', 'dc-speaker-rest', phone('Speaker, paused', 'R-10.3', 'day', speakerPhone('day', 'paused')));
  TH.board('device-control', 'dc-speaker-rest-night', phone('Speaker, playing', 'R-10.1, R-10.2, R-10.4, R-10.5, R-10.6', 'night', speakerPhone('night', 'playing')));
  TH.board('device-control', 'dc-speaker-pulled-night', phone('Speaker, with its group', 'R-10.8', 'night', speakerPhone('night', 'playing', true)));
  TH.board('device-control', 'dc-speaker-alone-night', phone('Speaker without previous and next', 'R-10.7', 'night', speakerPhone('night', 'alone', true)));
  TH.board('device-control', 'dc-speaker-rest-night-tablet', tablet('Speaker, tablet', 'R-10', 'night', deviceTablet('soundbar', <SpeakerPanel speaker={SPEAKERS.playing} />)));

  /* Robot vacuum */
  const vacuumPhone = (time, key, pulled) => devicePhone(time, 'robot', pulled, <VacuumPanel robot={ROBOTS[key]} more={Boolean(pulled)} />);
  /* "Pick rooms": the whole house in view, the picked rooms marked on it. */
  const marks = (picked) => (box) => <Picked box={box} picked={picked} />;
  const pickPhone = (time, picked, pulled) => () => (
    <HouseScreen time={time} marks={marks(picked)} peek={!pulled}><PickPanel picked={picked} rest={!pulled} /></HouseScreen>
  );
  TH.board('device-control', 'dc-vacuum-rest', phone('Robot vacuum, docked', 'R-11.4, R-21.2', 'day', vacuumPhone('day', 'docked')));
  TH.board('device-control', 'dc-vacuum-rest-night', phone('Robot vacuum, cleaning', 'R-21.1', 'night', vacuumPhone('night', 'cleaning')));
  TH.board('device-control', 'dc-vacuum-pulled-night', phone('Robot vacuum, mode and levels', 'R-12.1 to R-12.3, R-12.5, R-12.6', 'night', vacuumPhone('night', 'cleaning', true)));
  TH.board('device-control', 'dc-vacuum-basic-night', phone('Robot that cannot clean single rooms', 'R-11.7, R-12.4', 'night', vacuumPhone('night', 'basic', true)));
  TH.board('device-control', 'dc-vacuum-pick-night', phone('Pick rooms, nothing picked', 'R-11.4, R-11.5', 'night', pickPhone('night', [])));
  TH.board('device-control', 'dc-vacuum-picked', phone('Pick rooms, two rooms picked', 'R-11.1, R-11.2, R-11.3', 'day', pickPhone('day', PICKED)));
  TH.board('device-control', 'dc-vacuum-list-night', phone('Pick rooms, the list of rooms pulled up', 'R-11.1, R-11.2, R-11.3', 'night', pickPhone('night', PICKED, true)));
  TH.board('device-control', 'dc-vacuum-picked-night-tablet', tablet('Pick rooms, tablet', 'R-11.1, R-11.3', 'night', () => (
    <HouseScreen tablet time="night" marks={marks(PICKED)} fit><PickPanel picked={PICKED} /></HouseScreen>
  )));
  TH.board('device-control', 'dc-vacuum-rest-night-tablet', tablet('Robot vacuum, tablet', 'R-11, R-12, R-21', 'night', deviceTablet('robot', <VacuumPanel robot={ROBOTS.cleaning} />)));
})();
