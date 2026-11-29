/*
 * twinhaus feature boards: weather. Section "weather", prefix wt.
 * Spec: 11-weather-spec.md. Brief: weather-brief.md.
 * Uses the shared components of window.TH: the frame of a house screen (HouseScreen, with its Sheet
 * and SidePanel), PanelHead, ActionTile, Row, SectionTitle, Text, CanvasText, Icon.
 * Local compositions (spec section 9): ConditionIcon, Now, NowHead, NowPlaceholder, Hours, HoursPlaceholder,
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
 *   wt-pulled-content             the sheet pulled up to its stop: the next 24 hours, cut by the edge (R-1.3, R-12.1, R-12.2, R-12.3, R-6.4)
 *   wt-pulled-content-night       the same at night; the list crosses midnight
 *   wt-pulled-loading             the hours have not arrived yet (R-15.1)
 *   wt-pulled-nohourly            the integration gives no hourly data (R-8.1, R-8.2)
 *   wt-pulled-offline-night       not connected: the last known hours, greyed (R-11.1)
 *   wt-home-content-tablet        tablet: the weather in the head of the panel beside the model (R-5.1, R-1.1, R-1.2, R-13.1)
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
    hours: 'Next 24 hours', tomorrow: 'Tomorrow', wind: 'Wind', windAfter: ', wind ',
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
  /* With something falling under it: the cloud is smaller and higher, what falls has the lower third of the grid. */
  const CLOUD_UP = 'M7.9 13.5a3.4 3.4 0 0 1-.8-6.7 4.7 4.7 0 0 1 9-.2 3.5 3.5 0 0 1 .3 6.9z';
  const BOLT = 'M13 15.5l-3 3.5h4l-3 3.5';
  const GLYPH = {
    'clear-night': [['path', { d: 'M20 13.2A8.2 8.2 0 1 1 10.8 4a6.4 6.4 0 0 0 9.2 9.2z' }]],
    /* the sun stands behind the cloud's shoulder and is cut by it; three rays of the shared sun's length */
    partlycloudy: [
      ['path', { d: 'M6.5 20a3.3 3.3 0 0 1-.6-6.5 4.5 4.5 0 0 1 8.5-.3 3.4 3.4 0 0 1 .4 6.8z' }],
      ['path', { d: 'M10.6 10.3a3.5 3.5 0 1 1 3.7 2.7' }],
      ['path', { d: 'M14 4.2V2.4M17.8 5.7l1.3-1.3M19.3 9.5h1.8' }]
    ],
    cloudy: [['path', { d: CLOUD }]],
    fog: [['path', { d: CLOUD_UP }], ['path', { d: 'M5 17h14M7.5 20.5h9' }]],
    rainy: [['path', { d: CLOUD_UP }], ['path', { d: 'M9.5 16.5l-1.5 4M14.5 16.5l-1.5 4' }]],
    pouring: [['path', { d: CLOUD_UP }], ['path', { d: 'M8 16.5l-2 5.5M12.5 16.5l-2 5.5M17 16.5l-2 5.5' }]],
    'snowy-rainy': [['path', { d: CLOUD_UP }], ['path', { d: 'M9.5 16.5l-1.5 4M15.5 17.2v4.6M13.2 19.5h4.6' }]],
    snowy: [['path', { d: CLOUD_UP }], ['path', { d: 'M8.5 17.2v4.6M6.2 19.5h4.6M15.5 17.2v4.6M13.2 19.5h4.6' }]],
    hail: [['path', { d: CLOUD_UP }], ['circle', { cx: 8, cy: 18.5, r: 1.2 }], ['circle', { cx: 12, cy: 20.8, r: 1.2 }], ['circle', { cx: 16, cy: 18.5, r: 1.2 }]],
    lightning: [['path', { d: CLOUD_UP }], ['path', { d: BOLT }]],
    'lightning-rainy': [['path', { d: CLOUD_UP }], ['path', { d: BOLT + 'M7.5 16.5l-1.5 4M18 16.5l-1.5 4' }]],
    windy: [['path', { d: 'M3.5 9.5h9a2.5 2.5 0 1 0-2.5-2.5M3.5 13.5h14a2.5 2.5 0 1 1-2.5 2.5M3.5 17.5h7' }]],
    'windy-variant': [['path', { d: CLOUD_UP }], ['path', { d: 'M4.5 17.5H16a2 2 0 1 1-2 2' }]],
    /* weather out of the ordinary, not a failure: the mark stands inside the cloud (the app's failures use alert) */
    exceptional: [['path', { d: CLOUD }], ['path', { d: 'M12 10.5v3.5M12 16.2v.01' }]]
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

  /* ---- The weather now ------------------------------------------------------------------------------ */
  /* On the ground of a phone: the one large figure, and beside it the condition and the wind. The ink follows the house. */
  function Now({ now, units = METRIC, stale }) {
    const main = stale ? 'on-canvas-secondary' : 'on-canvas';
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: v('space-4') }}>
        <Text role="display" tone={main}>{now[units.temp]}</Text>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2'), color: v(main) }}>
            <span style={stepBack(stale)}><ConditionIcon condition={now.condition} /></span>
            <Text role="body" tone={main}>{WORD[now.condition]}</Text>
          </div>
          <Text role="caption" tone="on-canvas-secondary" style={{ marginTop: v('space-1') }}>{COPY.wind + ' ' + now.wind[units.wind]}</Text>
        </div>
      </div>
    );
  }
  /* In the head of the tablet's panel (PanelHead trailing): the figure on the line of "Home", the condition
     and the wind on the summary's line. The home stays the largest thing in its panel. */
  const atEnd = { flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' };
  function NowHead({ now, units = METRIC, stale }) {
    const main = stale ? 'text-secondary' : 'text';
    return (
      <div style={atEnd}>
        <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2'), color: v(main) }}>
          <span style={stepBack(stale)}><ConditionIcon condition={now.condition} size="icon" /></span>
          <Text role="headline" tone={main}>{now[units.temp]}</Text>
        </div>
        <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-1'), whiteSpace: 'nowrap' }}>{WORD[now.condition] + COPY.windAfter + now.wind[units.wind]}</Text>
      </div>
    );
  }

  /* Before the first values (R-15): bars where the words will stand, no text; the figure's place stays empty. */
  const bar = (width, height, tone) => <div style={{ width: width, height: v(height), borderRadius: v('radius-xs'), background: v(tone) }} />;
  const twoWords = 'calc(2 * ' + v('space-12') + ')';
  function NowPlaceholder({ head }) {
    if (head) {
      return (
        <div style={atEnd}>
          <Text role="headline">{'\u00A0'}</Text>
          <div style={{ marginTop: v('space-1'), height: v('size-icon-sm'), display: 'flex', alignItems: 'center' }}>{bar(twoWords, 'space-2', 'fill')}</div>
        </div>
      );
    }
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: v('space-4'), height: v('size-row') }}>
        <div style={{ width: v('size-row') }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2') }}>
          {bar(twoWords, 'space-3', 'on-canvas-fill')}
          {bar(v('size-row'), 'space-2', 'on-canvas-fill')}
        </div>
      </div>
    );
  }

  /* A line that stands in the place of the hours (R-8). */
  const line = (words) => <Text role="body" tone="text-secondary">{words}</Text>;

  /* ---- The next 24 hours: one table without rules; hour, condition, temperature ------------------- */
  const table = {
    display: 'grid', gridTemplateColumns: 'max-content max-content minmax(0, 1fr) max-content', alignItems: 'center',
    columnGap: v('space-3'), rowGap: v('space-4'), padding: '0 ' + v('space-6') + ' ' + v('space-6')
  };
  /* from: the hour of the day the list starts at. Always the 24; where a panel is shorter, its edge cuts the list. */
  function Hours({ from, units = METRIC, stale }) {
    const value = stale ? 'text-secondary' : 'text';
    const cells = [];
    for (let i = 0; i < DAY.length; i += 1) {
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

  /* The rows that will come, in the same columns and at the same pitch: three bars a row in one fill.
     WAITING: the width of the word's bar, row by row; the pattern repeats over the 24 rows. */
  const WAITING = ['space-12', 'size-row', 'space-12', 'size-row', 'size-row', 'space-12'];
  function HoursPlaceholder() {
    const cell = (width) => (
      <Text role="body">
        <span style={{ display: 'inline-block', verticalAlign: 'middle', width: v(width), height: v('space-3'), borderRadius: v('radius-xs'), background: v('fill') }} />
      </Text>
    );
    return (
      <div style={{ ...table, paddingTop: v('space-6') }}>
        {DAY.map((hour, i) => (
          <React.Fragment key={hour.h24}>
            {cell('space-8')}<span style={{ width: v('size-icon-sm') }} />{cell(WAITING[i % WAITING.length])}{cell('space-6')}
          </React.Fragment>
        ))}
      </div>
    );
  }

  /* weather: content | loading | nohourly | empty (no weather entity: nothing stands here). */
  function Forecast({ weather = 'content', time, units, stale }) {
    if (weather === 'empty') { return null; }
    if (weather === 'loading') { return <HoursPlaceholder />; }
    if (weather === 'nohourly') { return <div style={{ padding: v('space-6') }}>{line(COPY.noHourly)}</div>; }
    return (
      <div>
        <SectionTitle>{COPY.hours}</SectionTitle>
        <Hours from={FROM[time]} units={units} stale={stale} />
      </div>
    );
  }

  /* ---- The home panel ---------------------------------------------------------------------------- */
  /* The lines the top buttons and the connection banner take on a phone. */
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const place = {
    rest: 'calc(' + underControls + ' + ' + v('space-4') + ')',
    lower: 'calc(' + underControls + ' + ' + v('space-2') + ' + ' + v('size-touch') + ' + ' + v('space-2') + ')'
  };
  /* The pulled-up sheet's stop when its content is longer (spec section 5): its top edge space-4 under the
     banner's line, so the banner stays and the mic on the sheet's edge stands beside it. What is left for the
     content is the window less that stop, the sheet's handle zone and its lower padding. */
  const stop = 'calc(' + underControls + ' + ' + v('space-2') + ' + ' + v('size-touch') + ' + ' + v('space-4') + ')';
  const atStop = 'calc(' + TH.SIZE.phone.h + 'px - ' + stop + ' - ' + v('space-6') + ' - ' + v('board-nav') + ' - ' + v('space-2') + ')';
  const reachesStop = (weather) => weather !== 'nohourly' && weather !== 'empty';

  /* tablet: the weather now in the head, then the actions, the rooms and the hours (R-5).
     pulled: the phone sheet pulled up: the hours under the actions. At rest the sheet has no weather. */
  function HomePanel({ time, weather = 'content', units, stale, tablet, pulled }) {
    const state = stale ? COPY.stale : HOME[time];
    const summary = tablet && weather === 'empty' ? <span>{state}<br />{COPY.none}</span> : state;
    const now = !tablet || weather === 'empty' ? null
      : weather === 'loading' ? <NowPlaceholder head /> : <NowHead now={NOW[time]} units={units} stale={stale} />;
    const all = (
      <div>
        <PanelHead title={HOME.title} summary={summary} trailing={now} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
          {ACTIONS.map((action) => (
            <ActionTile key={action.label} icon={action.icon} label={<span style={{ whiteSpace: 'normal' }}>{action.label}</span>} state={stale ? 'disabled' : 'default'} />
          ))}
        </div>
        {tablet ? <SectionTitle>{COPY.rooms}</SectionTitle> : null}
        {tablet ? ROOMS.map((room, i) => <Row key={room.name} title={room.name} subtitle={room[time]} trailing="chevron" divider={i < ROOMS.length - 1} />) : null}
        {tablet || pulled ? <Forecast weather={weather} time={time} units={units} stale={stale} /> : null}
      </div>
    );
    return pulled && reachesStop(weather) ? <div style={{ height: atStop, overflow: 'hidden' }}>{all}</div> : all;
  }

  /* ---- Boards ---------------------------------------------------------------------------------------- */
  const board = (title, covers, time, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = (title, covers, time, render) => board(title, covers, time, TH.SIZE.phone, render);
  const tablet = (title, covers, time, render) => board(title, covers, time, TH.SIZE.tablet, render);
  const offline = { stale: true, banner: 'offline', mic: 'disabled' };

  /* Phone: the weather now stands on the ground, top left under the buttons; under the banner's line when
     there is one. It is not a control: a tap does nothing (R-17). */
  function onGround(time, weather, units, stale) {
    const what = weather === 'loading' ? <NowPlaceholder />
      : weather === 'empty' ? <CanvasText role="caption" secondary>{COPY.none}</CanvasText>
      : <Now now={NOW[time]} units={units} stale={stale} />;
    return <div style={{ position: 'absolute', left: v('space-6'), top: stale ? place.lower : place.rest }}>{what}</div>;
  }
  /* state: { weather, units, stale }; pulled: the sheet is pulled up and holds the hours. At its stop the
     sheet covers the place of the weather on the ground, so the weather has left it. */
  const homePhone = (time, state = {}, pulled) => () => (
    <HouseScreen time={time} onCanvas={pulled && reachesStop(state.weather) ? null : onGround(time, state.weather, state.units, state.stale)} peek={!pulled} {...(state.stale ? offline : null)}>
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
