/*
 * twinhaus feature boards: weather. Section "weather", prefix wt.
 * Spec: 11-weather-spec.md. Brief: weather-brief.md.
 * Uses the shared components of window.TH: the frame of a house screen (HouseScreen, with its Sheet
 * and SidePanel), Sheet, Scrim, PanelHead, IconButton, ActionTile, Place, SectionTitle, Text, CanvasText, Icon
 * (with the condition icons, TH.CONDITIONS), and the weather now: Now (ground) and NowHead (panel head).
 * Local compositions (spec section 9): NowPlaceholder, Hours, HoursPlaceholder, Forecast, ForecastSheet,
 * HomePanel. The head, the actions, the zones and the rooms of the panel are sample content of
 * house-view with its words; the zones and rooms are the shared Place tiles, as on hv-home-*.
 * These boards replace the sample weather on hv-home-*, hv-loading-*, hv-error-* and ly-home-*.
 * The next 24 hours are not in the home sheet (R-1.4, house-view hv-home-pulled): a tap on the weather
 * text opens them in a sheet of their own over the home view (R-19, house-view R-21).
 *
 * Boards (requirement ids)
 *   wt-home-content                  phone, home level: the weather now on the ground, it opens (R-1.1, R-1.2, R-3.1, R-4.1, R-6.2, R-7.1, R-13.1, R-14.1, R-14.2, R-19.1)
 *   wt-home-content-night            the same over the night house
 *   wt-home-imperial                 in °F and mph (R-6.1, R-13.2)
 *   wt-home-loading                  before the first values: a placeholder without text, nothing opens (R-15.1)
 *   wt-home-empty                    Home Assistant has no weather entity, nothing opens (R-10.1)
 *   wt-home-offline-night            not connected: the last known weather, greyed (R-11.1)
 *   wt-forecast-content              the weather text tapped: the next 24 hours in a sheet, 24-hour and °C (R-19.1, R-1.3, R-7.2, R-12.1, R-12.2, R-12.3, R-6.2, R-6.4)
 *   wt-forecast-content-night        the same at night, 12-hour (the clock says 9:30 PM); the list crosses midnight (R-19.1, R-1.3, R-12, R-6.3)
 *   wt-forecast-imperial             12-hour and °F (R-6.1, R-6.3)
 *   wt-forecast-loading              the hours have not arrived yet (R-15.1)
 *   wt-forecast-nohourly             the integration gives no hourly data (R-8.1, R-8.2)
 *   wt-forecast-offline-night        not connected: the last known hours, greyed (R-11.1)
 *   wt-home-content-tablet           tablet: the weather in the head of the panel beside the model, it opens (R-5.1, R-1.1, R-1.2, R-13.1, R-19.1)
 *   wt-home-content-night-tablet     the same over the night house
 *   wt-home-loading-tablet           the placeholder in the panel (R-15.1)
 *   wt-home-empty-tablet             no weather entity, in the panel (R-10.1)
 *   wt-home-offline-night-tablet     not connected, in the panel (R-11.1)
 *   wt-forecast-content-tablet       tablet: the next 24 hours in a panel in the home panel's place (R-5.1, R-19.1, R-1.3, R-12)
 *   wt-forecast-content-night-tablet the same at night, 12-hour
 *   wt-forecast-loading-tablet       tablet: the hours have not arrived yet (R-15.1)
 *   wt-forecast-nohourly-tablet      tablet: the integration gives no hourly data, the panel at full height (R-8.1, R-8.2)
 *   wt-forecast-offline-night-tablet tablet, not connected: the last known hours, greyed (R-11.1)
 *   wt-hours-content                 the whole list, 24-hour and °C (R-1.3, R-12.1, R-12.2, R-12.3, R-6.2, R-6.4)
 *   wt-hours-imperial                the whole list, 12-hour and °F (R-6.1, R-6.3)
 *   wt-conditions-set                every condition: its icon and its word (R-14.1, R-14.2)
 */
(function () {
  const v = TH.v;
  const { Icon, Text, IconButton, SectionTitle, ActionTile, Place, PanelHead, CanvasText, Sheet, SidePanel, Scrim, HouseScreen, Now, NowHead } = TH;

  /* ---- The words ----------------------------------------------------------------------------------- */
  const COPY = {
    hours: 'Next 24 hours', tomorrow: 'Tomorrow', wind: 'Wind', windAfter: ', wind ',
    none: 'No weather in Home Assistant', noHourly: 'Hourly forecast not available',
    stale: 'Last known states', zones: 'Zones', rooms: 'Rooms'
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
  /* The status bar says 9:30 (shared-house.jsx, FRAME). By day that is 09:30 and the list starts at 10:00; at
     night it is 21:30 on a phone set to 12-hour, so the night boards show the hours in 12-hour and the list
     starts at 10 PM. Temperature and wind stay °C and km/h: Settings > Units sets the three apart (R-6). */
  const NIGHT = { temp: 'c', hour: 'h12', wind: 'kmh' };
  /* The panel around the weather: the words of house-view's home panel (house-view.jsx, HOME, ACTIONS,
     LIGHT, ZONES, ROOMS). Zones in the order they were made, rooms A to Z; lights: the light of a room's lamps,
     on at night only (by day no lamp is on). */
  const HOME = { title: 'Home', day: 'Lights off, heating off', night: '3 lights on, heating in 4 rooms' };
  const ACTIONS = [
    { icon: 'lamp', label: 'All lights off' }, { icon: 'radiator', label: 'Radiators to low' },
    { icon: 'speaker', label: 'Pause speakers' }, { icon: 'vacuum', label: 'Vacuum to dock' }
  ];
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B' };
  const ZONES = [{ name: 'Day rooms', rooms: ['living', 'office'] }, { name: 'Night rooms', rooms: ['bedroom', 'bathroom'] }];
  const ROOMS = [
    { key: 'bathroom', name: 'Bathroom', lights: [] }, { key: 'bedroom', name: 'Bedroom', lights: [LIGHT.amber] }, { key: 'hall', name: 'Hall', lights: [] },
    { key: 'living', name: 'Living room', lights: [LIGHT.warm, LIGHT.neutral] }, { key: 'office', name: 'Office', lights: [] }
  ];
  const lightsOf = (keys, time) => (time === 'night' ? ROOMS.filter((room) => keys.indexOf(room.key) >= 0).reduce((all, room) => all.concat(room.lights), []) : []);

  /* The condition icons are the shared set's (icons.jsx, TH.CONDITIONS); sunny is the icon sun.
     stale: a last known value. The words stay readable, the icon steps back (foundation, section 8). */
  const stepBack = (stale) => ({ display: 'flex', opacity: stale ? v('opacity-disabled') : 1 });

  /* ---- The weather now: the shared Now (ground) and NowHead (panel head), with this sample's words -------- */
  const nowOf = (time, units = METRIC) => {
    const now = NOW[time];
    const wind = now.wind[units.wind];
    return { temperature: now[units.temp], condition: now.condition, word: WORD[now.condition], detail: COPY.wind + ' ' + wind, line: WORD[now.condition] + COPY.windAfter + wind };
  };
  const atEnd = { flex: 'none', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' };

  /* Before the first values (R-15): bars where the words will stand, no text; the figure's place stays empty. */
  const bar = (width, height, tone) => <div style={{ width: width, height: v(height), borderRadius: v('radius-xs'), background: v(tone) }} />;
  const twoWords = 'calc(2 * ' + v('space-12') + ')';
  function NowPlaceholder({ head }) {
    if (head) {
      return (
        <div style={atEnd}>
          <Text role="headline">{'\u00A0'}</Text>
          {/* The caption's line, so the placeholder is as tall as NowHead and the panel does not move. */}
          <Text role="caption" style={{ marginTop: v('space-1'), position: 'relative', width: twoWords }}>
            {' '}
            <div style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)' }}>{bar(twoWords, 'space-2', 'fill')}</div>
          </Text>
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
          <span style={{ ...stepBack(stale), color: v(value) }}><Icon name={hour.condition} size="icon-sm" /></span>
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
      <div style={table}>
        {DAY.map((hour, i) => (
          <React.Fragment key={hour.h24}>
            {cell('space-8')}<span style={{ width: v('size-icon-sm') }} />{cell(WAITING[i % WAITING.length])}{cell('space-6')}
          </React.Fragment>
        ))}
      </div>
    );
  }

  /* The whole list under its caption: the column boards wt-hours-*. */
  function Forecast({ time, units, stale }) {
    return (
      <div>
        <SectionTitle>{COPY.hours}</SectionTitle>
        <Hours from={FROM[time]} units={units} stale={stale} />
      </div>
    );
  }

  /* ---- The sheet the weather text opens (R-19) --------------------------------------------------------- */
  /* The sheet stands under the weather that opened it (spec section 5): its top edge space-4 under the
     weather's line, so the figure stays whole above it, on the scrim. On a phone what is left for the
     content is the window less that top, the sheet's handle zone and its lower padding. On a tablet the
     weather stands in the panel's head, so the hours open in a panel in the panel's own place, over the
     scrim, like the menu on the other side (house-view hv-menu-open-tablet); its edge cuts the list. The
     panel has the home panel's full height in every state, so it covers the home panel whole. */
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const place = {
    rest: 'calc(' + underControls + ' + ' + v('space-4') + ')',
    lower: 'calc(' + underControls + ' + ' + v('space-2') + ' + ' + v('size-touch') + ' + ' + v('space-2') + ')'
  };
  const atStop = (stale) => 'calc(' + TH.SIZE.phone.h + 'px - ' + (stale ? place.lower : place.rest) + ' - ' + v('size-row') + ' - ' + v('space-4')
    + ' - ' + v('space-6') + ' - ' + v('board-nav') + ' - ' + v('space-2') + ')';

  /* hours: content | loading | nohourly. A modal sheet like "All speakers": the head with the close button,
     then the 24 rows, which scroll inside it; with the rows it stands under the weather and its edge cuts
     the list. No hourly data: the sheet is as tall as its line. Not connected: the head says why the rows
     are grey. tablet: the same content in a full-height panel. */
  function ForecastSheet({ time, hours = 'content', units, stale, tablet }) {
    const head = <PanelHead title={COPY.hours} summary={stale ? COPY.stale : null} trailing={<IconButton icon="close" kind="fill" />} />;
    const body = hours === 'nohourly' ? <div style={{ padding: '0 ' + v('space-6') + ' ' + v('space-6') }}>{line(COPY.noHourly)}</div>
      : hours === 'loading' ? <HoursPlaceholder /> : <Hours from={FROM[time]} units={units} stale={stale} />;
    if (tablet) { return <SidePanel>{head}{body}</SidePanel>; }
    return (
      <Sheet peek={false} handle={false}>
        {hours === 'nohourly' ? <div>{head}{body}</div> : <div style={{ height: atStop(stale), overflow: 'hidden' }}>{head}{body}</div>}
      </Sheet>
    );
  }

  /* ---- The home panel ---------------------------------------------------------------------------- */
  /* tablet: the weather now in the head, then the actions, the zones and the rooms (R-5; house-view R-15 to
     R-20). The phone's sheet at rest has the head and the actions. The next 24 hours are in neither (R-1.4):
     they open from the weather. The zones and rooms are house-view's entries, the shared Place tiles (a zone
     opens, a room has the switch of its lamps), laid out as house-view lays them (spec section 6). */
  function HomePanel({ time, weather = 'content', units, stale, tablet }) {
    const state = stale ? COPY.stale : HOME[time];
    const summary = tablet && weather === 'empty' ? <span>{state}<br />{COPY.none}</span> : state;
    const now = !tablet || weather === 'empty' ? null
      : weather === 'loading' ? <NowPlaceholder head /> : <NowHead now={nowOf(time, units)} stale={stale} />;
    const look = stale ? 'stale' : 'default';
    const grid = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') };
    return (
      <div style={{ paddingBottom: tablet ? v('space-4') : 0 }}>
        <PanelHead title={HOME.title} summary={summary} trailing={now} />
        <div style={grid}>
          {ACTIONS.map((action) => <ActionTile key={action.label} icon={action.icon} label={action.label} state={stale ? 'disabled' : 'default'} />)}
        </div>
        {tablet ? <SectionTitle>{COPY.zones}</SectionTitle> : null}
        {tablet ? <div style={grid}>{ZONES.map((zone) => <Place key={zone.name} name={zone.name} lights={lightsOf(zone.rooms, time)} state={look} />)}</div> : null}
        {tablet ? <SectionTitle>{COPY.rooms}</SectionTitle> : null}
        {tablet ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
            {ROOMS.map((room) => <Place key={room.key} name={room.name} lights={lightsOf([room.key], time)} lamps state={look} />)}
          </div>
        ) : null}
      </div>
    );
  }

  /* ---- Boards ---------------------------------------------------------------------------------------- */
  const board = (title, covers, time, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = (title, covers, time, render) => board(title, covers, time, TH.SIZE.phone, render);
  const tablet = (title, covers, time, render) => board(title, covers, time, TH.SIZE.tablet, render);
  const offline = { stale: true, banner: 'offline', mic: 'disabled' };
  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };

  /* Phone: the weather now stands on the ground, top left under the buttons; under the banner's line when
     there is one. A tap on it opens the next 24 hours (R-19); on the placeholder and on "No weather in Home
     Assistant" a tap is a tap on the ground (OQ-14). */
  function onGround(time, weather, units, stale) {
    const what = weather === 'loading' ? <NowPlaceholder />
      : weather === 'empty' ? <CanvasText role="caption" secondary>{COPY.none}</CanvasText>
      : <Now now={nowOf(time, units)} stale={stale} />;
    return <div style={{ position: 'absolute', left: v('space-6'), top: stale ? place.lower : place.rest }}>{what}</div>;
  }
  /* state: { weather, units, stale }. hours: the weather text was tapped; its sheet lies over the home view on
     a scrim, in this state (content | loading | nohourly). */
  const opened = (time, state, hours, tablet) => (
    <div style={whole}><Scrim /><ForecastSheet time={time} hours={hours} units={state.units} stale={state.stale} tablet={tablet} /></div>
  );
  const homePhone = (time, state = {}, hours) => () => (
    <HouseScreen time={time} onCanvas={onGround(time, state.weather, state.units, state.stale)} over={hours ? opened(time, state, hours) : null} {...(state.stale ? offline : null)}>
      <HomePanel time={time} {...state} />
    </HouseScreen>
  );
  const homeTablet = (time, state = {}, hours) => () => (
    <HouseScreen tablet time={time} over={hours ? opened(time, state, hours, true) : null} {...(state.stale ? offline : null)}><HomePanel time={time} tablet {...state} /></HouseScreen>
  );

  TH.board('weather', 'wt-home-content', phone('Home level: the weather now, it opens', 'R-1.1, R-1.2, R-3.1, R-4.1, R-6.2, R-7.1, R-13.1, R-14.1, R-14.2, R-19.1', 'day', homePhone('day')));
  TH.board('weather', 'wt-home-content-night', phone('Home level, night', 'R-1.1, R-1.2, R-13.1, R-14.1', 'night', homePhone('night')));
  TH.board('weather', 'wt-home-imperial', phone('Home level: °F and mph', 'R-6.1, R-13.2', 'day', homePhone('day', { units: IMPERIAL })));
  TH.board('weather', 'wt-home-loading', phone('Home level: before the first values', 'R-15.1', 'day', homePhone('day', { weather: 'loading' })));
  TH.board('weather', 'wt-home-empty', phone('Home level: no weather in Home Assistant', 'R-10.1', 'day', homePhone('day', { weather: 'empty' })));
  TH.board('weather', 'wt-home-offline-night', phone('Home level, not connected', 'R-11.1', 'night', homePhone('night', { stale: true })));

  TH.board('weather', 'wt-forecast-content', phone('Weather text tapped: the next 24 hours', 'R-19.1, R-1.3, R-7.2, R-12.1, R-12.2, R-12.3, R-6.2, R-6.4', 'day', homePhone('day', {}, 'content')));
  TH.board('weather', 'wt-forecast-content-night', phone('The next 24 hours, night: 12-hour, °C', 'R-19.1, R-1.3, R-12.1, R-12.2, R-12.3, R-6.3', 'night', homePhone('night', { units: NIGHT }, 'content')));
  TH.board('weather', 'wt-forecast-imperial', phone('The next 24 hours: 12-hour, °F', 'R-6.1, R-6.3', 'day', homePhone('day', { units: IMPERIAL }, 'content')));
  TH.board('weather', 'wt-forecast-loading', phone('The next 24 hours: before they arrive', 'R-15.1', 'day', homePhone('day', {}, 'loading')));
  TH.board('weather', 'wt-forecast-nohourly', phone('The next 24 hours: no hourly data', 'R-8.1, R-8.2', 'day', homePhone('day', {}, 'nohourly')));
  TH.board('weather', 'wt-forecast-offline-night', phone('The next 24 hours, not connected', 'R-11.1', 'night', homePhone('night', { units: NIGHT, stale: true }, 'content')));

  TH.board('weather', 'wt-home-content-tablet', tablet('Home level, tablet: the weather in the panel, it opens', 'R-5.1, R-1.1, R-1.2, R-13.1, R-19.1', 'day', homeTablet('day')));
  TH.board('weather', 'wt-home-content-night-tablet', tablet('Home level, tablet, night', 'R-5.1, R-1.1, R-1.2', 'night', homeTablet('night')));
  TH.board('weather', 'wt-home-loading-tablet', tablet('Home level, tablet: before the first values', 'R-15.1', 'day', homeTablet('day', { weather: 'loading' })));
  TH.board('weather', 'wt-home-empty-tablet', tablet('Home level, tablet: no weather in Home Assistant', 'R-10.1', 'day', homeTablet('day', { weather: 'empty' })));
  TH.board('weather', 'wt-home-offline-night-tablet', tablet('Home level, tablet, not connected', 'R-11.1', 'night', homeTablet('night', { stale: true })));
  TH.board('weather', 'wt-forecast-content-tablet', tablet('Tablet: the next 24 hours', 'R-5.1, R-19.1, R-1.3, R-12', 'day', homeTablet('day', {}, 'content')));
  TH.board('weather', 'wt-forecast-content-night-tablet', tablet('Tablet: the next 24 hours, night', 'R-19.1, R-1.3, R-12', 'night', homeTablet('night', { units: NIGHT }, 'content')));
  TH.board('weather', 'wt-forecast-loading-tablet', tablet('Tablet: the next 24 hours before they arrive', 'R-15.1', 'day', homeTablet('day', {}, 'loading')));
  TH.board('weather', 'wt-forecast-nohourly-tablet', tablet('Tablet: no hourly data', 'R-8.1, R-8.2', 'day', homeTablet('day', {}, 'nohourly')));
  TH.board('weather', 'wt-forecast-offline-night-tablet', tablet('Tablet: the next 24 hours, not connected', 'R-11.1', 'night', homeTablet('night', { units: NIGHT, stale: true }, 'content')));

  /* ---- Boards: the whole list, and every condition ------------------------------------------------- */
  const column = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.column, bg: 'surface', render: render });
  TH.board('weather', 'wt-hours-content', column('Next 24 hours: 24-hour, °C', 'R-1.3, R-12.1, R-12.2, R-12.3, R-6.2, R-6.4', () => <Forecast time="day" />));
  TH.board('weather', 'wt-hours-imperial', column('Next 24 hours: 12-hour, °F', 'R-6.1, R-6.3', () => <Forecast time="day" units={IMPERIAL} />));
  TH.board('weather', 'wt-conditions-set', column('Every condition: icon and word', 'R-14.1, R-14.2', () => (
    <div style={{ ...table, gridTemplateColumns: 'max-content minmax(0, 1fr) max-content', paddingTop: v('space-6') }}>
      {Object.keys(WORD).map((condition) => (
        <React.Fragment key={condition}>
          <Icon name={condition} size="icon-sm" />
          <Text role="body">{WORD[condition]}</Text>
          <Text role="caption" tone="text-secondary">{condition}</Text>
        </React.Fragment>
      ))}
    </div>
  )));
})();
