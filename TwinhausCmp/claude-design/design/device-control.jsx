/*
 * twinhaus feature boards: device-control. Section "device-control", prefix dc.
 * Spec: 05-device-control-spec.md. Brief: device-control-brief.md.
 * Uses the shared components of window.TH. Local compositions (spec section 9): Model, Phone and
 * Tablet (the frame of a house screen, as in house-view.jsx), Skip, Picked, and the panels.
 *
 * Boards (requirement ids)
 *   dc-room-rest                  room panel at rest, everything off (R-1.1, R-2.2, R-19.1)
 *   dc-room-rest-night            the same over the night house, lamps on (R-1.1, R-2.1)
 *   dc-room-pulled-night          every device of the room (R-1.1, R-1.2, R-2.1, R-2.2, R-3.1, R-3.3, R-4.1 to R-4.4, R-20.1)
 *   dc-room-on                    lamps on in the light theme over the day house: the dot of a white lamp beside a lamp that is off (R-2.1, R-2.2)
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
    Text, Button, IconButton, Switch, Segmented, LabeledSlider, ColorPicker, Row, SectionTitle, DeviceRow, LightDot,
    StateBlock, Banner, Snackbar, StatusBar, House, TopControls, Sheet, SidePanel, PanelHead, Mic
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------- */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B', sky: '#8FC8FF', violet: '#B79CFF', leaf: '#9BE0B0' };
  const SWATCHES = [LIGHT.warm, LIGHT.neutral, LIGHT.amber, LIGHT.sky, LIGHT.violet, LIGHT.leaf];
  /* The same temperatures in both units: {now}, {idle} and {target} in the texts below. */
  const TEMP = { c: { now: '19.5°', idle: '21.0°', target: '21.0°' }, f: { now: '67°', idle: '70°', target: '70°' } };
  const TRACK = { title: 'Paper Lanterns', artist: 'The Low Tide' };
  const OFF = { summary: 'Off', dot: { off: true }, control: 'switch-off' };
  /* day, night: summary, dot, control (switch-on | switch-off | play | pause) or target; detail: a second line;
     blocked: Home Assistant reports the device as unavailable. unplaced: devices that are not in the model yet. */
  const ROOMS = {
    living: {
      name: 'Living room', day: 'Lights off, {idle}', night: '4 lights on, {now}, 2 speakers playing',
      devices: [
        { kind: 'lamp', name: 'Floor lamp', day: OFF, night: { summary: 'On, 60%, warm white', dot: { color: LIGHT.warm }, control: 'switch-on' } },
        { kind: 'lamp', name: 'Dining pendant', day: OFF, night: { summary: 'On, 80%, neutral white', dot: { color: LIGHT.neutral }, control: 'switch-on' } },
        { kind: 'lamp', name: 'Kitchen spots', day: OFF, night: { summary: 'On, 70%', dot: { color: LIGHT.neutral }, control: 'switch-on' } },
        { kind: 'lamp', name: 'Uplight', day: OFF, night: { summary: 'Unreachable', dot: { off: true }, control: 'switch-off', blocked: true } },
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
        { kind: 'lamp', name: 'Shelf light', day: OFF, night: { summary: 'On, 40%, amber', dot: { color: LIGHT.amber }, control: 'switch-on' } }
      ]
    },
    hall: {
      name: 'Hall', day: 'Lights off', night: '1 light on, robot cleaning',
      devices: [
        { kind: 'lamp', name: 'Ceiling light', day: OFF, night: { summary: 'On, 50%, neutral white', dot: { color: LIGHT.neutral }, control: 'switch-on' } },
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
    spots: { name: 'Kitchen spots', room: 'Living room', modes: [], color: LIGHT.neutral, level: 0.7, levelText: '70%' },
    shelf: { name: 'Shelf light', room: 'Living room, not in the model yet', modes: ['Colour', 'White'], mode: 'Colour', color: LIGHT.amber, x: 0.08, y: 0.3, level: 0.4, levelText: '40%' }
  };
  /* target: the large figure. off: the radiator has an off mode. on: false = switched off. top: at its maximum. */
  const RADIATORS = {
    idle: { target: '21.0°', note: 'Idle, now 21.0°', dot: { off: true }, off: true, on: true },
    heating: { target: '21.0°', note: 'Heating, now 19.5°', dot: { tone: 'heat' }, off: true, on: true },
    max: { target: '30.0°', note: 'Heating, now 19.5°', dot: { tone: 'heat' }, off: false, on: true, top: true },
    off: { target: '21.0°', note: 'Now 19.5°', dot: { off: true }, off: true, on: false },
    fahrenheit: { target: '70°', note: 'Idle, now 70°', dot: { off: true }, off: true, on: true }
  };
  /* The bedroom's radiator; the one in ROOMS.living is another device (it stands behind the front wall in the render). */
  const RADIATOR = { name: 'Window radiator', room: 'Bedroom' };
  /* skip: the speaker offers previous and next. group: the speakers it plays with. */
  const SPEAKERS = {
    paused: { name: 'Soundbar', room: 'Living room', playing: false, skip: true, volume: 0.3, volumeText: '30%', group: null },
    playing: { name: 'Soundbar', room: 'Living room', playing: true, skip: true, volume: 0.3, volumeText: '30%', group: 'Kitchen speaker' },
    alone: { name: 'Kitchen speaker', room: 'Living room', playing: true, skip: false, volume: 0.2, volumeText: '20%', group: null }
  };
  /* pick: the integration can clean selected rooms. choices: only what the integration has, with its levels in its order. */
  const CHOICES = [
    { label: 'Mode', options: ['Vacuum', 'Mop', 'Both'], value: 'Both' },
    { label: 'Suction', options: ['Silent', 'Standard', 'Strong', 'Turbo'], value: 'Standard' },
    { label: 'Water', options: ['Low', 'Medium', 'High'], value: 'Medium' }
  ];
  /* stop, dock: whether the button does anything in this state (stop while cleaning or returning, dock while not docked). */
  const ROBOTS = {
    docked: { state: 'Docked', battery: '100% battery', dot: { off: true }, pick: true, stop: false, dock: false, choices: CHOICES },
    cleaning: { state: 'Cleaning', battery: '62% battery', dot: { tone: 'clean' }, pick: true, stop: true, dock: true, choices: CHOICES },
    basic: {
      state: 'Cleaning', battery: '62% battery', dot: { tone: 'clean' }, pick: false, stop: true, dock: true,
      choices: [{ label: 'Suction', options: ['Quiet', 'Normal', 'Max'], value: 'Normal' }]
    }
  };
  const ROBOT = { name: 'Robot vacuum', room: 'Hall' };
  const PICKED = ['living', 'bedroom'];
  const COPY = {
    on: 'On', off: 'Off', unreachable: 'Unreachable', stale: 'Last known state', staleRoom: 'Last known states',
    brightness: 'Brightness', warmth: 'Warmth', volume: 'Volume', unplaced: 'Not in the model yet',
    emptyTitle: 'No devices in this room yet', emptyBody: 'Link a device to this room and it shows up here', emptyAction: 'Devices and model',
    group: 'Plays with ', groupHelp: 'Change the group under Speakers in the menu',
    pick: 'Pick rooms', stop: 'Stop', dock: 'Dock', noPick: 'This robot can\'t clean single rooms',
    pickHelp: 'Tap the rooms the robot should clean', clean: 'Clean rooms', done: 'Done',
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
  /* Previous and next are not in the icon set yet (spec section 9); path data on the 24 x 24 grid. */
  const SKIP = { previous: 'M7 6v12M18 6.5v11l-8.5-5.5z', next: 'M17 6v12M6 6.5v11l8.5-5.5z' };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const pad = { padding: '0 ' + v('space-6') };
  const clip = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const besidePanel = 'calc(' + v('panel-width') + ' + 2 * ' + v('space-4') + ')';
  const PHONE_BOX = { top: underControls, left: 0, right: 0, bottom: v('sheet-peek') };
  const TABLET_BOX = { top: v('board-status'), left: 0, right: besidePanel, bottom: 0 };
  const leave = <IconButton icon="close" kind="fill" />;
  const fill = (text, unit) => text && text.replace(/\{(\w+)\}/g, (all, key) => TEMP[unit][key]);

  /* ---- The frame of a house screen (the same as in house-view.jsx) ----------------------------- */
  function Model({ time, box, view, dim, children }) {
    const look = { opacity: dim ? v('opacity-stale') : 1 };
    if (!view) { return <div style={{ ...whole, ...look }}><House time={time} box={box} />{children}</div>; }
    const shift = 'translate(' + (50 - view.x * 100) + '%, ' + (50 - view.y * 100) + '%)';
    return (
      <div style={{ position: 'absolute', ...box, ...look, display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 'none', width: '100%', aspectRatio: IMAGE.w + ' / ' + IMAGE.h, transform: 'scale(' + view.zoom + ') ' + shift }}>
          <House time={time} box={whole} />
        </div>
      </div>
    );
  }

  /* banner: a kind of the connection banner. notice: a snackbar in the line of the mic. mic: a state of Mic.
     peek={false}: the sheet is as tall as its content. handle={false}: a sheet with one height. */
  function Phone({ ground, banner, notice, mic = 'idle', peek = true, handle = true, children }) {
    return (
      <div style={whole}>
        {ground}
        <StatusBar />
        <TopControls left={<IconButton icon="menu" kind="float" />} banner={banner ? <Banner kind={banner} over="canvas" /> : null} />
        <Sheet peek={peek} handle={handle}>
          {children}
          <div style={{
            position: 'absolute', left: v('space-4'), right: v('space-4'), bottom: 'calc(100% + ' + v('space-4') + ')',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', gap: v('space-2')
          }}>
            {notice ? <div style={{ flex: 1, minWidth: 0 }}>{notice}</div> : null}
            <Mic state={mic} />
          </div>
        </Sheet>
      </div>
    );
  }

  /* fit: the panel is as tall as its content (a device); a room's list takes the whole height. */
  function Tablet({ ground, fit, children }) {
    const end = 'calc(' + besidePanel + ' + ' + v('space-2') + ')';
    return (
      <div style={whole}>
        {ground}
        <StatusBar />
        <TopControls end={end} left={<IconButton icon="menu" kind="float" />} />
        <div style={{ position: 'absolute', right: end, bottom: v('space-6') }}><Mic /></div>
        <SidePanel fit={fit}>{children}</SidePanel>
      </div>
    );
  }

  /* ---- Room panel ---------------------------------------------------------------------------------- */
  /* A summary of two lines (a playing speaker): the state with its dot, then what is playing. */
  function twoLines(state, stale) {
    return (
      <span style={{ display: 'block' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
          <span style={{ display: 'flex', opacity: stale ? v('opacity-disabled') : 1 }}><LightDot {...state.dot} /></span>
          <span style={clip}>{state.summary}</span>
        </span>
        <span style={{ ...clip, display: 'block', paddingLeft: 'calc(' + v('size-dot') + ' + ' + v('space-2') + ')' }}>{state.detail}</span>
      </span>
    );
  }

  function control(state, unit, blocked) {
    const look = blocked ? 'disabled' : 'default';
    if (state.target) { return <Text role="body" tone={blocked ? 'text-secondary' : 'text'}>{fill(state.target, unit)}</Text>; }
    if (state.control === 'play' || state.control === 'pause') { return <IconButton icon={state.control} kind="fill" state={look} />; }
    return state.control ? <Switch on={state.control === 'switch-on'} state={look} /> : null;
  }

  /* stale: not connected, every row shows its last known state. */
  function RoomPanel({ room, time, unit = 'c', stale }) {
    const row = (device, last) => {
      const state = device[time];
      const blocked = stale || state.blocked;
      return (
        <DeviceRow
          key={device.name} kind={device.kind} name={device.name} state={blocked ? 'stale' : 'default'} divider={!last}
          summary={state.detail ? twoLines(state, blocked) : fill(state.summary, unit)} dot={state.detail ? null : state.dot}
          trailing={control(state, unit, blocked)}
        />
      );
    };
    const none = !room.devices.length && !room.unplaced.length;
    return (
      <div>
        <PanelHead title={room.name} summary={stale ? COPY.staleRoom : fill(room[time], unit)} trailing={leave} />
        {none ? <StateBlock title={COPY.emptyTitle} body={COPY.emptyBody} action={COPY.emptyAction} /> : null}
        {room.devices.map((device, i) => row(device, i === room.devices.length - 1))}
        {room.unplaced.length ? <SectionTitle>{COPY.unplaced}</SectionTitle> : null}
        {room.unplaced.map((device, i) => row(device, i === room.unplaced.length - 1))}
      </div>
    );
  }

  /* ---- Lamp ---------------------------------------------------------------------------------------- */
  /* Every device panel takes more={false} for the phone sheet at rest: it ends on its first block (spec section 2). */
  /* on: the lamp's state. blocked: 'unreachable' | 'stale' (not connected). Only the controls of lamp.modes are shown. */
  function LampPanel({ lamp, on, blocked, more = true }) {
    const live = on && !blocked;
    const word = blocked === 'unreachable' ? COPY.unreachable : on ? COPY.on : COPY.off;
    const both = lamp.modes.length === 2;
    return (
      <div>
        <PanelHead title={lamp.name} summary={blocked === 'stale' ? COPY.stale : lamp.room} trailing={leave} />
        <Row title={word} trailing={<Switch on={on && blocked !== 'unreachable'} state={blocked ? 'disabled' : 'default'} />} divider={false} />
        <div style={pad}>
          <LabeledSlider
            label={COPY.brightness} valueText={on && blocked !== 'unreachable' ? lamp.levelText : null} value={on ? lamp.level : 0}
            dot={live ? lamp.color : null} state={live ? 'default' : 'disabled'}
          />
          {more && lamp.modes.length ? (
            <div style={{ marginTop: v('space-4'), paddingBottom: v('space-4'), opacity: live ? 1 : v('opacity-disabled') }}>
              {both ? (
                <ColorPicker
                  mode={lamp.mode} color={lamp.color} x={lamp.x} y={lamp.y} kelvin={lamp.kelvin} kelvinText={lamp.kelvinText}
                  swatches={SWATCHES} selected={lamp.color}
                />
              ) : (
                <LabeledSlider label={COPY.warmth} valueText={lamp.kelvinText} value={lamp.kelvin} track="gradient-kelvin" dot={lamp.color} />
              )}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  /* ---- Radiator ------------------------------------------------------------------------------------ */
  function RadiatorPanel({ radiator }) {
    const step = radiator.on ? 'default' : 'disabled';
    return (
      <div>
        <PanelHead title={RADIATOR.name} summary={RADIATOR.room} trailing={leave} />
        <div style={{ ...pad, display: 'flex', alignItems: 'center', gap: v('space-2') }}>
          <Text role="display" tone={radiator.on ? 'text' : 'text-secondary'} style={{ flex: 1 }}>{radiator.target}</Text>
          <IconButton icon="minus" kind="fill" state={step} />
          <IconButton icon="plus" kind="fill" state={radiator.top ? 'disabled' : step} />
        </div>
        <div style={{ ...pad, display: 'flex', alignItems: 'center', gap: v('space-2'), marginTop: v('space-2') }}>
          <LightDot {...radiator.dot} />
          <Text role="caption" tone="text-secondary">{radiator.note}</Text>
        </div>
        {radiator.off ? <Row title={radiator.on ? COPY.on : COPY.off} trailing={<Switch on={radiator.on} />} divider={false} /> : null}
      </div>
    );
  }

  /* ---- Speaker ------------------------------------------------------------------------------------- */
  /* A round button of the shared kind with a glyph the icon set does not have yet. */
  function Skip({ way }) {
    return (
      <span style={{ position: 'relative', display: 'inline-flex', flex: 'none' }}>
        <IconButton icon="none" />
        <span style={{ ...whole, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{
            width: v('size-icon'), height: v('size-icon'), stroke: 'currentColor', strokeWidth: v('icon-stroke'), strokeLinecap: 'round', strokeLinejoin: 'round'
          }}>
            <path d={SKIP[way]} />
          </svg>
        </span>
      </span>
    );
  }

  function SpeakerPanel({ speaker, more = true }) {
    const transport = (
      <div style={{ display: 'flex', alignItems: 'center', gap: v('space-1') }}>
        {speaker.skip ? <Skip way="previous" /> : null}
        <IconButton icon={speaker.playing ? 'pause' : 'play'} kind="fill" />
        {speaker.skip ? <Skip way="next" /> : null}
      </div>
    );
    return (
      <div>
        <PanelHead title={speaker.name} summary={speaker.room} trailing={leave} />
        <Row
          title={TRACK.title} subtitle={TRACK.artist} mark={<LightDot {...(speaker.playing ? { tone: 'sound' } : { off: true })} />}
          trailing={transport} divider={false}
        />
        <div style={pad}><LabeledSlider label={COPY.volume} valueText={speaker.volumeText} value={speaker.volume} /></div>
        {more && speaker.group ? <Row title={COPY.group + speaker.group} subtitle={COPY.groupHelp} divider={false} /> : null}
      </div>
    );
  }

  /* ---- Robot vacuum -------------------------------------------------------------------------------- */
  function VacuumPanel({ robot, more = true }) {
    /* The buttons share the line: each grows from its own width, whether there are three or two. */
    const action = (label, works) => (
      <div style={{ flex: '1 1 auto' }}><Button kind="secondary" full state={works ? 'default' : 'disabled'}>{label}</Button></div>
    );
    return (
      <div>
        <PanelHead title={ROBOT.name} summary={ROBOT.room} trailing={leave} />
        <div style={{ ...pad, paddingBottom: v('space-6') }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
            <LightDot {...robot.dot} />
            <Text role="body">{robot.state}</Text>
          </div>
          <Text role="caption" tone="text-secondary">{robot.battery}</Text>
          <div style={{ display: 'flex', gap: v('space-2'), marginTop: v('space-4') }}>
            {robot.pick ? action(COPY.pick, true) : null}
            {action(COPY.stop, robot.stop)}
            {action(COPY.dock, robot.dock)}
          </div>
          {robot.pick ? null : <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-2') }}>{COPY.noPick}</Text>}
          {(more ? robot.choices : []).map((choice) => (
            <div key={choice.label} style={{ marginTop: v('space-6') }}>
              <Text role="label" style={{ marginBottom: v('space-2') }}>{choice.label}</Text>
              <Segmented options={choice.options} value={choice.value} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* "Pick rooms" is on. picked: keys of PLAN. Under the buttons every room as a choice row: the sure way to pick,
     and the one a screen reader has. On the phone sheet at rest the list runs to the edge like any list. */
  function PickPanel({ picked }) {
    const names = picked.map((key) => PLAN[key].name);
    const keys = Object.keys(PLAN);
    return (
      <div>
        <PanelHead title={COPY.pick} summary={names.length ? names.join(', ') : COPY.pickHelp} />
        <div style={{ ...pad, display: 'flex', gap: v('space-2'), paddingBottom: v('space-2') }}>
          <div style={{ flex: 1 }}>
            <Button full state={names.length ? 'default' : 'disabled'}>{names.length ? 'Clean ' + names.length + ' rooms' : COPY.clean}</Button>
          </div>
          <Button kind="secondary">{COPY.done}</Button>
        </div>
        {keys.map((key, i) => (
          <Row key={key} title={PLAN[key].name} trailing={picked.indexOf(key) < 0 ? 'choice' : 'check'} divider={i < keys.length - 1} />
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
  const model = (time, view, box = PHONE_BOX, dim) => <Model time={time} box={box} view={view} dim={dim} />;

  /* Room panel */
  const roomPhone = (key, time, extra) => () => (
    <Phone ground={model(time, VIEW[key], PHONE_BOX, extra && extra.stale)} peek={!(extra && extra.pulled)} banner={extra && extra.stale ? 'offline' : null} mic={extra && extra.stale ? 'disabled' : 'idle'}>
      <RoomPanel room={ROOMS[key]} time={(extra && extra.data) || time} unit={extra && extra.unit} stale={extra && extra.stale} />
    </Phone>
  );
  const roomTablet = (time) => () => <Tablet ground={model(time, VIEW.living, TABLET_BOX)}><RoomPanel room={ROOMS.living} time={time} /></Tablet>;
  TH.board('device-control', 'dc-room-rest', phone('Room panel', 'R-1.1, R-2.2, R-19.1', 'day', roomPhone('living', 'day')));
  TH.board('device-control', 'dc-room-rest-night', phone('Room panel, night', 'R-1.1, R-2.1', 'night', roomPhone('living', 'night')));
  TH.board('device-control', 'dc-room-pulled-night', phone('Room panel, every device', 'R-1.1, R-1.2, R-2.1, R-2.2, R-3.1, R-3.3, R-4.1 to R-4.4, R-20.1', 'night', roomPhone('living', 'night', { pulled: true })));
  TH.board('device-control', 'dc-room-on', phone('Room panel, lamps on by day', 'R-2.1, R-2.2', 'day', roomPhone('living', 'day', { pulled: true, data: 'night' })));
  TH.board('device-control', 'dc-room-rest-tablet', tablet('Room panel, tablet', 'R-1.1, R-1.2', 'day', roomTablet('day')));
  TH.board('device-control', 'dc-room-rest-night-tablet', tablet('Room panel, tablet, night', 'R-1 to R-4, R-20.1', 'night', roomTablet('night')));
  TH.board('device-control', 'dc-room-fahrenheit-night', phone('Room panel, temperatures in °F', 'R-3.2', 'night', roomPhone('living', 'night', { pulled: true, unit: 'f' })));
  TH.board('device-control', 'dc-room-hall-night', phone('Room panel, the robot vacuum', 'R-5.1, R-5.2, R-1.2', 'night', roomPhone('hall', 'night', { pulled: true })));
  TH.board('device-control', 'dc-room-empty', phone('Room without devices', 'R-1.3', 'day', () => (
    <Phone ground={model('day', VIEW.bathroom)} peek={false} handle={false}><RoomPanel room={ROOMS.bathroom} time="day" /></Phone>
  )));
  TH.board('device-control', 'dc-room-offline-night', phone('Room panel, not connected', 'ha-connection R-11', 'night', roomPhone('living', 'night', { stale: true })));

  /* Lamp */
  const lampPhone = (time, key, extra) => () => (
    <Phone
      ground={model(time, VIEW[(extra && extra.view) || 'floor'], PHONE_BOX, extra && extra.blocked === 'stale')} peek={!(extra && extra.pulled)}
      banner={extra && extra.blocked === 'stale' ? 'reconnecting' : null} mic={extra && extra.blocked === 'stale' ? 'disabled' : 'idle'}
      notice={extra && extra.notice}
    >
      <LampPanel lamp={LAMPS[key]} on={time === 'night'} blocked={extra && extra.blocked} more={Boolean(extra && extra.pulled)} />
    </Phone>
  );
  const lampTablet = (key, view) => () => <Tablet ground={model('night', VIEW[view], TABLET_BOX)} fit><LampPanel lamp={LAMPS[key]} on /></Tablet>;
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
  const radiatorPhone = (time, key) => () => (
    <Phone ground={model(time, VIEW.radiator)}><RadiatorPanel radiator={RADIATORS[key]} /></Phone>
  );
  TH.board('device-control', 'dc-radiator-rest', phone('Radiator, idle', 'R-9.1, R-9.8', 'day', radiatorPhone('day', 'idle')));
  TH.board('device-control', 'dc-radiator-rest-night', phone('Radiator, heating', 'R-9.1, R-9.2, R-9.5, R-9.6', 'night', radiatorPhone('night', 'heating')));
  TH.board('device-control', 'dc-radiator-max-night', phone('Radiator at its maximum, no off mode', 'R-9.4, R-9.7', 'night', radiatorPhone('night', 'max')));
  TH.board('device-control', 'dc-radiator-off', phone('Radiator, switched off', 'R-9.6', 'day', radiatorPhone('day', 'off')));
  TH.board('device-control', 'dc-radiator-fahrenheit', phone('Radiator, target in °F', 'R-9.3', 'day', radiatorPhone('day', 'fahrenheit')));
  TH.board('device-control', 'dc-radiator-rest-night-tablet', tablet('Radiator, tablet', 'R-9', 'night', () => (
    <Tablet ground={model('night', VIEW.radiator, TABLET_BOX)} fit><RadiatorPanel radiator={RADIATORS.heating} /></Tablet>
  )));

  /* Speaker */
  const speakerPhone = (time, key, pulled) => () => (
    <Phone ground={model(time, VIEW[key === 'alone' ? 'kitchen' : 'soundbar'])} peek={!pulled}><SpeakerPanel speaker={SPEAKERS[key]} more={Boolean(pulled)} /></Phone>
  );
  TH.board('device-control', 'dc-speaker-rest', phone('Speaker, paused', 'R-10.3', 'day', speakerPhone('day', 'paused')));
  TH.board('device-control', 'dc-speaker-rest-night', phone('Speaker, playing', 'R-10.1, R-10.2, R-10.4, R-10.5, R-10.6', 'night', speakerPhone('night', 'playing')));
  TH.board('device-control', 'dc-speaker-pulled-night', phone('Speaker, with its group', 'R-10.8', 'night', speakerPhone('night', 'playing', true)));
  TH.board('device-control', 'dc-speaker-alone-night', phone('Speaker without previous and next', 'R-10.7', 'night', speakerPhone('night', 'alone', true)));
  TH.board('device-control', 'dc-speaker-rest-night-tablet', tablet('Speaker, tablet', 'R-10', 'night', () => (
    <Tablet ground={model('night', VIEW.soundbar, TABLET_BOX)} fit><SpeakerPanel speaker={SPEAKERS.playing} /></Tablet>
  )));

  /* Robot vacuum */
  const vacuumPhone = (time, key, pulled) => () => (
    <Phone ground={model(time, VIEW.robot)} peek={!pulled}><VacuumPanel robot={ROBOTS[key]} more={Boolean(pulled)} /></Phone>
  );
  const picking = (time, box, picked) => <Model time={time} box={box}><Picked box={box} picked={picked} /></Model>;
  const pickPhone = (time, picked, pulled) => () => (
    <Phone ground={picking(time, PHONE_BOX, picked)} peek={!pulled}><PickPanel picked={picked} /></Phone>
  );
  TH.board('device-control', 'dc-vacuum-rest', phone('Robot vacuum, docked', 'R-11.4, R-21.2', 'day', vacuumPhone('day', 'docked')));
  TH.board('device-control', 'dc-vacuum-rest-night', phone('Robot vacuum, cleaning', 'R-21.1', 'night', vacuumPhone('night', 'cleaning')));
  TH.board('device-control', 'dc-vacuum-pulled-night', phone('Robot vacuum, mode and levels', 'R-12.1 to R-12.3, R-12.5, R-12.6', 'night', vacuumPhone('night', 'cleaning', true)));
  TH.board('device-control', 'dc-vacuum-basic-night', phone('Robot that cannot clean single rooms', 'R-11.7, R-12.4', 'night', vacuumPhone('night', 'basic', true)));
  TH.board('device-control', 'dc-vacuum-pick-night', phone('Pick rooms, nothing picked', 'R-11.4, R-11.5', 'night', pickPhone('night', [])));
  TH.board('device-control', 'dc-vacuum-picked', phone('Pick rooms, two rooms picked', 'R-11.1, R-11.2, R-11.3', 'day', pickPhone('day', PICKED)));
  TH.board('device-control', 'dc-vacuum-list-night', phone('Pick rooms, the list of rooms pulled up', 'R-11.1, R-11.2, R-11.3', 'night', pickPhone('night', PICKED, true)));
  TH.board('device-control', 'dc-vacuum-picked-night-tablet', tablet('Pick rooms, tablet', 'R-11.1, R-11.3', 'night', () => (
    <Tablet ground={picking('night', TABLET_BOX, PICKED)} fit><PickPanel picked={PICKED} /></Tablet>
  )));
  TH.board('device-control', 'dc-vacuum-rest-night-tablet', tablet('Robot vacuum, tablet', 'R-11, R-12, R-21', 'night', () => (
    <Tablet ground={model('night', VIEW.robot, TABLET_BOX)} fit><VacuumPanel robot={ROBOTS.cleaning} /></Tablet>
  )));
})();
