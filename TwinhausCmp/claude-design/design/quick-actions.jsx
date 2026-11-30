/*
 * twinhaus feature boards: quick-actions. Section "quick-actions", prefix qa.
 * Spec: 10-quick-actions-spec.md. Brief: quick-actions-brief.md.
 * Uses the shared components of window.TH: the frame of a house screen (HouseScreen), the head of a
 * panel (PanelHead), the one-tap tile (ActionTile), the devices (DeviceList, lamps as tiles as in the room panel of
 * dc-room-* and hv-room-*), SectionTitle,
 * Snackbar, the entries of the home panel on a tablet (Place), the weather now on the ground of a tablet (Now).
 * Local compositions (spec section 8): Actions, HomePanel, RoomPanel.
 * These boards replace the sample actions on hv-home-* and add the actions to the room panel of dc-room-*.
 *
 * Boards (requirement ids)
 *   qa-home-rest                  home level: the four whole-house actions (R-1.1, R-3.1, R-8.1, R-23.1)
 *   qa-home-rest-night            the same over the night house
 *   qa-home-switched              "All lights off" switched while nothing was on (R-19.1)
 *   qa-home-switched-night        radiators and speakers switched, the lamps untouched (R-1.2, R-9.1, R-9.2, R-12.1)
 *   qa-home-all-night             leaving the house: all four switched, also after a restart (R-9.1, R-21.2)
 *   qa-home-lowest                no radiator has an off mode: the label takes two balanced lines (R-8.2, R-23.2)
 *   qa-home-mixed-night           some radiators have an off mode; a home without a robot vacuum (R-18, R-23.3)
 *   qa-home-failed-night          some commands failed: still switched, one message with the count (R-13.2, R-24.1, R-24.2)
 *   qa-home-offline-night         not connected: the actions are disabled (R-14.1)
 *   qa-home-rest-tablet           the panel beside the model: actions, rooms, zones; the weather on the ground top left (R-15.1)
 *   qa-home-switched-night-tablet the same with two actions switched (R-15.1, R-9.1)
 *   qa-room-rest                  room panel at rest: the first row of actions (R-2.1, R-17.3, R-23.4)
 *   qa-room-rest-night            the same over the night house: the head in the light of the lamps that are on
 *   qa-room-switched              "Lights off" switched while nothing was on (R-19.1)
 *   qa-room-pulled-night          the sheet pulled up: actions, then the devices; speakers paused (R-2.2, R-6.1, R-9.1, R-12.1)
 *   qa-room-hall-night            a room with the robot vacuum and without radiator or speaker (R-17.1, R-17.2, R-18.1)
 *   qa-room-lowest                a room whose radiator has no off mode (R-5.2, R-8.2, R-18.1, R-23.2)
 *   qa-room-failed-night          pulled up: one speaker could not be paused and still plays (R-13.1, R-13.2, R-24.1, R-24.2)
 *   qa-room-offline-night         not connected (R-14.1)
 *   qa-room-rest-tablet           the room panel beside the model (R-2.1)
 *   qa-room-switched-night-tablet the same with "Pause speakers" switched (R-2.2, R-9.1)
 */
(function () {
  const v = TH.v;
  const { IconButton, SectionTitle, ActionTile, Snackbar, PanelHead, HouseScreen, DeviceList, Place, Now } = TH;

  /* ---- The words (R-8, R-23). scope: house | room. A room action drops "All". ------------------ */
  const WORDS = {
    house: {
      lights: 'All lights off', off: 'All radiators off', lowest: 'All radiators to lowest', mixed: 'Turn radiators down',
      speakers: 'Pause speakers', vacuum: 'Robot to dock'
    },
    room: {
      lights: 'Lights off', off: 'Radiators off', lowest: 'Radiators to lowest', mixed: 'Turn radiators down',
      speakers: 'Pause speakers', vacuum: 'Robot to dock'
    }
  };
  /* The icon is the device; off, lowest and mixed are the three wordings of the radiators action. */
  const ICON = { lights: 'lamp', off: 'radiator', lowest: 'radiator', mixed: 'radiator', speakers: 'speaker', vacuum: 'vacuum' };
  const COPY = {
    stale: 'Last known states', rooms: 'Rooms', zones: 'Zones',
    failedRadiators: 'Couldn\'t switch off 2 radiators', failedSpeaker: 'Couldn\'t pause 1 speaker'
  };

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------- */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B' };
  const TRACK = 'Paper Lanterns, The Low Tide';
  const OFF = { summary: 'Off', dot: { off: true }, control: 'switch-off' };
  const PAUSED = { soundbar: { summary: 'Paused, 30%', dot: { off: true }, control: 'play' }, kitchen: { summary: 'Paused, 20%', dot: { off: true }, control: 'play' } };
  /* The home in the states the boards show. actions: the kinds the home has devices for, in their order.
     quiet: at night after "All radiators off" and "Pause speakers"; gone: after all four; partly: two
     radiators could not be switched off. The lights are the sum of the rooms below (4 + 1 + 1). */
  const HOME = {
    title: 'Home',
    actions: ['lights', 'off', 'speakers', 'vacuum'],
    day: 'Lights off, heating in 4 rooms', night: '6 lights on, heating in 4 rooms, 3 speakers playing',
    quiet: '6 lights on, heating off, speakers paused', partly: '6 lights on, heating in 2 rooms, 3 speakers playing',
    gone: 'Lights off, heating off, speakers paused'
  };
  /* The weather now on the ground of the tablet, top left over the house as on a phone (house-view R-21.3), never in
     the panel (R-11.6): the words and values of weather.jsx (11-weather-spec.md, section 3), the same as house-view
     and layouts. The phone boards here leave it out (the sheet's content is what they show). */
  const WEATHER = {
    day: { temperature: '7°', condition: 'rainy', word: 'Rainy', detail: 'Wind 14 km/h', line: 'Rainy, wind 14 km/h' },
    night: { temperature: '4°', condition: 'clear-night', word: 'Clear', detail: 'Wind 9 km/h', line: 'Clear, wind 9 km/h' }
  };
  /* The entries under the actions on a tablet (house-view's home panel, R-20): the rooms A to Z, then the zones at the
     bottom in the order they were made. key: a room of ROOMS below whose lamps give the entry its light at night;
     Bathroom and Office have no lamp on. The actions leave the lamps alone, so every state has the same lights. */
  const ROOM_LIST = [
    { name: 'Bathroom' }, { name: 'Bedroom', key: 'bedroom' }, { name: 'Hall', key: 'hall' },
    { name: 'Living room', key: 'living' }, { name: 'Office' }
  ];
  const ZONES = [
    { name: 'Day rooms', keys: ['living'] },          /* Living room, Office */
    { name: 'Night rooms', keys: ['bedroom'] }        /* Bedroom, Bathroom */
  ];
  /* A room: actions (only the kinds it has devices for, R-18; the vacuum only where it is placed or cleaning,
     R-17), its line and its devices per state. paused: at night after "Pause speakers"; partly: one speaker
     could not be paused. A lamp's level is the short summary of its tile (as in rooms.jsx). */
  const ROOMS = {
    living: {
      name: 'Living room', actions: ['lights', 'off', 'speakers'],
      day: 'Lights off, 21.0°', night: '4 lights on, 19.5°, 2 speakers playing', paused: '4 lights on, 19.5°', partly: '4 lights on, 19.5°, 1 speaker playing',
      devices: [
        { kind: 'lamp', name: 'Floor lamp', day: OFF, night: { summary: 'On, 60%, warm white', level: '60%', dot: { color: LIGHT.warm }, control: 'switch-on' } },
        { kind: 'lamp', name: 'Dining pendant', day: OFF, night: { summary: 'On, 80%, neutral white', level: '80%', dot: { color: LIGHT.neutral }, control: 'switch-on' } },
        { kind: 'lamp', name: 'Kitchen spots', day: OFF, night: { summary: 'On, 70%', level: '70%', dot: { color: LIGHT.neutral }, control: 'switch-on' } },
        { kind: 'lamp', name: 'Uplight', day: OFF, night: { summary: 'On, 40%, amber', level: '40%', dot: { color: LIGHT.amber }, control: 'switch-on' } },
        {
          kind: 'radiator', name: 'Radiator',
          day: { summary: 'Idle, now 21.0°', dot: { off: true }, target: '21.0°' },
          night: { summary: 'Heating, now 19.5°', dot: { tone: 'heat' }, target: '21.0°' }
        },
        {
          kind: 'speaker', name: 'Soundbar', day: PAUSED.soundbar, paused: PAUSED.soundbar, partly: PAUSED.soundbar,
          night: { summary: 'Playing, 30%, with Kitchen speaker', detail: TRACK, dot: { tone: 'sound' }, control: 'pause' }
        },
        {
          kind: 'speaker', name: 'Kitchen speaker', day: PAUSED.kitchen, paused: PAUSED.kitchen,
          partly: { summary: 'Playing, 20%', detail: TRACK, dot: { tone: 'sound' }, control: 'pause' },
          night: { summary: 'Playing, 20%, with Soundbar', detail: TRACK, dot: { tone: 'sound' }, control: 'pause' }
        }
      ]
    },
    hall: {
      name: 'Hall', actions: ['lights', 'vacuum'],
      day: 'Lights off', night: '1 light on, robot cleaning',
      devices: [
        { kind: 'lamp', name: 'Ceiling light', day: OFF, night: { summary: 'On, 50%, neutral white', level: '50%', dot: { color: LIGHT.neutral }, control: 'switch-on' } },
        { kind: 'vacuum', name: 'Robot vacuum', day: { summary: 'Docked, 100% battery', dot: { off: true } }, night: { summary: 'Cleaning, 62% battery', dot: { tone: 'clean' } } }
      ]
    },
    bedroom: {
      name: 'Bedroom', actions: ['lights', 'lowest'],
      day: 'Lights off, 19.0°', night: '1 light on, 18.0°',
      devices: [
        { kind: 'lamp', name: 'Bedside lamp', day: OFF, night: { summary: 'On, 30%, warm white', level: '30%', dot: { color: LIGHT.warm }, control: 'switch-on' } },
        {
          kind: 'radiator', name: 'Window radiator',
          day: { summary: 'Idle, now 19.0°', dot: { off: true }, target: '19.0°' },
          night: { summary: 'Heating, now 18.0°', dot: { tone: 'heat' }, target: '19.0°' }
        }
      ]
    }
  };

  /* The camera of a board: which point of the example home's render stands in the middle of the free
     area and how much closer than the home framing. Stand-ins for the viewer's cameras (spec section 9). */
  const VIEW = {
    living: { x: 0.33, y: 0.68, zoom: 1.9 }, hall: { x: 0.606, y: 0.608, zoom: 2.2 }, bedroom: { x: 0.56, y: 0.33, zoom: 2.2 }
  };

  /* ---- The actions: a grid of two columns of the shared ActionTile ---------------------------------- */
  /* kinds: keys of WORDS[scope], in the fixed order lights, radiators, speakers, vacuum. switched: the kinds
     that have acted. stale: not connected. A label that is wider than its tile takes a second line, and the
     two lines are balanced where the words allow it. */
  const grid = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') };
  function Actions({ scope, kinds, switched = [], stale }) {
    return (
      <div style={grid}>
        {kinds.map((kind) => (
          <ActionTile
            key={kind} icon={ICON[kind]} label={<span style={{ whiteSpace: 'normal', textWrap: 'balance' }}>{WORDS[scope][kind]}</span>}
            state={stale ? 'disabled' : switched.indexOf(kind) < 0 ? 'default' : 'switched'}
          />
        ))}
      </div>
    );
  }

  /* Home level. state: which line of the sample data. time: day | night, the lights of the entries. places: the
     rooms, then the zones under the actions (tablet; house-view's content, R-20). No weather in the panel. */
  function HomePanel({ state, time, actions = HOME.actions, switched, stale, places }) {
    const lit = (keys) => (time === 'night' ? keys.reduce((all, key) => all.concat(lightsOf(ROOMS[key].devices.map((device) => device.night), stale)), []) : []);
    const look = stale ? 'stale' : 'default';
    return (
      <div style={{ paddingBottom: places ? v('space-4') : 0 }}>
        <PanelHead title={HOME.title} summary={stale ? COPY.stale : HOME[state]} />
        <Actions scope="house" kinds={actions} switched={switched} stale={stale} />
        {places ? <SectionTitle>{COPY.rooms}</SectionTitle> : null}
        {places ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
            {ROOM_LIST.map((room) => <Place key={room.name} name={room.name} lights={lit(room.key ? [room.key] : [])} lamps state={look} />)}
          </div>
        ) : null}
        {places ? <SectionTitle>{COPY.zones}</SectionTitle> : null}
        {places ? (
          <div style={grid}>{ZONES.map((zone) => <Place key={zone.name} name={zone.name} lights={lit(zone.keys)} state={look} />)}</div>
        ) : null}
      </div>
    );
  }

  const AT_REST = { tiles: 2 };   /* what the phone sheet of a room holds at rest under the head: one row of actions */

  /* The lights of the room's lamps that are on, for its tinted head (PanelHead light) and the panel's top zone;
     none while not connected (as lightsOf in rooms.jsx and device-control.jsx). */
  const lightsOf = (devices, stale) => (stale ? [] : devices
    .filter((device) => device.control === 'switch-on' && device.dot.color && !device.blocked)
    .map((device) => device.dot.color));

  /* Room level: the head, the room's actions, then its devices. time: day | night; state: the line of the
     head and the devices' state where it differs from time. rest: the phone sheet at rest. */
  function RoomPanel({ room, time, state = time, switched, stale, rest }) {
    const all = room.devices.map((device) => ({ kind: device.kind, name: device.name, ...(device[state] || device[time]) }));
    /* The phone sheet at rest holds the head and one row of action tiles (74 + 56 of the 212 it shows): a line
       of lamp tiles (84) no longer fits whole under them. The second row of actions and the devices come when it
       is pulled up; the devices stand space-4 under the actions, so the two grids of tiles read as two blocks. */
    const shown = rest ? [] : all;
    const kinds = rest ? room.actions.slice(0, AT_REST.tiles) : room.actions;
    return (
      <div>
        <PanelHead title={room.name} summary={stale ? COPY.stale : room[state]} light={lightsOf(all, stale)} trailing={<IconButton icon="close" kind="fill" />} />
        <Actions scope="room" kinds={kinds} switched={switched} stale={stale} />
        {shown.length ? (
          <div style={{ paddingTop: v('space-4') }}>
            <DeviceList devices={shown} stale={stale} lamps="tiles" />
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
  const notice = (text) => <Snackbar text={text} over="canvas" />;

  /* Home level */
  const homePhone = (time, panel, frame) => () => <HouseScreen time={time} {...frame}><HomePanel state={time} {...panel} /></HouseScreen>;
  /* The weather on the ground top left, left space-6, space-4 under the menu button's row (house-view, section 2b). */
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const weather = (time) => <div style={{ position: 'absolute', left: v('space-6'), top: 'calc(' + underControls + ' + ' + v('space-4') + ')' }}><Now now={WEATHER[time]} /></div>;
  const homeTablet = (time, panel) => () => (
    <HouseScreen tablet time={time} onCanvas={weather(time)}><HomePanel state={time} time={time} places {...panel} /></HouseScreen>
  );
  TH.board('quick-actions', 'qa-home-rest', phone('Home level: whole-house actions', 'R-1.1, R-3.1, R-8.1, R-23.1', 'day', homePhone('day')));
  TH.board('quick-actions', 'qa-home-rest-night', phone('Home level, night', 'R-1.1, R-8.1, R-23.1', 'night', homePhone('night')));
  TH.board('quick-actions', 'qa-home-switched', phone('Home level: "All lights off" switched, nothing was on', 'R-19.1', 'day', homePhone('day', { switched: ['lights'] })));
  TH.board('quick-actions', 'qa-home-switched-night', phone('Home level: radiators and speakers switched', 'R-1.2, R-9.1, R-9.2, R-12.1', 'night', homePhone('night', { state: 'quiet', switched: ['off', 'speakers'] })));
  TH.board('quick-actions', 'qa-home-all-night', phone('Home level: all four switched', 'R-9.1, R-21.2', 'night', homePhone('night', { state: 'gone', switched: HOME.actions })));
  TH.board('quick-actions', 'qa-home-lowest', phone('Home level: no radiator has an off mode', 'R-8.2, R-23.2', 'day', homePhone('day', { actions: ['lights', 'lowest', 'speakers', 'vacuum'] })));
  TH.board('quick-actions', 'qa-home-mixed-night', phone('Home level: mixed radiators, no robot vacuum', 'R-18, R-23.3', 'night', homePhone('night', { actions: ['lights', 'mixed', 'speakers'] })));
  TH.board('quick-actions', 'qa-home-failed-night', phone('Home level: two radiators could not be changed', 'R-13.2, R-24.1, R-24.2', 'night', homePhone('night', { state: 'partly', switched: ['off'] }, { notice: notice(COPY.failedRadiators) })));
  TH.board('quick-actions', 'qa-home-offline-night', phone('Home level, not connected', 'R-14.1', 'night', homePhone('night', { stale: true }, offline)));
  TH.board('quick-actions', 'qa-home-rest-tablet', tablet('Home level, tablet', 'R-15.1', 'day', homeTablet('day')));
  TH.board('quick-actions', 'qa-home-switched-night-tablet', tablet('Home level, tablet: two actions switched', 'R-15.1, R-9.1', 'night', homeTablet('night', { state: 'quiet', switched: ['off', 'speakers'] })));

  /* Room level */
  /* The lights of a room's head, for the HouseScreen (the sheet's or the panel's top zone). */
  const roomLights = (key, time, panel) => {
    const p = panel || {};
    return lightsOf(ROOMS[key].devices.map((device) => device[p.state || time] || device[time]), p.stale);
  };
  const roomPhone = (key, time, panel, frame) => () => (
    <HouseScreen time={time} view={VIEW[key]} light={roomLights(key, time, panel)} {...frame}>
      <RoomPanel room={ROOMS[key]} time={time} rest={!(frame && frame.peek === false)} {...panel} />
    </HouseScreen>
  );
  const roomTablet = (time, panel) => () => <HouseScreen tablet time={time} view={VIEW.living} light={roomLights('living', time, panel)}><RoomPanel room={ROOMS.living} time={time} {...panel} /></HouseScreen>;
  TH.board('quick-actions', 'qa-room-rest', phone('Room panel: room actions', 'R-2.1, R-17.3, R-23.4', 'day', roomPhone('living', 'day')));
  TH.board('quick-actions', 'qa-room-rest-night', phone('Room panel, night', 'R-2.1, R-23.4', 'night', roomPhone('living', 'night')));
  TH.board('quick-actions', 'qa-room-switched', phone('Room panel: "Lights off" switched, nothing was on', 'R-19.1', 'day', roomPhone('living', 'day', { switched: ['lights'] })));
  TH.board('quick-actions', 'qa-room-pulled-night', phone('Room panel pulled up: speakers paused', 'R-2.2, R-6.1, R-9.1, R-12.1', 'night', roomPhone('living', 'night', { state: 'paused', switched: ['speakers'] }, { peek: false })));
  TH.board('quick-actions', 'qa-room-hall-night', phone('Room panel: the robot vacuum\'s room', 'R-17.1, R-17.2, R-18.1', 'night', roomPhone('hall', 'night')));
  TH.board('quick-actions', 'qa-room-lowest', phone('Room panel: a radiator without an off mode', 'R-5.2, R-8.2, R-18.1, R-23.2', 'day', roomPhone('bedroom', 'day')));
  TH.board('quick-actions', 'qa-room-failed-night', phone('Room panel: one speaker could not be paused', 'R-13.1, R-13.2, R-24.1, R-24.2', 'night', roomPhone('living', 'night', { state: 'partly', switched: ['speakers'] }, { notice: notice(COPY.failedSpeaker), peek: false })));
  TH.board('quick-actions', 'qa-room-offline-night', phone('Room panel, not connected', 'R-14.1', 'night', roomPhone('living', 'night', { stale: true }, offline)));
  TH.board('quick-actions', 'qa-room-rest-tablet', tablet('Room panel, tablet', 'R-2.1', 'day', roomTablet('day')));
  TH.board('quick-actions', 'qa-room-switched-night-tablet', tablet('Room panel, tablet: "Pause speakers" switched', 'R-2.2, R-9.1', 'night', roomTablet('night', { state: 'paused', switched: ['speakers'] })));
})();
