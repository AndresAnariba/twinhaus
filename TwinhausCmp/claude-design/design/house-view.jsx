/*
 * twinhaus feature boards: house-view. Section "house-view", prefix hv.
 * Spec: 02-house-view-spec.md. Brief: house-view-brief.md.
 * Uses the shared components of window.TH. Local compositions (spec section 9): Model (the
 * shared House under a sample camera), Plan (the loading drawing), Weather, the panels.
 * The content of the panels is sample content: device-control, quick-actions and weather
 * draw their own boards.
 *
 * Boards (requirement ids)
 *   hv-home-rest               home level, default view (R-1.1, R-1.2, R-5.3, R-12.1, R-13.1)
 *   hv-home-rest-night         the same over the night house
 *   hv-home-rest-tablet        the panel beside the model (R-11.3)
 *   hv-home-zoomed             zoomed in at home level: the reset-camera button appears (R-6.1, R-6.4, R-7.1, R-7.2, R-7.3)
 *   hv-home-micoff             the assistant is off: no microphone button (R-12.4)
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
    Text, IconButton, Switch, LabeledSlider, Row, SectionTitle, DeviceRow, ActionTile, Snackbar,
    StatusBar, House, TopControls, CanvasText, Sheet, SidePanel, PanelHead, Mic, Scrim, Menu
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------- */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8' };
  const WEATHER = { temperature: '7°', conditions: 'Light rain', detail: 'Sunset at 16:24' };
  const HOME = { title: 'Home', day: 'Lights off, heating off', night: '3 lights on, heating in 4 rooms' };
  const ACTIONS = [
    { icon: 'lamp', label: 'All lights off' },
    { icon: 'radiator', label: 'Radiators to low' },
    { icon: 'speaker', label: 'Pause speakers' },
    { icon: 'vacuum', label: 'Vacuum to dock' }
  ];
  const ROOMS = [
    { name: 'Living room', day: 'Lights off, 21.0°', night: '2 lights on, 19.5°, 2 speakers playing' },
    { name: 'Bedroom', day: 'Lights off, 19.0°', night: '1 light on, 18.0°' },
    { name: 'Bathroom', day: 'Lights off, 22.0°', night: 'Lights off, 21.0°' },
    { name: 'Office', day: 'Lights off, 20.0°', night: 'Lights off, 19.0°, speaker playing' },
    { name: 'Hall', day: 'Lights off', night: 'Lights off' }
  ];
  const ROOM = ROOMS[0];
  /* One device of the open room. day, night: summary, dot, control (switch-on | switch-off | play | pause | a target). */
  const DEVICES = [
    {
      kind: 'lamp', name: 'Floor lamp',
      day: { summary: 'Off', dot: { off: true }, control: 'switch-off' },
      night: { summary: 'On, 60%, warm white', dot: { color: LIGHT.warm }, control: 'switch-on' }
    },
    {
      kind: 'lamp', name: 'Dining pendant',
      day: { summary: 'Off', dot: { off: true }, control: 'switch-off' },
      night: { summary: 'On, 80%, neutral white', dot: { color: LIGHT.neutral }, control: 'switch-on' }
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
      day: { summary: 'Paused', dot: { off: true }, control: 'play' },
      night: { summary: 'Playing, volume 30%', dot: { tone: 'sound' }, control: 'pause' }
    },
    {
      kind: 'speaker', name: 'Kitchen speaker',
      day: { summary: 'Paused', dot: { off: true }, control: 'play' },
      night: { summary: 'Playing, volume 20%', dot: { tone: 'sound' }, control: 'pause' }
    }
  ];
  const AT_REST = 3;   /* device rows the sheet holds at rest: two whole ones and the third cut by the edge, so the list reads as longer */
  const LAMP = { name: DEVICES[0].name, on: 'On', off: 'Off', slider: 'Brightness', level: 0.6, levelText: '60%' };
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
  const besidePanel = 'calc(' + v('panel-width') + ' + 2 * ' + v('space-4') + ')';
  const PHONE_BOX = { top: underControls, left: 0, right: 0, bottom: v('sheet-peek') };
  const TABLET_BOX = { top: v('board-status'), left: 0, right: besidePanel, bottom: 0 };
  const turned = (size) => ({ w: size.h, h: size.w });

  /* ---- The model under a camera ------------------------------------------------------------ */
  /* view: one of VIEW, or nothing for the home framing. The 3D view fills the window, so the
     zoomed model runs on under the buttons and the panel; box is only where it is framed. */
  function Model({ time, box, view, opacity = 1 }) {
    if (!view) {
      return <div style={{ ...whole, opacity: opacity }}><House time={time} box={box} /></div>;
    }
    const shift = 'translate(' + (50 - view.x * 100) + '%, ' + (50 - view.y * 100) + '%)';
    return (
      <div style={{ position: 'absolute', ...box, display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 'none', width: '100%', aspectRatio: IMAGE.w + ' / ' + IMAGE.h, transform: 'scale(' + view.zoom + ') ' + shift }}>
          <House time={time} box={whole} />
        </div>
      </div>
    );
  }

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

  function HomePanel({ time, rooms }) {
    return (
      <div>
        <PanelHead title={HOME.title} summary={HOME[time]} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
          {ACTIONS.map((action) => <ActionTile key={action.label} icon={action.icon} label={action.label} />)}
        </div>
        {rooms ? <SectionTitle>Rooms</SectionTitle> : null}
        {rooms ? ROOMS.map((room, i) => (
          <Row key={room.name} title={room.name} subtitle={room[time]} trailing="chevron" divider={i < ROOMS.length - 1} />
        )) : null}
      </div>
    );
  }

  function control(state) {
    if (state.target) { return <Text role="title">{state.target}</Text>; }
    if (state.control === 'play' || state.control === 'pause') { return <IconButton icon={state.control} kind="fill" />; }
    return <Switch on={state.control === 'switch-on'} />;
  }

  /* The close button leaves the level: the room panel closes to home, the device panel to its room. */
  const leave = <IconButton icon="close" kind="fill" />;

  function RoomPanel({ time, count = DEVICES.length }) {
    const shown = DEVICES.slice(0, count);
    return (
      <div>
        <PanelHead title={ROOM.name} summary={ROOM[time]} trailing={leave} />
        {shown.map((device, i) => (
          <DeviceRow
            key={device.name} kind={device.kind} name={device.name} summary={device[time].summary} dot={device[time].dot}
            trailing={control(device[time])} divider={i < shown.length - 1 || count < DEVICES.length}
          />
        ))}
      </div>
    );
  }

  function DevicePanel({ time }) {
    const on = time === 'night';
    return (
      <div>
        <PanelHead title={LAMP.name} summary={ROOM.name} trailing={leave} />
        <Row title={on ? LAMP.on : LAMP.off} trailing={<Switch on={on} />} divider={false} />
        <div style={{ padding: '0 ' + v('space-6') }}>
          <LabeledSlider
            label={LAMP.slider} valueText={on ? LAMP.levelText : null} value={on ? LAMP.level : 0}
            dot={on ? LIGHT.warm : null} state={on ? 'default' : 'disabled'}
          />
        </div>
      </div>
    );
  }

  /* ---- The frame of the house screen ------------------------------------------------------------ */
  /* ground: what stands in the model's place (Model or Plan). reset: the reset-camera button.
     mic: the assistant is on. notice: a snackbar in the line of the mic. weather: home level only.
     narrow: tablet in portrait, the sheet is content-max and its gutters wide, centred, the mic on its edge. */
  function Phone({ ground, reset, mic = true, notice, weather, peek = true, narrow, children }) {
    return (
      <div style={whole}>
        {ground}
        <StatusBar />
        <TopControls left={<IconButton icon="menu" kind="float" />} right={reset ? <IconButton icon="reset" kind="float" /> : null} />
        {weather ? <Weather /> : null}
        <div style={narrow ? { position: 'absolute', top: 0, bottom: 0, left: '50%', transform: 'translateX(-50%)', width: 'calc(' + v('content-max') + ' + 2 * ' + v('space-6') + ')' } : null}>
        <Sheet peek={peek}>
          {children}
          {/* rides on the sheet's edge, at any height of the sheet */}
          <div style={{
            position: 'absolute', left: v('space-4'), right: v('space-4'), bottom: 'calc(100% + ' + v('space-4') + ')',
            display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', gap: v('space-2')
          }}>
            {notice ? <div style={{ flex: 1, minWidth: 0 }}>{notice}</div> : null}
            {mic ? <Mic /> : null}
          </div>
        </Sheet>
        </div>
      </div>
    );
  }

  /* Width 840 and more (a tablet in landscape, a phone in landscape): the panel beside the model. */
  function Tablet({ ground, reset, notice, weather, over, fit, children }) {
    const end = 'calc(' + besidePanel + ' + ' + v('space-2') + ')';
    return (
      <div style={whole}>
        {ground}
        <StatusBar />
        <TopControls end={end} left={<IconButton icon="menu" kind="float" />} right={reset ? <IconButton icon="reset" kind="float" /> : null} />
        {weather ? <Weather /> : null}
        <div style={{
          position: 'absolute', left: v('space-6'), right: end, bottom: v('space-6'),
          display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: v('space-4')
        }}>
          <div style={{ minWidth: v('panel-width'), maxWidth: v('content-max') }}>{notice}</div>
          <Mic />
        </div>
        <SidePanel fit={fit}>{children}</SidePanel>
        {over}
      </div>
    );
  }

  const error = <Snackbar text={COPY.error} action={COPY.retry} over="canvas" />;
  const board = (title, covers, time, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = (title, covers, time, render) => board(title, covers, time, TH.SIZE.phone, render);
  const tablet = (title, covers, time, render) => board(title, covers, time, TH.SIZE.tablet, render);

  /* ---- Boards: home level ---------------------------------------------------------------------- */
  const homePhone = (time, extra) => () => (
    <Phone ground={<Model time={time} box={PHONE_BOX} view={extra && extra.view} />} weather={!(extra && extra.view)} reset={extra && extra.reset} mic={!(extra && extra.micOff)}>
      <HomePanel time={time} />
    </Phone>
  );
  TH.board('house-view', 'hv-home-rest', phone('Home level', 'R-1.1, R-1.2, R-5.3, R-12.1, R-13.1', 'day', homePhone('day')));
  TH.board('house-view', 'hv-home-rest-night', phone('Home level, night', 'R-1.1, R-1.2, R-12.1, R-13.1', 'night', homePhone('night')));
  TH.board('house-view', 'hv-home-rest-tablet', tablet('Home level, tablet', 'R-1.1, R-11.3', 'day', () => (
    <Tablet ground={<Model time="day" box={TABLET_BOX} />} weather><HomePanel time="day" rooms /></Tablet>
  )));
  TH.board('house-view', 'hv-home-zoomed', phone('Home level, zoomed in: reset camera', 'R-6.1, R-6.4, R-7.1, R-7.2, R-7.3', 'day', homePhone('day', { view: VIEW.zoomed, reset: true })));
  TH.board('house-view', 'hv-home-micoff', phone('Home level, assistant off', 'R-12.4', 'night', homePhone('night', { micOff: true })));

  /* ---- Boards: room level ---------------------------------------------------------------------- */
  const roomModel = (time, box) => <Model time={time} box={box} view={VIEW.room} />;
  const roomPhone = (time) => () => <Phone ground={roomModel(time, PHONE_BOX)}><RoomPanel time={time} count={AT_REST} /></Phone>;
  const roomTablet = (time) => () => <Tablet ground={roomModel(time, TABLET_BOX)}><RoomPanel time={time} /></Tablet>;
  TH.board('house-view', 'hv-room-rest', phone('Room level', 'R-2.1, R-2.2, R-4.2, R-5.2, R-11.1, R-12.2, R-13.2', 'day', roomPhone('day')));
  TH.board('house-view', 'hv-room-rest-night', phone('Room level, night', 'R-2.1, R-11.1, R-12.2, R-13.2', 'night', roomPhone('night')));
  TH.board('house-view', 'hv-room-pulled', phone('Room level, sheet pulled up', 'R-11.2', 'night', () => (
    <Phone ground={roomModel('night', PHONE_BOX)} peek={false}><RoomPanel time="night" /></Phone>
  )));
  TH.board('house-view', 'hv-room-rest-tablet', tablet('Room level, tablet', 'R-2.1, R-11.3', 'day', roomTablet('day')));
  TH.board('house-view', 'hv-room-rest-night-tablet', tablet('Room level, tablet, night', 'R-2.1, R-11.3', 'night', roomTablet('night')));
  TH.board('house-view', 'hv-room-portrait-tablet', board('Room level, tablet in portrait', 'R-10.2, R-10.3, R-11', 'day', turned(TH.SIZE.tablet), () => (
    <Phone ground={roomModel('day', PHONE_BOX)} narrow><RoomPanel time="day" count={AT_REST} /></Phone>
  )));
  TH.board('house-view', 'hv-room-landscape', board('Room level, phone in landscape', 'R-10.1, R-10.3', 'night', turned(TH.SIZE.phone), roomTablet('night')));

  /* ---- Boards: device level -------------------------------------------------------------------- */
  const deviceModel = (time, box) => <Model time={time} box={box} view={VIEW.device} />;
  const devicePhone = (time) => () => <Phone ground={deviceModel(time, PHONE_BOX)}><DevicePanel time={time} /></Phone>;
  TH.board('house-view', 'hv-device-rest', phone('Device level', 'R-3.1, R-3.2, R-3.3, R-4.1, R-5.1, R-12.3, R-13.3, R-14', 'day', devicePhone('day')));
  TH.board('house-view', 'hv-device-rest-night', phone('Device level, night', 'R-3.1, R-3.3, R-12.3, R-13.3', 'night', devicePhone('night')));
  TH.board('house-view', 'hv-device-rest-tablet', tablet('Device level, tablet', 'R-3.3, R-11.3', 'night', () => (
    <Tablet ground={deviceModel('night', TABLET_BOX)} fit><DevicePanel time="night" /></Tablet>
  )));

  /* ---- Boards: the loading animation, as still frames (spec section 6 has the motion) ------------- */
  const loadingPhone = (time, frame) => () => (
    <Phone
      weather
      ground={(
        <div style={whole}>
          {frame === FRAME.reveal ? <Model time={time} box={PHONE_BOX} opacity={frame.model} /> : null}
          <Plan box={PHONE_BOX} frame={frame} />
        </div>
      )}
    >
      <HomePanel time={time} />
    </Phone>
  );
  TH.board('house-view', 'hv-loading-outline', phone('Loading 1: the outer wall is drawn', 'R-8.1', 'day', loadingPhone('day', FRAME.outline)));
  TH.board('house-view', 'hv-loading-plan', phone('Loading 2: the plan waits, room by room', 'R-8.1, R-8.3', 'day', loadingPhone('day', FRAME.plan)));
  TH.board('house-view', 'hv-loading-plan-night', phone('Loading 2, night', 'R-8.1, R-8.3', 'night', loadingPhone('night', FRAME.plan)));
  TH.board('house-view', 'hv-loading-plan-tablet', tablet('Loading 2, tablet', 'R-8.1', 'day', () => (
    <Tablet ground={<Plan box={TABLET_BOX} frame={FRAME.plan} />} weather><HomePanel time="day" rooms /></Tablet>
  )));
  TH.board('house-view', 'hv-loading-reveal', phone('Loading 3: the model takes the place of the plan', 'R-8.2', 'day', loadingPhone('day', FRAME.reveal)));

  /* ---- Boards: the 3D house can't be shown ----------------------------------------------------- */
  const errorPhone = (time) => () => (
    <Phone ground={<Plan box={PHONE_BOX} frame={FRAME.error} />} weather notice={error}><HomePanel time={time} /></Phone>
  );
  TH.board('house-view', 'hv-error-shown', phone('The 3D house can\'t be shown', 'R-9.1, R-9.2, R-9.3, R-9.4', 'day', errorPhone('day')));
  TH.board('house-view', 'hv-error-shown-night', phone('The 3D house can\'t be shown, night', 'R-9.1, R-9.3', 'night', errorPhone('night')));
  TH.board('house-view', 'hv-error-shown-tablet', tablet('The 3D house can\'t be shown, tablet', 'R-9.1, R-9.3', 'day', () => (
    <Tablet ground={<Plan box={TABLET_BOX} frame={FRAME.error} />} weather notice={error}><HomePanel time="day" rooms /></Tablet>
  )));

  /* ---- Board: the menu on a tablet --------------------------------------------------------------- */
  TH.board('house-view', 'hv-menu-open-tablet', tablet('Menu, tablet', 'R-13.1', 'day', () => (
    <Tablet
      ground={<Model time="day" box={TABLET_BOX} />} weather
      over={<div style={whole}><Scrim /><Menu entries={MENU} footer={MENU_FOOTER} current="Home" /><StatusBar over="page" /></div>}
    >
      <HomePanel time="day" rooms />
    </Tablet>
  )));
})();
