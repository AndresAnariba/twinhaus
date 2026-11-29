/*
 * twinhaus feature boards: ha-connection. Section "ha-connection", prefix hc.
 * Spec: 01-ha-connection-spec.md. Brief: ha-connection-brief.md.
 * Uses the shared components of window.TH; Note, Fingerprint and the page blocks below are
 * local compositions of them (spec section 8 lists what should move to the shared file).
 *
 * Boards (requirement ids)
 *   hc-setup-empty                 first start, no address yet (R-1.1, R-1.2, R-3.1)
 *   hc-setup-empty-night           the same over the night house
 *   hc-setup-empty-tablet          the same on a tablet: the form in the panel
 *   hc-setup-typing                the field in focus, the sheet on the keyboard (R-1.1)
 *   hc-setup-typing-night          the same over the night house
 *   hc-command-failed-night        a failed command over the night house (R-13.1, R-13.2)
 *   hc-setup-checking              the address is being checked (R-2)
 *   hc-setup-unreachable           can't reach (R-2.1)
 *   hc-setup-notha                 answers, not a Home Assistant (R-2.2)
 *   hc-setup-certificate           invalid certificate (R-2.4)
 *   hc-setup-selfsigned            self-signed: warning, fingerprint, trust (R-2.5, R-2.7, R-2.9)
 *   hc-setup-selfsigned-night      the same over the night house
 *   hc-setup-selfsigned-night-tablet   the same on a tablet at night
 *   hc-setup-tooold                version too old (R-2.6)
 *   hc-setup-http                  plain http accepted, not encrypted (R-4.1, R-5.1, R-7.1)
 *   hc-setup-cancelled             browser login cancelled (R-5.3)
 *   hc-setup-failed                browser login failed (R-5.4)
 *   hc-setup-switching             setup for another home, can be cancelled (R-16.4, R-16.5)
 *   hc-token-empty                 use a token instead (R-7.1, R-7.2)
 *   hc-token-rejected              token not accepted, field stays filled (R-7.3)
 *   hc-connection-connected        Settings > Connection (R-14.1, R-17.1, R-10.3)
 *   hc-connection-connected-tablet the same on a tablet: one column
 *   hc-connection-http             with the not encrypted line (R-4.3)
 *   hc-connection-limited          user is not an administrator (R-10.1, R-10.2)
 *   hc-connection-offline          not connected, banner on a page (R-14.2, R-18.2)
 *   hc-address-edit                change address (R-15.1)
 *   hc-address-checking            the new address is being checked (R-15.2, R-15.3)
 *   hc-address-unreachable         the new address fails the check (R-15.2)
 *   hc-address-different           another Home Assistant: log in (R-15.4)
 *   hc-switch-ask                  switch home: keep or delete, nothing chosen (R-16.1, R-16.5)
 *   hc-switch-delete               delete chosen (R-16.3)
 *   hc-banner-reconnecting         retrying, states greyed, controls off (R-11.1, R-11.3, R-12.1, R-12.2)
 *   hc-banner-offline-night        after about 30 s (R-11.2)
 *   hc-banner-retry                retries stopped, tap to retry (R-18.1, R-18.2)
 *   hc-banner-login-night          login can't be renewed (R-19.1, R-19.2)
 *   hc-certificate-changed         a trusted certificate changed (R-2.10)
 *   hc-command-failed              a command failed: model reverted, short message (R-13.1, R-13.2)
 */
(function () {
  const v = TH.v;
  const {
    Icon, Text, Button, IconButton, Field, Row, ActionTile, Dialog, Banner, Snackbar,
    StatusBar, NavHandle, House, TopControls, Sheet, SidePanel, PanelHead, Mic, Scrim, AppBar
  } = TH;

  /* ---- Sample data (fixtures use the same values; all invented) --------------------------- */
  const ADDRESS = {
    placeholder: 'https://home.example.com',
    https: 'https://home.example.com',
    http: 'http://home.example.com:8123',
    typo: 'https://home.exmaple.com',
    other: 'https://www.example.com',
    moved: 'https://new.example.com'
  };
  /* minVersion is a sample: the oldest accepted version is set in the plan (spec OQ-12) */
  const HA = { version: '2026.11.2', oldVersion: '2023.6.1', minVersion: '2024.8', user: 'Alex', limitedUser: 'Sam' };
  /* A pasted token is shown as round marks and its last four characters. */
  const TOKEN = { hidden: 10, tail: '4f2a' };
  /* Board frame only: the share of the phone board the system keyboard takes (spec section 9). */
  const KEYBOARD = { height: '34%', label: 'Keyboard, drawn by the system', typed: 'https://home.exa' };
  const FINGERPRINT = ['4E 9A 1C 07 B3 5D E2 68', '0F 71 C4 9B 2A D6 83 15', '7C E0 39 A8 54 1B F2 6D', '90 3E C7 12 AB 65 D8 4F'];
  const FINGERPRINT_NEW = ['B7 20 5E C9 14 8A F3 6D', '02 D1 97 4C E8 3B 60 A5', '1F 86 DA 73 0C B9 45 E2', '68 3D A1 F4 59 C0 2E 97'];

  const COPY = {
    title: 'Home Assistant',
    summary: 'Enter its address. Use one that works at home and away.',
    switching: 'Enter the address of the other home. Until it is connected, the app stays with this one.',
    login: 'Log in with Home Assistant',
    token: 'Use a token instead',
    tryAgain: 'Try again',
    trust: 'Trust this certificate',
    noTrust: 'Don\'t trust',
    fingerprint: 'SHA-256 fingerprint',
    unreachable: 'Can\'t reach this address. Check the spelling and your network connection.',
    notHa: 'This address answers, but it isn\'t a Home Assistant.',
    certificate: 'The certificate of this address isn\'t valid, so the app won\'t connect to it.',
    tooOld: 'This Home Assistant runs version ' + HA.oldVersion + '. The app needs ' + HA.minVersion + ' or newer.',
    httpTitle: 'This connection is not encrypted',
    httpBody: 'Others on the same network can read what the app sends.',
    selfTitle: 'This certificate is self-signed',
    selfBody: 'Nobody vouches for it. Compare the fingerprint with the one on your Home Assistant before you trust it.',
    tokenTitle: 'Use a token',
    tokenLabel: 'Long-lived access token',
    tokenHelp: 'Create one in Home Assistant: your profile, Security, Long-lived access tokens.',
    tokenRejected: 'Home Assistant didn\'t accept this token',
    tokenConnect: 'Connect',
    tokenBack: 'Log in with Home Assistant instead',
    changedTitle: 'The certificate has changed',
    changedBody: 'Home Assistant now shows a different self-signed certificate than the one you trusted. Compare the new fingerprint before you trust it.',
    commandFailed: 'Couldn\'t switch on Floor lamp'
  };

  /* One entry per state of the setup sheet. field: the Field state. primary, second: button states. */
  const SETUP = {
    empty: { primary: 'disabled', second: 'disabled' },
    typing: { value: KEYBOARD.typed, field: 'focus', keyboard: true },
    checking: { value: ADDRESS.https, primary: 'loading', second: 'disabled' },
    unreachable: { value: ADDRESS.typo, field: 'error', help: COPY.unreachable },
    notha: { value: ADDRESS.other, field: 'error', help: COPY.notHa },
    certificate: { value: ADDRESS.https, field: 'error', help: COPY.certificate },
    tooold: { value: ADDRESS.https, field: 'error', help: COPY.tooOld },
    http: { value: ADDRESS.http, note: { tone: 'caution', title: COPY.httpTitle, body: COPY.httpBody } },
    selfsigned: {
      value: ADDRESS.https, note: { tone: 'caution', title: COPY.selfTitle, body: COPY.selfBody, fingerprint: FINGERPRINT },
      primaryLabel: COPY.trust, secondLabel: COPY.noTrust, summary: null
    },
    cancelled: { value: ADDRESS.https, note: { title: 'Login cancelled', body: 'You closed the login page before it finished.' }, primaryLabel: COPY.tryAgain },
    failed: { value: ADDRESS.https, note: { tone: 'danger', title: 'Login failed', body: 'Home Assistant didn\'t complete the login.' }, primaryLabel: COPY.tryAgain },
    switching: { summary: COPY.switching, primary: 'disabled', second: 'disabled', back: true, live: true },
    token: {
      title: COPY.tokenTitle, summary: ADDRESS.https, label: COPY.tokenLabel, field: 'focus', help: COPY.tokenHelp,
      primary: 'disabled', primaryLabel: COPY.tokenConnect, secondLabel: COPY.tokenBack, back: true
    },
    rejected: {
      title: COPY.tokenTitle, summary: ADDRESS.https, label: COPY.tokenLabel, masked: true, field: 'error', help: COPY.tokenRejected,
      primaryLabel: COPY.tokenConnect, secondLabel: COPY.tokenBack, back: true
    }
  };

  /* Settings > Connection. rows: [title, value]. note: a line under the rows. */
  const CONNECTION = {
    connected: { status: 'Connected', address: ADDRESS.https, rows: [['Home Assistant', HA.version], ['User', HA.user]] },
    http: { status: 'Connected', address: ADDRESS.http, http: true, rows: [['Home Assistant', HA.version], ['User', HA.user]] },
    limited: {
      status: 'Connected', address: ADDRESS.https,
      rows: [['Home Assistant', HA.version], ['User', HA.limitedUser]],
      note: HA.limitedUser + ' is not an administrator in Home Assistant, so devices and rooms can\'t be renamed from the app.'
    },
    offline: { status: 'Not connected', address: ADDRESS.https, rows: [], banner: 'retry' }
  };
  const CONNECTION_ACTIONS = [
    { title: 'Change address', subtitle: 'Links, scenes and automations stay' },
    { title: 'Switch home', subtitle: 'Log out and connect a different Home Assistant' }
  ];
  const CHANGE = {
    edit: { value: ADDRESS.moved, field: 'focus' },
    checking: { value: ADDRESS.moved, primary: 'loading' },
    unreachable: { value: ADDRESS.typo, field: 'error', help: COPY.unreachable },
    different: {
      value: ADDRESS.moved, primaryLabel: COPY.login,
      note: { tone: 'caution', title: 'This is a different Home Assistant', body: 'Log in to use it. Links, scenes and automations stay.' }
    }
  };
  const SWITCH = {
    body: 'The app logs out of this Home Assistant. What should happen to its links, scenes and automations?',
    choices: [
      { id: 'keep', title: 'Keep them', subtitle: 'They come back when you connect this home again' },
      { id: 'delete', title: 'Delete them', subtitle: 'They are removed from the app for good' }
    ],
    label: { keep: 'Switch home', delete: 'Delete and switch home' }
  };
  /* The home level behind the banner: sample content, drawn by house-view. */
  const HOME = { title: 'Home', summary: '5 lights on, heating in 2 rooms', stale: 'Last known states' };
  const ACTIONS = [
    { icon: 'lamp', label: 'All lights off' },
    { icon: 'radiator', label: 'Radiators to low' },
    { icon: 'speaker', label: 'Pause speakers' },
    { icon: 'vacuum', label: 'Vacuum to dock' }
  ];

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const stack = (gap) => ({ display: 'flex', flexDirection: 'column', gap: v(gap) });
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const besidePanel = 'calc(' + v('panel-width') + ' + 2 * ' + v('space-4') + ')';

  /* ---- Local compositions ---------------------------------------------------------------- */
  /* One byte per cell, eight equal columns, so the lines can be compared column by column. */
  function Fingerprint({ rows }) {
    const bytes = rows.join(' ').split(' ');
    return (
      <div style={{ marginTop: v('space-2') }}>
        <Text role="caption" tone="text-secondary">{COPY.fingerprint}</Text>
        <div style={{ display: 'inline-grid', gridTemplateColumns: 'repeat(8, 1fr)', columnGap: v('space-2') }}>
          {bytes.map((byte, i) => <Text key={i} role="body" tone="text">{byte}</Text>)}
        </div>
      </div>
    );
  }

  function Masked() {
    const marks = [];
    for (let i = 0; i < TOKEN.hidden; i += 1) {
      marks.push(<span key={i} style={{ width: v('space-2'), height: v('space-2'), borderRadius: v('radius-full'), background: v('text') }} />);
    }
    return <span style={{ display: 'inline-flex', alignItems: 'center', gap: v('space-1'), verticalAlign: 'middle' }}>{marks}<span style={{ marginLeft: v('space-1') }}>{TOKEN.tail}</span></span>;
  }

  /* A notice inside a form or a page. tone: caution | danger, or none for a plain reason (no icon). */
  function Note({ tone, title, body, fingerprint }) {
    return (
      <div style={{ display: 'flex', gap: v('space-2'), alignItems: 'flex-start' }}>
        {tone ? <Icon name="alert" size="icon-sm" tone={tone} /> : null}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text role="label" tone={tone || 'text'}>{title}</Text>
          <Text role="caption" tone="text-secondary">{body}</Text>
          {fingerprint ? <Fingerprint rows={fingerprint} /> : null}
        </div>
      </div>
    );
  }

  /* The address (or token) field with what the check said, and one or two actions. */
  function Form({ s, label = 'Address', primaryLabel, secondLabel, pad = 'space-6' }) {
    const second = s.secondLabel || secondLabel;
    return (
      <div style={{ ...stack('space-4'), padding: '0 ' + v(pad) + ' ' + v('space-4') }}>
        <Field
          label={s.label || label} value={s.masked ? <Masked /> : s.value} placeholder={ADDRESS.placeholder} state={s.field} help={s.help}
        />
        {s.note ? <Note {...s.note} /> : null}
        <div style={stack('space-2')}>
          <Button full state={s.primary}>{s.primaryLabel || primaryLabel}</Button>
          {second ? <Button kind="quiet" full state={s.second}>{second}</Button> : null}
        </div>
      </div>
    );
  }

  function SetupContent({ s }) {
    return (
      <div>
        <PanelHead title={s.title || COPY.title} summary={'summary' in s ? s.summary : COPY.summary} />
        <Form s={s} primaryLabel={COPY.login} secondLabel={COPY.token} />
      </div>
    );
  }

  /* Phone: the form is the sheet, as tall as its content; the model takes what is left above it.
     The board measures the sheet the way the app does before it calls setPadding. */
  function SetupPhone({ s, time }) {
    const holder = React.useRef(null);
    const [sheet, setSheet] = React.useState(0);
    React.useLayoutEffect(() => {
      const node = holder.current.firstElementChild;
      const measure = () => setSheet(node.offsetHeight);
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      return () => observer.disconnect();
    }, []);
    return (
      <div style={whole}>
        <div style={{ ...whole, bottom: s.keyboard ? KEYBOARD.height : 0 }}>
          <House time={time} stale={!s.live} box={{ top: s.back ? underControls : v('board-status'), left: 0, right: 0, bottom: sheet + 'px' }} />
          <div ref={holder}><Sheet peek={false} handle={false} nav={!s.keyboard}><SetupContent s={s} /></Sheet></div>
        </div>
        <StatusBar />
        {s.back ? <TopControls left={<IconButton icon="back" kind="float" />} /> : null}
        {s.keyboard ? (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: KEYBOARD.height, background: v('track'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Text role="caption">{KEYBOARD.label}</Text>
            <NavHandle />
          </div>
        ) : null}
      </div>
    );
  }

  function SetupTablet({ s, time }) {
    return (
      <div style={whole}>
        <House time={time} stale={!s.live} box={{ top: v('board-status'), left: 0, right: besidePanel, bottom: 0 }} />
        <StatusBar />
        <SidePanel fit><SetupContent s={s} /></SidePanel>
      </div>
    );
  }

  function setup(state, title, covers, time = 'day', tablet) {
    const View = tablet ? SetupTablet : SetupPhone;
    return {
      title: title, covers: covers, size: tablet ? TH.SIZE.tablet : TH.SIZE.phone, bg: 'canvas', house: time,
      render: () => <View s={SETUP[state]} time={time} />
    };
  }

  /* ---- Pages in Settings ------------------------------------------------------------------- */
  function Page({ title, banner, tablet, children }) {
    return (
      <div style={whole}>
        <StatusBar over="page" />
        <div style={{ maxWidth: v('content-max'), margin: '0 auto' }}>
          <AppBar title={title} trailing={banner ? <Banner kind={banner} /> : null} />
          {children}
        </div>
        {tablet ? null : <NavHandle />}
      </div>
    );
  }

  function page(title, covers, render, tablet) {
    return { title: title, covers: covers, size: tablet ? TH.SIZE.tablet : TH.SIZE.phone, render: render };
  }

  function ConnectionPage({ state, tablet }) {
    const c = CONNECTION[state];
    return (
      <Page title="Connection" banner={c.banner} tablet={tablet}>
        <div style={{ ...stack('space-1'), padding: '0 ' + v('space-6') + ' ' + v('space-4') }}>
          <Text role="body">{c.status}</Text>
          <Text role="caption" tone="text-secondary" style={{ overflowWrap: 'anywhere' }}>{c.address}</Text>
          {c.http ? <div style={{ marginTop: v('space-3') }}><Note tone="caution" title={COPY.httpTitle} body={COPY.httpBody} /></div> : null}
        </div>
        {c.rows.map(([title, value], i) => (
          <Row key={title} title={title} value={value} divider={i < c.rows.length - 1} />
        ))}
        {c.note ? <Text role="caption" tone="text-secondary" style={{ padding: '0 ' + v('space-6') }}>{c.note}</Text> : null}
        <div style={{ marginTop: c.rows.length ? v('space-6') : 0 }}>
          {CONNECTION_ACTIONS.map((action, i) => (
            <Row key={action.title} title={action.title} subtitle={action.subtitle} trailing="chevron" divider={i < CONNECTION_ACTIONS.length - 1} />
          ))}
        </div>
      </Page>
    );
  }

  function AddressPage({ state }) {
    return (
      <Page title="Change address">
        <Form s={CHANGE[state]} primaryLabel="Change address" />
      </Page>
    );
  }

  function SwitchPage({ chosen }) {
    return (
      <Page title="Switch home">
        <Text role="body" tone="text-secondary" style={{ padding: '0 ' + v('space-6') + ' ' + v('space-4') }}>{SWITCH.body}</Text>
        {SWITCH.choices.map((choice, i) => (
          <Row
            key={choice.id} title={choice.title} subtitle={choice.subtitle} divider={i < SWITCH.choices.length - 1}
            trailing={choice.id === chosen ? 'check' : 'choice'}
          />
        ))}
        <div style={{ padding: v('space-6') }}>
          <Button full kind={chosen === 'delete' ? 'danger' : 'primary'} state={chosen ? 'default' : 'disabled'}>
            {SWITCH.label[chosen || 'keep']}
          </Button>
        </div>
      </Page>
    );
  }

  /* ---- The home level while the connection is down ------------------------------------------ */
  function Home({ time, banner, stale, mic = true, children }) {
    return (
      <div style={whole}>
        <House time={time} stale={stale} box={{ top: underControls, left: 0, right: 0, bottom: v('sheet-peek') }} />
        <StatusBar />
        <TopControls
          left={<IconButton icon="menu" kind="float" />}
          banner={banner ? <Banner kind={banner} over="canvas" /> : null}
        />
        {mic ? (
          <div style={{ position: 'absolute', right: v('space-4'), bottom: 'calc(' + v('sheet-peek') + ' + ' + v('space-4') + ')' }}>
            <Mic state={stale ? 'disabled' : 'idle'} />
          </div>
        ) : null}
        <Sheet>
          <PanelHead title={HOME.title} summary={stale ? HOME.stale : HOME.summary} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
            {ACTIONS.map((action) => <ActionTile key={action.label} icon={action.icon} label={action.label} state={stale ? 'disabled' : 'default'} />)}
          </div>
        </Sheet>
        {children}
      </div>
    );
  }

  function home(title, covers, time, render) {
    return { title: title, covers: covers, size: TH.SIZE.phone, bg: 'canvas', house: time, render: render };
  }

  /* ---- Boards: setup --------------------------------------------------------------------------- */
  TH.board('ha-connection', 'hc-setup-empty', setup('empty', 'Setup: address, empty', 'R-1.1, R-1.2, R-3.1'));
  TH.board('ha-connection', 'hc-setup-empty-night', setup('empty', 'Setup: address, empty, night', 'R-1.1, R-1.2, R-3.1', 'night'));
  TH.board('ha-connection', 'hc-setup-empty-tablet', setup('empty', 'Setup: address, empty, tablet', 'R-1.1, R-1.2, R-3.1', 'day', true));
  TH.board('ha-connection', 'hc-setup-typing', setup('typing', 'Setup: typing, keyboard open', 'R-1.1'));
  TH.board('ha-connection', 'hc-setup-typing-night', setup('typing', 'Setup: typing, keyboard open, night', 'R-1.1', 'night'));
  TH.board('ha-connection', 'hc-setup-checking', setup('checking', 'Setup: checking the address', 'R-2'));
  TH.board('ha-connection', 'hc-setup-unreachable', setup('unreachable', 'Setup: can\'t reach', 'R-2.1'));
  TH.board('ha-connection', 'hc-setup-notha', setup('notha', 'Setup: not a Home Assistant', 'R-2.2'));
  TH.board('ha-connection', 'hc-setup-certificate', setup('certificate', 'Setup: invalid certificate', 'R-2.4'));
  TH.board('ha-connection', 'hc-setup-selfsigned', setup('selfsigned', 'Setup: self-signed certificate', 'R-2.5, R-2.7, R-2.9'));
  TH.board('ha-connection', 'hc-setup-selfsigned-night', setup('selfsigned', 'Setup: self-signed certificate, night', 'R-2.5, R-2.7, R-2.9', 'night'));
  TH.board('ha-connection', 'hc-setup-selfsigned-night-tablet', setup('selfsigned', 'Setup: self-signed certificate, tablet, night', 'R-2.5, R-2.7, R-2.9', 'night', true));
  TH.board('ha-connection', 'hc-setup-tooold', setup('tooold', 'Setup: version too old', 'R-2.6'));
  TH.board('ha-connection', 'hc-setup-http', setup('http', 'Setup: plain http', 'R-4.1, R-5.1, R-7.1'));
  TH.board('ha-connection', 'hc-setup-cancelled', setup('cancelled', 'Setup: login cancelled', 'R-5.3'));
  TH.board('ha-connection', 'hc-setup-failed', setup('failed', 'Setup: login failed', 'R-5.4'));
  TH.board('ha-connection', 'hc-setup-switching', setup('switching', 'Setup for another home', 'R-16.4, R-16.5'));
  TH.board('ha-connection', 'hc-token-empty', setup('token', 'Setup: use a token', 'R-7.1, R-7.2'));
  TH.board('ha-connection', 'hc-token-rejected', setup('rejected', 'Setup: token not accepted', 'R-7.3'));

  /* ---- Boards: Settings > Connection ------------------------------------------------------------ */
  TH.board('ha-connection', 'hc-connection-connected', page('Connection: connected', 'R-14.1, R-17.1, R-10.3', () => <ConnectionPage state="connected" />));
  TH.board('ha-connection', 'hc-connection-connected-tablet', page('Connection: connected, tablet', 'R-14.1, R-17.1', () => <ConnectionPage state="connected" tablet />, true));
  TH.board('ha-connection', 'hc-connection-http', page('Connection: not encrypted', 'R-4.3', () => <ConnectionPage state="http" />));
  TH.board('ha-connection', 'hc-connection-limited', page('Connection: not an administrator', 'R-10.1, R-10.2', () => <ConnectionPage state="limited" />));
  TH.board('ha-connection', 'hc-connection-offline', page('Connection: not connected', 'R-14.2, R-18.2', () => <ConnectionPage state="offline" />));
  TH.board('ha-connection', 'hc-address-edit', page('Change address', 'R-15.1', () => <AddressPage state="edit" />));
  TH.board('ha-connection', 'hc-address-checking', page('Change address: checking', 'R-15.2, R-15.3', () => <AddressPage state="checking" />));
  TH.board('ha-connection', 'hc-address-unreachable', page('Change address: can\'t reach', 'R-15.2', () => <AddressPage state="unreachable" />));
  TH.board('ha-connection', 'hc-address-different', page('Change address: a different Home Assistant', 'R-15.4', () => <AddressPage state="different" />));
  TH.board('ha-connection', 'hc-switch-ask', page('Switch home: keep or delete', 'R-16.1, R-16.5', () => <SwitchPage />));
  TH.board('ha-connection', 'hc-switch-delete', page('Switch home: delete chosen', 'R-16.3', () => <SwitchPage chosen="delete" />));

  /* ---- Boards: the connection is down ---------------------------------------------------------- */
  TH.board('ha-connection', 'hc-banner-reconnecting', home('Reconnecting', 'R-11.1, R-11.3, R-12.1, R-12.2', 'day', () => <Home time="day" stale banner="reconnecting" />));
  TH.board('ha-connection', 'hc-banner-offline-night', home('Not connected, night', 'R-11.2', 'night', () => <Home time="night" stale banner="offline" />));
  TH.board('ha-connection', 'hc-banner-retry', home('Retries stopped', 'R-18.1, R-18.2', 'day', () => <Home time="day" stale banner="retry" />));
  TH.board('ha-connection', 'hc-banner-login-night', home('Please log in again, night', 'R-19.1, R-19.2', 'night', () => <Home time="night" stale banner="login" />));
  TH.board('ha-connection', 'hc-certificate-changed', home('A trusted certificate changed', 'R-2.10', 'day', () => (
    <Home time="day" stale mic={false}>
      <Scrim />
      <div style={{ ...whole, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Dialog
          title={COPY.changedTitle} confirm="Trust it" cancel={COPY.noTrust}
          body={<span>{COPY.changedBody}<Fingerprint rows={FINGERPRINT_NEW} /></span>}
        />
      </div>
    </Home>
  )));
  function Failed({ time }) {
    return (
      <Home time={time}>
        <div style={{
          position: 'absolute', left: v('space-4'), right: 'calc(' + v('space-4') + ' + ' + v('size-mic') + ' + ' + v('space-2') + ')',
          bottom: 'calc(' + v('sheet-peek') + ' + ' + v('space-4') + ' + ' + v('space-2') + ')'
        }}>
          <Snackbar text={COPY.commandFailed} over="canvas" />
        </div>
      </Home>
    );
  }
  TH.board('ha-connection', 'hc-command-failed', home('A command failed', 'R-13.1, R-13.2', 'day', () => <Failed time="day" />));
  TH.board('ha-connection', 'hc-command-failed-night', home('A command failed, night', 'R-13.1, R-13.2', 'night', () => <Failed time="night" />));
})();
