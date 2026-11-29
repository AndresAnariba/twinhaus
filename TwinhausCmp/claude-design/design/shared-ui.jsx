/*
 * twinhaus shared components, part 1: controls, rows and states. Shared, no boards.
 * Spec: 00-foundation-spec.md, section 8 (one sub-section per component).
 * Boards that show them: components.jsx (cp-*).
 *
 * Exposes on window.TH:
 *   type, Text, Spinner, Button, IconButton, Switch, Segmented, Slider, LabeledSlider,
 *   ControlLabel, ColorPicker, Field, Row, SectionTitle, Reason, LightDot, light, swatch, DeviceRow, ActionTile,
 *   SceneTile, Place, StateBlock, SkeletonRows, Dialog, Masked, Note, Banner, Snackbar, Specimen, Columns
 *
 * A feature board uses these from TH and never copies them. Every state is a prop
 * (state="pressed"), because a board is a still picture.
 */
(function () {
  const v = TH.v;
  const Icon = TH.Icon;

  /* ---- Type ------------------------------------------------------------------------- */
  const TRACKING = { display: 'tracking-display', caption: 'tracking-caption' };

  /* The style of a type role. The font shorthand resets numeric settings, so they are set here. */
  function type(role) {
    return {
      font: v('type-' + role),
      letterSpacing: v(TRACKING[role] || 'tracking-text'),
      fontVariantNumeric: 'tabular-nums'
    };
  }

  function Text({ role = 'body', tone = 'text', as: Tag = 'div', style, children }) {
    return <Tag style={{ ...type(role), color: v(tone), margin: 0, ...style }}>{children}</Tag>;
  }

  /* A still arc: the board shows one frame; in the app it turns (spec 7). */
  function Spinner({ size = 'icon-sm', tone }) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{
        width: v('size-' + size), height: v('size-' + size), flex: 'none',
        stroke: tone ? v(tone) : 'currentColor', strokeWidth: v('icon-stroke'), strokeLinecap: 'round'
      }}>
        <path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5" />
      </svg>
    );
  }

  function stateStyle(state) {
    if (state === 'disabled') { return { opacity: v('opacity-disabled') }; }
    if (state === 'pressed') { return { transform: 'scale(var(--press-scale))' }; }
    return {};
  }

  /* ---- Buttons ---------------------------------------------------------------------- */
  const BUTTON_KIND = {
    primary: { background: v('inverse'), color: v('text-on-inverse') },
    secondary: { background: v('fill'), color: v('text') },
    quiet: { background: 'transparent', color: v('text') },
    danger: { background: v('danger'), color: v('text-on-inverse') }
  };

  /* kind: primary | secondary | quiet | danger; size: control | control-sm; state: default | pressed | disabled | loading */
  /* tone: another ink for the label of a secondary or quiet button (danger for an action that deletes).
     A disabled primary or danger button is flat, like a disabled ActionTile: fill and the label in
     text-tertiary, never the kind's colour greyed. Secondary and quiet step back with opacity-disabled. */
  function Button({ kind = 'primary', size = 'control', state = 'default', icon, full, tone, children }) {
    const look = { ...BUTTON_KIND[kind] };
    if (tone) { look.color = v(tone); }
    if (state === 'pressed' && (kind === 'secondary' || kind === 'quiet')) { look.background = v('fill-pressed'); }
    const small = size === 'control-sm';
    const loading = state === 'loading';
    const flatOff = state === 'disabled' && (kind === 'primary' || kind === 'danger');
    if (flatOff) { look.background = v('fill'); look.color = v('text-tertiary'); }
    return (
      <div style={{
        ...type('label'), ...look, ...(flatOff ? {} : stateStyle(state)),
        display: full ? 'flex' : 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: v('space-2'), height: v('size-' + size), borderRadius: v('radius-sm'), position: 'relative',
        padding: small ? '0 ' + v('space-4') : '0 ' + v('space-6'), whiteSpace: 'nowrap'
      }}>
        {icon ? (loading ? <Spinner /> : <Icon name={icon} size="icon-sm" />) : null}
        <span style={{ visibility: loading && !icon ? 'hidden' : 'visible' }}>{children}</span>
        {loading && !icon ? <span style={{ position: 'absolute', display: 'flex' }}><Spinner /></span> : null}
      </div>
    );
  }

  const ICON_BUTTON_KIND = {
    plain: { background: 'transparent', color: v('text') },
    fill: { background: v('fill'), color: v('text') },
    float: { background: v('surface'), color: v('text'), boxShadow: v('shadow-1'), border: v('border') + ' solid ' + v('hairline') }
  };

  /* A round button with one icon. kind: plain | fill | float (over the house). */
  /* over="light": the button stands on a lamp's light (a tinted head): its ink is on-light in both themes. */
  function IconButton({ icon, kind = 'plain', state = 'default', tone, over }) {
    const look = { ...ICON_BUTTON_KIND[kind] };
    if (state === 'pressed' && kind !== 'float') { look.background = v('fill-pressed'); }
    if (over === 'light') {
      look.color = v('on-light');
      if (kind === 'fill') { look.background = v('on-light-fill'); }
    }
    return (
      <div style={{
        ...look, ...stateStyle(state),
        width: v('size-control'), height: v('size-control'), borderRadius: v('radius-full'),
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none'
      }}>
        <Icon name={icon} tone={tone} />
      </div>
    );
  }

  /* ---- Toggles ---------------------------------------------------------------------- */
  /* over="light": the switch stands on a lamp's light and is on: on-light with a white knob, in both themes. */
  function Switch({ on, state = 'default', over }) {
    const lit = on && over === 'light';
    return (
      <div style={{
        width: v('size-switch-w'), height: v('size-switch-h'), borderRadius: v('radius-full'), flex: 'none',
        background: on ? v(lit ? 'on-light' : 'inverse') : v('track'), padding: v('space-1'), display: 'flex',
        justifyContent: on ? 'flex-end' : 'flex-start',
        boxShadow: on ? 'none' : 'inset 0 0 0 ' + v('border') + ' ' + v('outline'),
        opacity: state === 'disabled' ? v('opacity-disabled') : 1
      }}>
        <div style={{
          width: v('size-switch-knob'), height: v('size-switch-knob'), borderRadius: v('radius-full'),
          background: on ? v(lit ? 'light-white' : 'text-on-inverse') : v('knob'), boxShadow: v('shadow-1'),
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: v('inverse')
        }}>
          {state === 'loading' ? <Spinner /> : null}
        </div>
      </div>
    );
  }

  /* One of a few choices that all fit in a line. */
  function Segmented({ options, value, state = 'default' }) {
    return (
      <div style={{
        display: 'flex', background: v('fill'), borderRadius: v('radius-sm'), padding: v('space-1'),
        opacity: state === 'disabled' ? v('opacity-disabled') : 1
      }}>
        {options.map((option) => (
          <div key={option} style={{
            ...type('label'), flex: 1, height: v('size-control-sm'), borderRadius: v('radius-xs'),
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: option === value ? v('text') : v('text-secondary'),
            background: option === value ? v('raised') : 'transparent',
            boxShadow: option === value ? v('shadow-1') : 'none'
          }}>{option}</div>
        ))}
      </div>
    );
  }

  /* ---- Slider ------------------------------------------------------------------------ */
  /* value 0..1. dot: a light colour shown in the thumb. track: a gradient token for hue or white. */
  function Slider({ value, dot, track, state = 'default' }) {
    const pct = Math.round(value * 100) + '%';
    const wide = Boolean(track);
    return (
      <div style={{
        height: v('size-touch'), position: 'relative', margin: '0 calc(' + v('size-thumb') + ' / 2)',
        opacity: state === 'disabled' ? v('opacity-disabled') : 1
      }}>
        <div style={{
          position: 'absolute', left: 0, right: 0,
          top: '50%', transform: 'translateY(-50%)', borderRadius: v('radius-full'), overflow: 'hidden',
          height: wide ? v('size-dot') : v('size-track'), background: wide ? v(track) : v('track'),
          boxShadow: wide ? 'inset 0 0 0 ' + v('border') + ' ' + v('hairline') : 'none'
        }}>
          {wide ? null : <div style={{ width: pct, height: '100%', background: v('inverse') }} />}
        </div>
        <div style={{
          position: 'absolute', left: pct, top: '50%', transform: 'translate(-50%, -50%)',
          width: v('size-thumb'), height: v('size-thumb'), borderRadius: v('radius-full'),
          background: v('knob'), border: v('border') + ' solid ' + v('hairline'),
          boxShadow: state === 'pressed' ? v('shadow-1') + ', 0 0 0 ' + v('space-2') + ' ' + v('fill-pressed') : v('shadow-1'),
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {dot ? <LightDot color={dot} /> : null}
        </div>
      </div>
    );
  }

  /* The name of the control is a caption, like a field's label: it never outweighs the value beside it
     or the title of the row above. */
  function ControlLabel({ children, disabled, style }) {
    return <Text role="caption" tone={disabled ? 'text-tertiary' : 'text-secondary'} style={style}>{children}</Text>;
  }

  function LabeledSlider({ label, valueText, ...slider }) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <ControlLabel disabled={slider.state === 'disabled'}>{label}</ControlLabel>
          <Text role="label" tone={slider.state === 'disabled' ? 'text-tertiary' : 'text-secondary'}>{valueText}</Text>
        </div>
        <Slider {...slider} />
      </div>
    );
  }

  /* ---- Light dot: the one mark that carries colour ------------------------------------ */
  /* color: the lamp's light (data, drawn as TH.swatch), or a state token name with tone=. off: a flat dot in
     track without an edge, never taken for a lit white (a pale disc with an edge). stale: a last known light
     on a grey tile: the edge stays at full strength, the fill steps back to opacity-disabled. */
  function LightDot({ color, tone, off, stale }) {
    return (
      <span style={{
        display: 'inline-block', width: v('size-dot'), height: v('size-dot'), borderRadius: v('radius-full'), flex: 'none',
        background: stale ? 'transparent' : off ? v('track') : tone ? v(tone) : swatch([color]), position: 'relative', overflow: 'hidden',
        border: off || tone ? 'none' : v('border') + ' solid ' + v('hairline-strong')
      }}>
        {stale ? <span style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: swatch([color]), opacity: v('opacity-disabled') }} /> : null}
      </span>
    );
  }

  /* ---- A lamp's light as a surface ------------------------------------------------------ */
  /* light(lights, part): the surface of the lamps that are on; swatch(lights): the same as a flat disc, filled as a room head is;
     lightsOf: the lights in their order, each once. All three come from light.js (TH.light, TH.swatch,
     TH.lights), which blends in OKLCH (00-foundation-spec.md, section 8). Ink on them: on-light. */
  const { light, swatch, lights: lightsOf } = TH;

  /* ---- Colour picker ------------------------------------------------------------------ */
  /* modes: what the lamp can do, ['Colour', 'White'] or one of them; with one, no Segmented is shown.
     mode: the one that is open. x, y: thumb position 0..1 in the colour field. kelvin: 0..1.
     swatches: fixed lights under the control, or none. */
  function ColorPicker({ modes = ['Colour', 'White'], mode = modes[0], color, x, y, kelvin, kelvinText, swatches = [], selected }) {
    const ring = v('border-focus') + ' solid ' + v('light-white');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-4') }}>
        {modes.length > 1 ? <Segmented options={modes} value={mode} /> : null}
        {mode === 'Colour' ? (
          <div style={{
            height: v('size-picker'), borderRadius: v('radius-sm'), position: 'relative',
            background: 'linear-gradient(180deg, transparent 0%, ' + v('light-white') + ' 100%), ' + v('gradient-hue'),
            boxShadow: 'inset 0 0 0 ' + v('border') + ' ' + v('hairline')
          }}>
            <div style={{
              position: 'absolute', left: Math.round(x * 100) + '%', top: Math.round(y * 100) + '%',
              transform: 'translate(-50%, -50%)', width: v('size-thumb'), height: v('size-thumb'),
              borderRadius: v('radius-full'), background: color, border: ring, boxShadow: v('shadow-1')
            }} />
          </div>
        ) : (
          <LabeledSlider label="Warmth" valueText={kelvinText} value={kelvin} track="gradient-kelvin" dot={color} />
        )}
        {swatches.length ? (
          <div style={{ display: 'flex', gap: v('space-3') }}>
            {swatches.map((swatch) => (
              <div key={swatch} style={{
                width: v('size-swatch'), height: v('size-swatch'), borderRadius: v('radius-full'), background: swatch,
                border: v('border') + ' solid ' + v('hairline-strong'),
                boxShadow: swatch === selected
                  ? '0 0 0 ' + v('border-focus') + ' ' + v('surface') + ', 0 0 0 calc(2 * ' + v('border-focus') + ') ' + v('inverse')
                  : 'none'
              }} />
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  /* ---- Text field -------------------------------------------------------------------- */
  /* state: default | focus | error | disabled. trailing: a node at the end (spinner, a quiet button). */
  function Field({ label, value, placeholder, help, state = 'default', trailing }) {
    const focus = state === 'focus';
    const error = state === 'error';
    const edge = error ? v('danger') : focus ? v('inverse') : v('outline');
    return (
      <div style={{ opacity: state === 'disabled' ? v('opacity-disabled') : 1 }}>
        <Text role="caption" tone="text-secondary" style={{ marginBottom: v('space-1') }}>{label}</Text>
        <div style={{
          height: v('size-control'), borderRadius: v('radius-sm'), display: 'flex', alignItems: 'center', gap: v('space-2'),
          padding: '0 ' + v('space-4'),
          boxShadow: 'inset 0 0 0 ' + (focus || error ? v('border-focus') : v('border')) + ' ' + edge
        }}>
          <Text role="body" tone={value ? 'text' : 'text-tertiary'} style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {value || (focus ? '' : placeholder)}
            {focus ? <span style={{ display: 'inline-block', width: v('border-focus'), height: v('space-4'), background: v('text'), verticalAlign: 'middle', marginLeft: v('border') }} /> : null}
          </Text>
          {trailing}
        </div>
        {help ? <Text role="caption" tone={error ? 'danger' : 'text-secondary'} style={{ marginTop: v('space-1') }}>{help}</Text> : null}
      </div>
    );
  }

  /* ---- Rows --------------------------------------------------------------------------- */
  const clip = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

  /* The mark of a choice, chosen or not: the same round size in the box of an icon. A ring that is not
     chosen, an ink disc with the check that is. */
  function ChoiceMark({ chosen }) {
    const round = { width: v('size-icon-sm'), height: v('size-icon-sm'), borderRadius: v('radius-full'), display: 'flex', alignItems: 'center', justifyContent: 'center' };
    return (
      <span style={{ width: v('size-icon'), height: v('size-icon'), flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {chosen
          ? <span style={{ ...round, background: v('inverse'), color: v('text-on-inverse') }}><Icon name="check" size="icon-sm" /></span>
          : <span style={{ ...round, border: v('border') + ' solid ' + v('outline') }} />}
      </span>
    );
  }

  /* title: one line, cut with an ellipsis. leading: an icon name, or a node (a drawing that leads the row).
     trailing: 'chevron' | 'external' (the row leaves the app) | 'check' (the chosen one of a choice) |
     'choice' (one that is not chosen) | a node. value: short text before the trailing mark.
     subtitle, mark: the second line and the dot before it. detail: a third line, under the subtitle's words.
     state: default | pressed | selected (the one that is open beside the list: a band of fill inside the
     gutter, no chevron, no hairline) | disabled (not available) | stale (last known state, still readable) */
  function Row({ title, subtitle, detail, leading, trailing, value, tone = 'text', state = 'default', divider = true, pad = 'space-6', mark }) {
    const selected = state === 'selected';
    const blank = <span style={{ width: v('size-icon'), flex: 'none' }} />;
    const end = trailing === 'chevron' ? (selected ? blank : <Icon name="chevron" tone="text-tertiary" />)
      : trailing === 'external' ? <Icon name="external" tone="text-tertiary" />
      : trailing === 'check' ? <ChoiceMark chosen /> : trailing === 'choice' ? <ChoiceMark /> : trailing;
    /* stale: the words stay readable; the icon and the dot step back, the control is passed in disabled */
    const muted = { opacity: state === 'stale' ? v('opacity-disabled') : 1, display: 'flex' };
    const band = selected
      ? { margin: '0 ' + v('space-3'), padding: v('space-2') + ' calc(' + v(pad) + ' - ' + v('space-3') + ')', borderRadius: v('radius-sm'), background: v('fill') }
      : { padding: v('space-2') + ' ' + v(pad), background: state === 'pressed' ? v('fill-pressed') : 'transparent' };
    return (
      <div style={{
        ...band, minHeight: v('size-row'), display: 'flex', alignItems: 'center', gap: v('space-4'), position: 'relative',
        opacity: state === 'disabled' ? v('opacity-disabled') : 1
      }}>
        {leading ? <span style={muted}>{typeof leading === 'string' ? <Icon name={leading} tone="text-secondary" /> : leading}</span> : null}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text role="body" tone={tone} style={clip}>{title}</Text>
          {subtitle ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
              {mark ? <span style={muted}>{mark}</span> : null}
              <Text role="caption" tone="text-secondary" style={clip}>{subtitle}</Text>
            </div>
          ) : null}
          {detail ? (
            <Text role="caption" tone="text-secondary" style={{ ...clip, paddingLeft: mark ? 'calc(' + v('size-dot') + ' + ' + v('space-2') + ')' : 0 }}>{detail}</Text>
          ) : null}
        </div>
        {value ? <Text role="body" tone="text-secondary">{value}</Text> : null}
        {end}
        {divider && !selected ? <div style={{ position: 'absolute', left: v(pad), right: v(pad), bottom: 0, height: v('border'), background: v('hairline') }} /> : null}
      </div>
    );
  }

  function SectionTitle({ children, pad = 'space-6' }) {
    return <Text role="caption" tone="text-secondary" style={{ padding: v('space-6') + ' ' + v(pad) + ' ' + v('space-2') }}>{children}</Text>;
  }

  /* A thing that can't be done here, and why: in the place of the row that would do it. The words stay
     readable; nothing can be tapped. */
  function Reason({ title, body, pad = 'space-6' }) {
    return (
      <div style={{ padding: v('space-2') + ' ' + v(pad) }}>
        <Text role="body" tone="text-tertiary">{title}</Text>
        <Text role="caption" tone="text-secondary">{body}</Text>
      </div>
    );
  }

  /* One device in a room panel or a list. kind: lamp | radiator | speaker | vacuum.
     dot: { color } a lamp's light, { tone } heat | sound | clean, or { off: true }.
     detail: a second caption line under the summary (what a speaker plays). */
  function DeviceRow({ kind, name, summary, detail, dot, trailing, state = 'default', pad, divider }) {
    return (
      <Row
        leading={kind} title={name} subtitle={summary} detail={detail} state={state} pad={pad} divider={divider}
        mark={dot ? <LightDot {...dot} /> : null}
        trailing={trailing}
      />
    );
  }

  /* ---- One-tap action ------------------------------------------------------------------ */
  /* state: default | pressed | active (applied; a second tap switches back) | disabled |
     switched (quick-actions: the action has acted and the tap brings the devices back; never ink, because
     ink beside it is a switch that is on: the deeper fill with an edge and the undo arrow) */
  function ActionTile({ icon, label, state = 'default' }) {
    const active = state === 'active';
    const switched = state === 'switched';
    return (
      <div style={{
        ...type('label'), height: v('size-tile'), borderRadius: v('radius-sm'), display: 'flex', alignItems: 'center',
        gap: v('space-2'), padding: '0 ' + v('space-3'), whiteSpace: 'nowrap',
        background: active ? v('inverse') : state === 'pressed' || switched ? v('fill-pressed') : v('fill'),
        color: active ? v('text-on-inverse') : state === 'disabled' ? v('text-tertiary') : v('text'),
        boxShadow: switched ? 'inset 0 0 0 ' + v('border') + ' ' + v('hairline-strong') : 'none'
      }}>
        <Icon name={active || switched ? 'undo' : icon} size="icon-sm" />
        {label}
      </div>
    );
  }

  /* A scene: one round swatch of the lights of its lamps (a flat disc filled like the room head, swatch()), then its name on one
     line. The swatch is the same size on every tile, so the names start at one x. state: default | pressed |
     active (the scene applied last: a ring in ink, so the swatch reads the same as on the other tiles) |
     disabled (not connected).
     A ring means "the one of several that is on"; the inverse fill of ActionTile means "applied, tap to undo". */
  function SceneTile({ name, lights, state = 'default' }) {
    const off = state === 'disabled';
    return (
      <div style={{
        ...type('label'), height: v('size-tile'), borderRadius: v('radius-sm'), display: 'flex', alignItems: 'center', gap: v('space-3'),
        padding: '0 ' + v('space-3') + ' 0 ' + v('space-2'), background: state === 'pressed' ? v('fill-pressed') : v('fill'),
        color: off ? v('text-tertiary') : v('text'),
        boxShadow: state === 'active' ? 'inset 0 0 0 ' + v('border-focus') + ' ' + v('text') : 'none'
      }}>
        <span style={{
          width: v('size-swatch'), height: v('size-swatch'), borderRadius: v('radius-full'), flex: 'none', boxSizing: 'border-box',
          background: swatch(lights), border: v('border') + ' solid ' + v('hairline-strong'), opacity: off ? v('opacity-disabled') : 1
        }} />
        <span style={clip}>{name}</span>
      </div>
    );
  }

  /* A room or a zone in the home panel (02-house-view-spec.md, section 2), on the light of its lamps that are on
     (TH.LightBands, shared-house.jsx, taken when it draws); none on: grey. lamps: a room, with the switch of its
     lamps; else a zone, with the chevron. state: default | pressed | stale (grey, switch disabled, no light). */
  function Place({ name, lights, lamps, state = 'default' }) {
    const stale = state === 'stale', tint = stale ? null : light(lights);
    return (
      <div style={{
        height: v('size-tile'), borderRadius: v('radius-sm'), display: 'flex', alignItems: 'center', gap: v('space-3'), position: 'relative', overflow: 'hidden',
        padding: '0 ' + v('space-3') + ' 0 ' + v('space-4'), background: v(state === 'pressed' ? 'fill-pressed' : 'fill'),
        boxShadow: tint ? 'inset 0 0 0 ' + v('border') + ' ' + v('hairline') : 'none'
      }}>
        {tint ? <TH.LightBands lights={lights} style={{ top: 0 }} /> : null}
        <div style={{ flex: 1, minWidth: 0, position: 'relative' }}><Text role="label" tone={tint ? 'on-light' : 'text'} style={clip}>{name}</Text></div>
        <span style={{ position: 'relative', display: 'flex' }}>
          {lamps ? <Switch on={Boolean(light(lights))} over={tint ? 'light' : null} state={stale ? 'disabled' : 'default'} /> : <Icon name="chevron" tone={tint ? 'on-light' : 'text-tertiary'} />}
        </span>
      </div>
    );
  }

  /* ---- Empty, loading, error ------------------------------------------------------------ */
  function StateBlock({ kind = 'empty', title, body, action }) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: v('space-2'), padding: v('space-6') }}>
        {kind === 'error' ? <Icon name="alert" tone="danger" /> : null}
        <Text role="title">{title}</Text>
        <Text role="body" tone="text-secondary">{body}</Text>
        {action ? <div style={{ marginTop: v('space-4') }}><Button kind="secondary">{action}</Button></div> : null}
      </div>
    );
  }

  /* Loading: the shape of the rows that will come. widths: one pair of percentages per row.
     icon={false}: the rows that come have no leading icon. */
  function SkeletonRows({ widths, pad = 'space-6', icon = true }) {
    return (
      <div>
        {widths.map(([first, second], i) => (
          <div key={i} style={{ height: v('size-row'), display: 'flex', alignItems: 'center', gap: v('space-4'), padding: '0 ' + v(pad) }}>
            {icon ? <div style={{ width: v('size-icon'), height: v('size-icon'), borderRadius: v('radius-full'), background: v('fill-pressed') }} /> : null}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: v('space-2') }}>
              <div style={{ width: first, height: v('space-3'), borderRadius: v('radius-xs'), background: v('fill-pressed') }} />
              <div style={{ width: second, height: v('space-2'), borderRadius: v('radius-xs'), background: v('fill') }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  /* ---- Dialog, banner, snackbar --------------------------------------------------------- */
  /* actions: for a question with more than two answers, a list of { label, kind } drawn as full-width
     buttons one under the other, the way out last; confirm, cancel and danger are then not used.
     cancel={null}: a notice with one button. loading: the confirm waits for an answer (it keeps its width,
     the way out is disabled until the answer is there). */
  function Dialog({ title, body, confirm, cancel = 'Cancel', danger, actions, loading }) {
    return (
      <div style={{
        width: v('dialog-width'), background: v('surface'), borderRadius: v('radius-md'), boxShadow: v('shadow-2'),
        padding: v('space-6'), display: 'flex', flexDirection: 'column', gap: v('space-2')
      }}>
        <Text role="title">{title}</Text>
        {body ? <Text role="body" tone="text-secondary">{body}</Text> : null}
        {actions ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2'), marginTop: v('space-4') }}>
            {actions.map((action) => <Button key={action.label} kind={action.kind} full>{action.label}</Button>)}
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: v('space-2'), marginTop: v('space-4') }}>
            {cancel ? <Button kind="quiet" state={loading ? 'disabled' : 'default'}>{cancel}</Button> : null}
            <Button kind={danger ? 'danger' : 'primary'} state={loading ? 'loading' : 'default'}>{confirm}</Button>
          </div>
        )}
      </div>
    );
  }

  /* A secret that is never shown in full: round marks, then its last characters. The ink is the text's. */
  function Masked({ count = 4, tail }) {
    const marks = [];
    for (let i = 0; i < count; i += 1) {
      marks.push(<span key={i} style={{ width: v('space-2'), height: v('space-2'), borderRadius: v('radius-full'), background: 'currentColor' }} />);
    }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: v('space-1'), verticalAlign: 'middle' }}>
        {marks}<span style={{ marginLeft: v('space-1') }}>{tail}</span>
      </span>
    );
  }

  /* A notice inside a form or a page. tone: caution | danger, or none for a plain reason (no icon).
     children: what belongs to the notice under its text. */
  function Note({ tone, icon = 'alert', title, body, children }) {
    return (
      <div style={{ display: 'flex', gap: v('space-2'), alignItems: 'flex-start' }}>
        {tone ? <Icon name={icon} size="icon-sm" tone={tone} /> : null}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text role="label" tone={tone || 'text'}>{title}</Text>
          <Text role="caption" tone="text-secondary">{body}</Text>
          {children}
        </div>
      </div>
    );
  }

  /* The connection banner, on every screen, on a line of its own. kind: reconnecting | offline | retry | login.
     Quiet (a piece of card) while the app handles it; ink only when the user has to act. The touch target is
     size-touch high; the text may wrap. */
  const BANNER = {
    reconnecting: { text: 'Reconnecting...', spinner: true, quiet: true },
    offline: { text: 'Not connected', icon: 'offline', quiet: true },
    retry: { text: 'Not connected. Tap to retry', icon: 'offline' },
    login: { text: 'Please log in again', icon: 'alert' }
  };

  /* over: 'canvas' (on the house: ink follows the house) | 'page' (ink follows the theme) */
  /* text, action: a notice of a feature in the banner's line, in place of a kind: always the quiet look,
     no icon, the text in text-secondary and the action after it in text. */
  function Banner({ kind, over = 'page', text, action }) {
    const banner = text ? { text: text, quiet: true } : BANNER[kind];
    const onCanvas = over === 'canvas';
    const look = banner.quiet
      ? { background: v('surface'), color: v('text-secondary'), boxShadow: v('shadow-1') + ', inset 0 0 0 ' + v('border') + ' ' + v('hairline') }
      : { background: onCanvas ? v('on-canvas') : v('inverse'), color: onCanvas ? v('canvas') : v('text-on-inverse'), boxShadow: v('shadow-1') };
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', minHeight: v('size-touch'), maxWidth: '100%' }}>
        <div style={{
          ...type('label'), ...look, display: 'flex', alignItems: 'center', gap: v('space-2'), minHeight: v('size-control-sm'),
          padding: v('space-2') + ' ' + v('space-4') + ' ' + v('space-2') + ' ' + v(text ? 'space-4' : 'space-3'), borderRadius: v('radius-sm')
        }}>
          {banner.spinner ? <Spinner /> : banner.icon ? <Icon name={banner.icon} size="icon-sm" /> : null}
          {banner.text}
          {text && action ? <span style={{ color: v('text'), marginLeft: v('space-2') }}>{action}</span> : null}
        </div>
      </div>
    );
  }

  /* over: 'page' (ink follows the theme) | 'canvas' (on the ground around the house: ink follows the house,
     like the banner, so it never lies paper on paper or slate on slate) */
  function Snackbar({ text, action, over = 'page' }) {
    const onCanvas = over === 'canvas';
    const ink = onCanvas ? 'canvas' : 'text-on-inverse';
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: v('space-4'), minHeight: v('size-control'), padding: v('space-3') + ' ' + v('space-4'),
        borderRadius: v('radius-sm'), background: onCanvas ? v('on-canvas') : v('inverse'), boxShadow: v('shadow-2')
      }}>
        <Text role="body" tone={ink} style={{ flex: 1 }}>{text}</Text>
        {action ? <Text role="label" tone={ink}>{action}</Text> : null}
      </div>
    );
  }

  /* ---- Board helpers: a named specimen, and columns of them ------------------------------ */
  function Specimen({ label, children, gap = 'space-3' }) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: v(gap), minWidth: 0 }}>
        <Text role="caption" tone="text-secondary">{label}</Text>
        {children}
      </div>
    );
  }

  function Columns({ count = 2, children, gap = 'space-8', pad = 'space-8' }) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + count + ', minmax(0, 1fr))', gap: v(gap), padding: v(pad), alignItems: 'start' }}>
        {children}
      </div>
    );
  }

  Object.assign(TH, {
    type, Text, Spinner, Button, IconButton, Switch, Segmented, Slider, LabeledSlider, ControlLabel, LightDot, light, swatch, lights: lightsOf, ColorPicker,
    Field, Row, SectionTitle, Reason, DeviceRow, ActionTile, SceneTile, Place, StateBlock, SkeletonRows, Dialog, Masked, Note,
    Banner, Snackbar, Specimen, Columns
  });
})();
