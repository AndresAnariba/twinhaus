/*
 * twinhaus feature boards: heating. Section "heating", prefix ht.
 * Spec: 07-heating-spec.md. Brief: heating-brief.md.
 * Uses the shared components of window.TH, among them Page, Row, DeviceList (the radiator rows of
 * device-control), StateBlock and Snackbar. Local compositions (spec section 6): Dial (the ring for a
 * room's target temperature with "Boost" in its centre, a mark for the measured temperature, minus and
 * plus under its ends), Figure, Boost, Panes (list and room side by side on a tablet,
 * the same arrangement as in rooms.jsx).
 * Heating schedules and the holiday pause belong to automations; here only their names are shown.
 *
 * Boards (requirement ids)
 *   ht-list-content          Heating: every radiator, grouped by room, measured and target (R-1.1, R-2, R-8.4, R-14.1, R-15)
 *   ht-list-empty            no radiator is linked (R-12.1, R-12.2)
 *   ht-list-offline          not connected: last known states (R-7.1, R-7.2)
 *   ht-list-unreachable      a radiator Home Assistant reports as unavailable (R-13.1)
 *   ht-dial-content          a room: the dial, Boost, the mode above, the measured temperature below (R-3, R-4.1 to R-4.3, R-5.1, R-5.2, R-10, R-15.1)
 *   ht-dial-manual           the dial was turned while a schedule is active (R-3.5, R-4.2, R-11.2)
 *   ht-dial-boost            a boost runs (R-9.1, R-9.2)
 *   ht-dial-noboost          radiators without a boost, not heating (R-5.4, R-15.2)
 *   ht-dial-holiday          the holiday pause is on (R-16.1)
 *   ht-dial-several          a room with several radiators (R-8.3, R-8.4, R-14.1)
 *   ht-dial-fahrenheit       temperatures in the other unit (R-6.1, R-6.2)
 *   ht-dial-failed           a command failed: the state is back, a short message (R-4.4, R-5.3)
 *   ht-dial-offline          not connected: dial and Boost disabled (R-7.1 to R-7.3)
 *   ht-dial-unreachable      the room's radiator is unavailable (R-13.1, R-13.2)
 *   ht-dial-content-tablet   tablet: the list beside the room's dial (R-2, R-3.1)
 *   ht-dial-several-tablet   tablet: a room with several radiators (R-8.3, R-8.4)
 */
(function () {
  const v = TH.v;
  const { Text, Button, IconButton, Row, LightDot, StateBlock, Snackbar, StatusBar, AppBar, Page, DeviceList } = TH;

  /* ---- Sample data (fixtures use the same values; the example home in the evening, all invented) ---- */
  /* The range and the step are what Home Assistant reports for the radiator (R-10). */
  const RANGE = { celsius: { min: 5, max: 30, step: 0.5 }, fahrenheit: { min: 41, max: 86, step: 1 } };
  /* The active mode of a room: the name of the heating schedule its radiators follow (automations), or these. */
  const MODE = { schedule: 'Weekdays', manual: 'Manually', holiday: 'Holiday until 6 Dec' };
  /* A radiator in the shape of the shared DeviceList: summary (the measured temperature), dot (heat while
     Home Assistant reports heating), target, detail, blocked (reported as unavailable). */
  /* now: the measured temperature as a number (the mark on the ring); the summary shows it. */
  const RADIATOR = {
    window: { kind: 'radiator', name: 'Window radiator', now: 18.5, summary: 'Idle, now 18.5°', dot: { off: true }, target: '18.0°' },
    living: { kind: 'radiator', name: 'Radiator', now: 19.5, summary: 'Heating, now 19.5°', dot: { tone: 'heat' }, target: '21.0°' },
    desk: { kind: 'radiator', name: 'Desk radiator', now: 19, summary: 'Heating, now 19.0°', dot: { tone: 'heat' }, target: '20.0°' },
    corner: { kind: 'radiator', name: 'Corner radiator', now: 20.5, summary: 'Idle, now 20.5°', detail: 'Not in the model yet', dot: { off: true }, target: '20.0°' }
  };
  const GONE = { now: null, summary: 'Unreachable', dot: { off: true }, target: null, blocked: true };
  /* The rooms that have a radiator, by name. */
  const ROOMS = [
    { key: 'bedroom', name: 'Bedroom', mode: MODE.manual, radiators: [RADIATOR.window] },
    { key: 'living', name: 'Living room', mode: MODE.schedule, radiators: [RADIATOR.living] },
    { key: 'office', name: 'Office', mode: MODE.schedule, radiators: [RADIATOR.desk, RADIATOR.corner] }
  ];
  /* One entry per state of a room's dial. value: the target as a number, target: as it is shown.
     boost: 'ready' | 'active', or none when the room's radiators have no boost. heating: one of them heats.
     blocked: 'stale' (not connected) | 'unreachable'. failed: the message of a command that failed. */
  const DIAL = {
    content: { room: 'living', mode: MODE.schedule, value: 21, target: '21.0°', boost: 'ready', heating: true, radiators: [RADIATOR.living] },
    manual: {
      room: 'living', mode: MODE.manual, value: 22.5, target: '22.5°', boost: 'ready', heating: true,
      radiators: [{ ...RADIATOR.living, target: '22.5°' }]
    },
    boost: { room: 'living', mode: MODE.schedule, value: 21, target: '21.0°', boost: 'active', heating: true, radiators: [RADIATOR.living] },
    noboost: { room: 'bedroom', mode: MODE.manual, value: 18, target: '18.0°', radiators: [RADIATOR.window] },
    holiday: {
      room: 'living', mode: MODE.holiday, value: 16, target: '16.0°', boost: 'ready',
      radiators: [{ ...RADIATOR.living, now: 18, summary: 'Idle, now 18.0°', dot: { off: true }, target: '16.0°' }]
    },
    several: { room: 'office', mode: MODE.schedule, value: 20, target: '20.0°', boost: 'ready', heating: true, radiators: [RADIATOR.desk, RADIATOR.corner] },
    fahrenheit: {
      room: 'living', mode: MODE.schedule, unit: 'fahrenheit', value: 70, target: '70°', boost: 'ready', heating: true,
      radiators: [{ ...RADIATOR.living, now: 67, summary: 'Heating, now 67°', target: '70°' }]
    },
    failed: {
      room: 'living', mode: MODE.schedule, value: 21, target: '21.0°', boost: 'ready', heating: true, radiators: [RADIATOR.living],
      failed: 'Couldn\'t set Living room to 22.5°'
    },
    offline: { room: 'living', mode: MODE.schedule, value: 21, target: '21.0°', boost: 'ready', heating: true, blocked: 'stale', radiators: [RADIATOR.living] },
    unreachable: { room: 'living', mode: MODE.schedule, boost: 'ready', blocked: 'unreachable', radiators: [{ ...RADIATOR.living, ...GONE }] }
  };

  const COPY = {
    heating: 'Heating', boost: 'Boost', unreachable: 'Unreachable',
    emptyTitle: 'No radiators yet', emptyBody: 'Link a radiator to a room and it shows up here', emptyAction: 'Devices and model',
    /* The other message of a failed command (R-5.3, R-9.2); not on a board. */
    boostFailed: 'Couldn\'t start Boost in Living room', boostStopFailed: 'Couldn\'t stop Boost in Living room'
  };

  /* The ring: where it starts and how far it goes, in degrees clockwise from the top. Geometry, not design values. */
  /* clear: the degrees of ring that half a thumb plus the mark's width take (half of size-thumb plus
     border-focus, on the ring's radius): a mark closer to the target than this is not drawn.
     notch: where the mark of a measured temperature starts and ends, in percent of the ring's radius. */
  const ARC = { start: -135, sweep: 270, notch: [47, 53], clear: 6.7 };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const middle = { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' };
  const roomOf = (key) => ROOMS.filter((room) => room.key === key)[0];

  /* ---- Heating: the list ------------------------------------------------------------------------- */
  /* One group per room: the room with its active mode (it opens the dial), then its radiators.
     current: the room that is open beside the list (tablet). gone: the key of a room whose radiators are
     reported as unavailable. */
  function HeatingList({ stale, current, gone }) {
    return ROOMS.map((room, i) => {
      const radiators = room.key === gone ? room.radiators.map((radiator) => ({ ...radiator, ...GONE })) : room.radiators;
      return (
        <div key={room.key} style={{ marginTop: i ? v('space-6') : 0 }}>
          <Row title={room.name} subtitle={room.mode} trailing="chevron" state={room.key === current ? 'selected' : 'default'} divider={false} />
          {radiators.map((radiator) => <DeviceList key={radiator.name} devices={[radiator]} stale={stale} />)}
        </div>
      );
    });
  }

  /* ---- A room's dial ------------------------------------------------------------------------------- */
  /* A point of the ring in its box, in percent; t = 0..1 between the radiator's minimum and maximum. */
  const point = (t, radius = 50) => {
    const angle = (ARC.start + ARC.sweep * t) * Math.PI / 180;
    return [50 + radius * Math.sin(angle), 50 - radius * Math.cos(angle)];
  };
  /* The mark of a measured temperature: a short line across the ring at its place; the thumb covers it
     when the room has reached the target. */
  const notch = (t) => {
    const from = point(t, ARC.notch[0]);
    const to = point(t, ARC.notch[1]);
    return 'M' + from[0].toFixed(2) + ' ' + from[1].toFixed(2) + 'L' + to[0].toFixed(2) + ' ' + to[1].toFixed(2);
  };
  const sweep = (t) => {
    const from = point(0);
    const to = point(t);
    return 'M' + from[0].toFixed(2) + ' ' + from[1].toFixed(2) + 'A50 50 0 ' + (ARC.sweep * t > 180 ? 1 : 0) + ' 1 ' + to[0].toFixed(2) + ' ' + to[1].toFixed(2);
  };

  /* t: where the target stands, or null when there is none to show. heat: the thumb carries the heat dot
     (as a lamp's slider carries its light). disabled: it can't be turned. children: the centre (the target
     and "Boost"). foot: what stands in the opening of the ring (the measured temperature). marks: where the
     measured temperatures stand, 0..1. Minus and plus stand under the two ends of the ring: one step each. */
  function Dial({ t, heat, disabled, children, foot, marks = [] }) {
    const step = disabled ? 'disabled' : 'default';
    const size = 'calc(' + v('panel-width') + ' - 2 * ' + v('space-12') + ')';
    const half = 'calc(' + v('size-thumb') + ' / 2)';
    const line = { fill: 'none', strokeWidth: v('size-track'), strokeLinecap: 'round' };
    const thumb = t === null ? null : point(t);
    return (
      <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
        <div style={{ position: 'absolute', top: half, left: half, right: half, bottom: half }}>
          <svg viewBox="0 0 100 100" aria-hidden="true" style={{ width: '100%', height: '100%', overflow: 'visible', opacity: disabled ? v('opacity-disabled') : 1 }}>
            <path d={sweep(1)} vectorEffect="non-scaling-stroke" style={{ ...line, stroke: v('track') }} />
            {thumb ? <path d={sweep(t)} vectorEffect="non-scaling-stroke" style={{ ...line, stroke: v('inverse') }} /> : null}
            {marks.filter((mark) => t === null || Math.abs(mark - t) * ARC.sweep > ARC.clear).map((mark) => (
              <path key={mark} d={notch(mark)} vectorEffect="non-scaling-stroke" style={{ ...line, strokeWidth: v('border-focus'), stroke: v('text-secondary') }} />
            ))}
          </svg>
          {thumb ? (
            <div style={{
              position: 'absolute', left: thumb[0].toFixed(2) + '%', top: thumb[1].toFixed(2) + '%', transform: 'translate(-50%, -50%)',
              width: v('size-thumb'), height: v('size-thumb'), borderRadius: v('radius-full'), background: v(disabled ? 'page' : 'knob'),
              border: v('border') + ' solid ' + v(disabled ? 'outline' : 'hairline'), boxShadow: disabled ? 'none' : v('shadow-1'),
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {heat && !disabled ? <LightDot tone="heat" /> : null}
            </div>
          ) : null}
        </div>
        <div style={{ ...whole, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: v('space-2') }}>{children}</div>
        <div style={{ position: 'absolute', left: v('space-8'), right: v('space-8'), bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <IconButton icon="minus" state={step} />
          {foot}
          <IconButton icon="plus" state={step} />
        </div>
      </div>
    );
  }

  /* The target: the digits stand on the dial's axis, the degree sign hangs outside the centred box.
     instead: words in the figure's place (the figure keeps its height, so "Boost" never moves). */
  function Figure({ target, tone, instead }) {
    return (
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Text role="display" tone={tone} style={{ position: 'relative', visibility: instead ? 'hidden' : 'visible' }}>
          {target.slice(0, -1)}<span style={{ position: 'absolute', left: '100%' }}>{target.slice(-1)}</span>
        </Text>
        {instead ? <Text role="body" tone="text-secondary" style={{ position: 'absolute', whiteSpace: 'nowrap' }}>{instead}</Text> : null}
      </div>
    );
  }

  /* A running boost: the quiet button with a ring in ink (the ring of a SceneTile: "the one that is on"),
     so it is never the brightest block of the screen at night. */
  function Boost({ state, blocked }) {
    return (
      <span style={{ display: 'inline-flex', borderRadius: v('radius-sm'), boxShadow: state === 'active' ? '0 0 0 ' + v('border-focus') + ' ' + v('text') : 'none' }}>
        <Button kind="secondary" state={blocked ? 'disabled' : 'default'}>{COPY.boost}</Button>
      </span>
    );
  }

  /* The mode above the dial, the dial, and under it what the radiators measure: one radiator in the opening
     of the ring, several as rows (each with its own measured temperature, R-8.4). */
  function RoomDial({ state }) {
    const d = DIAL[state];
    const range = RANGE[d.unit || 'celsius'];
    const gone = d.blocked === 'unreachable';
    const stale = d.blocked === 'stale';
    const one = d.radiators.length === 1 ? d.radiators[0] : null;
    const foot = one && !gone ? (
      <span style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
        <span style={{ display: 'flex', opacity: stale ? v('opacity-disabled') : 1 }}><LightDot {...one.dot} /></span>
        <Text role="caption" tone="text-secondary">{one.summary}</Text>
      </span>
    ) : null;
    const place = (value) => Math.min(1, Math.max(0, (value - range.min) / (range.max - range.min)));
    const marks = d.radiators.filter((radiator) => radiator.now !== null).map((radiator) => place(radiator.now));
    return (
      <div>
        <Text role="body" style={{ textAlign: 'center', marginBottom: v('space-4') }}>{d.mode}</Text>
        <Dial t={gone ? null : place(d.value)} heat={d.heating} disabled={Boolean(d.blocked)} foot={foot} marks={marks}>
          <Figure target={gone ? '0°' : d.target} tone={stale ? 'text-secondary' : 'text'} instead={gone ? COPY.unreachable : null} />
          {d.boost ? <Boost state={d.boost} blocked={d.blocked} /> : null}
        </Dial>
        {one ? null : d.radiators.map((radiator) => <DeviceList key={radiator.name} devices={[{ ...radiator, target: null }]} stale={stale} />)}
      </div>
    );
  }

  /* ---- Tablet: the list beside the room's dial ----------------------------------------------------- */
  function Panes({ current, title, children }) {
    return (
      <div style={whole}>
        <StatusBar over="page" />
        <div style={{ display: 'flex', justifyContent: 'center', height: '100%' }}>
          <div style={{ width: v('panel-width'), flex: 'none' }}>
            <AppBar title={COPY.heating} />
            <HeatingList current={current} />
          </div>
          <div style={{ width: v('border'), flex: 'none', background: v('hairline'), marginTop: v('board-status') }} />
          <div style={{ width: v('panel-width'), flex: 'none', display: 'flex', flexDirection: 'column' }}>
            <AppBar title={title} back={false} />
            <div style={{ ...middle, paddingBottom: v('board-nav') }}>{children}</div>
          </div>
        </div>
      </div>
    );
  }

  /* ---- Boards -------------------------------------------------------------------------------------- */
  const page = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.phone, render: render });
  const tablet = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.tablet, render: render });
  const list = (extra) => () => <Page title={COPY.heating} banner={extra && extra.stale ? 'offline' : null}><HeatingList {...extra} /></Page>;
  const dial = (state) => () => (
    <Page title={roomOf(DIAL[state].room).name} banner={DIAL[state].blocked === 'stale' ? 'offline' : null}>
      {/* The block stands in the middle of the height between the page's head and the navigation bar:
          the hidden AppBar is the head's height. */}
      <div style={{ ...whole, bottom: v('board-nav'), display: 'flex', flexDirection: 'column', maxWidth: v('content-max'), margin: '0 auto' }}>
        <div style={{ visibility: 'hidden' }}><AppBar title={roomOf(DIAL[state].room).name} /></div>
        <div style={middle}><RoomDial state={state} /></div>
      </div>
      {DIAL[state].failed ? (
        <div style={{ position: 'absolute', left: v('space-4'), right: v('space-4'), bottom: 'calc(' + v('board-nav') + ' + ' + v('space-4') + ')' }}>
          <Snackbar text={DIAL[state].failed} />
        </div>
      ) : null}
    </Page>
  );
  const panes = (state) => () => <Panes current={DIAL[state].room} title={roomOf(DIAL[state].room).name}><RoomDial state={state} /></Panes>;

  /* Heating */
  TH.board('heating', 'ht-list-content', page('Heating', 'R-1.1, R-2, R-8.4, R-14.1, R-15', list()));
  TH.board('heating', 'ht-list-empty', page('Heating: no radiators', 'R-12.1, R-12.2', () => (
    <Page title={COPY.heating}><StateBlock title={COPY.emptyTitle} body={COPY.emptyBody} action={COPY.emptyAction} /></Page>
  )));
  TH.board('heating', 'ht-list-offline', page('Heating: not connected', 'R-7.1, R-7.2', list({ stale: true })));
  TH.board('heating', 'ht-list-unreachable', page('Heating: a radiator is unreachable', 'R-13.1', list({ gone: 'living' })));

  /* A room's dial */
  TH.board('heating', 'ht-dial-content', page('A room\'s dial', 'R-3, R-4.1 to R-4.3, R-5.1, R-5.2, R-10, R-15.1', dial('content')));
  TH.board('heating', 'ht-dial-manual', page('The dial was turned while a schedule is active', 'R-3.5, R-4.2, R-11.2', dial('manual')));
  TH.board('heating', 'ht-dial-boost', page('A boost runs', 'R-9.1, R-9.2', dial('boost')));
  TH.board('heating', 'ht-dial-noboost', page('Radiators without a boost', 'R-5.4, R-15.2', dial('noboost')));
  TH.board('heating', 'ht-dial-holiday', page('The holiday pause is on', 'R-16.1', dial('holiday')));
  TH.board('heating', 'ht-dial-several', page('A room with several radiators', 'R-8.3, R-8.4, R-14.1', dial('several')));
  TH.board('heating', 'ht-dial-fahrenheit', page('Temperatures in °F', 'R-6.1, R-6.2', dial('fahrenheit')));
  TH.board('heating', 'ht-dial-failed', page('A command failed', 'R-4.4, R-5.3', dial('failed')));
  TH.board('heating', 'ht-dial-offline', page('A room\'s dial: not connected', 'R-7.1, R-7.2, R-7.3', dial('offline')));
  TH.board('heating', 'ht-dial-unreachable', page('A room\'s dial: the radiator is unreachable', 'R-13.1, R-13.2', dial('unreachable')));

  /* Tablet */
  TH.board('heating', 'ht-dial-content-tablet', tablet('Heating, tablet: the list beside the dial', 'R-2, R-3.1', panes('content')));
  TH.board('heating', 'ht-dial-several-tablet', tablet('Heating, tablet: a room with several radiators', 'R-8.3, R-8.4', panes('several')));
})();
