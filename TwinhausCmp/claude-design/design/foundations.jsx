/*
 * twinhaus foundation boards: the tokens, shown. Section "foundations", prefix fd.
 * Spec: 00-foundation-spec.md, sections 2 to 7.
 *
 * Boards (all cover: shared)
 *   fd-color-roles   ground by day and night, theme surfaces and text, state colours, warnings
 *   fd-type-scale    the six type roles in Jost
 *   fd-space-scale   spacing, radii, elevation, control sizes, motion
 *   fd-icons-set   the icon set, and the weather conditions
 */
(function () {
  const v = TH.v;
  const { Text, Icon, LightDot, Specimen, Columns } = TH;

  /* ---- Sample data ---------------------------------------------------------------------- */
  const GROUND = [
    { house: 'day', name: 'canvas-day', line: 'Text on the ground by day', sub: 'on-canvas-secondary' },
    { house: 'night', name: 'canvas-night', line: 'Text on the ground at night', sub: 'on-canvas-secondary' }
  ];
  const SURFACES = ['page', 'surface', 'fill', 'fill-pressed', 'track', 'inverse'];
  const TEXT_ROLES = [
    { tone: 'text', line: 'text: names and values' },
    { tone: 'text-secondary', line: 'text-secondary: summaries and help' },
    { tone: 'text-tertiary', line: 'text-tertiary: placeholders, marks' }
  ];
  const STATES = [
    { tone: 'heat', line: 'Heating to 21.5°' },
    { tone: 'sound', line: 'Playing' },
    { tone: 'clean', line: 'Cleaning' },
    { tone: 'danger', line: 'Home Assistant didn’t accept this token' },
    { tone: 'caution', line: 'This address is not encrypted' }
  ];
  const TYPE_ROLES = [
    { role: 'display', spec: 'display: 64 / 64, light. One large value on a screen: a temperature', line: '21.5°' },
    { role: 'headline', spec: 'headline: 30 / 36, regular. The name of a place: a room, a page, a menu entry', line: 'Living room' },
    { role: 'title', spec: 'title: 22 / 28, medium. Dialog and state titles, the name of a scrolled page', line: 'Delete all conversations?' },
    { role: 'body', spec: 'body: 17 / 24, regular. Running text, field input, the title of a row, a value in a row', line: 'The assistant will use the built-in provider.' },
    { role: 'label', spec: 'label: 15 / 20, medium. Buttons, tiles, banner, the value of a slider', line: 'All lights off' },
    { role: 'caption', spec: 'caption: 13 / 18, regular. Summaries, help, group names, the name of a control', line: 'On, 64%, warm white' }
  ];
  const FIGURES = ['18:40', '7°', '21.5°', '64%', '2700 K', '111.1', '000.0'];
  const SPACES = ['space-1', 'space-2', 'space-3', 'space-4', 'space-6', 'space-8', 'space-12'];
  const RADII = ['radius-xs', 'radius-sm', 'radius-md', 'radius-lg', 'radius-full'];
  const SHADOWS = ['shadow-1', 'shadow-2'];
  const SIZES = [
    { name: 'size-control-sm', axis: 'height' }, { name: 'size-control', axis: 'height' },
    { name: 'size-tile', axis: 'height' }, { name: 'size-row', axis: 'height' }, { name: 'size-mic', axis: 'height' }
  ];
  const MOTION = [
    { name: 'dur-press', value: '100 ms', use: 'A control answers the finger' },
    { name: 'dur-state', value: '200 ms', use: 'A switch, a selection, a banner' },
    { name: 'dur-panel', value: '320 ms', use: 'Sheet, panel, menu, dialog' },
    { name: 'dur-camera', value: '700 ms', use: 'The model moves between home, room and device' }
  ];

  const swatch = { height: v('size-row'), borderRadius: v('radius-sm'), border: v('border') + ' solid ' + v('hairline') };

  /* ---- fd-color-roles --------------------------------------------------------------------------- */
  TH.board('foundations', 'fd-color-roles', {
    title: 'Colour', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <div>
        <Columns count={2}>
          {GROUND.map((ground) => (
            <Specimen key={ground.name} label={'Ground around the house: ' + ground.name}>
              <div data-house={ground.house} style={{ ...swatch, height: 'auto', background: v('canvas'), padding: v('space-4') }}>
                <Text role="label" tone="on-canvas">{ground.line}</Text>
                <Text role="caption" tone="on-canvas-secondary">{ground.sub}</Text>
                {/* canvas-veil, shown over a stand-in for the zoomed model: the ground across the status bar, fading out below it */}
                <div style={{ marginTop: v('space-3'), height: 'calc(2 * ' + v('board-status') + ')', borderRadius: v('radius-xs'), background: v('on-canvas-secondary'), overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: v('canvas-veil'), padding: v('space-2') + ' ' + v('space-3') }}>
                    <Text role="caption" tone="on-canvas">canvas-veil behind the status bar</Text>
                  </div>
                </div>
              </div>
            </Specimen>
          ))}
        </Columns>
        <Columns count={6} gap="space-3" pad="space-8">
          {SURFACES.map((name) => (
            <Specimen key={name} label={name} gap="space-2">
              <div style={{ ...swatch, background: v(name) }} />
            </Specimen>
          ))}
        </Columns>
        <Columns count={2}>
          <Specimen label="Text on page">
            {TEXT_ROLES.map((item) => <Text key={item.tone} role="label" tone={item.tone}>{item.line}</Text>)}
          </Specimen>
          <Specimen label="Text on surface">
            <div style={{ background: v('surface'), borderRadius: v('radius-sm'), padding: v('space-4'), display: 'flex', flexDirection: 'column', gap: v('space-3') }}>
              {TEXT_ROLES.map((item) => <Text key={item.tone} role="label" tone={item.tone}>{item.line}</Text>)}
            </div>
          </Specimen>
        </Columns>
        <Columns count={2}>
          <Specimen label="State of the home and warnings: the only colour on a screen">
            {STATES.map((item) => (
              <div key={item.tone} style={{ display: 'flex', alignItems: 'center', gap: v('space-3') }}>
                <LightDot tone={item.tone} />
                <Text role="label" tone={item.tone}>{item.line}</Text>
                <Text role="caption" tone="text-secondary">{item.tone}</Text>
              </div>
            ))}
          </Specimen>
          <Specimen label="Light of a lamp: gradient-hue, gradient-kelvin">
            <div style={{ height: v('space-6'), borderRadius: v('radius-xs'), background: v('gradient-hue') }} />
            <div style={{ height: v('space-6'), borderRadius: v('radius-xs'), background: v('gradient-kelvin') }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: v('space-4') }}>
              <div style={{ flex: 1, height: v('border'), background: v('hairline') }} />
              <Text role="caption" tone="text-secondary">hairline</Text>
              <div style={{ flex: 1, height: v('border'), background: v('hairline-strong') }} />
              <Text role="caption" tone="text-secondary">hairline-strong</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: v('space-4') }}>
              <div style={{ flex: 1, height: v('size-control-sm'), borderRadius: v('radius-sm'), border: v('border') + ' solid ' + v('outline') }} />
              <Text role="caption" tone="text-secondary">outline: the edge of a control without fill</Text>
            </div>
          </Specimen>
        </Columns>
      </div>
    )
  });

  /* ---- fd-type-scale ---------------------------------------------------------------------------- */
  TH.board('foundations', 'fd-type-scale', {
    title: 'Type', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <div style={{ padding: v('space-8'), display: 'flex', flexDirection: 'column', gap: v('space-6') }}>
        {TYPE_ROLES.map((item) => (
          <Specimen key={item.role} label={item.spec} gap="space-1">
            <Text role={item.role}>{item.line}</Text>
          </Specimen>
        ))}
        <Specimen label="Figures are tabular in every role" gap="space-1">
          <div style={{ display: 'flex', gap: v('space-6') }}>
            {FIGURES.map((figure) => <Text key={figure} role="body">{figure}</Text>)}
          </div>
        </Specimen>
      </div>
    )
  });

  /* ---- fd-space-scale --------------------------------------------------------------------------- */
  TH.board('foundations', 'fd-space-scale', {
    title: 'Space, radius, elevation, size, motion', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <div>
        <Columns count={2}>
          <Specimen label="Spacing: steps of 4">
            {SPACES.map((name) => (
              <div key={name} style={{ display: 'flex', alignItems: 'center', gap: v('space-4') }}>
                <Text role="caption" tone="text-secondary" style={{ width: v('size-row') }}>{name}</Text>
                <div style={{ width: v(name), height: v('space-4'), background: v('inverse'), borderRadius: v('border-focus') }} />
              </div>
            ))}
          </Specimen>
          <Specimen label="Control sizes">
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: v('space-3') }}>
              {SIZES.map((size) => (
                <div key={size.name} style={{ flex: 1 }}>
                  <div style={{ height: v(size.name), background: v('fill-pressed'), borderRadius: v('radius-xs') }} />
                  <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-1') }}>{size.name.replace('size-', '')}</Text>
                </div>
              ))}
            </div>
            <Text role="caption" tone="text-secondary">Every touch target is at least size-touch, also where the drawn control is smaller.</Text>
          </Specimen>
        </Columns>
        <Columns count={2}>
          <Specimen label="Radius: by the size of the thing">
            <div style={{ display: 'flex', gap: v('space-3') }}>
              {RADII.map((name) => (
                <div key={name} style={{ flex: 1 }}>
                  <div style={{ height: v('size-row'), background: v('surface'), border: v('border') + ' solid ' + v('hairline-strong'), borderRadius: v(name) }} />
                  <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-1') }}>{name.replace('radius-', '')}</Text>
                </div>
              ))}
            </div>
          </Specimen>
          <Specimen label="Elevation: two steps, each with a hairline">
            <div style={{ display: 'flex', gap: v('space-6'), padding: v('space-2') }}>
              {SHADOWS.map((name) => (
                <div key={name} style={{ flex: 1, height: v('size-row'), background: v('surface'), border: v('border') + ' solid ' + v('hairline'), borderRadius: v('radius-sm'), boxShadow: v(name), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Text role="caption" tone="text-secondary">{name}</Text>
                </div>
              ))}
            </div>
          </Specimen>
        </Columns>
        <div style={{ padding: '0 ' + v('space-8') + ' ' + v('space-8') }}>
          <Specimen label="Motion: one curve (ease), four durations. With reduced motion, changes cut or cross-fade.">
            <div>
              {MOTION.map((item) => (
                <div key={item.name} style={{ display: 'flex', gap: v('space-6'), padding: v('space-2') + ' 0', borderBottom: v('border') + ' solid ' + v('hairline') }}>
                  <Text role="label" style={{ width: 'calc(2 * ' + v('size-row') + ')' }}>{item.name}</Text>
                  <Text role="body" tone="text-secondary" style={{ width: v('size-row') }}>{item.value}</Text>
                  <Text role="body" tone="text-secondary">{item.use}</Text>
                </div>
              ))}
            </div>
          </Specimen>
        </div>
      </div>
    )
  });

  /* ---- fd-icons-set --------------------------------------------------------------------------- */
  const iconGrid = (names) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0, 1fr))', gap: v('space-6') + ' ' + v('space-3') }}>
      {names.map((name) => (
        <div key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: v('space-2') }}>
          <Icon name={name} />
          <Text role="caption" tone="text-secondary">{name}</Text>
        </div>
      ))}
    </div>
  );
  TH.board('foundations', 'fd-icons-set', {
    title: 'Icons', covers: 'shared', size: TH.SIZE.wide,
    render: () => (
      <div style={{ padding: v('space-8'), display: 'flex', flexDirection: 'column', gap: v('space-8') }}>
        <Specimen label="One set: line, 24 grid, one stroke, the colour of the text beside it">{iconGrid(TH.ICONS)}</Specimen>
        <Specimen label="Weather conditions, by Home Assistant's name (11-weather-spec.md, section 2)">{iconGrid(TH.CONDITIONS)}</Specimen>
      </div>
    )
  });
})();
