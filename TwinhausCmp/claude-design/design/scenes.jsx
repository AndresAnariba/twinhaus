/*
 * twinhaus feature boards: scenes. Section "scenes", prefix sc.
 * Spec: 14-scenes-spec.md. Brief: scenes-brief.md.
 * Uses the shared components of window.TH: HouseScreen, Page, PanelHead, SceneTile, ActionTile, DeviceList
 * with lamp tiles (LampTile), LampPanel (its ColorPicker), LabeledSlider, Field, Row, Reason, StateBlock,
 * Dialog, Snackbar. Local compositions (spec section 9): SceneGrid, Swatch, RoomPanel, HomePanel, Editor,
 * LampLevel (the pins of the other lamps on the colour field), RadiatorLevel, NamePanel.
 * The room, home and zone panels around the scene tiles are sample content of device-control, house-view
 * and zones; the assistant's chat belongs to assistant.
 *
 * Boards (requirement ids)
 *   sc-room-rest               the room's panel by day: its scenes as swatches, a tap applies (R-11.1, R-31.2, R-37.1)
 *   sc-room-rest-night         "Evening" applied: its tile ringed, the model and the head in its light (R-11.2, R-13.1, R-14.1, R-26.1)
 *   sc-room-pulled-night       pulled up: every scene, "Add scene", the devices; a lamp was changed, no ring (R-11.1, R-26.2, R-28.1, R-31)
 *   sc-room-empty              a room without scenes: only "Add scene" (R-27.1, R-28.1)
 *   sc-room-offline-night      not connected: the tiles can't be tapped (R-16.1, R-16.2)
 *   sc-room-partial-night      one lamp did not answer: the others are applied, the message names it (R-15.3, R-15.4)
 *   sc-room-failed-night       the scene could not be applied: the model is back, a short message (R-15.1, R-15.2)
 *   sc-room-rest-night-tablet  tablet: the room's panel beside the house (R-11, R-26.1)
 *   sc-home-pulled-night       home level: "Whole home" first, then each zone under its name (R-12.1 to R-12.4, R-28.2)
 *   sc-home-empty              home level without scenes: only "Add scene" (R-27.1, R-2.3)
 *   sc-home-offline-night      home level, not connected (R-16.1)
 *   sc-home-pulled-night-tablet tablet: the home panel beside the house (R-12)
 *   sc-list-content            behind "Edit" in Rooms: the room's scenes to open (R-17.1, R-18, R-31.2, R-34.1)
 *   sc-list-zone               the same for a zone, here "Whole home" (R-17.2, R-2.3)
 *   sc-list-empty              the last scene was deleted (R-20.1, R-27)
 *   sc-list-limited            not an administrator: listed, not opened, with the reason (R-33.2, R-33.3)
 *   sc-add-content             a new scene: the current lights, custom, the assistant, the gallery (R-5, R-6, R-7.1, R-8.1, R-28)
 *   sc-add-offline             not connected: the current lights can't be saved (R-24.3)
 *   sc-editor-rest-night       the editor: the model previews the scene, its lamps as tiles in their light (R-9.1, R-9.2, R-18.1)
 *   sc-editor-pulled-night     every lamp, scene brightness, heating, try, rename, delete (R-3, R-4.2, R-10.1, R-19, R-20, R-23.1)
 *   sc-editor-unsaved              a gallery scene spread over the room's lamps, not saved yet (R-5.1, R-7.2, R-9.1)
 *   sc-editor-lamp-night       one lamp: brightness, colour, a pin for every other lamp in colour (R-3.1, R-3.2, R-9.1)
 *   sc-editor-pins-night       Uplight open; Floor lamp and Shelf light share a spot: one pin, edged in hairline-strong (R-3.2)
 *   sc-editor-white-night      a lamp with white only: warmth, no colour (R-21.1)
 *   sc-editor-dim-night        a lamp with brightness only (R-21.2)
 *   sc-editor-radiator-night   a radiator's temperature in the scene (R-4.1, R-6.3)
 *   sc-editor-tried-night      tried on the real lamps (R-10.1, R-25.3)
 *   sc-editor-offline-night    not connected: the preview works, saving and trying are disabled (R-24.1, R-24.2, R-24.4)
 *   sc-editor-gone-night       a lamp of the scene is no longer linked (R-30.2)
 *   sc-editor-leave            leaving without saving asks first (R-25.1, R-25.2)
 *   sc-editor-delete-night     deleting asks first and names the scene (R-20.2, R-1.4)
 *   sc-editor-zone-night       a zone's scene: the lamps of its rooms by room, a radiator set (R-2.2, R-3.3, R-4.1)
 *   sc-editor-pulled-night-tablet tablet: the editor beside the house (R-3, R-9, R-23)
 *   sc-editor-lamp-night-tablet tablet: one lamp (R-3.1, R-21)
 *   sc-name-typing             saving a new scene: its name, the keyboard open (R-5.1, R-22)
 *   sc-name-missing-night      saved without a name (R-22.1)
 *   sc-name-taken-night        the room has a scene with this name (R-22.3, R-22.4)
 *   sc-name-full-night         30 characters: the name stays there (R-22.2)
 *   sc-name-saving-night       Home Assistant is asked (R-1.1, R-1.2)
 *   sc-rename-typed-night      rename a scene (R-19.1, R-1.3)
 */
(function () {
  const v = TH.v;
  const {
    Text, Button, IconButton, Switch, Field, Row, SectionTitle, Reason, LabeledSlider, ActionTile, SceneTile, StateBlock,
    Snackbar, Dialog, Scrim, PanelHead, Page, HouseScreen, DeviceList, DeviceRow, DeviceControl, LampPanel
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home in the evening, all invented) ---- */
  /* Lights of lamps: device data. warm, neutral, amber, violet as in components.jsx; gold, rose, ember are
     lights of the picker (two stops of gradient-hue, the warm end of gradient-kelvin). */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B', violet: '#B79CFF', gold: '#FFC14F', rose: '#FF5A9E', ember: '#FFB46B' };
  const USER = { limited: 'Sam' };
  const PLACE = { room: 'Living room', zone: 'Living area', whole: 'Whole home', quiet: 'Quiet side' };
  /* The lamps of the living room as the scene "Evening" holds them, in the room's order. modes: what the lamp
     can do (none: brightness only, shown warm white). x, y: its place in the colour field. kelvin: 0..1. */
  const COLOUR = { modes: ['Colour', 'White'], mode: 'Colour' };
  const EVENING = [
    { key: 'floor', name: 'Floor lamp', on: true, color: LIGHT.amber, level: 0.6, levelText: '60%', ...COLOUR, x: 0.08, y: 0.3 },
    { key: 'pendant', name: 'Dining pendant', on: true, color: LIGHT.warm, level: 0.5, levelText: '50%', modes: ['White'], kelvin: 0.12, kelvinText: '2700 K' },
    { key: 'spots', name: 'Kitchen spots', on: true, color: LIGHT.warm, level: 0.4, levelText: '40%', modes: [] },
    { key: 'uplight', name: 'Uplight', on: true, color: LIGHT.violet, level: 0.3, levelText: '30%', ...COLOUR, x: 0.83, y: 0.1 },
    { key: 'shelf', name: 'Shelf light', on: false, color: LIGHT.amber, level: 0.4, levelText: '40%', ...COLOUR, x: 0.08, y: 0.3 }
  ];
  const patch = (lamps, changes) => lamps.map((lamp) => ({ ...lamp, ...(changes[lamp.key] || changes.all) }));
  /* The gallery's "Read" spread over the same lamps; the two lamps of the hall in the zone's scene "Guests". */
  const READ = patch(EVENING, {
    floor: { color: LIGHT.neutral, level: 1, levelText: '100%', mode: 'White', kelvin: 0.7, kelvinText: '4000 K' },
    pendant: { color: LIGHT.neutral, level: 0.8, levelText: '80%' }, spots: { on: false }, uplight: { on: false }, shelf: {}
  });
  const HALL = [
    { key: 'ceiling', name: 'Ceiling light', on: true, color: LIGHT.neutral, level: 0.7, levelText: '70%', modes: ['White'] },
    { key: 'coat', name: 'Coat rack light', on: true, color: LIGHT.warm, level: 0.3, levelText: '30%', modes: [] }
  ];
  /* Scenes in the order made. lights: the light of each lamp that is on in the scene, in the order of the
     lamps (the swatch). line: what the scene holds, in the list behind "Edit". whole and zone are the scenes
     of zones.jsx (ZONES.whole, ZONES.living), light for light: one swatch for one scene on every board. */
  const SCENES = {
    room: [
      { name: 'Evening', lights: [LIGHT.amber, LIGHT.warm, LIGHT.warm, LIGHT.violet], line: '4 lamps on' },
      { name: 'Read', lights: [LIGHT.neutral, LIGHT.warm], line: '2 lamps on' },
      { name: 'Dinner', lights: [LIGHT.ember, LIGHT.warm, LIGHT.ember], line: '3 lamps on, radiator to 21.0°' },
      { name: 'Film', lights: [LIGHT.violet], line: '1 lamp on' },
      { name: 'Sunset', lights: [LIGHT.rose, LIGHT.amber, LIGHT.gold, LIGHT.violet], line: '4 lamps on' }
    ],
    whole: [
      { name: 'Morning', lights: [LIGHT.neutral, LIGHT.neutral, LIGHT.warm], line: '9 lamps on, 3 radiators to 20.0°' },
      { name: 'Dusk', lights: [LIGHT.warm, LIGHT.amber, LIGHT.warm], line: '6 lamps on' },
      { name: 'Good night', lights: [LIGHT.ember], line: '1 lamp on, 4 radiators to 17.0°' }
    ],
    zone: [
      { name: 'Movie night', lights: [LIGHT.violet, LIGHT.amber], line: '2 lamps on' },
      { name: 'Guests', lights: [LIGHT.neutral, LIGHT.warm, LIGHT.amber, LIGHT.violet], line: '6 lamps on, radiator to 21.0°' },
      { name: 'Tidy up', lights: [LIGHT.neutral], line: '7 lamps on' }
    ]
  };
  /* The ready-made gallery (R-7): five scenes chosen by the designer, each a few lights spread over the lamps. */
  const GALLERY = [
    { name: 'Bright', lights: [LIGHT.neutral] }, { name: 'Relax', lights: [LIGHT.warm, LIGHT.amber] },
    { name: 'Read', lights: [LIGHT.neutral, LIGHT.warm] }, { name: 'Night light', lights: [LIGHT.ember] },
    { name: 'Sunset', lights: [LIGHT.rose, LIGHT.amber, LIGHT.gold, LIGHT.violet] }
  ];
  /* The room's panel in each state. lamps: how the lamps are now. active: the scene applied last (R-26). */
  const UNREACHABLE = { on: false, blocked: true };
  const ROOM = {
    day: { summary: 'Lights off, 21.0°', lamps: patch(EVENING, { all: { on: false } }) },
    night: { summary: '4 lights on, 19.5°', active: 'Evening', lamps: EVENING },
    changed: { summary: '4 lights on, 19.5°', lamps: patch(EVENING, { floor: { color: LIGHT.neutral, levelText: '80%' }, all: {} }) },
    partial: { summary: '3 lights on, 19.5°', active: 'Evening', lamps: patch(EVENING, { uplight: UNREACHABLE, all: {} }), notice: 'Evening is on, except Uplight' },
    failed: { summary: '2 lights on, 19.5°', lamps: patch(READ, {}), notice: 'Couldn\'t apply Evening' }
  };
  const OTHERS = [
    { kind: 'radiator', name: 'Radiator', summary: 'Heating, now 19.5°', dot: { tone: 'heat' }, target: '21.0°' },
    { kind: 'speaker', name: 'Soundbar', summary: 'Paused, 30%', dot: { off: true }, control: 'play' }
  ];
  /* The home panel around the scenes: sample content of house-view and quick-actions. */
  const HOME = { title: 'Home', day: 'Lights off, heating off', night: '6 lights on, heating in 4 rooms', active: 'Dusk' };
  const ACTIONS = [{ icon: 'lamp', label: 'All lights off' }, { icon: 'radiator', label: 'Radiators to low' }];
  /* What the editor holds. saved: the scene exists (rename and delete). brightness: the level of its brightest
     lamp, which the one slider scales (R-23). radiators: target, or none = left as it is (R-4). groups: a
     zone's lamps by room. */
  const EDIT = {
    evening: { title: 'Evening', place: PLACE.room, saved: true, lamps: EVENING, brightness: 0.6, radiators: [{ name: 'Radiator' }] },
    current: { title: 'New scene', place: PLACE.room, lamps: EVENING, brightness: 0.6, radiators: [{ name: 'Radiator' }] },
    read: { title: 'New scene', place: PLACE.room, lamps: READ, brightness: 1, radiators: [{ name: 'Radiator' }] },
    guests: {
      title: 'New scene', place: PLACE.zone, brightness: 0.7, radiators: [{ name: 'Radiator', target: '21.0°' }],
      groups: [{ room: 'Hall', lamps: HALL }, { room: 'Living room', lamps: EVENING }]
    },
    /* "Evening" with Shelf light on as well: it and Floor lamp share one spot of the colour field. */
    shared: { title: 'Evening', place: PLACE.room, saved: true, lamps: patch(EVENING, { shelf: { on: true }, all: {} }), brightness: 0.6, radiators: [{ name: 'Radiator' }] }
  };
  const HEAT = { name: 'Radiator', target: '21.0°' };
  /* One entry per state of the name step. value: what is in the field. error: in place of the help line. */
  const NAME = {
    typing: { value: 'Rea', keyboard: true },
    missing: { value: '', field: 'error', error: 'Give the scene a name' },
    taken: { value: 'Evening', field: 'error', error: 'Living room already has a scene with this name' },
    full: { value: 'Reading on the sofa after dark', help: '30 characters, the most a name can have' },
    saving: { value: 'Late reading', field: 'default', button: 'loading' },
    rename: { title: 'Rename Evening', value: 'Late evening', action: 'Save name' }
  };
  const KEYBOARD = { height: '34%', label: 'Keyboard, drawn by the system' };
  /* The camera of a board: which point of the example home's render stands in the middle of the free area and
     how much closer than the home framing (as in device-control.jsx). Stand-ins, not design values. */
  const VIEW = {
    living: { x: 0.33, y: 0.68, zoom: 1.9 }, floor: { x: 0.43, y: 0.79, zoom: 2.8 }, pendant: { x: 0.3, y: 0.58, zoom: 2.8 },
    spots: { x: 0.2, y: 0.49, zoom: 2.8 }
  };

  const COPY = {
    add: 'Add scene', none: 'No scenes yet', devices: 'Devices', stale: 'Last known states',
    listRoom: 'Living room scenes', listZone: 'Whole home scenes',
    emptyTitle: 'No scenes yet', emptyBody: 'One tap sets the lamps in Living room',
    /* One sentence under a row or a field: no period at its end (as in rooms). */
    limitedTitle: 'Add or change scenes',
    limited: USER.limited + ' is not an administrator in Home Assistant, so scenes can\'t be added or changed from the app',
    newScene: 'New scene', current: 'Save the current lights', currentLine: 'Living room as it is lit now',
    currentOffline: 'Home Assistant isn\'t connected, so the lamps can\'t be read',
    custom: 'Custom scene', customLine: 'Every lamp in warm white, then set each one',
    assistant: 'Describe it to the assistant', assistantLine: 'Say or type what it should look like',
    gallery: 'Gallery', save: 'Save', brightness: 'Scene brightness', heating: 'Heating',
    left: 'Left as it is', set: 'Set by this scene',
    tryIt: 'Try on the lamps', tryLine: 'Until then only the model shows the scene',
    tried: 'The lamps show the scene now. Leaving without saving puts them back',
    tryOffline: 'Home Assistant isn\'t connected', saveOffline: 'Can\'t be saved while not connected',
    gone: 'Shelf light is no longer linked. It leaves the scene when you save',
    rename: 'Rename', deleteScene: 'Delete scene',
    name: 'Name', nameTitle: 'Name the scene', nameHelp: 'Up to 30 characters', saveScene: 'Save scene',
    leaveTitle: 'Discard this scene?', leaveBody: 'It hasn\'t been saved', discard: 'Discard', keep: 'Keep editing',
    /* Leaving with changes to a saved scene, and after a try (R-25.3); not on a board. */
    leaveEditTitle: 'Discard the changes?', leaveEditBody: 'Evening stays as it was', leaveTried: 'The lamps go back to how they were',
    deleteTitle: 'Delete Evening?', deleteBody: 'It is deleted on every phone of this home'
  };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const gutter = '0 ' + v('space-6');
  /* The pulled-up phone sheet has one height on every board of this file (spec 6.4): its edge stands under
     the row of the floating button and the line of the mic (or of the banner) under it, so nothing on the
     ground is cut and the model keeps a strip. Longer content goes on under the lower edge, shorter content
     leaves surface. The content's height is what the sheet leaves after its handle zone, edge and foot. */
  const SHEET_TOP = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ' + ' + v('space-2') + ' + ' + v('size-mic') + ' + ' + v('space-4') + ')';
  const PULLED = 'calc(' + TH.SIZE.phone.h + 'px - ' + SHEET_TOP + ' - ' + v('space-6') + ' - ' + v('border') + ' - ' + v('board-nav') + ' - ' + v('space-2') + ')';
  /* The cut leaves the top open (as the Sheet's at rest does), so a head in light runs up to the sheet's
     edge under the handle instead of starting with a hard line under it. */
  function Pulled({ on, children }) {
    return on ? <div style={{ height: PULLED, clipPath: 'inset(calc(-1 * ' + v('space-6') + ') 0 0 0)' }}>{children}</div> : children;
  }
  /* The hairline under a row, for a Reason that stands in a row's place. */
  const rule = <div style={{ position: 'absolute', left: v('space-6'), right: v('space-6'), bottom: 0, height: v('border'), background: v('hairline') }} />;
  const grid = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), alignItems: 'center', padding: gutter };
  const lit = (lamps) => lamps.filter((lamp) => lamp.on && !lamp.blocked).map((lamp) => lamp.color);
  /* A lamp in the shape of the shared DeviceList: its tile shows the level, "Off" or "Unreachable". */
  const tile = (lamp) => ({
    kind: 'lamp', name: lamp.name, level: lamp.blocked ? 'Unreachable' : lamp.on ? lamp.levelText : 'Off',
    dot: { color: lamp.color }, control: lamp.on ? 'switch-on' : 'switch-off', blocked: lamp.blocked
  });

  /* ---- Scene tiles in a panel ----------------------------------------------------------------------- */
  /* The scenes as swatch tiles in two columns, a tap applies one; then "Add scene", which leads to Rooms or
     Zones (R-28). count: the phone sheet at rest holds the first two lines. active: the scene applied last. */
  /* add={false}: no "Add scene" tile (home level, a group that has scenes; spec 10.4). */
  function SceneGrid({ scenes, active, stale, count, add = true }) {
    const tiles = scenes.map((scene) => (
      <SceneTile key={scene.name} name={scene.name} lights={scene.lights} state={stale ? 'disabled' : scene.name === active ? 'active' : 'default'} />
    )).concat(add ? [<ActionTile key="add" icon="plus" label={COPY.add} />] : []);
    return (
      <div style={grid}>
        {count ? tiles.slice(0, count) : tiles}
        {scenes.length ? null : <Text role="caption" tone="text-secondary" style={{ paddingLeft: v('space-2') }}>{COPY.none}</Text>}
      </div>
    );
  }

  /* state: a key of ROOM, or offline. part: rest (head and scenes) | pulled (the devices too). */
  const roomNow = (state) => ROOM[state === 'offline' ? 'night' : state];
  const roomLights = (state) => (state === 'offline' ? [] : lit(roomNow(state).lamps));
  function RoomPanel({ state, part = 'rest', scenes = SCENES.room }) {
    const room = roomNow(state);
    const stale = state === 'offline';
    const lights = roomLights(state);
    return (
      <div style={{ paddingBottom: part === 'rest' ? 0 : v('space-2') }}>
        <PanelHead
          title={PLACE.room} summary={stale ? COPY.stale : room.summary} light={lights}
          trailing={<IconButton icon="close" kind="fill" over={lights.length ? 'light' : null} />}
        />
        {/* a plain head keeps the room of a head in light (its space-4 after the tint), so the tiles stay
            under the finger when a tap lights the head or the connection is lost */}
        {lights.length ? null : <div style={{ height: v('space-4') }} />}
        <SceneGrid scenes={scenes} active={stale ? null : room.active} stale={stale} count={part === 'rest' ? 4 : 0} />
        {part === 'rest' ? null : <SectionTitle>{COPY.devices}</SectionTitle>}
        {part === 'rest' ? null : <DeviceList devices={room.lamps.map(tile).concat(OTHERS)} stale={stale} lamps="tiles" />}
      </div>
    );
  }

  /* Home level (R-12): under the whole-house actions the "Whole home" scenes, then each zone's under its name.
     groups: [place, scenes]. */
  function HomePanel({ time, groups, stale }) {
    return (
      <div style={{ paddingBottom: v('space-4') }}>
        <PanelHead title={HOME.title} summary={stale ? COPY.stale : HOME[time]} />
        <div style={grid}>{ACTIONS.map((action) => <ActionTile key={action.label} icon={action.icon} label={action.label} state={stale ? 'disabled' : 'default'} />)}</div>
        {groups.map(([place, scenes]) => (
          <div key={place}>
            <SectionTitle>{place}</SectionTitle>
            <SceneGrid scenes={scenes} active={time === 'night' && place === PLACE.whole ? HOME.active : null} stale={stale} add={!scenes.length} />
          </div>
        ))}
      </div>
    );
  }
  const HOME_GROUPS = { content: [[PLACE.whole, SCENES.whole], [PLACE.zone, SCENES.zone], [PLACE.quiet, []]], empty: [[PLACE.whole, []]] };

  /* ---- The list behind "Edit", and "New scene" ------------------------------------------------------- */
  /* The swatch of a scene at the head of its row: the same disc the tile has. */
  function Swatch({ lights }) {
    return (
      <span style={{
        width: v('size-swatch'), height: v('size-swatch'), borderRadius: v('radius-full'), flex: 'none', boxSizing: 'border-box',
        background: TH.swatch(lights), border: v('border') + ' solid ' + v('hairline-strong')
      }} />
    );
  }

  /* A row opens the scene in the editor. limited: not an administrator, the rows open nothing. */
  function SceneList({ scenes, limited }) {
    return (
      <div>
        {scenes.map((scene, i) => (
          <Row
            key={scene.name} leading={<Swatch lights={scene.lights} />} title={scene.name} subtitle={scene.line}
            trailing={limited ? null : 'chevron'} divider={i < scenes.length - 1 || Boolean(limited)}
          />
        ))}
        {limited ? <div style={{ paddingTop: v('space-2') }}><Reason title={COPY.limitedTitle} body={COPY.limited} /></div> : null}
      </div>
    );
  }

  /* The three ways as rows, then the gallery as swatch tiles: a tap opens the editor with that scene. */
  function AddBody({ offline }) {
    return (
      <div>
        {offline
          ? <div style={{ minHeight: v('size-row'), display: 'flex', alignItems: 'center', position: 'relative' }}><Reason title={COPY.current} body={COPY.currentOffline} />{rule}</div>
          : <Row title={COPY.current} subtitle={COPY.currentLine} trailing="chevron" />}
        <Row title={COPY.custom} subtitle={COPY.customLine} trailing="chevron" />
        <Row title={COPY.assistant} subtitle={COPY.assistantLine} trailing="chevron" divider={false} />
        <SectionTitle>{COPY.gallery}</SectionTitle>
        <div style={grid}>{GALLERY.map((scene) => <SceneTile key={scene.name} name={scene.name} lights={scene.lights} />)}</div>
      </div>
    );
  }

  /* ---- The scene editor: the panel over the house ---------------------------------------------------- */
  /* part: rest (the head and the first two lamps; the model is the preview) | pulled (everything).
     state: offline | tried | gone (the last lamp is no longer linked). "Save" stays in the head. */
  function Editor({ scene, part = 'rest', state }) {
    const offline = state === 'offline';
    const all = scene.lamps ? (state === 'gone' ? scene.lamps.slice(0, -1) : scene.lamps) : [];
    /* A radiator's row opens the radiator (6.2): set, its temperature at the end; left as it is, the chevron. */
    const heat = (radiator, i) => (
      <DeviceRow
        key={radiator.name} kind="radiator" name={radiator.name} summary={radiator.target ? COPY.set : COPY.left}
        dot={radiator.target ? { tone: 'heat' } : { off: true }} divider={i < scene.radiators.length - 1}
        trailing={radiator.target ? <DeviceControl device={radiator} /> : 'chevron'}
      />
    );
    /* A zone's lamps by room: the first room's title follows the head as the tiles do, without its own upper
       space; between rooms the title keeps it. */
    const lamps = scene.groups ? scene.groups.map((group, i) => (
      <div key={group.room} style={{ marginTop: i ? 0 : 'calc(-1 * ' + v('space-6') + ')' }}>
        <SectionTitle>{group.room}</SectionTitle><DeviceList devices={group.lamps.map(tile)} lamps="tiles" />
      </div>
    )) : <DeviceList devices={(part === 'rest' ? all.slice(0, 2) : all).map(tile)} lamps="tiles" />;
    return (
      <div>
        <PanelHead
          title={scene.title} summary={offline ? COPY.saveOffline : scene.place}
          trailing={<Button size="control-sm" state={offline ? 'disabled' : 'default'}>{COPY.save}</Button>}
        />
        {lamps}
        {part === 'rest' ? null : (
          <div style={{ paddingBottom: v('space-2') }}>
            {state === 'gone' ? <Text role="caption" tone="text-secondary" style={{ padding: v('space-2') + ' ' + v('space-6') + ' 0' }}>{COPY.gone}</Text> : null}
            <div style={{ padding: gutter, marginTop: v('space-4') }}>
              <LabeledSlider label={COPY.brightness} valueText={Math.round(scene.brightness * 100) + '%'} value={scene.brightness} />
            </div>
            <SectionTitle>{COPY.heating}</SectionTitle>
            {scene.radiators.map(heat)}
            <div style={{ padding: gutter, marginTop: v('space-4') }}>
              <Button kind="secondary" full state={offline ? 'disabled' : 'default'}>{COPY.tryIt}</Button>
              <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-2') }}>
                {offline ? COPY.tryOffline : state === 'tried' ? COPY.tried : COPY.tryLine}
              </Text>
            </div>
            {scene.saved ? (
              <div style={{ marginTop: v('space-4') }}>
                <Row title={COPY.rename} trailing="chevron" state={offline ? 'disabled' : 'default'} />
                <Row title={COPY.deleteScene} tone="danger" divider={false} state={offline ? 'disabled' : 'default'} />
              </div>
            ) : null}
          </div>
        )}
      </div>
    );
  }

  /* One lamp of the scene: the shared panel of a lamp, so setting a lamp in a scene is what controlling it
     is. On the colour field every other lamp that is on in colour has a pin in its light; a tap on a pin
     goes to that lamp. The pins lie over the field, which ends the panel space-6 above its edge. */
  function LampLevel({ scene, id }) {
    const lamp = scene.lamps.filter((one) => one.key === id)[0];
    const spot = (one) => one.x + ',' + one.y;
    /* Lamps on one spot are one pin; a spot under the open lamp's thumb has none (spec 6.2). */
    const pins = [];
    if (lamp.mode === 'Colour') {
      scene.lamps.forEach((one) => {
        const free = one !== lamp && one.on && one.mode === 'Colour' && spot(one) !== spot(lamp);
        if (free && !pins.some((pin) => spot(pin) === spot(one))) { pins.push(one); }
      });
    }
    return (
      <div style={{ position: 'relative' }}>
        <LampPanel lamp={{ ...lamp, room: scene.title }} on />
        <div style={{ position: 'absolute', left: v('space-6'), right: v('space-6'), bottom: v('space-6'), height: v('size-picker') }}>
          {pins.map((pin) => (
            <span key={pin.key} style={{
              position: 'absolute', left: Math.round(pin.x * 100) + '%', top: Math.round(pin.y * 100) + '%', transform: 'translate(-50%, -50%)',
              width: v('size-icon-sm'), height: v('size-icon-sm'), borderRadius: v('radius-full'), background: pin.color, boxSizing: 'border-box',
              border: v('border') + ' solid ' + v('hairline-strong'), boxShadow: v('shadow-1')
            }} />
          ))}
        </div>
      </div>
    );
  }

  /* A radiator in the scene: the switch takes its temperature into the scene or leaves the radiator as it is. */
  function RadiatorLevel({ scene }) {
    return (
      <div style={{ paddingBottom: v('space-6') }}>
        <PanelHead title={HEAT.name} summary={scene.title} trailing={<IconButton icon="close" kind="fill" />} />
        <Row title={COPY.set} trailing={<Switch on />} divider={false} />
        <div style={{ padding: gutter, display: 'flex', alignItems: 'center', gap: v('space-2') }}>
          <Text role="display" style={{ flex: 1 }}>{HEAT.target}</Text>
          <IconButton icon="minus" kind="fill" /><IconButton icon="plus" kind="fill" />
        </div>
      </div>
    );
  }

  /* The name step: opened by "Save" for a new scene and by "Rename". One line under the field, always: the
     help, an error, or the limit; the button never moves. */
  function NamePanel({ state }) {
    const n = NAME[state];
    /* on the keyboard the sheet has no navigation foot: space-2 more, so space-4 stand under the button */
    return (
      <div style={{ paddingBottom: n.keyboard ? v('space-2') : 0 }}>
        <PanelHead title={n.title || COPY.nameTitle} summary={PLACE.room} />
        <div style={{ padding: gutter }}>
          <Field label={COPY.name} value={n.value} state={n.field || 'focus'} />
          <Text role="caption" tone={n.error ? 'danger' : 'text-secondary'} style={{ margin: v('space-2') + ' 0 ' + v('space-4') }}>
            {n.error || n.help || COPY.nameHelp}
          </Text>
          <Button full state={n.button || 'default'}>{n.action || COPY.saveScene}</Button>
        </div>
      </div>
    );
  }

  /* ---- Boards ---------------------------------------------------------------------------------------- */
  const board = (title, covers, time, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = (title, covers, time, render) => board(title, covers, time, TH.SIZE.phone, render);
  const tablet = (title, covers, time, render) => board(title, covers, time, TH.SIZE.tablet, render);
  const page = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.phone, render: render });
  const notice = (text) => (text ? <Snackbar text={text} over="canvas" /> : null);
  const ask = (dialog) => (
    <div style={whole}>
      <Scrim />
      <div style={{ ...whole, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{dialog}</div>
    </div>
  );

  /* Scene tiles in the room's panel (room level of house-view). */
  const room = (time, state, extra) => () => {
    const e = extra || {};
    const stale = state === 'offline';
    return (
      <HouseScreen
        time={time} view={VIEW.living} stale={stale} peek={!e.part} light={roomLights(state)} tablet={e.tablet}
        banner={stale ? 'offline' : null} mic={stale ? 'disabled' : 'idle'} notice={notice(roomNow(state).notice)}
      >
        <Pulled on={e.part === 'pulled' && !e.tablet}><RoomPanel state={state} part={e.part} scenes={e.scenes} /></Pulled>
      </HouseScreen>
    );
  };
  TH.board('scenes', 'sc-room-rest', phone('Room panel: its scenes', 'R-11.1, R-31.2, R-37.1', 'day', room('day', 'day')));
  TH.board('scenes', 'sc-room-rest-night', phone('Room panel: a scene applied', 'R-11.2, R-13.1, R-14.1, R-26.1', 'night', room('night', 'night')));
  TH.board('scenes', 'sc-room-pulled-night', phone('Room panel: every scene, a lamp changed since', 'R-11.1, R-26.2, R-28.1, R-31', 'night', room('night', 'changed', { part: 'pulled' })));
  TH.board('scenes', 'sc-room-empty', phone('Room panel: no scenes', 'R-27.1, R-28.1', 'day', room('day', 'day', { scenes: [] })));
  TH.board('scenes', 'sc-room-offline-night', phone('Room panel: not connected', 'R-16.1, R-16.2', 'night', room('night', 'offline')));
  TH.board('scenes', 'sc-room-partial-night', phone('Room panel: one lamp did not answer', 'R-15.3, R-15.4', 'night', room('night', 'partial', { part: 'pulled' })));
  TH.board('scenes', 'sc-room-failed-night', phone('Room panel: the scene could not be applied', 'R-15.1, R-15.2', 'night', room('night', 'failed')));
  TH.board('scenes', 'sc-room-rest-night-tablet', tablet('Room panel, tablet', 'R-11, R-26.1', 'night', room('night', 'night', { part: 'pulled', tablet: true })));

  /* Scenes at home level: the home sheet pulled up. */
  const home = (time, groups, extra) => () => {
    const e = extra || {};
    return (
      <HouseScreen time={time} stale={e.stale} peek={false} tablet={e.tablet} banner={e.stale ? 'offline' : null} mic={e.stale ? 'disabled' : 'idle'}>
        <Pulled on={!e.tablet}><HomePanel time={time} groups={HOME_GROUPS[groups]} stale={e.stale} /></Pulled>
      </HouseScreen>
    );
  };
  TH.board('scenes', 'sc-home-pulled-night', phone('Home level: whole-home and zone scenes', 'R-12.1 to R-12.4, R-28.2', 'night', home('night', 'content')));
  TH.board('scenes', 'sc-home-empty', phone('Home level: no scenes', 'R-27.1, R-2.3', 'day', home('day', 'empty')));
  TH.board('scenes', 'sc-home-offline-night', phone('Home level: not connected', 'R-16.1', 'night', home('night', 'content', { stale: true })));
  TH.board('scenes', 'sc-home-pulled-night-tablet', tablet('Home level, tablet', 'R-12', 'night', home('night', 'content', { tablet: true })));

  /* The list behind "Edit" and "New scene": pages, opened from Rooms and Zones. */
  const plus = (state) => <IconButton icon="plus" state={state || 'default'} />;
  TH.board('scenes', 'sc-list-content', page('Scenes of a room', 'R-17.1, R-18, R-31.2, R-34.1', () => (
    <Page title={COPY.listRoom} trailing={plus()}><SceneList scenes={SCENES.room} /></Page>
  )));
  TH.board('scenes', 'sc-list-zone', page('Scenes of a zone', 'R-17.2, R-2.3', () => (
    <Page title={COPY.listZone} trailing={plus()}><SceneList scenes={SCENES.whole} /></Page>
  )));
  TH.board('scenes', 'sc-list-empty', page('Scenes of a room: none left', 'R-20.1, R-27', () => (
    <Page title={COPY.listRoom} trailing={plus()}><StateBlock title={COPY.emptyTitle} body={COPY.emptyBody} action={COPY.add} /></Page>
  )));
  TH.board('scenes', 'sc-list-limited', page('Scenes of a room: not an administrator', 'R-33.2, R-33.3', () => (
    <Page title={COPY.listRoom} trailing={plus('disabled')}><SceneList scenes={SCENES.room} limited /></Page>
  )));
  TH.board('scenes', 'sc-add-content', page('New scene', 'R-5, R-6, R-7.1, R-8.1, R-28', () => <Page title={COPY.newScene}><AddBody /></Page>));
  TH.board('scenes', 'sc-add-offline', page('New scene: not connected', 'R-24.3', () => <Page title={COPY.newScene} banner="offline"><AddBody offline /></Page>));

  /* The editor: a house screen on the scene's room (a zone: the whole house); back leaves it, no mic. */
  const editor = (time, key, extra) => () => {
    const e = extra || {};
    return (
      <HouseScreen
        time={time} view={EDIT[key].groups ? null : VIEW.living} left="back" mic={false} peek={!e.part} tablet={e.tablet}
        stale={e.state === 'offline'} banner={e.state === 'offline' ? 'offline' : null} over={e.over}
      >
        <Pulled on={e.part === 'pulled' && !e.tablet}><Editor scene={EDIT[key]} part={e.part} state={e.state} /></Pulled>
      </HouseScreen>
    );
  };
  /* One lamp or the radiator: one way out, the head's close, which returns to the scene (spec 6.2). */
  const level = (view, panel, isTablet) => () => (
    <HouseScreen time="night" view={VIEW[view]} left={null} mic={false} fit tablet={isTablet}>{panel}</HouseScreen>
  );
  const lamp = (id, isTablet, scene) => level(VIEW[id] ? id : 'living', <LampLevel scene={EDIT[scene || 'evening']} id={id} />, isTablet);
  TH.board('scenes', 'sc-editor-rest-night', phone('Editor: the model previews the scene', 'R-9.1, R-9.2, R-18.1', 'night', editor('night', 'evening')));
  TH.board('scenes', 'sc-editor-pulled-night', phone('Editor: everything a scene holds', 'R-3, R-4.2, R-10.1, R-19, R-20, R-23.1', 'night', editor('night', 'evening', { part: 'pulled' })));
  TH.board('scenes', 'sc-editor-unsaved', phone('Editor: a gallery scene, not saved yet', 'R-5.1, R-7.2, R-9.1', 'day', editor('day', 'read')));
  TH.board('scenes', 'sc-editor-lamp-night', phone('Editor: one lamp, colour', 'R-3.1, R-3.2, R-9.1', 'night', lamp('floor')));
  TH.board('scenes', 'sc-editor-pins-night', phone('Editor: two lamps on one spot are one pin', 'R-3.2', 'night', lamp('uplight', false, 'shared')));
  TH.board('scenes', 'sc-editor-white-night', phone('Editor: a lamp with white only', 'R-21.1', 'night', lamp('pendant')));
  TH.board('scenes', 'sc-editor-dim-night', phone('Editor: a lamp with brightness only', 'R-21.2', 'night', lamp('spots')));
  TH.board('scenes', 'sc-editor-radiator-night', phone('Editor: a radiator\'s temperature', 'R-4.1, R-6.3', 'night', level('living', <RadiatorLevel scene={EDIT.evening} />)));
  TH.board('scenes', 'sc-editor-tried-night', phone('Editor: tried on the real lamps', 'R-10.1, R-25.3', 'night', editor('night', 'evening', { part: 'pulled', state: 'tried' })));
  TH.board('scenes', 'sc-editor-offline-night', phone('Editor: not connected', 'R-24.1, R-24.2, R-24.4', 'night', editor('night', 'evening', { part: 'pulled', state: 'offline' })));
  TH.board('scenes', 'sc-editor-gone-night', phone('Editor: a lamp is no longer linked', 'R-30.2', 'night', editor('night', 'evening', { part: 'pulled', state: 'gone' })));
  TH.board('scenes', 'sc-editor-leave', phone('Editor: leaving asks first', 'R-25.1, R-25.2', 'day', editor('day', 'read', {
    over: ask(<Dialog title={COPY.leaveTitle} body={COPY.leaveBody} confirm={COPY.discard} cancel={COPY.keep} danger />)
  })));
  TH.board('scenes', 'sc-editor-delete-night', phone('Editor: delete asks first', 'R-20.2, R-1.4', 'night', editor('night', 'evening', {
    part: 'pulled', over: ask(<Dialog title={COPY.deleteTitle} body={COPY.deleteBody} confirm={COPY.deleteScene} danger />)
  })));
  TH.board('scenes', 'sc-editor-zone-night', phone('Editor: a zone\'s scene', 'R-2.2, R-3.3, R-4.1', 'night', editor('night', 'guests', { part: 'pulled' })));
  TH.board('scenes', 'sc-editor-pulled-night-tablet', tablet('Editor, tablet', 'R-3, R-9, R-23', 'night', editor('night', 'current', { part: 'pulled', tablet: true })));
  TH.board('scenes', 'sc-editor-lamp-night-tablet', tablet('Editor, tablet: one lamp', 'R-3.1, R-21', 'night', lamp('floor', true)));

  /* The name step: the sheet is as tall as the form; with the keyboard open it stands on it (a block in its place). */
  const name = (time, state) => () => {
    const keyboard = NAME[state].keyboard;
    return (
      <div style={whole}>
        <HouseScreen time={time} view={VIEW.living} left="back" mic={false} fit handle={false} bottom={keyboard ? KEYBOARD.height : null}>
          <NamePanel state={state} />
        </HouseScreen>
        {keyboard ? (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: KEYBOARD.height, background: v('track'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Text role="caption">{KEYBOARD.label}</Text>
          </div>
        ) : null}
      </div>
    );
  };
  TH.board('scenes', 'sc-name-typing', phone('Name the scene: typing', 'R-5.1, R-22', 'day', name('day', 'typing')));
  TH.board('scenes', 'sc-name-missing-night', phone('Name the scene: no name', 'R-22.1', 'night', name('night', 'missing')));
  TH.board('scenes', 'sc-name-taken-night', phone('Name the scene: the name is used', 'R-22.3, R-22.4', 'night', name('night', 'taken')));
  TH.board('scenes', 'sc-name-full-night', phone('Name the scene: 30 characters', 'R-22.2', 'night', name('night', 'full')));
  TH.board('scenes', 'sc-name-saving-night', phone('Name the scene: saving', 'R-1.1, R-1.2', 'night', name('night', 'saving')));
  TH.board('scenes', 'sc-rename-typed-night', phone('Rename a scene', 'R-19.1, R-1.3', 'night', name('night', 'rename')));
})();
