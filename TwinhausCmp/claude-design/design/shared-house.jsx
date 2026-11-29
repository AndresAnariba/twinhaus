/*
 * twinhaus shared components, part 2: what stands on and around the 3D house, the frame of
 * a screen, and the devices in the panel of a house screen. Shared, no boards.
 * Spec: 00-foundation-spec.md, sections 8 and 9.
 * Boards that show them: layouts.jsx (ly-*), components.jsx (cp-floating-states, cp-frame-*,
 * cp-panels-*) and every feature that draws a house screen.
 *
 * Exposes on window.TH:
 *   StatusBar, NavHandle, House, TopControls, CanvasText, Sheet, SidePanel, Mic, Scrim,
 *   AppBar, Menu, PanelHead, Page, HouseScreen, Now, NowHead (the weather now),
 *   DeviceControl, DeviceList, LampTile, LampPanel, RadiatorPanel, SpeakerPanel, VacuumPanel
 *
 * The house is the committed render of the invented example home, by path. Nothing is
 * drawn on the model itself except round floating buttons; text on the ground around it
 * uses the on-canvas colours, which follow the house (day or night), not the theme.
 */
(function () {
  const v = TH.v;
  const {
    Icon, Text, Button, IconButton, Switch, Segmented, LabeledSlider, ControlLabel, ColorPicker, Row, DeviceRow,
    LightDot, Banner
  } = TH;
  /* The light of the lamps that are on, as a fill (shared-ui.jsx); null when there is none. */
  const lightOf = TH.light;

  /* Fixed frame data: the system draws the real bars. */
  const FRAME = { time: '9:30' };
  const HOUSE_IMAGE = {
    day: '/docs/images/test-house-home.png',
    night: '/docs/images/test-house-night.png'
  };
  /* The proportions of the example home's render: geometry of the stand-in, not a design value. */
  const IMAGE = { w: 1280, h: 960 };
  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const besidePanel = 'calc(' + v('panel-width') + ' + 2 * ' + v('space-4') + ')';

  /* over: 'canvas' (colours follow the house) | 'page' (colours follow the theme).
     veil: the model is zoomed and runs under the bar, so the ground's colour stands behind the clock and
     fades out under the bar (canvas-veil); at home level the model is framed below the bar and needs none. */
  /* over="light": the bar stands on the tinted head of a page, so its ink is on-light. */
  function StatusBar({ over = 'canvas', veil }) {
    const tone = over === 'canvas' ? 'on-canvas' : over === 'light' ? 'on-light' : 'text';
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: v('board-status') }}>
        {veil ? <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 'calc(2 * ' + v('board-status') + ')', background: v('canvas-veil') }} /> : null}
        <div style={{
          position: 'relative', height: '100%', display: 'flex',
          alignItems: 'center', justifyContent: 'space-between', padding: '0 ' + v('space-6'), color: v(tone)
        }}>
          <Text role="caption" tone={tone}>{FRAME.time}</Text>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ width: v('size-icon-sm'), height: v('size-icon-sm'), stroke: 'currentColor', strokeWidth: v('icon-stroke') }}>
            <path d="M4 8h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM21.5 10.5v3" />
            <path d="M5.5 10.5h8v3h-8z" fill="currentColor" />
          </svg>
        </div>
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

  /* time: 'day' | 'night'. box: where the 3D view's free area is (what setPadding leaves).
     stale: Home Assistant is not connected, the model shows the last known states, greyed.
     view: a camera, { x, y, zoom }: which point of the render (0..1 of its width and height) stands in the
     middle of the free area, and how much closer than the home framing. A stand-in for the viewer's room and
     device cameras, not a design value; the zoomed model runs on under the buttons and the panel.
     opacity: a still of a cross-fade (the loading animation). */
  function House({ time = 'day', box, stale, view, opacity = 1 }) {
    const image = <img src={HOUSE_IMAGE[time]} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', opacity: stale ? v('opacity-stale') : opacity }} />;
    if (!view) { return <div style={{ position: 'absolute', ...box }}>{image}</div>; }
    const shift = 'translate(' + (50 - view.x * 100) + '%, ' + (50 - view.y * 100) + '%)';
    return (
      <div style={{ position: 'absolute', ...box, display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 'none', width: '100%', aspectRatio: IMAGE.w + ' / ' + IMAGE.h, transform: 'scale(' + view.zoom + ') ' + shift }}>
          {image}
        </div>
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
  const CanvasText = ({ role, secondary, children, style }) => <Text role={role} tone={secondary ? 'on-canvas-secondary' : 'on-canvas'} style={style}>{children}</Text>;

  /* Phone: the panel is a sheet at the bottom. It ends under the navigation bar.
     handle={false}: a sheet with one height cannot be dragged and shows no handle.
     nav={false}: something else stands under the sheet (the keyboard), so it does not reach the navigation bar.
     mic: a state of Mic; notice: a snackbar. Both ride on the sheet's edge at any height of the sheet, the
     notice in the mic's line and centred on it.
     narrow: on a window wider than a phone that still uses the phone layout (a tablet in portrait) the sheet
     is content-max plus its gutters, centred.
     light: the lights of a tinted head (PanelHead light), which draws its tint up to the sheet's top edge:
     the handle stands above it, on-light and stepped back, and the cut of the sheet at rest leaves the top open. */
  function Sheet({ children, peek = true, handle = true, nav = true, mic, notice, narrow, light }) {
    const tint = lightOf(light);
    const rest = 'calc(' + v('sheet-peek') + ' - ' + v('space-6') + ' - ' + v('board-nav') + ' - ' + v('space-1') + ')';
    const across = narrow
      ? { left: '50%', transform: 'translateX(-50%)', width: 'calc(' + v('content-max') + ' + 2 * ' + v('space-6') + ')', maxWidth: '100%' }
      : { left: 0, right: 0 };
    return (
      <div style={{
        position: 'absolute', ...across, bottom: 0, background: v('surface'), boxShadow: v('shadow-2'),
        height: peek ? v('sheet-peek') : 'auto',
        borderRadius: v('radius-lg') + ' ' + v('radius-lg') + ' 0 0',
        borderTop: v('border') + ' solid ' + v('hairline'),
        paddingBottom: nav ? 'calc(' + v('board-nav') + ' + ' + v('space-2') + ')' : v('space-2'), isolation: tint ? 'isolate' : 'auto'
      }}>
        <div style={{ height: v('space-6'), display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: tint ? 1 : 'auto' }}>
          {handle ? <div style={{ width: v('size-handle-w'), height: v('size-handle-h'), borderRadius: v('radius-full'), background: v(tint ? 'on-light' : 'track'), opacity: tint ? v('opacity-disabled') : 1 }} /> : null}
        </div>
        {/* at rest nothing is drawn under the navigation handle: the content ends space-1 above its zone. A panel
            gives the sheet at rest whole blocks only (head and two rows fit); this cut is the guard. */}
        {peek ? (
          <div style={tint ? { height: rest, clipPath: 'inset(calc(-1 * ' + v('space-6') + ') 0 0 0)' } : { height: rest, overflow: 'hidden' }}>{children}</div>
        ) : children}
        {nav ? <NavHandle /> : null}
        {mic || notice ? (
          <div style={{ position: 'absolute', left: v('space-4'), right: v('space-4'), bottom: 'calc(100% + ' + v('space-4') + ')', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: v('space-2') }}>
            {notice ? <div style={{ flex: 1, minWidth: 0 }}>{notice}</div> : null}
            {mic ? <Mic state={mic} /> : null}
          </div>
        ) : null}
      </div>
    );
  }

  /* Tablet: the panel stands beside the model, as a card on the same ground. fit: as tall as its content,
     anchored at the top (a short form). A tinted PanelHead fills the panel's top padding itself. */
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

  /* The light behind words (PanelHead, AppBar, a place's tile): bright at the top, the deeper shade at the
     bottom. Several lights stand side by side and blend softly (TH.light part 'top'); their deeper shades
     lie over them and fade in downwards (the mask is alpha only: on-light stands for an opaque colour). No
     hard line between lights. style: the layer's own box; a head rounds its corners (radius-lg), so the
     light ends softly on the page. */
  function LightBands({ lights, style }) {
    const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 'inherit' };
    return (
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, ...style }}>
        <div style={{ ...fill, background: TH.light(lights, 'top') }} />
        <div style={{ ...fill, background: TH.light(lights, 'deep'), maskImage: 'linear-gradient(180deg, transparent 0%, ' + v('on-light') + ' 100%)' }} />
      </div>
    );
  }
  const allRound = v('radius-lg');
  const bottomRound = '0 0 ' + v('radius-lg') + ' ' + v('radius-lg');
  const topRound = v('radius-lg') + ' ' + v('radius-lg') + ' 0 0';

  /* The head of a sheet or panel: the name of the place and one line about it.
     light: the light of the place's lamps that are on (data, in the order of the lamps). The head is then
     tinted with it (LightBands) from the panel's top edge to space-4 under the summary, its bottom corners
     rounded: the words in on-light (a trailing button is passed in with over="light"), and space-4 before
     what follows. No lamp on, or not connected: no light is passed and the
     head keeps its normal look. band="top": the lights only in the panel's top zone; the
     words stay on surface in their own ink (variant -b, for the owner's choice). */
  function PanelHead({ title, summary, trailing, light, band }) {
    const top = band === 'top';
    const tint = lightOf(light) && !top;
    const up = 'calc(-1 * ' + v('space-6') + ')';
    const words = (
      <div style={{ flex: 1, minWidth: 0 }}>
        <Text role="headline" tone={tint ? 'on-light' : 'text'}>{title}</Text>
        {summary ? <Text role="caption" tone={tint ? 'on-light' : 'text-secondary'} style={{ marginTop: v('space-1') }}>{summary}</Text> : null}
      </div>
    );
    return (
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: v('space-4'), padding: (top && lightOf(light) ? v('space-4') : '0') + ' ' + v('space-6') + ' ' + v('space-4'),
        position: 'relative', marginBottom: tint ? v('space-4') : 0
      }}>
        {top && lightOf(light) ? <LightBands lights={light} style={{ top: up, bottom: 'auto', height: v('space-6'), borderRadius: topRound }} /> : null}
        {tint ? <LightBands lights={light} style={{ top: up, borderRadius: allRound }} /> : null}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', gap: v('space-4'), flex: 1, minWidth: 0 }}>{words}{trailing}</div>
      </div>
    );
  }

  /* The assistant's button. It stands on the ground, so its ink follows the house, not the theme. state: idle |
     listening (a still ring of on-canvas-fill inside size-mic, the disc steps in by space-2: every gap stays) |
     thinking (TH.Mark being drawn, in the button's ink) | off (a piece of card: the assistant is not switched on) |
     disabled (the idle look, stepped back: not connected) */
  function Mic({ state = 'idle' }) {
    const quiet = state === 'off', ring = state === 'listening';
    const disc = ring ? 'calc(' + v('size-mic') + ' - 2 * ' + v('space-2') + ')' : v('size-mic');
    return (
      <div style={{ width: v('size-mic'), height: v('size-mic'), borderRadius: v('radius-full'), flex: 'none', display: 'flex',
        alignItems: 'center', justifyContent: 'center', background: ring ? v('on-canvas-fill') : 'none' }}>
        <div style={{
          width: disc, height: disc, borderRadius: v('radius-full'), flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: quiet ? v('surface') : v('on-canvas'), color: quiet ? v('text-secondary') : v('canvas'),
          border: quiet ? v('border') + ' solid ' + v('hairline') : 'none',
          boxShadow: quiet ? v('shadow-1') : v('shadow-2'), opacity: state === 'disabled' ? v('opacity-disabled') : 1
        }}>
          {state === 'thinking' ? <TH.Mark drawing on="ink" /> : <Icon name={ring ? 'wave' : 'mic'} />}
        </div>
      </div>
    );
  }

  const Scrim = () => <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: v('scrim') }} />;

  /* The top of a page that is not the house: back, then the name of the page in large type.
     compact: the name beside the back button, for a page that has scrolled. */
  /* light: the head of a room's page is tinted like PanelHead, from the top of the screen to under the name,
     its bottom corners rounded; the name and the back arrow in on-light, space-2 before what follows. */
  function AppBar({ title, compact, back = true, trailing, light }) {
    const tint = lightOf(light);
    const ink = tint ? 'on-light' : 'text';
    return (
      <div style={{ paddingTop: v('board-status'), position: 'relative', marginBottom: tint ? v('space-2') : 0 }}>
        {tint ? <LightBands lights={light} style={{ top: 0, borderRadius: bottomRound }} /> : null}
        <div style={{ display: 'flex', alignItems: 'center', gap: v('space-1'), height: v('size-row'), padding: '0 ' + v('space-3'), position: 'relative' }}>
          {back ? <IconButton icon="back" over={tint ? 'light' : null} /> : null}
          <div style={{ flex: 1, minWidth: 0 }}>{compact ? <Text role="title" tone={ink}>{title}</Text> : null}</div>
          {trailing}
        </div>
        {compact ? null : <Text role="headline" as="h1" tone={ink} style={{ padding: v('space-2') + ' ' + v('space-6') + ' ' + v('space-4'), position: 'relative' }}>{title}</Text>}
      </div>
    );
  }

  /* The menu: words only. The dot marks where the user is. full: the whole screen (phone); otherwise a panel of
     menu-width over a scrim (tablet). */
  function Menu({ entries, current, footer, full }) {
    const line = (entry) => (
      <div key={entry} style={{ display: 'flex', alignItems: 'center', height: v('size-control'), position: 'relative' }}>
        {entry === current ? <span style={{ position: 'absolute', left: 'calc(-1 * ' + v('space-6') + ')', width: v('size-dot'), height: v('size-dot'), borderRadius: v('radius-full'), background: v('inverse'), transform: 'translateX(-50%)' }} /> : null}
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
     trailing: the one action of the page, at the end of the AppBar's row after the banner (an IconButton or
     a compact quiet Button). over: a dialog, centred above the page on a scrim.
     light: the AppBar's (a room's page); the status bar's ink is then on-light. */
  function Page({ title, banner, trailing, tablet, back = true, compact, over, light, children }) {
    const end = banner || trailing ? <div style={{ display: 'flex', alignItems: 'center', gap: v('space-1'), flex: 'none' }}>{banner ? <Banner kind={banner} /> : null}{trailing}</div> : null;
    return (
      <div style={whole}>
        <div style={{ maxWidth: v('content-max'), margin: '0 auto' }}>
          <AppBar title={title} back={back} compact={compact} trailing={end} light={light} />
          {children}
        </div>
        <StatusBar over={lightOf(light) ? 'light' : 'page'} />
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

  /* ---- The frame of a house screen ------------------------------------------------------------- */
  /* Phone: the panel is a Sheet with the mic on its edge. tablet (width 840 and more): a SidePanel beside
     the model, the mic at the bottom right of the model's area.
     time, view, stale: the House. ground: what stands in the model's place instead; marks: what the viewer
     draws on the model. Both are a node or a function of the free area's box.
     left: 'menu' | 'back' | null (a setup step without a way back: the model starts under the status bar).
     reset: the reset-camera button. banner: a kind of the connection banner, or a node for the banner's line.
     onCanvas: text on the ground. mic: a state of Mic, or false. notice: a snackbar in the line of the mic; on a
     tablet at the bottom left of the model's area, or with beside right next to the mic, panel-width wide.
     peek, handle, narrow: the Sheet's. fit: the panel is as tall as its content; on a phone the model then
     takes what the sheet leaves (the board measures the sheet the way the app does before setPadding).
     bottom: where the screen ends when something stands under it (the keyboard's height).
     over: what lies on top of everything (a scrim with a dialog or the menu).
     light: the lights of the panel's tinted head (the same list its PanelHead gets), for the panel's top zone. */
  function HouseScreen({
    time = 'day', view, stale, tablet, ground, marks, left = 'menu', reset, banner, onCanvas, mic = 'idle', notice, beside,
    peek = true, handle = true, narrow, fit, bottom, over, light, children
  }) {
    const holder = React.useRef(null);
    const [sheet, setSheet] = React.useState(0);
    const measured = Boolean(fit && !tablet);
    React.useLayoutEffect(() => {
      if (!measured) { return undefined; }
      const node = holder.current.firstElementChild;
      const measure = () => setSheet(node.offsetHeight);
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      return () => observer.disconnect();
    }, [measured]);
    const end = 'calc(' + besidePanel + ' + ' + v('space-2') + ')';
    const box = tablet
      ? { top: v('board-status'), left: 0, right: besidePanel, bottom: 0 }
      : { top: left ? underControls : v('board-status'), left: 0, right: 0, bottom: measured ? sheet + 'px' : v('sheet-peek') };
    const part = (it) => (typeof it === 'function' ? it(box) : it);
    const float = (icon) => <IconButton icon={icon} kind="float" />;
    return (
      <div style={{ ...whole, bottom: bottom || 0 }}>
        {ground ? part(ground) : <House time={time} box={box} view={view} stale={stale} />}
        {part(marks)}
        <StatusBar veil={Boolean(view)} />
        {left ? (
          <TopControls
            end={tablet ? end : null} left={float(left)} right={reset ? float('reset') : null}
            banner={typeof banner === 'string' ? <Banner kind={banner} over="canvas" /> : banner}
          />
        ) : null}
        {onCanvas}
        {tablet && (mic || notice) ? (
          <div style={{ position: 'absolute', left: v('space-6'), right: end, bottom: v('space-6'), display: 'flex', alignItems: 'flex-end', justifyContent: beside ? 'flex-end' : 'space-between', gap: v('space-4') }}>
            <div style={beside ? { width: v('panel-width') } : { minWidth: v('panel-width'), maxWidth: v('content-max') }}>{notice}</div>
            {mic ? <Mic state={mic} /> : null}
          </div>
        ) : null}
        {tablet ? <SidePanel fit={fit} light={light}>{children}</SidePanel> : (
          <div ref={holder}>
            <Sheet peek={peek && !fit} handle={handle && !fit} nav={!bottom} narrow={narrow} mic={mic} notice={notice} light={light}>{children}</Sheet>
          </div>
        )}
        {over}
      </div>
    );
  }

  /* ---- The weather now (11-weather-spec.md, section 3) ------------------------------------------- */
  /* now: { temperature, condition (a name of TH.CONDITIONS), word, detail ("Wind 14 km/h"), line ("Rainy, wind 14 km/h") }.
     It opens the next 24 hours: its one sign is the chevron after the words. stale: last known values, the
     words in the secondary ink, the icon at opacity-disabled. */
  const inline = (gap) => ({ display: 'flex', alignItems: 'center', gap: v(gap) });
  const opens = (tone) => <span style={{ display: 'flex', color: v(tone) }}><Icon name="chevron" size="icon-sm" /></span>;
  const condition = (now, size, stale) => <span style={{ display: 'flex', opacity: stale ? v('opacity-disabled') : 1 }}><Icon name={now.condition} size={size} /></span>;
  /* On the ground of a phone: the figure, and beside it the condition over the wind. Ink on-canvas: it follows the
     house. plain: only the first ink, for the ground between day and night (12-daylight-spec.md, section 4). */
  function Now({ now, stale, plain }) {
    const main = stale ? 'on-canvas-secondary' : 'on-canvas';
    const second = plain ? 'on-canvas' : 'on-canvas-secondary';
    return (
      <div style={inline('space-4')}>
        <Text role="display" tone={main}>{now.temperature}</Text>
        <div style={inline('space-2')}>
          <div>
            <div style={{ ...inline('space-2'), color: v(main) }}>{condition(now, 'icon-sm', stale)}<Text role="body" tone={main}>{now.word}</Text></div>
            <Text role="caption" tone={second} style={{ marginTop: v('space-1') }}>{now.detail}</Text>
          </div>
          {opens(second)}
        </div>
      </div>
    );
  }
  /* In the head of the tablet's panel (PanelHead trailing): icon and figure on the line of "Home", the condition
     and the wind on the summary's line, the chevron after both. The home stays the largest thing in its panel. */
  function NowHead({ now, stale }) {
    const main = stale ? 'text-secondary' : 'text';
    return (
      <div style={{ flex: 'none', ...inline('space-2') }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <div style={{ ...inline('space-2'), color: v(main) }}>{condition(now, 'icon', stale)}<Text role="headline" tone={main}>{now.temperature}</Text></div>
          <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-1'), whiteSpace: 'nowrap' }}>{now.line}</Text>
        </div>
        {opens('text-tertiary')}
      </div>
    );
  }

  /* ---- Devices: the rows of a room and the panel of one device ------------------------------------ */
  /* The words of the controls. Names, rooms, values and what plays are data and come in as props. */
  const WORDS = {
    on: 'On', off: 'Off', unreachable: 'Unreachable', stale: 'Last known state', brightness: 'Brightness', volume: 'Volume',
    group: 'Plays with ', groupHelp: 'Change the group under Speakers in the menu',
    pick: 'Pick rooms', stop: 'Stop', dock: 'Dock', noPick: 'This robot can\'t clean single rooms'
  };
  const gutter = { padding: '0 ' + v('space-6') };
  /* Under the last thing a device panel draws there is space-6, like the gutter. A panel that ends in a row
     or a slider adds less, because those carry their own space below the drawn part. */
  const foot = (space) => ({ paddingBottom: v(space) });
  /* The close button leaves the level: the device panel closes to its room. */
  const leave = <IconButton icon="close" kind="fill" />;

  /* The control at the end of a device row. device: { control: switch-on | switch-off | play | pause } or
     { target: a radiator's target, a value in body so it is never heavier than the names }. blocked: it
     shows a last known state and can't be used. A robot vacuum has none. */
  function DeviceControl({ device, blocked }) {
    const look = blocked ? 'disabled' : 'default';
    if (device.target) { return <Text role="body" tone={blocked ? 'text-secondary' : 'text'}>{device.target}</Text>; }
    if (device.control === 'play' || device.control === 'pause') { return <IconButton icon={device.control} kind="fill" state={look} />; }
    return device.control ? <Switch on={device.control === 'switch-on'} state={look} /> : null;
  }

  /* One lamp in the panel of a room: the tile is the lamp's light. light: its colour, or its white (data).
     Lit (on, and live): the fill is the light, the name, the summary and the switch are on-light.
     Off: a grey tile (fill). blocked (unreachable, or not connected): grey as well, the switch disabled; a
     lamp last known as on keeps its light as a stepped-back dot before the summary.
     summary: short (a level, "Off", "Unreachable"); the colour is not put in words, the tile shows it.
     The switch acts at once; a tap elsewhere on the tile opens the lamp. state: default | pressed. */
  function LampTile({ name, summary, light: lamp, on, blocked, state = 'default' }) {
    const lit = Boolean(on && lamp && !blocked);
    const clip = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
    return (
      <div style={{
        borderRadius: v('radius-sm'), padding: v('space-3'), minWidth: 0, display: 'flex', flexDirection: 'column', gap: v('space-2'),
        background: lit ? TH.light([lamp]) : v(state === 'pressed' ? 'fill-pressed' : 'fill'),
        boxShadow: lit ? 'inset 0 0 0 ' + v('border') + ' ' + v('hairline') : 'none'
      }}>
        <Text role="label" tone={lit ? 'on-light' : 'text'} style={clip}>{name}</Text>
        <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
          {blocked && on && lamp ? <LightDot color={lamp} stale /> : null}
          <Text role="caption" tone={lit ? 'on-light' : 'text-secondary'} style={{ ...clip, flex: 1 }}>{summary}</Text>
          <Switch on={on} over={lit ? 'light' : null} state={blocked ? 'disabled' : 'default'} />
        </div>
      </div>
    );
  }

  /* devices: [{ kind, name, summary, detail, dot, control | target, blocked }]; blocked: Home Assistant reports
     the device as unavailable. stale: not connected, every row shows its last known state.
     more: the list goes on under the edge, so the last row keeps its hairline.
     lamps="tiles": the room's panel. The lamps of the list come first, as LampTile in two columns (gap
     space-2, inside the gutter), each in its light; the other devices follow as rows. A lamp's tile takes
     dot.color as its light, control as its switch and level (short: "60%") as its summary, or summary when
     it has none. Without the prop every device is a row, as before. */
  function DeviceList({ devices, stale, more, pad = 'space-6', lamps }) {
    const tiled = lamps === 'tiles' ? devices.filter((device) => device.kind === 'lamp') : [];
    const rows = tiled.length ? devices.filter((device) => device.kind !== 'lamp') : devices;
    const grid = tiled.length ? (
      <div key="lamps" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v(pad), marginBottom: rows.length ? v('space-2') : 0 }}>
        {tiled.map((device) => (
          <LampTile
            key={device.name} name={device.name} summary={device.level || device.summary} light={device.dot && device.dot.color}
            on={device.control === 'switch-on'} blocked={Boolean(stale || device.blocked)}
          />
        ))}
      </div>
    ) : null;
    return [grid].concat(rows.map((device, i) => {
      const blocked = Boolean(stale || device.blocked);
      return (
        <DeviceRow
          key={device.name} kind={device.kind} name={device.name} summary={device.summary} detail={device.detail} dot={device.dot}
          pad={pad} state={blocked ? 'stale' : 'default'} divider={Boolean(more) || i < rows.length - 1}
          trailing={<DeviceControl device={device} blocked={blocked} />}
        />
      );
    }));
  }

  /* Every device panel takes more={false} for the phone sheet at rest: it ends on its first block. */
  /* lamp: { name, room, modes, mode, color, x, y, kelvin, kelvinText, level, levelText }; modes: what the lamp
     can do (ColorPicker), none for brightness only. on: its state. blocked: 'unreachable' | 'stale' (not
     connected). swatches: the fixed lights, shown for a lamp with colour. */
  function LampPanel({ lamp, on, blocked, more = true, swatches = [] }) {
    const live = on && !blocked;
    const word = blocked === 'unreachable' ? WORDS.unreachable : on ? WORDS.on : WORDS.off;
    const modes = lamp.modes || [];
    return (
      <div style={foot('space-6')}>
        <PanelHead title={lamp.name} summary={blocked === 'stale' ? WORDS.stale : lamp.room} trailing={leave} />
        <Row title={word} trailing={<Switch on={on && blocked !== 'unreachable'} state={blocked ? 'disabled' : 'default'} />} divider={false} />
        <div style={gutter}>
          <LabeledSlider
            label={WORDS.brightness} valueText={on && blocked !== 'unreachable' ? lamp.levelText : null} value={on ? lamp.level : 0}
            dot={live ? lamp.color : null} state={live ? 'default' : 'disabled'}
          />
          {more && modes.length ? (
            <div style={{ marginTop: v('space-4'), opacity: live ? 1 : v('opacity-disabled') }}>
              <ColorPicker
                modes={modes} mode={lamp.mode} color={lamp.color} x={lamp.x} y={lamp.y} kelvin={lamp.kelvin} kelvinText={lamp.kelvinText}
                swatches={modes.indexOf('Colour') < 0 ? [] : swatches} selected={lamp.color}
              />
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  /* radiator: { name, room, target: the large figure, note, dot, off: it has an off mode, on: false =
     switched off, top: at its maximum }. */
  function RadiatorPanel({ radiator }) {
    const step = radiator.on ? 'default' : 'disabled';
    return (
      <div style={foot(radiator.off ? 'space-1' : 'space-6')}>
        <PanelHead title={radiator.name} summary={radiator.room} trailing={leave} />
        <div style={{ ...gutter, display: 'flex', alignItems: 'center', gap: v('space-2') }}>
          <Text role="display" tone={radiator.on ? 'text' : 'text-secondary'} style={{ flex: 1 }}>{radiator.target}</Text>
          <IconButton icon="minus" kind="fill" state={step} />
          <IconButton icon="plus" kind="fill" state={radiator.top ? 'disabled' : step} />
        </div>
        <div style={{ ...gutter, display: 'flex', alignItems: 'center', gap: v('space-2'), marginTop: v('space-2') }}>
          <LightDot {...radiator.dot} />
          <Text role="caption" tone="text-secondary">{radiator.note}</Text>
        </div>
        {radiator.off ? <Row title={radiator.on ? WORDS.on : WORDS.off} trailing={<Switch on={radiator.on} />} divider={false} /> : null}
      </div>
    );
  }

  /* speaker: { name, room, track: { title, artist }, playing, skip: it offers previous and next, volume,
     volumeText, group: the speakers it plays with }. */
  function SpeakerPanel({ speaker, more = true }) {
    const transport = (
      <div style={{ display: 'flex', alignItems: 'center', gap: v('space-1') }}>
        {speaker.skip ? <IconButton icon="previous" /> : null}
        <IconButton icon={speaker.playing ? 'pause' : 'play'} kind="fill" />
        {speaker.skip ? <IconButton icon="next" /> : null}
      </div>
    );
    return (
      <div style={foot(more && speaker.group ? 'space-3' : 'space-4')}>
        <PanelHead title={speaker.name} summary={speaker.room} trailing={leave} />
        <Row
          title={speaker.track.title} subtitle={speaker.track.artist} mark={<LightDot {...(speaker.playing ? { tone: 'sound' } : { off: true })} />}
          trailing={transport} divider={false}
        />
        <div style={gutter}><LabeledSlider label={WORDS.volume} valueText={speaker.volumeText} value={speaker.volume} /></div>
        {more && speaker.group ? <Row title={WORDS.group + speaker.group} subtitle={WORDS.groupHelp} divider={false} /> : null}
      </div>
    );
  }

  /* robot: { name, room, state, battery, dot, pick: it can clean single rooms, stop, dock: whether the
     button does anything in this state, choices: [{ label, options, value }] only what the integration has }. */
  function VacuumPanel({ robot, more = true }) {
    /* The buttons share the line: each grows from its own width, whether there are three or two. */
    const action = (label, works) => (
      <div style={{ flex: '1 1 auto' }}><Button kind="secondary" full state={works ? 'default' : 'disabled'}>{label}</Button></div>
    );
    return (
      <div>
        <PanelHead title={robot.name} summary={robot.room} trailing={leave} />
        <div style={{ ...gutter, paddingBottom: v('space-6') }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
            <LightDot {...robot.dot} />
            <Text role="body">{robot.state}</Text>
          </div>
          <Text role="caption" tone="text-secondary">{robot.battery}</Text>
          <div style={{ display: 'flex', gap: v('space-2'), marginTop: v('space-4') }}>
            {robot.pick ? action(WORDS.pick, true) : null}
            {action(WORDS.stop, robot.stop)}
            {action(WORDS.dock, robot.dock)}
          </div>
          {robot.pick ? null : <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-2') }}>{WORDS.noPick}</Text>}
          {(more ? robot.choices : []).map((choice) => (
            <div key={choice.label} style={{ marginTop: v('space-6') }}>
              <ControlLabel style={{ marginBottom: v('space-2') }}>{choice.label}</ControlLabel>
              <Segmented options={choice.options} value={choice.value} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  Object.assign(TH, {
    StatusBar, NavHandle, House, TopControls, CanvasText, Sheet, SidePanel, PanelHead, Mic, Scrim, AppBar, Menu, Page, HouseScreen, Now, NowHead,
    DeviceControl, DeviceList, LampTile, LightBands, LampPanel, RadiatorPanel, SpeakerPanel, VacuumPanel
  });
})();
