/*
 * twinhaus shared components, part 2: what stands on and around the 3D house, and the
 * frame of a screen. Shared, no boards. Spec: 00-foundation-spec.md, section 8.
 * Boards that show them: layouts.jsx (ly-*) and components.jsx (cp-floating-states).
 *
 * Exposes on window.TH:
 *   StatusBar, NavHandle, House, TopControls, CanvasText, Sheet, SidePanel, Mic, Scrim,
 *   AppBar, Menu, PanelHead, Page
 *
 * The house is the committed render of the invented example home, by path. Nothing is
 * drawn on the model itself except round floating buttons; text on the ground around it
 * uses the on-canvas colours, which follow the house (day or night), not the theme.
 */
(function () {
  const v = TH.v;
  const { Icon, Text, Spinner, IconButton } = TH;

  /* Fixed frame data: the system draws the real bars. */
  const FRAME = { time: '9:30' };
  const HOUSE_IMAGE = {
    day: '/docs/images/test-house-home.png',
    night: '/docs/images/test-house-night.png'
  };

  /* over: 'canvas' (colours follow the house) | 'page' (colours follow the theme) */
  function StatusBar({ over = 'canvas' }) {
    const tone = over === 'canvas' ? 'on-canvas' : 'text';
    return (
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: v('board-status'), display: 'flex',
        alignItems: 'center', justifyContent: 'space-between', padding: '0 ' + v('space-6'), color: v(tone)
      }}>
        <Text role="caption" tone={tone}>{FRAME.time}</Text>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: v('size-icon-sm'), height: v('size-icon-sm'), stroke: 'currentColor', strokeWidth: v('icon-stroke') }}>
          <path d="M4 8h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM21.5 10.5v3" />
          <path d="M5.5 10.5h8v3h-8z" fill="currentColor" />
        </svg>
      </div>
    );
  }

  function NavHandle({ tone = 'text' }) {
    return (
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: v('board-nav'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 'calc(3 * ' + v('size-handle-w') + ')', height: v('size-handle-h'), borderRadius: v('radius-full'), background: v(tone), opacity: v('opacity-stale') }} />
      </div>
    );
  }

  /* time: 'day' | 'night'. box: where the 3D view's free area is (what setPadding leaves). */
  function House({ time = 'day', box, stale }) {
    /* stale: Home Assistant is not connected, the model shows the last known states, greyed */
    return (
      <div style={{ position: 'absolute', ...box }}>
        <img
          src={HOUSE_IMAGE[time]} alt=""
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', opacity: stale ? v('opacity-stale') : 1 }}
        />
      </div>
    );
  }

  /* The row of floating buttons under the status bar. banner: the connection banner, on its own line
     under the buttons, so it never runs into them on a narrow phone. */
  function TopControls({ left, banner, right, end }) {
    return (
      <div style={{
        position: 'absolute', top: 'calc(' + v('board-status') + ' + ' + v('space-2') + ')', left: v('space-4'), right: end || v('space-4'),
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: v('space-2'), minHeight: v('size-control')
      }}>
        <div style={{ display: 'flex', gap: v('space-2') }}>{left}</div>
        <div style={{ display: 'flex', gap: v('space-2') }}>{right}</div>
        {banner ? <div style={{ position: 'absolute', left: 0, right: 0, top: 'calc(100% + ' + v('space-2') + ')' }}>{banner}</div> : null}
      </div>
    );
  }

  /* Text on the ground around the model, never on the model. */
  function CanvasText({ role, secondary, children, style }) {
    return <Text role={role} tone={secondary ? 'on-canvas-secondary' : 'on-canvas'} style={style}>{children}</Text>;
  }

  /* Phone: the panel is a sheet at the bottom. It ends under the navigation bar.
     handle={false}: a sheet with one height cannot be dragged and shows no handle.
     nav={false}: something else stands under the sheet (the keyboard), so it does not reach the navigation bar. */
  function Sheet({ children, peek = true, handle = true, nav = true }) {
    return (
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, background: v('surface'), boxShadow: v('shadow-2'),
        height: peek ? v('sheet-peek') : 'auto',
        borderRadius: v('radius-lg') + ' ' + v('radius-lg') + ' 0 0',
        borderTop: v('border') + ' solid ' + v('hairline'),
        paddingBottom: nav ? 'calc(' + v('board-nav') + ' + ' + v('space-2') + ')' : v('space-2')
      }}>
        <div style={{ height: v('space-6'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {handle ? <div style={{ width: v('size-handle-w'), height: v('size-handle-h'), borderRadius: v('radius-full'), background: v('track') }} /> : null}
        </div>
        {children}
        {nav ? <NavHandle /> : null}
      </div>
    );
  }

  /* Tablet: the panel stands beside the model, as a card on the same ground.
     fit: as tall as its content, anchored at the top (a short form), instead of the full height. */
  function SidePanel({ children, fit }) {
    return (
      <div style={{
        position: 'absolute', top: 'calc(' + v('board-status') + ' + ' + v('space-2') + ')', right: v('space-4'), bottom: fit ? 'auto' : v('space-4'),
        width: v('panel-width'), background: v('surface'), borderRadius: v('radius-lg'), boxShadow: v('shadow-2'),
        border: v('border') + ' solid ' + v('hairline'), overflow: 'hidden', paddingTop: v('space-6'), paddingBottom: fit ? v('space-2') : 0
      }}>
        {children}
      </div>
    );
  }

  /* The head of a sheet or panel: the name of the place and one line about it. */
  function PanelHead({ title, summary, trailing }) {
    return (
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: v('space-4'), padding: '0 ' + v('space-6') + ' ' + v('space-4') }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text role="headline">{title}</Text>
          {summary ? <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-1') }}>{summary}</Text> : null}
        </div>
        {trailing}
      </div>
    );
  }

  /* The assistant's button. It stands on the ground, so its ink follows the house, not the theme.
     state: idle | listening | thinking | off (a piece of card: the assistant is not switched on) |
     disabled (the idle look, stepped back: not connected) */
  function Mic({ state = 'idle' }) {
    const quiet = state === 'off';
    const ring = '0 0 0 ' + v('space-2') + ' ' + v('on-canvas-fill');
    return (
      <div style={{
        width: v('size-mic'), height: v('size-mic'), borderRadius: v('radius-full'), flex: 'none',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: quiet ? v('surface') : v('on-canvas'), color: quiet ? v('text-secondary') : v('canvas'),
        border: quiet ? v('border') + ' solid ' + v('hairline') : 'none',
        boxShadow: state === 'listening' ? v('shadow-2') + ', ' + ring : quiet ? v('shadow-1') : v('shadow-2'),
        opacity: state === 'disabled' ? v('opacity-disabled') : 1
      }}>
        {state === 'thinking' ? <Spinner size="icon" /> : <Icon name={state === 'listening' ? 'wave' : 'mic'} />}
      </div>
    );
  }

  function Scrim() {
    return <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: v('scrim') }} />;
  }

  /* The top of a page that is not the house: back, then the name of the page in large type.
     compact: the name beside the back button, for a page that has scrolled. */
  function AppBar({ title, compact, back = true, trailing }) {
    return (
      <div style={{ paddingTop: v('board-status') }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: v('space-1'), height: v('size-row'), padding: '0 ' + v('space-3') }}>
          {back ? <IconButton icon="back" /> : null}
          <div style={{ flex: 1, minWidth: 0 }}>{compact ? <Text role="title">{title}</Text> : null}</div>
          {trailing}
        </div>
        {compact ? null : <Text role="headline" as="h1" style={{ padding: v('space-2') + ' ' + v('space-6') + ' ' + v('space-4') }}>{title}</Text>}
      </div>
    );
  }

  /* The menu: words only. The dot marks where the user is. */
  /* full: the whole screen (phone). Otherwise a panel of menu-width over a scrim (tablet). */
  function Menu({ entries, current, footer, full }) {
    const line = (entry) => (
      <div key={entry} style={{ display: 'flex', alignItems: 'center', height: v('size-control'), position: 'relative' }}>
        {entry === current ? (
          <span style={{
            position: 'absolute', left: 'calc(-1 * ' + v('space-6') + ')', width: v('size-dot'), height: v('size-dot'),
            borderRadius: v('radius-full'), background: v('inverse'), transform: 'translateX(-50%)'
          }} />
        ) : null}
        <Text role="headline" tone={entry === current ? 'text' : 'text-secondary'}>{entry}</Text>
      </div>
    );
    return (
      <div style={{
        position: 'absolute', top: 0, left: 0, bottom: 0, width: full ? '100%' : v('menu-width'), background: v('surface'),
        boxShadow: full ? 'none' : v('shadow-2'), borderRadius: full ? 0 : '0 ' + v('radius-lg') + ' ' + v('radius-lg') + ' 0',
        display: 'flex', flexDirection: 'column',
        padding: 'calc(' + v('board-status') + ' + ' + v('space-2') + ') ' + v('space-4') + ' calc(' + v('board-nav') + ' + ' + v('space-4') + ')'
      }}>
        <IconButton icon="close" />
        <div style={{ padding: v('space-6') + ' ' + v('space-8'), display: 'flex', flexDirection: 'column', gap: v('space-1'), flex: 1 }}>
          {entries.map(line)}
        </div>
        <div style={{ padding: '0 ' + v('space-8') }}>{footer.map(line)}</div>
      </div>
    );
  }

  /* A whole page that is not the house: status bar, AppBar, the content in one column of content-max.
     banner: the kind of the connection banner, at the end of the AppBar's row. tablet: no navigation handle.
     over: a dialog, centred above the page on a scrim. */
  function Page({ title, banner, tablet, back = true, compact, over, children }) {
    const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
    return (
      <div style={whole}>
        <StatusBar over="page" />
        <div style={{ maxWidth: v('content-max'), margin: '0 auto' }}>
          <AppBar title={title} back={back} compact={compact} trailing={banner ? <TH.Banner kind={banner} /> : null} />
          {children}
        </div>
        {tablet ? null : <NavHandle />}
        {over ? (
          <div style={whole}>
            <Scrim />
            <div style={{ ...whole, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{over}</div>
          </div>
        ) : null}
      </div>
    );
  }

  Object.assign(TH, { StatusBar, NavHandle, House, TopControls, CanvasText, Sheet, SidePanel, PanelHead, Mic, Scrim, AppBar, Menu, Page });
})();
