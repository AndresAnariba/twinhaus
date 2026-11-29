/*
 * twinhaus feature boards: weather. Section "weather", prefix wt.
 * Spec: 11-weather-spec.md. Brief: weather-brief.md.
 * Uses the shared components of window.TH: the frame of a house screen (HouseScreen, with its Sheet
 * and SidePanel), PanelHead, ActionTile, Row, SectionTitle, Text, CanvasText, Icon.
 * Local compositions (spec section 9): ConditionIcon, Now, NowPlaceholder, Hours, HoursPlaceholder,
 * Forecast, HomePanel. The head, the actions and the rooms of the panel are sample content of
 * house-view and quick-actions with the same values.
 * These boards replace the sample weather on hv-home-*, hv-loading-*, hv-error-* and ly-home-*.
 *
 * Boards (requirement ids)
 *   wt-home-content               phone, home level: the weather now on the ground (R-1.1, R-1.2, R-3.1, R-4.1, R-6.2, R-7.1, R-13.1, R-14.1, R-14.2)
 *   wt-home-content-night         the same over the night house
 *   wt-home-imperial              in °F and mph (R-6.1, R-13.2)
 *   wt-home-loading               before the first values: a placeholder without text (R-15.1)
 *   wt-home-empty                 Home Assistant has no weather entity (R-10.1)
 *   wt-home-offline-night         not connected: the last known weather, greyed (R-11.1)
 *   wt-pulled-content             the sheet pulled up: the next 24 hours under the actions (R-1.3, R-12.1, R-12.2, R-12.3, R-6.4)
 *   wt-pulled-content-night       the same at night; the list crosses midnight
 *   wt-pulled-loading             the hours have not arrived yet (R-15.1)
 *   wt-pulled-nohourly            the integration gives no hourly data (R-8.1, R-8.2)
 *   wt-pulled-offline-night       not connected: the last known hours, greyed (R-11.1)
 *   wt-home-content-tablet        tablet: the weather in the panel beside the model (R-5.1, R-1.1, R-1.2, R-13.1)
 *   wt-home-content-night-tablet  the same over the night house
 *   wt-home-loading-tablet        the placeholder in the panel (R-15.1)
 *   wt-home-empty-tablet          no weather entity, in the panel (R-10.1)
 *   wt-home-nohourly-tablet       no hourly data, in the panel (R-8.1, R-8.2)
 *   wt-home-offline-night-tablet  not connected, in the panel (R-11.1)
 *   wt-hours-content-tablet       the panel scrolled to the next 24 hours (R-5.1, R-1.3, R-12)
 *   wt-hours-content              the whole list, 24-hour and °C (R-1.3, R-12.1, R-12.2, R-12.3, R-6.2, R-6.4)
 *   wt-hours-imperial             the whole list, 12-hour and °F (R-6.1, R-6.3)
 *   wt-conditions-set             every condition: its icon and its word (R-14.1, R-14.2)
 */
(function () {
  const v = TH.v;
  const { Icon, Text, Row, SectionTitle, ActionTile, PanelHead, CanvasText, HouseScreen } = TH;

  /* ---- The words ----------------------------------------------------------------------------------- */
  const COPY = {
    hours: 'Next 24 hours', tomorrow: 'Tomorrow', wind: 'Wind',
    none: 'No weather in Home Assistant', noHourly: 'Hourly forecast not available',
    stale: 'Last known states', rooms: 'Rooms'
  };
  /* Home Assistant's condition -> the word shown with its icon (R-14). The order of the board wt-conditions-set. */
  const WORD = {
    sunny: 'Sunny', 'clear-night': 'Clear', partlycloudy: 'Partly cloudy', cloudy: 'Cloudy', fog: 'Fog',
    rainy: 'Rainy', pouring: 'Pouring', 'snowy-rainy': 'Sleet', snowy: 'Snowy', hail: 'Hail',
    lightning: 'Lightning', 'lightning-rainy': 'Thunderstorm', windy: 'Windy', 'windy-variant': 'Windy, cloudy',
    exceptional: 'Exceptional'
  };

  /* ---- Sample data (fixtures use the same values; the mock build's fake weather, R-7) ---------- */
  /* What Settings > Units chose: which value of the data a board shows. */
  const METRIC = { temp: 'c', hour: 'h24', wind: 'kmh' };
  const IMPERIAL = { temp: 'f', hour: 'h12', wind: 'mph' };
  /* The weather now, by the time of day of the board (the status bar says 9:30). */
  const NOW = {
    day: { condition: 'rainy', c: '7°', f: '45°', wind: { kmh: '14 km/h', mph: '9 mph' } },
    night: { condition: 'clear-night', c: '4°', f: '39°', wind: { kmh: '9 km/h', mph: '6 mph' } }
  };
  /* One invented day, by hour of the day. A board's list starts at FROM and takes the next 24. */
  const DAY = [
    { h24: '00:00', h12: '12 AM', condition: 'clear-night', c: '3°', f: '37°' },
    { h24: '01:00', h12: '1 AM', condition: 'clear-night', c: '2°', f: '36°' },
    { h24: '02:00', h12: '2 AM', condition: 'clear-night', c: '2°', f: '36°' },
    { h24: '03:00', h12: '3 AM', condition: 'clear-night', c: '1°', f: '34°' },
    { h24: '04:00', h12: '4 AM', condition: 'fog', c: '0°', f: '32°' },
    { h24: '05:00', h12: '5 AM', condition: 'fog', c: '−1°', f: '30°' },
    { h24: '06:00', h12: '6 AM', condition: 'fog', c: '−1°', f: '30°' },
    { h24: '07:00', h12: '7 AM', condition: 'fog', c: '0°', f: '32°' },
    { h24: '08:00', h12: '8 AM', condition: 'cloudy', c: '2°', f: '36°' },
    { h24: '09:00', h12: '9 AM', condition: 'rainy', c: '6°', f: '43°' },
    { h24: '10:00', h12: '10 AM', condition: 'rainy', c: '7°', f: '45°' },
    { h24: '11:00', h12: '11 AM', condition: 'rainy', c: '7°', f: '45°' },
    { h24: '12:00', h12: '12 PM', condition: 'pouring', c: '8°', f: '46°' },
    { h24: '13:00', h12: '1 PM', condition: 'rainy', c: '8°', f: '46°' },
    { h24: '14:00', h12: '2 PM', condition: 'cloudy', c: '9°', f: '48°' },
    { h24: '15:00', h12: '3 PM', condition: 'cloudy', c: '9°', f: '48°' },
    { h24: '16:00', h12: '4 PM', condition: 'partlycloudy', c: '8°', f: '46°' },
    { h24: '17:00', h12: '5 PM', condition: 'partlycloudy', c: '7°', f: '45°' },
    { h24: '18:00', h12: '6 PM', condition: 'partlycloudy', c: '6°', f: '43°' },
    { h24: '19:00', h12: '7 PM', condition: 'clear-night', c: '5°', f: '41°' },
    { h24: '20:00', h12: '8 PM', condition: 'clear-night', c: '5°', f: '41°' },
    { h24: '21:00', h12: '9 PM', condition: 'clear-night', c: '4°', f: '39°' },
    { h24: '22:00', h12: '10 PM', condition: 'clear-night', c: '4°', f: '39°' },
    { h24: '23:00', h12: '11 PM', condition: 'clear-night', c: '3°', f: '37°' }
  ];
  const FROM = { day: 10, night: 22 };
  /* The hours the pulled-up phone sheet shows on a board before the list scrolls: as many as leave the
     weather on the ground free (at night "Tomorrow" takes a line; not connected, the weather stands lower). */
  const PULLED = { day: 10, night: 9, stale: 7 };
  /* The panel around the weather: sample content of house-view and quick-actions. */
  const HOME = { title: 'Home', day: 'Lights off, heating in 4 rooms', night: '3 lights on, heating in 4 rooms, 3 speakers playing' };
  const ACTIONS = [
    { icon: 'lamp', label: 'All lights off' }, { icon: 'radiator', label: 'All radiators off' },
    { icon: 'speaker', label: 'Pause all speakers' }, { icon: 'vacuum', label: 'Vacuum to dock' }
  ];
  const ROOMS = [
    { name: 'Living room', day: 'Lights off, 21.0°', night: '2 lights on, 19.5°, 2 speakers playing' },
    { name: 'Bedroom', day: 'Lights off, 19.0°', night: '1 light on, 18.0°' },
    { name: 'Bathroom', day: 'Lights off, 22.0°', night: 'Lights off, 21.0°' },
    { name: 'Office', day: 'Lights off, 20.0°', night: 'Lights off, 19.0°, speaker playing' },
    { name: 'Hall', day: 'Lights off', night: 'Lights off' }
  ];

  /* ---- The condition icons: the grid, stroke and caps of the shared set (spec section 2) -------- */
  /* Path data is geometry on the 24 x 24 grid, not a design value. sunny is the shared icon sun. */
  const CLOUD = 'M7 18.5a4 4 0 0 1-.9-7.9 5.5 5.5 0 0 1 10.5-.2 4.1 4.1 0 0 1 .4 8.1z';
  const CLOUD_UP = 'M7 15.5a4 4 0 0 1-.9-7.9 5.5 5.5 0 0 1 10.5-.2 4.1 4.1 0 0 1 .4 8.1z';   /* with something falling under it */
  const BOLT = 'M12.8 16.8l-2.3 2.7h3l-2.3 2.7';
  const GLYPH = {
    'clear-night': [['path', { d: 'M20 13.2A8.2 8.2 0 1 1 10.8 4a6.4 6.4 0 0 0 9.2 9.2z' }]],
    partlycloudy: [
      ['path', { d: 'M6.5 19.5a3.5 3.5 0 0 1-.7-6.9 4.8 4.8 0 0 1 9.1-.3 3.6 3.6 0 0 1 .4 7.2z' }],
      ['circle', { cx: 16.5, cy: 6.5, r: 2.5 }],
      ['path', { d: 'M16.5 1.5v1.2M21.5 6.5h-1.2M20.2 2.8l-.9.9M12.8 2.8l.9.9' }]
    ],
    cloudy: [['path', { d: CLOUD }]],
    fog: [['path', { d: CLOUD_UP }], ['path', { d: 'M5 18.5h14M7.5 21.5h9' }]],
    rainy: [['path', { d: CLOUD_UP }], ['path', { d: 'M8.5 18.5l-1 2.5M12.5 18.5l-1 2.5M16.5 18.5l-1 2.5' }]],
    pouring: [['path', { d: CLOUD_UP }], ['path', { d: 'M7 18l-1.5 3.8M10.7 18l-1.5 3.8M14.4 18l-1.5 3.8M18.1 18l-1.5 3.8' }]],
    'snowy-rainy': [['path', { d: CLOUD_UP }], ['path', { d: 'M8 18.5l-1 2.5M12 18.6v2.8M10.6 20h2.8M17 18.5l-1 2.5' }]],
    snowy: [['path', { d: CLOUD_UP }], ['path', { d: 'M7.5 18.1v2.8M6.1 19.5h2.8M16.5 18.1v2.8M15.1 19.5h2.8M12 19.3v2.8M10.6 20.7h2.8' }]],
    hail: [['path', { d: CLOUD_UP }], ['circle', { cx: 8, cy: 19.5, r: 1 }], ['circle', { cx: 12, cy: 21, r: 1 }], ['circle', { cx: 16, cy: 19.5, r: 1 }]],
    lightning: [['path', { d: CLOUD_UP }], ['path', { d: BOLT }]],
    'lightning-rainy': [['path', { d: CLOUD_UP }], ['path', { d: BOLT + 'M7.5 18.5l-1 2.5M17.5 18.5l-1 2.5' }]],
    windy: [['path', { d: 'M3.5 9.5h9a2.5 2.5 0 1 0-2.5-2.5M3.5 13.5h14a2.5 2.5 0 1 1-2.5 2.5M3.5 17.5h7' }]],
    'windy-variant': [['path', { d: CLOUD_UP }], ['path', { d: 'M4.5 18.5H15a1.6 1.6 0 1 1-1.6 1.6' }]],
    exceptional: [['circle', { cx: 12, cy: 12, r: 8.5 }], ['path', { d: 'M12 7.5v5.5M12 16.5v.01' }]]
  };

  /* The ink is the text's beside it (currentColor), like every icon of the set. */
  function ConditionIcon({ condition, size = 'icon-sm' }) {
    if (condition === 'sunny') { return <Icon name="sun" size={size} />; }
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{
        width: v('size-' + size), height: v('size-' + size), flex: 'none',
        stroke: 'currentColor', strokeWidth: v('icon-stroke'), strokeLinecap: 'round', strokeLinejoin: 'round'
      }}>
        {(GLYPH[condition] || []).map(([Tag, attrs], i) => <Tag key={i} {...attrs} />)}
      </svg>
    );
  }
  /* stale: a last known value. The words stay readable, the icon steps back (foundation, section 8). */
  const stepBack = (stale) => ({ display: 'flex', opacity: stale ? v('opacity-disabled') : 1 });

  /* ---- The weather now: the figure, and beside it the condition and the wind ----------------------- */
  /* over: 'canvas' (on the ground around the model: the ink follows the house) | 'panel' (the theme). */
  const inks = (over) => (over === 'canvas' ? { main: 'on-canvas', quiet: 'on-canvas-secondary' } : { main: 'text', quiet: 'text-secondary' });
  function Now({ now, units = METRIC, over = 'panel', stale }) {
    const ink = inks(over);
    const main = stale ? ink.quiet : ink.main;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: v('space-4') }}>
        <Text role="display" tone={main}>{now[units.temp]}</Text>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2'), color: v(main) }}>
            <span style={stepBack(stale)}><ConditionIcon condition={now.condition} /></span>
            <Text role="label" tone={main}>{WORD[now.condition]}</Text>
          </div>
          <Text role="caption" tone={ink.quiet} style={{ marginTop: v('space-1') }}>{COPY.wind + ' ' + now.wind[units.wind]}</Text>
        </div>
      </div>
    );
  }

  /* Before the first values (R-15): the shape of what comes, no text. */
  function NowPlaceholder({ over = 'panel' }) {
    const fill = over === 'canvas' ? { first: 'on-canvas-fill', second: 'on-canvas-fill' } : { first: 'fill-pressed', second: 'fill' };
    const bar = (width, height, tone) => <div style={{ width: width, height: v(height), borderRadius: v('radius-xs'), background: v(tone) }} />;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: v('space-4'), height: v('size-row') }}>
        {bar(v('size-control'), 'size-control', fill.first)}
        <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2') }}>
          {bar('calc(2 * ' + v('space-12') + ')', 'space-3', fill.first)}
          {bar(v('size-row'), 'space-2', fill.second)}
        </div>
      </div>
    );
  }

  /* A line that stands in the place of the weather, or of the hours (R-8, R-10). */
  const line = (words) => <Text role="body" tone="text-secondary">{words}</Text>;

  /* ---- The next 24 hours: one table without rules; hour, condition, temperature ------------------- */
  const table = {
    display: 'grid', gridTemplateColumns: 'max-content max-content minmax(0, 1fr) max-content', alignItems: 'center',
    columnGap: v('space-3'), rowGap: v('space-4'), padding: '0 ' + v('space-6') + ' ' + v('space-6')
  };
  /* from: the hour of the day the list starts at; count: how many of the 24 a board shows. */
  function Hours({ from, count = DAY.length, units = METRIC, stale }) {
    const value = stale ? 'text-secondary' : 'text';
    const cells = [];
    for (let i = 0; i < count; i += 1) {
      const hour = DAY[(from + i) % DAY.length];
      if (i > 0 && hour === DAY[0]) {
        cells.push(<Text key="tomorrow" role="caption" tone="text-secondary" style={{ gridColumn: '1 / -1', paddingTop: v('space-2'), marginBottom: 'calc(-1 * ' + v('space-2') + ')' }}>{COPY.tomorrow}</Text>);
      }
      cells.push(
        <React.Fragment key={hour.h24}>
          <Text role="body" tone="text-secondary">{hour[units.hour]}</Text>
          <span style={{ ...stepBack(stale), color: v(value) }}><ConditionIcon condition={hour.condition} /></span>
          <Text role="body" tone={value}>{WORD[hour.condition]}</Text>
          <Text role="body" tone={value} style={{ textAlign: 'right' }}>{hour[units.temp]}</Text>
        </React.Fragment>
      );
    }
    return <div style={table}>{cells}</div>;
  }

  /* The rows that will come, in the same columns. widths: one word bar per row. */
  function HoursPlaceholder({ widths = ['space-12', 'size-row', 'space-12', 'size-row', 'size-row', 'space-12'] }) {
    const bar = (width, tone, round) => (
      <Text role="body">
        <span style={{
          display: 'inline-block', verticalAlign: 'middle', width: v(width), height: v(round ? width : 'space-3'),
          borderRadius: v(round ? 'radius-full' : 'radius-xs'), background: v(tone)
        }} />
      </Text>
    );
    return (
      <div style={{ ...table, paddingTop: v('space-6') }}>
        {widths.map((width, i) => (
          <React.Fragment key={i}>
            {bar('space-8', 'fill-pressed')}{bar('size-icon-sm', 'fill', true)}{bar(width, 'fill-pressed')}{bar('space-6', 'fill')}
          </React.Fragment>
        ))}
      </div>
    );
  }

  /* weather: content | loading | nohourly | empty (no weather entity: nothing stands here). */
  function Forecast({ weather = 'content', time, count, units, stale }) {
    if (weather === 'empty') { return null; }
    if (weather === 'loading') { return <HoursPlaceholder />; }
    if (weather === 'nohourly') { return <div style={{ padding: v('space-6') }}>{line(COPY.noHourly)}</div>; }
    return (
      <div>
        <SectionTitle>{COPY.hours}</SectionTitle>
        <Hours from={FROM[time]} count={count} units={units} stale={stale} />
      </div>
    );
  }

  /* ---- The home panel ---------------------------------------------------------------------------- */
  /* tablet: the weather now under the head, then the actions, the rooms and the hours (R-5).
     pulled: the phone sheet pulled up: the hours under the actions. At rest the sheet has no weather. */
  function HomePanel({ time, weather = 'content', units, stale, tablet, pulled }) {
    const now = weather === 'loading' ? <NowPlaceholder /> : weather === 'empty' ? line(COPY.none) : <Now now={NOW[time]} units={units} stale={stale} />;
    return (
      <div>
        <PanelHead title={HOME.title} summary={stale ? COPY.stale : HOME[time]} />
        {tablet ? <div style={{ padding: '0 ' + v('space-6') + ' ' + v('space-6') }}>{now}</div> : null}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
          {ACTIONS.map((action) => (
            <ActionTile key={action.label} icon={action.icon} label={<span style={{ whiteSpace: 'normal' }}>{action.label}</span>} state={stale ? 'disabled' : 'default'} />
          ))}
        </div>
        {tablet ? <SectionTitle>{COPY.rooms}</SectionTitle> : null}
        {tablet ? ROOMS.map((room, i) => <Row key={room.name} title={room.name} subtitle={room[time]} trailing="chevron" divider={i < ROOMS.length - 1} />) : null}
        {tablet || pulled ? <Forecast weather={weather} time={time} count={pulled ? PULLED[stale ? 'stale' : time] : undefined} units={units} stale={stale} /> : null}
      </div>
    );
  }

  /* ---- Boards ---------------------------------------------------------------------------------------- */
  const board = (title, covers, time, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = (title, covers, time, render) => board(title, covers, time, TH.SIZE.phone, render);
  const tablet = (title, covers, time, render) => board(title, covers, time, TH.SIZE.tablet, render);
  const offline = { stale: true, banner: 'offline', mic: 'disabled' };

  /* Phone: the weather now stands on the ground, top left under the buttons; under the banner's line when
     there is one. It is not a control: a tap does nothing (R-17). */
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const place = {
    rest: 'calc(' + underControls + ' + ' + v('space-4') + ')',
    lower: 'calc(' + underControls + ' + ' + v('space-2') + ' + ' + v('size-touch') + ' + ' + v('space-2') + ')'
  };
  function onGround(time, weather, units, stale) {
    const what = weather === 'loading' ? <NowPlaceholder over="canvas" />
      : weather === 'empty' ? <CanvasText role="body" secondary>{COPY.none}</CanvasText>
      : <Now now={NOW[time]} units={units} over="canvas" stale={stale} />;
    return <div style={{ position: 'absolute', left: v('space-6'), top: stale ? place.lower : place.rest }}>{what}</div>;
  }
  /* state: { weather, units, stale }; pulled: the sheet is pulled up and holds the hours. */
  const homePhone = (time, state = {}, pulled) => () => (
    <HouseScreen time={time} onCanvas={onGround(time, state.weather, state.units, state.stale)} peek={!pulled} {...(state.stale ? offline : null)}>
      <HomePanel time={time} pulled={pulled} {...state} />
    </HouseScreen>
  );
  const homeTablet = (time, state = {}) => () => (
    <HouseScreen tablet time={time} {...(state.stale ? offline : null)}><HomePanel time={time} tablet {...state} /></HouseScreen>
  );

  TH.board('weather', 'wt-home-content', phone('Home level: the weather now', 'R-1.1, R-1.2, R-3.1, R-4.1, R-6.2, R-7.1, R-13.1, R-14.1, R-14.2', 'day', homePhone('day')));
  TH.board('weather', 'wt-home-content-night', phone('Home level, night', 'R-1.1, R-1.2, R-13.1, R-14.1', 'night', homePhone('night')));
  TH.board('weather', 'wt-home-imperial', phone('Home level: °F and mph', 'R-6.1, R-13.2', 'day', homePhone('day', { units: IMPERIAL })));
  TH.board('weather', 'wt-home-loading', phone('Home level: before the first values', 'R-15.1', 'day', homePhone('day', { weather: 'loading' })));
  TH.board('weather', 'wt-home-empty', phone('Home level: no weather in Home Assistant', 'R-10.1', 'day', homePhone('day', { weather: 'empty' })));
  TH.board('weather', 'wt-home-offline-night', phone('Home level, not connected', 'R-11.1', 'night', homePhone('night', { stale: true })));

  TH.board('weather', 'wt-pulled-content', phone('Sheet pulled up: the next 24 hours', 'R-1.3, R-12.1, R-12.2, R-12.3, R-6.4', 'day', homePhone('day', {}, true)));
  TH.board('weather', 'wt-pulled-content-night', phone('Sheet pulled up, night', 'R-1.3, R-12.1, R-12.2, R-12.3', 'night', homePhone('night', {}, true)));
  TH.board('weather', 'wt-pulled-loading', phone('Sheet pulled up: before the first values', 'R-15.1', 'day', homePhone('day', { weather: 'loading' }, true)));
  TH.board('weather', 'wt-pulled-nohourly', phone('Sheet pulled up: no hourly data', 'R-8.1, R-8.2', 'day', homePhone('day', { weather: 'nohourly' }, true)));
  TH.board('weather', 'wt-pulled-offline-night', phone('Sheet pulled up, not connected', 'R-11.1', 'night', homePhone('night', { stale: true }, true)));

  TH.board('weather', 'wt-home-content-tablet', tablet('Home level, tablet: the weather in the panel', 'R-5.1, R-1.1, R-1.2, R-13.1', 'day', homeTablet('day')));
  TH.board('weather', 'wt-home-content-night-tablet', tablet('Home level, tablet, night', 'R-5.1, R-1.1, R-1.2', 'night', homeTablet('night')));
  TH.board('weather', 'wt-home-loading-tablet', tablet('Home level, tablet: before the first values', 'R-15.1', 'day', homeTablet('day', { weather: 'loading' })));
  TH.board('weather', 'wt-home-empty-tablet', tablet('Home level, tablet: no weather in Home Assistant', 'R-10.1', 'day', homeTablet('day', { weather: 'empty' })));
  TH.board('weather', 'wt-home-nohourly-tablet', tablet('Home level, tablet: no hourly data', 'R-8.1, R-8.2', 'day', homeTablet('day', { weather: 'nohourly' })));
  TH.board('weather', 'wt-home-offline-night-tablet', tablet('Home level, tablet, not connected', 'R-11.1', 'night', homeTablet('night', { stale: true })));
  /* A still of the scrolled panel: the head, the actions and the rooms have left over the top edge. */
  TH.board('weather', 'wt-hours-content-tablet', tablet('Tablet: the panel scrolled to the next 24 hours', 'R-5.1, R-1.3, R-12', 'day', () => (
    <HouseScreen tablet time="day"><Forecast time="day" /></HouseScreen>
  )));

  /* ---- Boards: the whole list, and every condition ------------------------------------------------- */
  const column = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.column, bg: 'surface', render: render });
  TH.board('weather', 'wt-hours-content', column('Next 24 hours: 24-hour, °C', 'R-1.3, R-12.1, R-12.2, R-12.3, R-6.2, R-6.4', () => <Forecast time="day" />));
  TH.board('weather', 'wt-hours-imperial', column('Next 24 hours: 12-hour, °F', 'R-6.1, R-6.3', () => <Forecast time="day" units={IMPERIAL} />));
  TH.board('weather', 'wt-conditions-set', column('Every condition: icon and word', 'R-14.1, R-14.2', () => (
    <div style={{ ...table, gridTemplateColumns: 'max-content minmax(0, 1fr) max-content', paddingTop: v('space-6') }}>
      {Object.keys(WORD).map((condition) => (
        <React.Fragment key={condition}>
          <ConditionIcon condition={condition} />
          <Text role="body">{WORD[condition]}</Text>
          <Text role="caption" tone="text-secondary">{condition}</Text>
        </React.Fragment>
      ))}
    </div>
  )));
})();
