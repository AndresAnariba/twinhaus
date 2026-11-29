/*
 * twinhaus shared component boards. Section "components", prefix cp.
 * Spec: 00-foundation-spec.md, section 8. The components themselves: shared-ui.jsx,
 * shared-house.jsx, shared-pickers.jsx (window.TH).
 *
 * Boards (all cover: shared)
 *   cp-buttons-states          Button, IconButton, ActionTile and SceneTile in their states
 *   cp-toggles-states          Switch, Segmented, a choice in rows (ring and disc)
 *   cp-sliders-states          Slider with and without the light dot, gradient track
 *   cp-picker-modes            ColorPicker: Colour, White, and a lamp with one mode only
 *   cp-fields-states           Field: empty, focus, checking, error, stored key, disabled
 *   cp-rows-states             Row and SectionTitle on the page and in a panel; selected, one-line title, leading node, Reason, Page trailing
 *   cp-device-states           DeviceRow, DeviceControl, DeviceList per kind, live and with last known states
 *   cp-light-states            a lamp's light as a surface: LampTile in its states, DeviceList lamps="tiles", PanelHead light
 *   cp-feedback-kinds          Banner, Snackbar, Dialog (two buttons, one button, waiting)
 *   cp-pickers-states          TimePicker (24-hour, 12-hour) and DatePicker (today, days that can't be picked, a day picked)
 *   cp-placeholder-states      empty, loading (with and without icon), error
 *   cp-floating-states         Mic and floating buttons on the ground by day
 *   cp-floating-states-night   the same at night
 *   cp-panels-states           LampPanel, RadiatorPanel, SpeakerPanel, VacuumPanel
 *   cp-frame-zoomed            HouseScreen on a phone with a camera: the veil behind the status bar, mic and notice on the sheet
 *   cp-frame-zoomed-night-tablet   HouseScreen on a tablet at night
 */
(function () {
  const v = TH.v;
  const {
    Button, IconButton, Switch, Segmented, LabeledSlider, ColorPicker, Field, Row, SectionTitle, Reason, DeviceRow, LampTile, LightDot,
    ActionTile, SceneTile, StateBlock, SkeletonRows, Dialog, Banner, Snackbar, Specimen, Columns, Mic, CanvasText, Spinner,
    PanelHead, Page, HouseScreen, DeviceControl, DeviceList, LampPanel, RadiatorPanel, SpeakerPanel, VacuumPanel, TimePicker, DatePicker
  } = TH;

  /* ---- Sample data (fixtures use the same values) ---------------------------------------- */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B', sky: '#8FC8FF', violet: '#B79CFF', leaf: '#9BE0B0' };
  const SWATCHES = [LIGHT.warm, LIGHT.neutral, LIGHT.amber, LIGHT.sky, LIGHT.violet, LIGHT.leaf];
  const STATES = ['default', 'pressed', 'disabled', 'loading'];
  const BUTTONS = [
    { kind: 'primary', label: 'Connect' },
    { kind: 'secondary', label: 'Try again' },
    { kind: 'quiet', label: 'Cancel' },
    { kind: 'danger', label: 'Delete' }
  ];
  const TILES = [
    { state: 'default', icon: 'lamp', label: 'All lights off' },
    { state: 'pressed', icon: 'lamp', label: 'All lights off' },
    { state: 'active', icon: 'lamp', label: 'Lights back on' },
    { state: 'disabled', icon: 'lamp', label: 'All lights off' },
    { state: 'switched', icon: 'lamp', label: 'All lights off' }
  ];
  const MODES = ['System', 'Light', 'Dark'];
  const ADDRESS = { placeholder: 'https://home.example.com', value: 'https://home.example.com' };
  const KEY_MASKED = '•••• 4f2a';
  /* The shape of the shared DeviceList: summary, detail, dot, control (switch-on | switch-off | play | pause) or target. */
  const DEVICES = [
    { kind: 'lamp', name: 'Floor lamp', summary: 'On, 64%, warm white', dot: { color: LIGHT.warm }, control: 'switch-on' },
    { kind: 'lamp', name: 'Dining pendant', summary: 'On, 80%, neutral white', dot: { color: LIGHT.neutral }, control: 'switch-on' },
    { kind: 'lamp', name: 'Ceiling light', summary: 'Off', dot: { off: true }, control: 'switch-off' },
    { kind: 'radiator', name: 'Radiator', summary: 'Heating, now 19.0°', dot: { tone: 'heat' }, target: '21.5°' },
    { kind: 'speaker', name: 'Speaker', summary: 'Playing, 30%', detail: 'Paper Lanterns, The Low Tide', dot: { tone: 'sound' }, control: 'pause' },
    { kind: 'vacuum', name: 'Robot vacuum', summary: 'Cleaning, 62% battery', dot: { tone: 'clean' } }
  ];
  const SCENE = { name: 'Evening', lights: [LIGHT.warm, LIGHT.neutral, LIGHT.amber] };
  const SCENE_STATES = ['default', 'pressed', 'active', 'disabled'];
  const SKELETON = [['46%', '68%'], ['38%', '30%'], ['52%', '58%']];
  const MIC_STATES = ['idle', 'listening', 'thinking', 'off', 'disabled'];
  /* The device panels and the frame of a house screen (cp-panels-states, cp-frame-*). */
  const ROOM = { name: 'Living room', summary: '2 lights on, 19.0°, speaker playing' };
  const LAMP = { name: 'Floor lamp', room: 'Living room', modes: ['Colour', 'White'], mode: 'White', color: LIGHT.warm, kelvin: 0.18, kelvinText: '2700 K', level: 0.64, levelText: '64%' };
  const RADIATOR = { name: 'Radiator', room: 'Living room', target: '21.5°', note: 'Heating, now 19.0°', dot: { tone: 'heat' }, off: true, on: true };
  const SPEAKER = { name: 'Speaker', room: 'Living room', track: { title: 'Paper Lanterns', artist: 'The Low Tide' }, playing: true, skip: true, volume: 0.3, volumeText: '30%', group: 'Kitchen speaker' };
  const ROBOT = {
    name: 'Robot vacuum', room: 'Hall', state: 'Cleaning', battery: '62% battery', dot: { tone: 'clean' }, pick: true, stop: true, dock: true,
    choices: [{ label: 'Suction', options: ['Silent', 'Standard', 'Strong'], value: 'Standard' }]
  };
  /* A stand-in for the viewer's room camera on the example home's render; not a design value. */
  const VIEW = { x: 0.33, y: 0.68, zoom: 1.9 };

  const card = { background: v('surface'), borderRadius: v('radius-md'), border: v('border') + ' solid ' + v('hairline'), overflow: 'hidden' };
  const line = { display: 'flex', alignItems: 'center', gap: v('space-4'), flexWrap: 'wrap' };

  /* The rows of the shared DeviceList, one at a time so that a single row can be shown pressed. */
  function Devices({ stale, pressed }) {
    return (
      <div style={card}>
        {DEVICES.map((device, i) => (
          <DeviceRow
            key={device.name} kind={device.kind} name={device.name} summary={device.summary} detail={device.detail} dot={device.dot} pad="space-4"
            state={stale ? 'stale' : pressed === i ? 'pressed' : 'default'} divider={i < DEVICES.length - 1}
            trailing={<DeviceControl device={device} blocked={stale} />}
          />
        ))}
      </div>
    );
  }

  /* ---- cp-buttons-states -------------------------------------------------------------------- */
  TH.board('components', 'cp-buttons-states', {
    title: 'Buttons', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <div>
        <Columns count={4} gap="space-4">
          {STATES.map((state) => (
            <Specimen key={state} label={state} gap="space-4">
              {BUTTONS.map((button) => (
                <div key={button.kind}><Button kind={button.kind} state={state}>{button.label}</Button></div>
              ))}
            </Specimen>
          ))}
        </Columns>
        <Columns count={2}>
          <Specimen label="With an icon, compact, full width">
            <div style={line}>
              <Button kind="secondary" icon="plus">Add scene</Button>
              <Button kind="secondary" size="control-sm">Replace</Button>
              <Button kind="quiet" size="control-sm">Undo</Button>
            </div>
            <Button full>Log in with Home Assistant</Button>
          </Specimen>
          <Specimen label="Icon buttons: plain, fill, float; default and pressed">
            <div style={line}>
              <IconButton icon="back" /><IconButton icon="back" state="pressed" />
              <IconButton icon="play" kind="fill" /><IconButton icon="pause" kind="fill" state="pressed" />
              <IconButton icon="menu" kind="float" /><IconButton icon="reset" kind="float" state="pressed" />
            </div>
          </Specimen>
        </Columns>
        <Columns count={4} gap="space-4">
          {TILES.map((tile) => (
            <Specimen key={tile.state} label={'One-tap action: ' + tile.state}>
              <ActionTile icon={tile.icon} label={tile.label} state={tile.state} />
            </Specimen>
          ))}
          {SCENE_STATES.map((state) => (
            <Specimen key={state} label={'Scene: ' + (state === 'active' ? 'active (applied last)' : state)}>
              <SceneTile name={SCENE.name} lights={SCENE.lights} state={state} />
            </Specimen>
          ))}
          <Specimen label="Scene with two lamps: the name at the same x">
            <SceneTile name="Dinner" lights={SCENE.lights.slice(1)} />
          </Specimen>
        </Columns>
      </div>
    )
  });

  /* ---- cp-toggles-states -------------------------------------------------------------------- */
  TH.board('components', 'cp-toggles-states', {
    title: 'Toggles', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="Switch: off, on, and both disabled">
          <div style={line}><Switch /><Switch on /><Switch state="disabled" /><Switch on state="disabled" /></div>
        </Specimen>
        <Specimen label="Segmented: a few short choices inside a control">
          <Segmented options={MODES} value="System" />
          <Segmented options={MODES} value="Dark" state="disabled" />
        </Specimen>
        <Specimen label="A choice in rows: a ring, and the chosen one an ink disc of the same size">
          <div style={card}>
            {MODES.map((mode, i) => (
              <Row key={mode} title={mode} pad="space-4" trailing={mode === 'System' ? 'check' : 'choice'} divider={i < MODES.length - 1}
                subtitle={mode === 'System' ? 'Follows the phone' : null} />
            ))}
          </div>
        </Specimen>
        <Specimen label="A switch in a row">
          <div style={card}>
            <Row title="Assistant" subtitle="Off. Nothing is sent to a provider" pad="space-4" trailing={<Switch />} />
            <Row title="Assistant" subtitle="On, using Claude" pad="space-4" trailing={<Switch on />} divider={false} />
          </div>
        </Specimen>
      </Columns>
    )
  });

  /* ---- cp-sliders-states -------------------------------------------------------------------- */
  TH.board('components', 'cp-sliders-states', {
    title: 'Sliders', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="Brightness: the thumb carries the lamp's light">
          <LabeledSlider label="Brightness" valueText="64%" value={0.64} dot={LIGHT.warm} />
        </Specimen>
        <Specimen label="Pressed">
          <LabeledSlider label="Brightness" valueText="71%" value={0.71} dot={LIGHT.warm} state="pressed" />
        </Specimen>
        <Specimen label="Plain value">
          <LabeledSlider label="Volume" valueText="30%" value={0.3} />
        </Specimen>
        <Specimen label="Disabled">
          <LabeledSlider label="Volume" valueText="30%" value={0.3} state="disabled" />
        </Specimen>
        <Specimen label="Warmth of white: gradient track">
          <LabeledSlider label="Warmth" valueText="2700 K" value={0.18} track="gradient-kelvin" dot={LIGHT.warm} />
        </Specimen>
        <Specimen label="At the ends">
          <LabeledSlider label="Brightness" valueText="1%" value={0.01} dot={LIGHT.sky} />
          <LabeledSlider label="Brightness" valueText="100%" value={1} dot={LIGHT.sky} />
        </Specimen>
      </Columns>
    )
  });

  /* ---- cp-picker-modes ------------------------------------------------------------------------ */
  TH.board('components', 'cp-picker-modes', {
    title: 'Colour picker', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="Colour">
          <div style={{ ...card, padding: v('space-6') }}>
            <ColorPicker mode="Colour" color={LIGHT.sky} x={0.64} y={0.42} swatches={SWATCHES} selected={LIGHT.sky} />
          </div>
        </Specimen>
        <Specimen label="White">
          <div style={{ ...card, padding: v('space-6') }}>
            <ColorPicker mode="White" color={LIGHT.warm} kelvin={0.18} kelvinText="2700 K" swatches={SWATCHES} selected={LIGHT.warm} />
          </div>
        </Specimen>
        <Specimen label="A lamp with colour only: modes={['Colour']}, no choice of mode">
          <div style={{ ...card, padding: v('space-6') }}>
            <ColorPicker modes={['Colour']} color={LIGHT.violet} x={0.8} y={0.5} swatches={SWATCHES} selected={LIGHT.violet} />
          </div>
        </Specimen>
        <Specimen label="A lamp with white only: modes={['White']}, no swatches">
          <div style={{ ...card, padding: v('space-6') }}>
            <ColorPicker modes={['White']} color={LIGHT.neutral} kelvin={0.6} kelvinText="4000 K" />
          </div>
        </Specimen>
      </Columns>
    )
  });

  /* ---- cp-fields-states ----------------------------------------------------------------------- */
  TH.board('components', 'cp-fields-states', {
    title: 'Text fields', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="Empty"><Field label="Home Assistant address" placeholder={ADDRESS.placeholder} /></Specimen>
        <Specimen label="Focus"><Field label="Home Assistant address" value="https://home" state="focus" /></Specimen>
        <Specimen label="Checking">
          <Field label="Home Assistant address" value={ADDRESS.value} help="Checking the address" trailing={<Spinner tone="text-secondary" />} />
        </Specimen>
        <Specimen label="Error: the field stays filled">
          <Field label="Home Assistant address" value={ADDRESS.value} state="error" help="Can't reach Home Assistant at this address" />
        </Specimen>
        <Specimen label="Stored key, masked">
          <Field label="Claude API key" value={KEY_MASKED} trailing={<Button kind="quiet" size="control-sm">Replace</Button>} />
        </Specimen>
        <Specimen label="Disabled"><Field label="Home Assistant address" value={ADDRESS.value} state="disabled" /></Specimen>
      </Columns>
    )
  });

  /* ---- cp-rows-states --------------------------------------------------------------------------- */
  function SettingsRows({ pad }) {
    return (
      <div>
        <Row title="Connection" value="Connected" trailing="chevron" pad={pad} />
        <Row title="Light and dark mode" value="System" trailing="chevron" pad={pad} state="pressed" />
        <Row title="Units" subtitle={'°C, km/h, 24 hours'} trailing="chevron" pad={pad} />
        <Row title="Rename rooms" subtitle="Needs an administrator" trailing="chevron" pad={pad} state="disabled" />
        <Row title="Delete all app data" tone="danger" pad={pad} divider={false} />
      </div>
    );
  }

  TH.board('components', 'cp-rows-states', {
    title: 'List rows', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="On the page: no card, hairlines only. Second row pressed, fourth disabled" gap="space-1">
          <SectionTitle pad="space-1">General</SectionTitle>
          <SettingsRows pad="space-1" />
        </Specimen>
        <Specimen label="In a panel or sheet">
          <div style={card}><SettingsRows pad="space-4" /></div>
        </Specimen>
        <Specimen label="Selected (the one open beside the list), a title cut on one line, a node that leads, a row that leaves the app" gap="space-1">
          <Row title="Bedroom" subtitle="1 light on, 18.0°" trailing="chevron" pad="space-6" />
          <Row title="Living room" subtitle="4 lights on, 19.5°" trailing="chevron" pad="space-6" state="selected" />
          <Row title="Living room and open kitchen with the long table" subtitle="Lights off" trailing="chevron" pad="space-6" />
          <Row title="Evening" subtitle="3 lamps" leading={<LightDot color={LIGHT.warm} />} trailing="chevron" pad="space-6" />
          <Row title="Source code" trailing="external" pad="space-6" divider={false} />
        </Specimen>
        <Specimen label="Reason: what can't be done here stands in the row's place. Page trailing: the one action of a page">
          <div style={card}>
            <Row title="Area" value="Living room" trailing="chevron" pad="space-4" />
            <Reason title="Rename" body="Sam is not an administrator in Home Assistant, so the room can't be renamed from the app" pad="space-4" />
          </div>
          <div style={{ ...card, position: 'relative', height: 'calc(' + v('board-status') + ' + 3 * ' + v('size-row') + ')', background: v('page') }}>
            <Page title="Living room" tablet trailing={<Button kind="quiet" size="control-sm">Show in the house</Button>} />
          </div>
        </Specimen>
      </Columns>
    )
  });

  /* ---- cp-device-states ------------------------------------------------------------------------- */
  TH.board('components', 'cp-device-states', {
    title: 'Device rows', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="Live. The dot is the state: a lamp's own light, heat, sound, cleaning; off is a flat dot. A playing speaker has a second line">
          <Devices />
        </Specimen>
        <Specimen label="Not connected: last known states stay readable, marks and controls step back">
          <Devices stale />
        </Specimen>
        <Specimen label="Pressed row">
          <Devices pressed={3} />
        </Specimen>
        <Specimen label="On the page (DeviceList), where a white light and off have to stay apart on paper" gap="space-1">
          <DeviceList devices={DEVICES.slice(1, 3)} pad="space-1" />
        </Specimen>
      </Columns>
    )
  });

  /* ---- cp-light-states --------------------------------------------------------------------------- */
  /* A lamp's light as a surface: the lamp tile, the lamps of a room as tiles, the tinted head of a panel. */
  const TILE_LAMPS = [
    { kind: 'lamp', name: 'Floor lamp', summary: 'On, 64%', level: '64%', dot: { color: LIGHT.amber }, control: 'switch-on' },
    { kind: 'lamp', name: 'Dining pendant', summary: 'On, 80%', level: '80%', dot: { color: LIGHT.neutral }, control: 'switch-on' },
    { kind: 'lamp', name: 'Ceiling light', summary: 'Off', dot: { off: true }, control: 'switch-off' },
    { kind: 'lamp', name: 'Uplight', summary: 'Unreachable', dot: { off: true }, control: 'switch-off', blocked: true }
  ];
  const TILE_LIGHTS = [LIGHT.amber, LIGHT.neutral];
  const pair = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2') };
  TH.board('components', 'cp-light-states', {
    title: 'Light as a surface', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="LampTile: the tile is the lamp's light, the words and the switch are on-light. A colour, a white">
          <div style={pair}>
            <LampTile name="Floor lamp" summary="64%" light={LIGHT.sky} on />
            <LampTile name="Dining pendant" summary="80%" light={LIGHT.warm} on />
          </div>
        </Specimen>
        <Specimen label="Off is grey; pressed">
          <div style={pair}>
            <LampTile name="Ceiling light" summary="Off" />
            <LampTile name="Ceiling light" summary="Off" state="pressed" />
          </div>
        </Specimen>
        <Specimen label="Unreachable; not connected: the last light as a stepped-back dot">
          <div style={pair}>
            <LampTile name="Uplight" summary="Unreachable" blocked />
            <LampTile name="Floor lamp" summary="64%" light={LIGHT.sky} on blocked />
          </div>
        </Specimen>
        <Specimen label="A long name is cut; the switch keeps its place">
          <div style={pair}><LampTile name="Reading lamp by the window" summary="100%" light={LIGHT.neutral} on /></div>
        </Specimen>
        <Specimen label="PanelHead light, DeviceList lamps=&quot;tiles&quot;: the lights of the lamps that are on in the top zone, the words on the card">
          <div style={{ ...card, paddingTop: v('space-6'), paddingBottom: v('space-4') }}>
            <PanelHead title={ROOM.name} summary={ROOM.summary} light={TILE_LIGHTS} trailing={<IconButton icon="close" kind="fill" />} />
            <DeviceList devices={TILE_LAMPS.concat(DEVICES.slice(3, 4))} lamps="tiles" />
          </div>
        </Specimen>
        <Specimen label="No lamp on: the head keeps its normal look">
          <div style={{ ...card, paddingTop: v('space-6'), paddingBottom: v('space-4') }}>
            <PanelHead title={ROOM.name} summary="Lights off, 19.0°" trailing={<IconButton icon="close" kind="fill" />} />
            <DeviceList devices={TILE_LAMPS.slice(2)} lamps="tiles" />
          </div>
        </Specimen>
      </Columns>
    )
  });

  /* ---- cp-feedback-kinds ---------------------------------------------------------------------------- */
  TH.board('components', 'cp-feedback-kinds', {
    title: 'Banner, snackbar, dialog', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="Connection banner: quiet while the app handles it, ink when the user has to act" gap="space-1">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <Banner kind="reconnecting" /><Banner kind="offline" /><Banner kind="retry" /><Banner kind="login" />
          </div>
        </Specimen>
        <Specimen label="Snackbar: a command failed, an action can be undone">
          <Snackbar text="Floor lamp didn't respond" />
          <Snackbar text="All lights off" action="Undo" />
        </Specimen>
        <Specimen label="Dialog"><Dialog title="Remove the Claude key?" body="The assistant will use the built-in provider." confirm="Remove" /></Specimen>
        <Specimen label="Dialog that deletes"><Dialog title="Delete all conversations?" confirm="Delete" danger /></Specimen>
        <Specimen label="Dialog with one button: a notice"><Dialog title="The key was removed" body="The assistant now uses the built-in provider." confirm="OK" cancel={null} /></Specimen>
        <Specimen label="Dialog whose confirm waits for Home Assistant"><Dialog title="Remove 3 automations?" body="They are removed from Home Assistant too." confirm="Remove" danger loading /></Specimen>
      </Columns>
    )
  });

  /* ---- cp-pickers-states ----------------------------------------------------------------------------- */
  /* Sample: today is Sunday 29 November 2026 (automations.jsx); 1 November is a Sunday, 1 December a Tuesday. */
  const MONTHS = { november: { month: 'November 2026', first: 6, days: 30 }, december: { month: 'December 2026', first: 1, days: 31 } };
  TH.board('components', 'cp-pickers-states', {
    title: 'TimePicker and DatePicker', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="TimePicker, 24-hour"><TimePicker title="Starts at" hour={9} minute={0} sheet={false} /></Specimen>
        <Specimen label="TimePicker, 12-hour: the half of the day as a third wheel"><TimePicker title="Switch on" hour={17} minute={30} twelve sheet={false} /></Specimen>
        <Specimen label="DatePicker: today ringed, days up to today can't be picked">
          <DatePicker title="Back on" {...MONTHS.november} today={29} from={30} earlier={false} sheet={false} />
        </Specimen>
        <Specimen label="DatePicker: a day picked">
          <DatePicker title="Back on" {...MONTHS.december} picked={6} sheet={false} />
        </Specimen>
      </Columns>
    )
  });

  /* ---- cp-placeholder-states ------------------------------------------------------------------------------ */
  TH.board('components', 'cp-placeholder-states', {
    title: 'Empty, loading, error', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={3} gap="space-4">
        <Specimen label="Empty">
          <div style={card}><StateBlock title="No scenes yet" body="Save the lights as they are now, or build a scene from scratch." action="Create scene" /></div>
        </Specimen>
        <Specimen label="Loading: rows with an icon, and rows without (icon={false})">
          <div style={card}><SkeletonRows widths={SKELETON} pad="space-4" /></div>
          <div style={card}><SkeletonRows widths={SKELETON.slice(0, 2)} pad="space-4" icon={false} /></div>
        </Specimen>
        <Specimen label="Error">
          <div style={card}><StateBlock kind="error" title="Couldn't load the devices" body="Home Assistant didn't answer. Check that it is running." action="Try again" /></div>
        </Specimen>
      </Columns>
    )
  });

  /* ---- cp-floating-states, cp-floating-states-night ---------------------------------------------- */
  function floating() {
    return (
      <div>
        <Columns count={5} gap="space-4">
          {MIC_STATES.map((state) => (
            <div key={state} style={{ display: 'flex', flexDirection: 'column', gap: v('space-4') }}>
              <CanvasText role="caption" secondary>{'Mic: ' + state}</CanvasText>
              <Mic state={state} />
            </div>
          ))}
        </Columns>
        <Columns count={2}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-4') }}>
            <CanvasText role="caption" secondary>Floating buttons, default and pressed</CanvasText>
            <div style={line}>
              <IconButton icon="menu" kind="float" /><IconButton icon="back" kind="float" />
              <IconButton icon="reset" kind="float" /><IconButton icon="reset" kind="float" state="pressed" />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-4'), alignItems: 'flex-start' }}>
            <CanvasText role="caption" secondary>Text and banner on the ground</CanvasText>
            <CanvasText role="headline">Living room</CanvasText>
            <Banner kind="reconnecting" over="canvas" />
            <Banner kind="retry" over="canvas" />
          </div>
        </Columns>
      </div>
    );
  }

  TH.board('components', 'cp-floating-states', {
    title: 'On the ground, day', covers: 'shared', size: TH.SIZE.wide, bg: 'canvas', house: 'day', render: floating
  });
  TH.board('components', 'cp-floating-states-night', {
    title: 'On the ground, night', covers: 'shared', size: TH.SIZE.wide, bg: 'canvas', house: 'night', render: floating
  });

  /* ---- cp-panels-states -------------------------------------------------------------------------- */
  TH.board('components', 'cp-panels-states', {
    title: 'Device panels', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="LampPanel: switch, brightness, then what the lamp's modes allow">
          <div style={{ ...card, paddingTop: v('space-6') }}><LampPanel lamp={LAMP} on swatches={SWATCHES} /></div>
        </Specimen>
        <Specimen label="RadiatorPanel, SpeakerPanel">
          <div style={{ ...card, paddingTop: v('space-6') }}><RadiatorPanel radiator={RADIATOR} /></div>
          <div style={{ ...card, paddingTop: v('space-6') }}><SpeakerPanel speaker={SPEAKER} /></div>
        </Specimen>
        <Specimen label="VacuumPanel">
          <div style={{ ...card, paddingTop: v('space-6') }}><VacuumPanel robot={ROBOT} /></div>
        </Specimen>
        <Specimen label="more={false}: the phone sheet at rest ends on the first block; a lamp that is off">
          <div style={{ ...card, paddingTop: v('space-6') }}><LampPanel lamp={LAMP} more={false} /></div>
        </Specimen>
      </Columns>
    )
  });

  /* ---- cp-frame-zoomed, cp-frame-zoomed-night-tablet ------------------------------------------------- */
  /* HouseScreen with a camera: the veil behind the status bar, the mic and a notice on the sheet's edge. */
  const roomPanel = (
    <div>
      <PanelHead title={ROOM.name} summary={ROOM.summary} trailing={<IconButton icon="close" kind="fill" />} />
      <DeviceList devices={DEVICES} />
    </div>
  );
  TH.board('components', 'cp-frame-zoomed', {
    title: 'House screen, zoomed, phone', covers: 'shared', size: TH.SIZE.phone, bg: 'canvas', house: 'day',
    render: () => <HouseScreen time="day" view={VIEW} reset notice={<Snackbar text="Floor lamp didn't respond" over="canvas" />}>{roomPanel}</HouseScreen>
  });
  TH.board('components', 'cp-frame-zoomed-night-tablet', {
    title: 'House screen, zoomed, tablet, night', covers: 'shared', size: TH.SIZE.tablet, bg: 'canvas', house: 'night',
    render: () => <HouseScreen tablet time="night" view={VIEW} reset>{roomPanel}</HouseScreen>
  });
})();
