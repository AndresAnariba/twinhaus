/*
 * twinhaus shared component boards. Section "components", prefix cp.
 * Spec: 00-foundation-spec.md, section 8. The components themselves: shared-ui.jsx,
 * shared-house.jsx (window.TH).
 *
 * Boards (all cover: shared)
 *   cp-buttons-states          Button, IconButton, ActionTile in their states
 *   cp-toggles-states          Switch, Segmented, a choice in rows
 *   cp-sliders-states          Slider with and without the light dot, gradient track
 *   cp-picker-modes            ColorPicker in Colour and in White mode
 *   cp-fields-states           Field: empty, focus, checking, error, stored key, disabled
 *   cp-rows-states               Row and SectionTitle on the page and in a panel
 *   cp-device-states             DeviceRow per kind, live and with last known states
 *   cp-feedback-kinds                Banner, Snackbar, Dialog
 *   cp-placeholder-states                  empty, loading, error
 *   cp-floating-states         Mic and floating buttons on the ground by day
 *   cp-floating-states-night   the same at night
 */
(function () {
  const v = TH.v;
  const {
    Text, Button, IconButton, Switch, Segmented, LabeledSlider, ColorPicker, Field, Row, SectionTitle, DeviceRow,
    ActionTile, StateBlock, SkeletonRows, Dialog, Banner, Snackbar, Specimen, Columns, Mic, CanvasText, Spinner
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
    { state: 'disabled', icon: 'lamp', label: 'All lights off' }
  ];
  const MODES = ['System', 'Light', 'Dark'];
  const ADDRESS = { placeholder: 'https://home.example.com', value: 'https://home.example.com' };
  const KEY_MASKED = '•••• 4f2a';
  const DEVICES = [
    { kind: 'lamp', name: 'Floor lamp', summary: 'On, 64%, warm white', dot: { color: LIGHT.warm }, control: 'switch-on' },
    { kind: 'lamp', name: 'Ceiling light', summary: 'Off', dot: { off: true }, control: 'switch-off' },
    { kind: 'radiator', name: 'Radiator', summary: 'Heating, now 19.0°', dot: { tone: 'heat' }, control: 'target', target: '21.5°' },
    { kind: 'speaker', name: 'Speaker', summary: 'Playing, volume 30%', dot: { tone: 'sound' }, control: 'pause' },
    { kind: 'vacuum', name: 'Robot vacuum', summary: 'Cleaning the kitchen, 62% battery', dot: { tone: 'clean' }, control: 'dock' }
  ];
  const SKELETON = [['46%', '68%'], ['38%', '30%'], ['52%', '58%']];
  const MIC_STATES = ['idle', 'listening', 'thinking', 'off', 'disabled'];

  const card = { background: v('surface'), borderRadius: v('radius-md'), border: v('border') + ' solid ' + v('hairline'), overflow: 'hidden' };
  const line = { display: 'flex', alignItems: 'center', gap: v('space-4'), flexWrap: 'wrap' };

  function deviceControl(device, stale) {
    const state = stale ? 'disabled' : 'default';
    if (device.control === 'switch-on') { return <Switch on state={state} />; }
    if (device.control === 'switch-off') { return <Switch state={state} />; }
    if (device.control === 'target') { return <Text role="title" tone={stale ? 'text-secondary' : 'text'}>{device.target}</Text>; }
    if (device.control === 'pause') { return <IconButton icon="pause" kind="fill" state={state} />; }
    return <Button kind="secondary" size="control-sm" state={state}>Dock</Button>;
  }

  function DeviceList({ stale, pressed }) {
    return (
      <div style={card}>
        {DEVICES.map((device, i) => (
          <DeviceRow
            key={device.name} kind={device.kind} name={device.name} summary={device.summary} dot={device.dot} pad="space-4"
            state={stale ? 'stale' : pressed === i ? 'pressed' : 'default'} divider={i < DEVICES.length - 1}
            trailing={deviceControl(device, stale)}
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
        <Specimen label="A choice on a settings page: rows with a check">
          <div style={card}>
            {MODES.map((mode, i) => (
              <Row key={mode} title={mode} pad="space-4" trailing={mode === 'System' ? 'check' : null} divider={i < MODES.length - 1}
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
      </Columns>
    )
  });

  /* ---- cp-device-states ------------------------------------------------------------------------- */
  TH.board('components', 'cp-device-states', {
    title: 'Device rows', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <Columns count={2}>
        <Specimen label="Live. The dot is the state: a lamp's own light, heat, sound, cleaning">
          <DeviceList />
        </Specimen>
        <Specimen label="Not connected: last known states stay readable, marks and controls step back">
          <DeviceList stale />
        </Specimen>
        <Specimen label="Pressed row">
          <DeviceList pressed={2} />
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
        <Specimen label="Loading">
          <div style={card}><SkeletonRows widths={SKELETON} pad="space-4" /></div>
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
})();
