/*
 * twinhaus feature boards: daylight. Section "daylight", prefix dy.
 * Spec: 12-daylight-spec.md. Brief: daylight-brief.md.
 * The feature has no control and no text of its own: it is the light of the 3D house and the
 * colour of the ground, and what the native ink on the ground does while both change.
 * Uses the shared components of window.TH: the frame is HouseScreen, the lamp's panel is
 * LampPanel. Local compositions (spec section 7): Twilight (a stand-in blend of the two committed
 * renders of the example home), Weather and HomePanel (sample content of other features).
 *
 * Boards (requirement ids)
 *   dy-home-rest            day: the sun above 4 degrees, no Day/Night button (R-1.1, R-5.1, R-6.1, R-7, R-9.1, R-13.2)
 *   dy-home-dusk            twilight, the sun at 1 degree: day ink on the ground (R-3.1, R-3.3)
 *   dy-home-turn-a          twilight, the sun at -2 degrees: just before the ink turns (R-3.3, R-9.3)
 *   dy-home-turned-night-a  twilight, the sun at -2.5 degrees: just after the ink has turned (R-3.3)
 *   dy-home-turn-b          variant for the owner: the same moment, the ground passing the middle faster (R-3.3)
 *   dy-home-turned-night-b  variant for the owner: just after the turn, the ground passing the middle faster (R-3.3)
 *   dy-home-dusk-night      twilight, the sun at -5 degrees: night ink on the ground (R-2.1, R-3.3)
 *   dy-home-rest-night      night: the sun below -7 degrees (R-1.2, R-1.3, R-4.1, R-9.2, R-13.1)
 *   dy-home-turn-tablet     twilight on a tablet, the panel beside the model, no text on the ground (R-3.3)
 *   dy-device-dusk-night    device level in twilight, a lamp that is on (R-8)
 *   dy-home-rest-dark       dark mode by day: the house keeps its day lighting (R-14.1)
 *   dy-home-light-night     light mode at night: the house keeps its night lighting (R-14.2)
 *   dy-home-offline         not connected by day: the daylight goes on (R-10.2)
 *   dy-home-offline-night   not connected, the last sunset has passed: night (R-10.1)
 */
(function () {
  const v = TH.v;
  const { ActionTile, Row, SectionTitle, House, CanvasText, PanelHead, HouseScreen, LampPanel } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------- */
  /* day, night: the sun's height in degrees where day ends and night begins (spec R-9).
     sunrise, sunset: what the fake Home Assistant of the mock build reports (R-15). */
  const SUN = { day: 4, night: -7, sunrise: '07:42', sunset: '16:24' };
  /* The sun's height on each still, in degrees. */
  const STILL = { day: 21, dusk: 1, turn: -2, turned: -2.5, late: -5, night: -18 };
  /* Variant b (spec section 4): the ground runs through its middle faster than the model. middle: the night share
     at which the ink turns; rate: how many times faster than the model the ground changes around it. */
  const FAST = { middle: 0.57, rate: 3 };
  /* The words and values of weather.jsx (11-weather-spec.md, section 3); its line with the icon is local there. */
  const WEATHER = { temperature: '7°', conditions: 'Rainy', detail: 'Wind 14 km/h' };
  const HOME = { title: 'Home', off: 'Lights off, heating off', lit: '3 lights on, heating in 4 rooms', stale: 'Last known states' };
  const ACTIONS = [
    { icon: 'lamp', label: 'All lights off' },
    { icon: 'radiator', label: 'Radiators to low' },
    { icon: 'speaker', label: 'Pause speakers' },
    { icon: 'vacuum', label: 'Vacuum to dock' }
  ];
  const ROOMS = [
    { name: 'Living room', line: '2 lights on, 19.5°, 2 speakers playing' },
    { name: 'Bedroom', line: '1 light on, 18.0°' },
    { name: 'Bathroom', line: 'Lights off, 21.0°' },
    { name: 'Office', line: 'Lights off, 19.0°, speaker playing' },
    { name: 'Hall', line: 'Lights off' }
  ];
  const LAMP = { name: 'Floor lamp', room: 'Bedroom', color: '#FFD9A8', level: 0.6, levelText: '60%' };
  /* The camera of the device board: a stand-in for the viewer's device camera, on the bedroom's floor lamp,
     the lamp that is lit in the night render. Low enough that the upper edge of the render lies above the screen. */
  const VIEW = { device: { x: 0.43, y: 0.42, zoom: 2.6 } };
  /* A corner of the render where only its ground is: magnified, it is the ground of a twilight still. */
  const GROUND = { x: 0.05, y: 0.05, zoom: 40 };
  /* How much of the ground's colour stands behind the status bar of a zoomed model: the share canvas-veil uses. */
  const VEIL = '92%';

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';

  /* ---- The twilight: a stand-in -------------------------------------------------------------- */
  /* How much of the night stands in a still: 0 by day, 1 at night, straight between the two heights.
     The viewer has its own curve (setDaylight); this one only places the stills. */
  const nightShare = (sun) => Math.min(1, Math.max(0, (SUN.day - sun) / (SUN.day - SUN.night)));
  const fastShare = (share) => Math.min(1, Math.max(0, FAST.middle + (share - FAST.middle) * FAST.rate));
  const percent = (share) => Math.round(share * 100) + '%';
  /* The ground of a still: the night ground mixed into the day ground. */
  const mixed = (share) => 'color-mix(in srgb, ' + v('canvas-night') + ' ' + percent(share) + ', ' + v('canvas-day') + ')';
  /* canvas-veil for that ground: tokens.css has it for day and night only (spec section 8). */
  const veil = (share) => {
    const ground = 'color-mix(in srgb, ' + mixed(share) + ' ' + VEIL + ', transparent)';
    return 'linear-gradient(180deg, ' + ground + ' 0%, ' + ground + ' 50%, transparent 100%)';
  };

  /* There is no render of the example home in twilight. The board lays the night render over the day
     render, and the night ground over the day ground, with the same share. It shows where the light is
     between day and night, not what the viewer draws (spec section 3). */
  function Twilight({ box, view, share }) {
    return (
      <div style={whole}>
        <div style={{ ...whole, background: v('canvas-day') }} />
        <div style={{ ...whole, background: v('canvas-night'), opacity: share }} />
        <House time="day" box={whole} view={GROUND} />
        <House time="night" box={whole} view={GROUND} opacity={share} />
        <House time="day" box={box} view={view} />
        <House time="night" box={box} view={view} opacity={share} />
      </div>
    );
  }

  /* ---- What stands on the ground and in the panel (sample content of weather and quick-actions) -- */
  /* plain: in the twilight every line on the ground is in the first ink (spec section 4). */
  function Weather({ plain }) {
    return (
      <div style={{ position: 'absolute', left: v('space-6'), top: 'calc(' + underControls + ' + ' + v('space-4') + ')' }}>
        <CanvasText role="display">{WEATHER.temperature}</CanvasText>
        <CanvasText role="label" style={{ marginTop: v('space-2') }}>{WEATHER.conditions}</CanvasText>
        <CanvasText role="caption" secondary={!plain}>{WEATHER.detail}</CanvasText>
      </div>
    );
  }

  function HomePanel({ summary, stale, rooms }) {
    return (
      <div>
        <PanelHead title={HOME.title} summary={stale ? HOME.stale : summary} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
          {ACTIONS.map((action) => <ActionTile key={action.label} icon={action.icon} label={action.label} state={stale ? 'disabled' : 'default'} />)}
        </div>
        {rooms ? <SectionTitle>Rooms</SectionTitle> : null}
        {rooms ? ROOMS.map((room, i) => <Row key={room.name} title={room.name} subtitle={room.line} trailing="chevron" divider={i < ROOMS.length - 1} />) : null}
      </div>
    );
  }

  /* ---- The frame of every board ---------------------------------------------------------------- */
  /* sun: the sun's height on the still. ink: 'day' | 'night', which ink the ground carries (the board's
     house axis). view: a camera. theme: a mode the board holds whatever the gallery shows (R-14).
     fast: variant b, the ground passes the middle faster than the model. The render brings its own ground, so the
     stand-in cannot give ground and model two shares: a b still takes the ground's share for both (spec section 3).
     frame: what else HouseScreen takes (no rest pattern: Babel's helper for it is one global per page). */
  function Screen({ sun, ink, view, theme, frame, fast, children }) {
    const share = fast ? fastShare(nightShare(sun)) : nightShare(sun);
    const between = share > 0 && share < 1;
    const screen = (
      <HouseScreen
        time={ink} view={view} onCanvas={view || (frame && (frame.banner || frame.tablet)) ? null : <Weather plain={between} />}
        ground={between ? (box) => <Twilight box={box} view={view} share={share} /> : null} {...frame}
      >
        {children}
      </HouseScreen>
    );
    return (
      <div data-theme={theme} style={{ ...whole, ...(between ? { '--canvas-veil': veil(share) } : null) }}>{screen}</div>
    );
  }

  const board = (title, covers, ink, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: ink, render: render });
  const phone = (title, covers, ink, render) => board(title, covers, ink, TH.SIZE.phone, render);
  const home = (sun, ink, summary, frame, theme, fast) => () => (
    <Screen sun={sun} ink={ink} frame={frame} theme={theme} fast={fast}><HomePanel summary={summary} stale={frame && frame.stale} /></Screen>
  );

  /* ---- Boards: one evening at home level, as six stills (spec section 2 and 5) ------------------- */
  TH.board('daylight', 'dy-home-rest', phone('Day', 'R-1.1, R-5.1, R-6.1, R-7, R-9.1, R-13.2', 'day', home(STILL.day, 'day', HOME.off)));
  TH.board('daylight', 'dy-home-dusk', phone('Twilight, the sun at 1°', 'R-3.1, R-3.3', 'day', home(STILL.dusk, 'day', HOME.lit)));
  TH.board('daylight', 'dy-home-turn-a', phone('Twilight, the sun at -2°: before the ink turns', 'R-3.3, R-9.3', 'day', home(STILL.turn, 'day', HOME.lit)));
  TH.board('daylight', 'dy-home-turned-night-a', phone('Twilight, the sun at -2.5°: the ink has turned', 'R-3.3', 'night', home(STILL.turned, 'night', HOME.lit)));
  TH.board('daylight', 'dy-home-dusk-night', phone('Twilight, the sun at -5°', 'R-2.1, R-3.3', 'night', home(STILL.late, 'night', HOME.lit)));
  TH.board('daylight', 'dy-home-rest-night', phone('Night', 'R-1.2, R-1.3, R-4.1, R-9.2, R-13.1', 'night', home(STILL.night, 'night', HOME.lit)));

  /* ---- Boards: variant b for the owner's choice (spec 10.2): the same two moments, the ground faster ---- */
  TH.board('daylight', 'dy-home-turn-b', phone('Variant b, the sun at -2°: the ground passes the middle faster', 'R-3.3', 'day', home(STILL.turn, 'day', HOME.lit, null, null, true)));
  TH.board('daylight', 'dy-home-turned-night-b', phone('Variant b, the sun at -2.5°: the ink has turned', 'R-3.3', 'night', home(STILL.turned, 'night', HOME.lit, null, null, true)));

  /* ---- Boards: tablet, and a level where the model runs under the status bar ----------------------- */
  TH.board('daylight', 'dy-home-turn-tablet', board('Twilight, tablet', 'R-3.3', 'day', TH.SIZE.tablet, () => (
    <Screen sun={STILL.turn} ink="day" frame={{ tablet: true }}><HomePanel summary={HOME.lit} rooms /></Screen>
  )));
  TH.board('daylight', 'dy-device-dusk-night', phone('Device level in twilight', 'R-8', 'night', () => (
    <Screen sun={STILL.late} ink="night" view={VIEW.device}><LampPanel lamp={LAMP} on more={false} /></Screen>
  )));

  /* ---- Boards: the app's mode does not change the house (R-14) --------------------------------- */
  TH.board('daylight', 'dy-home-rest-dark', phone('Dark mode by day', 'R-14.1', 'day', home(STILL.day, 'day', HOME.off, null, 'dark')));
  TH.board('daylight', 'dy-home-light-night', phone('Light mode at night', 'R-14.2', 'night', home(STILL.night, 'night', HOME.lit, null, 'light')));

  /* ---- Boards: not connected (R-10) ---------------------------------------------------------- */
  /* No weather on these two: where its text stands beside the banner is the weather feature's to draw. */
  const offline = { stale: true, banner: 'offline', mic: 'disabled' };
  TH.board('daylight', 'dy-home-offline', phone('Not connected by day', 'R-10.2', 'day', home(STILL.day, 'day', HOME.off, offline)));
  TH.board('daylight', 'dy-home-offline-night', phone('Not connected, after the last sunset', 'R-10.1', 'night', home(STILL.night, 'night', HOME.lit, offline)));
})();
