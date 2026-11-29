/*
 * twinhaus feature boards: rooms. Section "rooms", prefix rm.
 * Spec: 06-rooms-spec.md. Brief: rooms-brief.md.
 * Uses the shared components of window.TH, among them SceneTile, Reason, the device rows
 * (DeviceList) and the lamp's panel (LampPanel). Local compositions (spec section 8): KeyPlan
 * (the plan of the home with one room marked), Panes (list and room side by side on a tablet).
 * The scene editor and the list for managing scenes belong to scenes.
 *
 * Boards (requirement ids)
 *   rm-list-content          Rooms: every room of the model, alphabetical (R-1.1, R-11.1, R-13.1, R-13.2, R-14.1)
 *   rm-list-offline          the same while Home Assistant is not connected (R-12.1, R-25.1)
 *   rm-list-long             a long name and a long summary: one line each, cut with an ellipsis (R-1.1, R-11.1)
 *   rm-room-long             a long name in the scrolled head beside the banner: the name gives way (R-11.1, R-25.1)
 *   rm-room-content          a room: the head tinted, show in the house, scenes as swatches, lamps in their light (R-2.1, R-2.2, R-3, R-6.1, R-7.1, R-11.2, R-15.1, R-15.2, R-18.1, R-19, R-23, R-24.1, R-26.1)
 *   rm-room-scrolled         the end of the same page: not in the model yet, rename (R-5.1, R-5.2, R-8.1)
 *   rm-room-empty            a room without devices and without scenes: the head as it always was (R-20.1, R-20.2, R-26.2)
 *   rm-room-noarea           a room that goes with no area: the model's name, no rename (R-13.2, R-20.2)
 *   rm-room-offline          not connected: last known states, controls and scenes disabled (R-12.1, R-12.2, R-25.1)
 *   rm-room-offlineend       the end of the same page: renaming disabled, with the reason (R-12.3)
 *   rm-room-limited          not an administrator: renaming disabled, with the reason (R-9.1, R-9.2)
 *   rm-room-failed           a command failed: the state is back, a short message (R-4.1, R-4.2)
 *   rm-room-device           the device controls on top of the room (R-16.1, R-16.2)
 *   rm-rename-content        rename a room: the name as it is (R-8.1)
 *   rm-rename-typed          a new name is in the field (R-8.1, R-8.2)
 *   rm-rename-saving         Home Assistant is asked (R-8.1)
 *   rm-rename-empty          an empty name is refused (R-21.1)
 *   rm-rename-taken          a name another area has is refused (R-21.2)
 *   rm-rename-shared         two rooms go with this area: both get the name (R-22.1)
 *   rm-rename-failed         Home Assistant said no: the old name stays (R-10.1, R-10.2)
 *   rm-room-content-tablet   tablet: the list beside the room (R-1.1, R-2.1, R-6.1)
 *   rm-room-device-tablet    tablet: the device controls on top (R-16.1)
 *   rm-rename-typed-tablet   tablet: rename in the room's pane (R-8.1)
 */
(function () {
  const v = TH.v;
  const {
    Icon, Text, Button, IconButton, Field, Row, SectionTitle, Reason, LightDot, ActionTile, SceneTile,
    Note, Snackbar, StatusBar, Sheet, SidePanel, Scrim, AppBar, Page, DeviceList, LampPanel
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home in the evening, all invented) ---- */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B' };
  const USER = { limited: 'Sam' };
  /* The rooms of the model, by name. dot: the light of the brightest lamp that is on; none when no lamp is
     on, so a dot always means light. */
  const ROOMS = [
    { key: 'bathroom', name: 'Bathroom', summary: 'No devices yet', dot: null },
    { key: 'bedroom', name: 'Bedroom', summary: '1 light on, 18.0°', dot: { color: LIGHT.warm } },
    { key: 'hall', name: 'Hall', summary: '1 light on, robot cleaning', dot: { color: LIGHT.neutral } },
    { key: 'living', name: 'Living room', summary: '4 lights on, 19.5°, 2 speakers playing', dot: { color: LIGHT.neutral } },
    { key: 'office', name: 'Office', summary: 'Lights off, 19.0°, speaker playing', dot: null }
  ];
  /* A long name and a long summary, for the boards that show what gives way (rm-list-long, rm-room-long). */
  const LONG = { key: 'living', name: 'Living room and open kitchen', summary: '4 lights on, 19.5°, 2 speakers playing, robot cleaning' };
  const OFF = { summary: 'Off', dot: { off: true }, control: 'switch-off' };
  /* A lamp that is on. level: the short summary of its tile. color: its colour, or the white of its colour
     temperature; a lamp that reports neither is shown warm white (device-control R-23.5). */
  const on = (level, color) => ({ summary: 'On, ' + level, level: level, dot: { color: color }, control: 'switch-on' });
  const PLAYING = 'Paper Lanterns, The Low Tide';   /* what the two speakers play: title, artist (as in device-control.jsx) */
  /* One room opened. area: false = the room goes with no area in Home Assistant. scenes: name and the lights
     of its lamps; active: the scene applied last. A device (the shape of the shared DeviceList): summary, detail,
     dot, control (switch-on | switch-off | pause) or target; blocked: Home Assistant reports it as unavailable.
     unplaced: not in the model yet. */
  const ROOM = {
    living: {
      name: 'Living room', area: true, active: 'Evening',
      scenes: [
        { name: 'Evening', lights: [LIGHT.warm, LIGHT.amber, LIGHT.warm] },
        { name: 'Read', lights: [LIGHT.neutral, LIGHT.neutral, LIGHT.warm] },
        { name: 'Dinner', lights: [LIGHT.amber, LIGHT.warm] }
      ],
      devices: [
        { kind: 'lamp', name: 'Floor lamp', ...on('60%', LIGHT.warm) },
        { kind: 'lamp', name: 'Dining pendant', ...on('80%', LIGHT.neutral) },
        { kind: 'lamp', name: 'Kitchen spots', ...on('70%', LIGHT.warm) },
        { kind: 'lamp', name: 'Uplight', summary: 'Unreachable', dot: { off: true }, control: 'switch-off', blocked: true },
        { kind: 'radiator', name: 'Radiator', summary: 'Heating, now 19.5°', dot: { tone: 'heat' }, target: '21.0°' },
        { kind: 'speaker', name: 'Soundbar', summary: 'Playing, 30%, with Kitchen speaker', detail: PLAYING, dot: { tone: 'sound' }, control: 'pause' },
        { kind: 'speaker', name: 'Kitchen speaker', summary: 'Playing, 20%, with Soundbar', detail: PLAYING, dot: { tone: 'sound' }, control: 'pause' }
      ],
      unplaced: [{ kind: 'lamp', name: 'Shelf light', ...on('40%', LIGHT.amber) }]
    },
    hall: {
      name: 'Hall', area: false, scenes: [],
      devices: [
        { kind: 'lamp', name: 'Ceiling light', ...on('50%', LIGHT.neutral) },
        { kind: 'vacuum', name: 'Robot vacuum', summary: 'Cleaning, 62% battery', dot: { tone: 'clean' } }
      ],
      unplaced: [{ kind: 'lamp', name: 'Coat rack light', ...OFF }]
    },
    bathroom: { name: 'Bathroom', area: true, scenes: [], devices: [], unplaced: [] }
  };
  const TAIL = 4;   /* rm-room-scrolled starts at this device of the list */
  const LAMP = { name: 'Floor lamp', room: 'Living room', color: LIGHT.warm, level: 0.6, levelText: '60%' };

  const COPY = {
    rooms: 'Rooms', show: 'Show in the house', scenes: 'Scenes', edit: 'Edit', add: 'Add scene', noScenes: 'No scenes yet',
    devices: 'Devices', unplaced: 'Not in the model yet',
    empty: 'No devices in this room yet', emptyAction: 'Devices and model',
    rename: 'Rename', renameLine: 'Changes the name in Home Assistant',
    /* One sentence under a row or a field: no period at its end (spec section 9). */
    notAdmin: USER.limited + ' is not an administrator in Home Assistant, so the room can\'t be renamed from the app',
    notConnected: 'Home Assistant isn\'t connected, so the room can\'t be renamed',
    noArea: 'Hall goes with no area in Home Assistant, so it keeps the model\'s name and can\'t be renamed',
    failed: 'Couldn\'t switch off Floor lamp',
    renameTitle: 'Rename ', nameHome: 'Name in Home Assistant', save: 'Save name',
    renameHelp: 'The area in Home Assistant gets this name too'
  };
  /* One entry per state of the rename screen. room: the name the room has. value: what is in the field.
     field: the Field state. button: the state of "Save name". error, note: what stands in the message place
     instead of the help line. */
  const RENAME = {
    content: { room: 'Living room', value: 'Living room', button: 'disabled' },
    typed: { room: 'Living room', value: 'Lounge' },
    saving: { room: 'Living room', value: 'Lounge', field: 'default', button: 'loading' },
    empty: { room: 'Living room', value: '', field: 'error', error: 'Enter a name for the room' },
    taken: { room: 'Living room', value: 'Office', field: 'error', error: 'Another area in Home Assistant is already called Office' },
    shared: {
      room: 'Upstairs', value: 'First floor',
      note: { tone: 'caution', title: 'Two rooms get this name', body: 'Bedroom and Office of the model share this area' }
    },
    failed: {
      room: 'Living room', value: 'Lounge', field: 'default',
      note: { tone: 'danger', title: 'Couldn\'t rename it in Home Assistant', body: 'The name stays Living room' }
    }
  };

  /* The plan of the example home in metres between wall centres and the direction a metre takes in the
     model's view (as in house-view.jsx). The app projects the room polygons of manifest.json with the
     manifest's camera. Geometry, not design values. */
  const PLAN = {
    east: [60, -34.2], south: [60, 34.2], box: '-20 -20 1180 690', rise: 376.2,
    rooms: {
      living: [[0, 0], [5.6, 0], [5.6, 8], [0, 8]],
      hall: [[5.6, 2.8], [7.2, 2.8], [7.2, 8], [5.6, 8]],
      bedroom: [[5.6, 0], [11, 0], [11, 2.8], [5.6, 2.8]],
      bathroom: [[7.2, 2.8], [11, 2.8], [11, 5], [7.2, 5]],
      office: [[7.2, 5], [11, 5], [11, 8], [7.2, 8]]
    }
  };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const gutter = '0 ' + v('space-6');
  const stack = (gap) => ({ display: 'flex', flexDirection: 'column', gap: v(gap) });

  /* ---- Local compositions ---------------------------------------------------------------------- */
  /* Where a room is: the plan as the model shows it, the room in ink. */
  function KeyPlan({ room }) {
    const at = ([x, y]) => (x * PLAN.east[0] + y * PLAN.south[0]).toFixed(1) + ' ' + (PLAN.rise + x * PLAN.east[1] + y * PLAN.south[1]).toFixed(1);
    const outline = (key) => 'M' + PLAN.rooms[key].map(at).join('L') + 'Z';
    const others = Object.keys(PLAN.rooms).filter((key) => key !== room);
    return (
      <svg viewBox={PLAN.box} aria-hidden="true" style={{ width: v('size-tile'), flex: 'none' }}>
        {others.map((key) => (
          <path key={key} d={outline(key)} vectorEffect="non-scaling-stroke" style={{ fill: 'none', stroke: v('outline'), strokeWidth: v('border'), strokeLinejoin: 'round' }} />
        ))}
        <path d={outline(room)} vectorEffect="non-scaling-stroke" style={{ fill: v('text'), stroke: v('text'), strokeWidth: v('border'), strokeLinejoin: 'round' }} />
      </svg>
    );
  }

  /* The end of a row that opens a room: the key plan, then the chevron (open: its place, kept empty). */
  const opens = (plan, open) => (
    <span style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
      {plan}{open ? <span style={{ width: v('size-icon'), flex: 'none' }} /> : <Icon name="chevron" tone="text-tertiary" />}
    </span>
  );

  /* ---- Rooms ------------------------------------------------------------------------------------- */
  /* The page's name stays on one line and ends with an ellipsis when it is too long (a Row's title does by itself). */
  const oneLine = (text) => <span style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{text}</span>;

  /* current: the room that is open beside the list (tablet): Row state="selected", the key plan stays in its
     column. long: one room has a long name and a long summary. */
  function RoomList({ stale, current, long }) {
    return ROOMS.map((entry, i) => {
      const room = long && entry.key === LONG.key ? { ...entry, ...LONG } : entry;
      const open = room.key === current;
      return (
        <Row
          key={room.key} title={room.name} subtitle={room.summary} mark={room.dot ? <LightDot {...room.dot} /> : null}
          trailing={opens(<KeyPlan room={room.key} />, open)} state={open ? 'selected' : stale ? 'stale' : 'default'}
          divider={i < ROOMS.length - 1 && ROOMS[i + 1].key !== current}
        />
      );
    });
  }

  /* ---- A room ------------------------------------------------------------------------------------ */
  /* limited: not an administrator. Scenes are applied, never added or changed (scenes R-33.2): "Add scene" and
     "Edit" are disabled; the reason stands where scenes are listed (sc-list-limited). */
  function Scenes({ room, stale, limited }) {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingRight: v('space-2') }}>
          <div style={{ flex: 1 }}><SectionTitle>{COPY.scenes}</SectionTitle></div>
          {room.scenes.length ? <Button kind="quiet" size="control-sm" state={limited ? 'disabled' : 'default'}>{COPY.edit}</Button> : null}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), alignItems: 'center', padding: gutter }}>
          {room.scenes.map((scene) => (
            <SceneTile key={scene.name} name={scene.name} lights={scene.lights} state={stale ? 'disabled' : scene.name === room.active ? 'active' : 'default'} />
          ))}
          <ActionTile icon="plus" label={COPY.add} state={limited ? 'disabled' : 'default'} />
          {room.scenes.length ? null : <Text role="caption" tone="text-secondary" style={{ paddingLeft: v('space-2') }}>{COPY.noScenes}</Text>}
        </div>
      </div>
    );
  }

  /* state: content | offline | limited. tail: the page has scrolled, the list starts at that device. */
  function RoomBody({ id, state = 'content', tail }) {
    const room = ROOM[id];
    const stale = state === 'offline';
    const why = !room.area ? COPY.noArea : stale ? COPY.notConnected : state === 'limited' ? COPY.notAdmin : null;
    const none = !room.devices.length && !room.unplaced.length;
    return (
      <div>
        {tail ? null : <Row title={COPY.show} trailing={opens(<KeyPlan room={id} />)} divider={false} />}
        {tail ? null : <Scenes room={room} stale={stale} limited={state === 'limited'} />}
        {tail ? null : <SectionTitle>{COPY.devices}</SectionTitle>}
        {none ? (
          <div style={{ ...stack('space-4'), alignItems: 'flex-start', padding: gutter }}>
            <Text role="body" tone="text-secondary">{COPY.empty}</Text>
            <Button kind="secondary" size="control-sm">{COPY.emptyAction}</Button>
          </div>
        ) : null}
        <DeviceList devices={room.devices.slice(tail || 0)} stale={stale} lamps="tiles" />
        {room.unplaced.length ? <SectionTitle>{COPY.unplaced}</SectionTitle> : null}
        <DeviceList devices={room.unplaced} stale={stale} lamps="tiles" />
        <div style={{ marginTop: v('space-6') }}>
          {why ? <Reason title={COPY.rename} body={why} /> : <Row title={COPY.rename} subtitle={COPY.renameLine} trailing="chevron" divider={false} />}
        </div>
      </div>
    );
  }

  /* The light of the room's lamps that are on, in the order of the lamps: what tints the room's head (R-26).
     None while not connected: a last known light is not shown as light, the head keeps its normal look. */
  const lightsOf = (id, state) => (state === 'offline' ? [] : ROOM[id].devices.concat(ROOM[id].unplaced)
    .filter((device) => device.control === 'switch-on' && device.dot.color && !device.blocked)
    .map((device) => device.dot.color));

  /* The device controls on top of Rooms: the shared panel of device-control, at rest (dc-lamp-rest-night). */
  const lampPanel = <LampPanel lamp={LAMP} on more={false} />;

  /* ---- Rename a room ----------------------------------------------------------------------------- */
  /* The message place between the field and the button is always size-control high: it holds the help line, an
     error or a notice of two lines, and "Save name" never moves. */
  function RenameForm({ state }) {
    const r = RENAME[state];
    return (
      <div style={{ padding: gutter }}>
        <Field label={COPY.nameHome} value={r.value} state={r.field || 'focus'} />
        <div style={{ height: v('size-control'), marginTop: v('space-4'), marginBottom: v('space-6') }}>
          {r.note ? <Note tone={r.note.tone} title={r.note.title} body={r.note.body} /> : (
            <Text role="caption" tone={r.error ? 'danger' : 'text-secondary'}>{r.error || COPY.renameHelp}</Text>
          )}
        </div>
        <Button full state={r.button}>{COPY.save}</Button>
      </div>
    );
  }

  /* ---- Tablet: the list beside the room ------------------------------------------------------------ */
  /* title: the head of the second pane. close: the pane holds a sub-page, which closes with a close button at
     the end of its head (the only back arrow is the list's). over: what stands on top, on a scrim, in the
     room's pane. */
  function Panes({ current, title, close, over, light, children }) {
    const columns = { display: 'flex', justifyContent: 'center', height: '100%' };
    return (
      <div style={whole}>
        <StatusBar over="page" />
        <div style={columns}>
          <div style={{ width: v('panel-width'), flex: 'none' }}>
            <AppBar title={COPY.rooms} />
            <RoomList current={current} />
          </div>
          <div style={{ width: v('border'), flex: 'none', background: v('hairline'), marginTop: v('board-status') }} />
          <div style={{ width: v('content-max'), flex: 'none' }}>
            <AppBar title={title} back={false} light={light} trailing={close ? <IconButton icon="close" /> : null} />
            {children}
          </div>
        </div>
        {over ? (
          <div style={whole}>
            <Scrim />
            <div style={{ ...whole, ...columns }}>
              <div style={{ width: 'calc(' + v('panel-width') + ' + ' + v('border') + ')', flex: 'none' }} />
              <div style={{ position: 'relative', width: v('content-max'), flex: 'none' }}>{over}</div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  /* ---- Boards -------------------------------------------------------------------------------------- */
  const page = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.phone, render: render });
  const tablet = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.tablet, render: render });
  const notice = (
    <div style={{ position: 'absolute', left: v('space-4'), right: v('space-4'), bottom: 'calc(' + v('board-nav') + ' + ' + v('space-4') + ')' }}>
      <Snackbar text={COPY.failed} />
    </div>
  );
  const room = (id, extra) => () => (
    <Page
      title={oneLine(extra && extra.long ? LONG.name : ROOM[id].name)} compact={Boolean(extra && extra.tail)} banner={extra && extra.state === 'offline' ? 'offline' : null}
      light={lightsOf(id, extra && extra.state)}
      over={extra && extra.device ? <Sheet peek={false} handle={false}>{lampPanel}</Sheet> : null}
    >
      <RoomBody id={id} state={extra && extra.state} tail={extra && extra.tail} />
      {extra && extra.failed ? notice : null}
    </Page>
  );
  const rename = (state) => () => <Page title={COPY.renameTitle + RENAME[state].room}><RenameForm state={state} /></Page>;

  /* Rooms */
  TH.board('rooms', 'rm-list-content', page('Rooms', 'R-1.1, R-11.1, R-13.1, R-13.2, R-14.1', () => <Page title={COPY.rooms}><RoomList /></Page>));
  TH.board('rooms', 'rm-list-offline', page('Rooms: not connected', 'R-12.1, R-25.1', () => <Page title={COPY.rooms} banner="offline"><RoomList stale /></Page>));
  TH.board('rooms', 'rm-list-long', page('Rooms: a long name and a long summary', 'R-1.1, R-11.1', () => <Page title={COPY.rooms}><RoomList long /></Page>));

  /* A room */
  TH.board('rooms', 'rm-room-content', page('A room', 'R-2.1, R-2.2, R-3, R-6.1, R-7.1, R-11.2, R-15.1, R-15.2, R-18.1, R-19, R-23, R-24.1, R-26.1', room('living')));
  TH.board('rooms', 'rm-room-scrolled', page('A room, the end of the page', 'R-5.1, R-5.2, R-8.1', room('living', { tail: TAIL })));
  TH.board('rooms', 'rm-room-empty', page('A room without devices and scenes', 'R-20.1, R-20.2, R-26.2', room('bathroom')));
  TH.board('rooms', 'rm-room-noarea', page('A room that goes with no area', 'R-13.2, R-20.2', room('hall')));
  TH.board('rooms', 'rm-room-offline', page('A room: not connected', 'R-12.1, R-12.2, R-25.1', room('living', { state: 'offline' })));
  TH.board('rooms', 'rm-room-offlineend', page('A room: not connected, the end of the page', 'R-12.3', room('living', { tail: TAIL, state: 'offline' })));
  TH.board('rooms', 'rm-room-long', page('A room: a long name beside the banner', 'R-11.1, R-25.1', room('living', { tail: TAIL, state: 'offline', long: true })));
  TH.board('rooms', 'rm-room-limited', page('A room: not an administrator', 'R-9.1, R-9.2', room('living', { tail: TAIL, state: 'limited' })));
  TH.board('rooms', 'rm-room-failed', page('A room: a command failed', 'R-4.1, R-4.2', room('living', { failed: true })));
  TH.board('rooms', 'rm-room-device', page('A room: device controls on top', 'R-16.1, R-16.2', room('living', { device: true })));

  /* Rename a room */
  TH.board('rooms', 'rm-rename-content', page('Rename a room', 'R-8.1', rename('content')));
  TH.board('rooms', 'rm-rename-typed', page('Rename a room: a new name', 'R-8.1, R-8.2', rename('typed')));
  TH.board('rooms', 'rm-rename-saving', page('Rename a room: saving', 'R-8.1', rename('saving')));
  TH.board('rooms', 'rm-rename-empty', page('Rename a room: empty name', 'R-21.1', rename('empty')));
  TH.board('rooms', 'rm-rename-taken', page('Rename a room: name already used', 'R-21.2', rename('taken')));
  TH.board('rooms', 'rm-rename-shared', page('Rename a room: two rooms share the area', 'R-22.1', rename('shared')));
  TH.board('rooms', 'rm-rename-failed', page('Rename a room: Home Assistant said no', 'R-10.1, R-10.2', rename('failed')));

  /* Tablet */
  TH.board('rooms', 'rm-room-content-tablet', tablet('Rooms, tablet: the list beside the room', 'R-1.1, R-2.1, R-6.1', () => (
    <Panes current="living" title={ROOM.living.name} light={lightsOf('living')}><RoomBody id="living" /></Panes>
  )));
  TH.board('rooms', 'rm-room-device-tablet', tablet('Rooms, tablet: device controls on top', 'R-16.1', () => (
    <Panes current="living" title={ROOM.living.name} light={lightsOf('living')} over={<SidePanel fit>{lampPanel}</SidePanel>}><RoomBody id="living" /></Panes>
  )));
  TH.board('rooms', 'rm-rename-typed-tablet', tablet('Rename a room, tablet', 'R-8.1', () => (
    <Panes current="living" title={COPY.renameTitle + RENAME.typed.room} close><RenameForm state="typed" /></Panes>
  )));
})();
