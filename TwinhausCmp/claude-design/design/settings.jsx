/*
 * twinhaus feature boards: settings. Section "settings", prefix set.
 * Spec: 03-settings-spec.md. Brief: settings-brief.md.
 * Uses the shared components of window.TH. Page, Over, Masked and Notice below are local
 * compositions of them (spec section 9 lists what should move to the shared file).
 * The connection entry (hc-connection-*) and "Devices and model" are drawn by their features.
 *
 * Boards (requirement ids)
 *   set-list-content           Settings: the entries (R-1.1, R-4.1, R-5.1)
 *   set-list-offline           the same while Home Assistant is not connected (R-20.1 to R-20.3)
 *   set-list-content-tablet    the same on a tablet: one column
 *   set-mode-content           light and dark mode: System, Light, Dark (R-2.1 to R-2.6)
 *   set-units-content          temperature, wind speed, time format (R-12 to R-14)
 *   set-assistant-nokey        assistant off at first, Firebase built in, no Claude key (R-6.1, R-6.4, R-7.1)
 *   set-assistant-checking     the pasted key is being checked (R-8.3)
 *   set-assistant-rejected     "Anthropic didn't accept this key", field stays filled (R-8.4)
 *   set-assistant-unreachable  "Couldn't check the key, no connection", not saved (R-8.5)
 *   set-assistant-stored       key stored and masked, one provider, no default choice (R-8.1, R-9.1, R-9.2, R-6.5, R-11.4)
 *   set-assistant-replace      a new key is being pasted, the old one stays until then (R-10.1)
 *   set-assistant-nofirebase   a build without Firebase: greyed, "Not included in this build" (R-7.3)
 *   set-assistant-both         both providers set up: default provider (R-11.1, R-11.3, R-7.2)
 *   set-assistant-remove       remove the key: asks first (R-10.2 to R-10.4)
 *   set-about-content          version, build, licences, repository, report a problem (R-15.1, R-15.3, R-15.4)
 *   set-licences-content       the open-source licences (R-15.2)
 *   set-privacy-content        what leaves the phone, assistant on; the two deletes (R-16.1 to R-16.3)
 *   set-privacy-off            the same while the assistant is off (R-16.4)
 *   set-privacy-conversations  "Delete all conversations?" (R-17.1 to R-17.3)
 *   set-privacy-deleteall      delete all app data: confirmation (R-18.1 to R-18.3)
 *   set-privacy-automations    remove the automations in Home Assistant too? (R-19.1 to R-19.3)
 *   set-privacy-notremoved     deleted on the phone; the automations couldn't be removed (R-19.4, R-19.5, R-18.4)
 */
(function () {
  const v = TH.v;
  const { Icon, Text, Button, Switch, Segmented, Field, Row, SectionTitle, Dialog, Banner, StatusBar, NavHandle, Scrim, AppBar } = TH;

  /* ---- Sample data (fixtures use the same values; all invented) --------------------------- */
  const APP = { version: '0.1.0', build: '12' };
  const KEY = { hidden: 4, tail: 'Qx7d' };   /* the stored key: four marks and its last four characters */

  /* The entries of Settings, in groups: the home, the app, about the app. value: shown before the chevron. */
  const ENTRIES = {
    content: [
      [{ title: 'Connection', value: 'Connected' }, { title: 'Devices and model' }],
      [{ title: 'Light and dark mode', value: 'System' }, { title: 'Units', value: '°C, km/h, 24-hour' }, { title: 'Assistant', value: 'Off' }],
      [{ title: 'Privacy' }, { title: 'About' }]
    ],
    offline: [
      [{ title: 'Connection' }, { title: 'Devices and model' }],   /* the banner says it; the row does not repeat it */
      [{ title: 'Light and dark mode', value: 'System' }, { title: 'Units', value: '°C, km/h, 24-hour' }, { title: 'Assistant', value: 'Off' }],
      [{ title: 'Privacy' }, { title: 'About' }]
    ]
  };

  const MODE = {
    chosen: 'system',
    choices: [
      { id: 'system', title: 'System', subtitle: 'Follows the phone' },
      { id: 'light', title: 'Light' },
      { id: 'dark', title: 'Dark' }
    ],
    note: 'The house keeps its own day and night, whatever you choose here.'
  };

  const UNITS = {
    groups: [
      { label: 'Temperature', options: ['°C', '°F'], value: '°C' },
      { label: 'Wind speed', options: ['km/h', 'm/s', 'mph'], value: 'km/h' },
      { label: 'Time format', options: ['24-hour', '12-hour'], value: '24-hour' }
    ],
    note: 'Each one follows your phone\'s region until you change it.'
  };

  const COPY = {
    use: 'Use the assistant',
    firebase: 'Firebase',
    firebaseIn: 'Built into this app',
    firebaseOut: 'Not included in this build',
    claude: 'Claude API',
    claudeOwn: 'Your own key',
    keyLabel: 'Claude API key',
    keyNew: 'New Claude API key',
    keyPlaceholder: 'Paste your key',
    keyHelp: 'Your own key from Anthropic. It is checked, then kept in this phone\'s keystore.',
    keyRejected: 'Anthropic didn\'t accept this key',
    keyUnreachable: 'Couldn\'t check the key, no connection',
    keyUnreachableBody: 'The key isn\'t saved. Try again when the phone is online.',
    save: 'Save key',
    defaultTitle: 'Default provider',
    defaultNote: 'Firebase handles live voice.'
  };

  /* One entry per state of Settings > Assistant.
     on: the switch. firebase: the build contains a Firebase project. key: empty | checking | rejected |
     unreachable | stored | replace. uses: the line under the switch while it is on. */
  const ASSISTANT = {
    nokey: { on: false, firebase: true, key: 'empty' },
    checking: { on: true, firebase: true, key: 'checking', uses: 'Uses Firebase' },
    rejected: { on: true, firebase: true, key: 'rejected', uses: 'Uses Firebase' },
    unreachable: { on: true, firebase: true, key: 'unreachable', uses: 'Uses Firebase' },
    stored: { on: true, firebase: false, key: 'stored', uses: 'Uses the Claude API' },
    replace: { on: true, firebase: false, key: 'replace', uses: 'Uses the Claude API' },
    nofirebase: { on: false, firebase: false, key: 'empty' },
    both: { on: true, firebase: true, key: 'stored', uses: 'Uses Firebase and the Claude API', choice: 'Firebase' }
  };
  const KEY_FIELD = {
    empty: { primary: 'disabled' },
    checking: { filled: true, primary: 'loading' },
    rejected: { filled: true, field: 'error', help: COPY.keyRejected },
    unreachable: { filled: true, notice: true },
    replace: { label: COPY.keyNew, field: 'focus', primary: 'disabled', cancel: true }
  };
  const REMOVE_KEY = {
    title: 'Remove the Claude key?',
    body: 'The key is deleted from this phone. The assistant then uses Firebase only.',
    confirm: 'Remove'
  };

  const ABOUT = {
    facts: [['Version', APP.version], ['Build', APP.build]],
    links: [
      { title: 'Open-source licences', trailing: 'chevron' },
      { title: 'Source code', subtitle: 'The repository on GitHub' },
      { title: 'Report a problem', subtitle: 'The issues on GitHub' }
    ],
    note: 'The last two open in the phone\'s browser.'
  };
  /* A sample of the list: the plan generates the real one from the build. */
  const LICENCES = [
    ['Compose Multiplatform', 'Apache License 2.0'],
    ['Jost', 'SIL Open Font License 1.1'],
    ['Kotlin', 'Apache License 2.0'],
    ['three.js', 'MIT License']
  ];

  /* The provider sentences are samples: the assistant feature decides what is sent (spec 10.4). */
  const PRIVACY = {
    home: {
      title: 'To your Home Assistant',
      body: 'The commands for your devices and the automations you make here. The app reads the state of your devices from it.'
    },
    provider: {
      title: 'To the assistant\'s provider',
      on: 'What you say or type to the assistant, with the rooms and devices it needs for an answer, goes to Firebase.',
      off: 'The assistant is off, so nothing goes to a provider.'
    },
    rest: {
      title: 'Nothing else leaves the phone',
      body: 'Scenes, links, conversations and settings are kept on this phone.'
    },
    actions: [
      { title: 'Delete conversations', subtitle: 'What you and the assistant said, kept on this phone' },
      { title: 'Delete all app data', subtitle: 'The app starts again with the setup', tone: 'danger' }
    ]
  };
  const ASK = {
    conversations: { title: 'Delete all conversations?', confirm: 'Delete', cancel: 'Cancel' },
    deleteall: {
      title: 'Delete all app data?',
      body: 'Links, scenes, automations, conversations, settings, the connection, its login and the Claude key are deleted from this phone. The app starts again with the setup.',
      confirm: 'Delete everything', cancel: 'Cancel'
    },
    automations: {
      title: 'Remove the automations in Home Assistant too?',
      body: '3 automations from this app run in Home Assistant. If you keep them, they go on running there.',
      confirm: 'Remove', cancel: 'Keep'
    }
  };
  const NOT_REMOVED = {
    title: 'App data deleted',
    body: 'Home Assistant couldn\'t be reached, so the automations there couldn\'t be removed. They go on running until you delete them in Home Assistant.',
    action: 'Start setup'
  };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const gutter = '0 ' + v('space-6');
  const stack = (gap) => ({ display: 'flex', flexDirection: 'column', gap: v(gap) });

  /* ---- Local compositions ---------------------------------------------------------------- */
  /* A page in Settings. over: a dialog above it. */
  function Page({ title, banner, tablet, back = true, over, children }) {
    return (
      <div style={whole}>
        <StatusBar over="page" />
        <div style={{ maxWidth: v('content-max'), margin: '0 auto' }}>
          <AppBar title={title} back={back} trailing={banner ? <Banner kind={banner} /> : null} />
          {children}
        </div>
        {tablet ? null : <NavHandle />}
        {over ? <Over>{over}</Over> : null}
      </div>
    );
  }

  function Over({ children }) {
    return (
      <div style={whole}>
        <Scrim />
        <div style={{ ...whole, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
      </div>
    );
  }

  /* The key, never in full: round marks, then its last four characters (R-9). */
  function Masked() {
    const marks = [];
    for (let i = 0; i < KEY.hidden; i += 1) {
      marks.push(<span key={i} style={{ width: v('space-2'), height: v('space-2'), borderRadius: v('radius-full'), background: 'currentColor' }} />);
    }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: v('space-1'), verticalAlign: 'middle' }}>
        {marks}<span style={{ marginLeft: v('space-1') }}>{KEY.tail}</span>
      </span>
    );
  }

  /* What a check said when it is not the field's fault. */
  function Notice({ title, body }) {
    return (
      <div style={{ display: 'flex', gap: v('space-2'), alignItems: 'flex-start' }}>
        <Icon name="offline" size="icon-sm" tone="caution" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text role="label" tone="caution">{title}</Text>
          <Text role="caption" tone="text-secondary">{body}</Text>
        </div>
      </div>
    );
  }

  function Rows({ rows, render }) {
    return rows.map((row, i) => render(row, i < rows.length - 1));
  }

  function page(title, covers, render, tablet) {
    return { title: title, covers: covers, size: tablet ? TH.SIZE.tablet : TH.SIZE.phone, render: render };
  }

  /* ---- Settings ---------------------------------------------------------------------------- */
  function ListPage({ state, tablet }) {
    return (
      <Page title="Settings" tablet={tablet} banner={state === 'offline' ? 'offline' : null}>
        <div style={stack('space-6')}>
          {ENTRIES[state].map((group) => (
            <div key={group[0].title}>
              <Rows rows={group} render={(entry, divider) => (
                <Row key={entry.title} title={entry.title} value={entry.value} trailing="chevron" divider={divider} />
              )} />
            </div>
          ))}
        </div>
      </Page>
    );
  }

  function ModePage() {
    return (
      <Page title="Light and dark mode">
        <Rows rows={MODE.choices} render={(choice, divider) => (
          <Row
            key={choice.id} title={choice.title} subtitle={choice.subtitle} divider={divider}
            trailing={choice.id === MODE.chosen ? 'check' : 'choice'}
          />
        )} />
        <Text role="caption" tone="text-secondary" style={{ padding: v('space-4') + ' ' + v('space-6') }}>{MODE.note}</Text>
      </Page>
    );
  }

  function UnitsPage() {
    return (
      <Page title="Units">
        <div style={{ ...stack('space-6'), padding: gutter }}>
          {UNITS.groups.map((group) => (
            <div key={group.label} style={stack('space-2')}>
              <Text role="label">{group.label}</Text>
              <Segmented options={group.options} value={group.value} />
            </div>
          ))}
          <Text role="caption" tone="text-secondary">{UNITS.note}</Text>
        </div>
      </Page>
    );
  }

  /* ---- Assistant ---------------------------------------------------------------------------- */
  function KeyField({ state }) {
    const k = KEY_FIELD[state];
    return (
      <div style={{ ...stack('space-4'), padding: v('space-4') + ' ' + v('space-6') + ' 0' }}>
        <Field
          label={k.label || COPY.keyLabel} placeholder={COPY.keyPlaceholder} state={k.field}
          value={k.filled ? <Masked /> : null} help={k.help || (k.filled || k.cancel ? null : COPY.keyHelp)}
        />
        {k.notice ? <Notice title={COPY.keyUnreachable} body={COPY.keyUnreachableBody} /> : null}
        <div style={stack('space-2')}>
          <Button full state={k.primary}>{COPY.save}</Button>
          {k.cancel ? <Button kind="quiet" full>Cancel</Button> : null}
        </div>
      </div>
    );
  }

  function StoredKey({ replacing }) {
    return (
      <div>
        <Row title={COPY.claude} subtitle={COPY.claudeOwn} divider={false} trailing={<Text role="body" tone="text-secondary"><Masked /></Text>} />
        {replacing ? null : (
          <div style={{ display: 'flex', gap: v('space-2'), padding: gutter }}>
            <Button kind="secondary" size="control-sm">Replace</Button>
            <Button kind="quiet" size="control-sm">Remove</Button>
          </div>
        )}
      </div>
    );
  }

  function AssistantPage({ state, over }) {
    const a = ASSISTANT[state];
    const stored = a.key === 'stored' || a.key === 'replace';
    return (
      <Page title="Assistant" over={over}>
        <Row title={COPY.use} subtitle={a.on ? a.uses : null} trailing={<Switch on={a.on} />} divider={false} />
        <SectionTitle>Providers</SectionTitle>
        <Row
          title={COPY.firebase} subtitle={a.firebase ? COPY.firebaseIn : COPY.firebaseOut}
          tone={a.firebase ? 'text' : 'text-tertiary'}
        />
        {stored ? <StoredKey replacing={a.key === 'replace'} /> : null}
        {a.key === 'stored' ? null : <KeyField state={a.key} />}
        {a.choice ? (
          <div>
            <SectionTitle>{COPY.defaultTitle}</SectionTitle>
            <div style={{ ...stack('space-2'), padding: gutter }}>
              <Segmented options={[COPY.firebase, COPY.claude]} value={a.choice} />
              <Text role="caption" tone="text-secondary">{COPY.defaultNote}</Text>
            </div>
          </div>
        ) : null}
      </Page>
    );
  }

  /* ---- About ---------------------------------------------------------------------------------- */
  function AboutPage() {
    return (
      <Page title="About">
        <div style={stack('space-6')}>
          <div>
            <Rows rows={ABOUT.facts} render={([title, value], divider) => <Row key={title} title={title} value={value} divider={divider} />} />
          </div>
          <div>
            <Rows rows={ABOUT.links} render={(link, divider) => (
              <Row key={link.title} title={link.title} subtitle={link.subtitle} trailing={link.trailing} divider={divider} />
            )} />
            <Text role="caption" tone="text-secondary" style={{ padding: v('space-4') + ' ' + v('space-6') }}>{ABOUT.note}</Text>
          </div>
        </div>
      </Page>
    );
  }

  function LicencesPage() {
    return (
      <Page title="Open-source licences">
        <Rows rows={LICENCES} render={([name, licence], divider) => (
          <Row key={name} title={name} subtitle={licence} trailing="chevron" divider={divider} />
        )} />
      </Page>
    );
  }

  /* ---- Privacy -------------------------------------------------------------------------------- */
  function Said({ title, body }) {
    return (
      <div style={stack('space-1')}>
        <Text role="label">{title}</Text>
        <Text role="body" tone="text-secondary">{body}</Text>
      </div>
    );
  }

  function PrivacyPage({ assistant = 'on', ask }) {
    const q = ask ? ASK[ask] : null;
    return (
      <Page title="Privacy" over={q ? <Dialog title={q.title} body={q.body} confirm={q.confirm} cancel={q.cancel} danger /> : null}>
        <div style={{ ...stack('space-4'), padding: '0 ' + v('space-6') + ' ' + v('space-6') }}>
          <Said title={PRIVACY.home.title} body={PRIVACY.home.body} />
          <Said title={PRIVACY.provider.title} body={PRIVACY.provider[assistant]} />
          <Said title={PRIVACY.rest.title} body={PRIVACY.rest.body} />
        </div>
        <Rows rows={PRIVACY.actions} render={(action, divider) => (
          <Row key={action.title} title={action.title} subtitle={action.subtitle} tone={action.tone} divider={divider} />
        )} />
      </Page>
    );
  }

  function NotRemovedPage() {
    return (
      <Page title={NOT_REMOVED.title} back={false}>
        <div style={{ ...stack('space-6'), padding: gutter }}>
          <Text role="body" tone="text-secondary">{NOT_REMOVED.body}</Text>
          <Button full>{NOT_REMOVED.action}</Button>
        </div>
      </Page>
    );
  }

  /* ---- Boards: Settings, mode, units ------------------------------------------------------------- */
  TH.board('settings', 'set-list-content', page('Settings', 'R-1.1, R-4.1, R-5.1', () => <ListPage state="content" />));
  TH.board('settings', 'set-list-offline', page('Settings: not connected', 'R-20.1, R-20.2, R-20.3', () => <ListPage state="offline" />));
  TH.board('settings', 'set-list-content-tablet', page('Settings, tablet', 'R-1.1', () => <ListPage state="content" tablet />, true));
  TH.board('settings', 'set-mode-content', page('Light and dark mode', 'R-2.1, R-2.2, R-2.3, R-2.5, R-2.6', () => <ModePage />));
  TH.board('settings', 'set-units-content', page('Units', 'R-12, R-13, R-14', () => <UnitsPage />));

  /* ---- Boards: Assistant --------------------------------------------------------------------------- */
  TH.board('settings', 'set-assistant-nokey', page('Assistant: off, no Claude key', 'R-6.1, R-6.4, R-7.1', () => <AssistantPage state="nokey" />));
  TH.board('settings', 'set-assistant-checking', page('Assistant: checking the key', 'R-8.3', () => <AssistantPage state="checking" />));
  TH.board('settings', 'set-assistant-rejected', page('Assistant: key not accepted', 'R-8.4', () => <AssistantPage state="rejected" />));
  TH.board('settings', 'set-assistant-unreachable', page('Assistant: couldn\'t check the key', 'R-8.5', () => <AssistantPage state="unreachable" />));
  TH.board('settings', 'set-assistant-stored', page('Assistant: key stored', 'R-8.1, R-9.1, R-9.2, R-6.5, R-11.4', () => <AssistantPage state="stored" />));
  TH.board('settings', 'set-assistant-replace', page('Assistant: replace the key', 'R-10.1', () => <AssistantPage state="replace" />));
  TH.board('settings', 'set-assistant-nofirebase', page('Assistant: build without Firebase', 'R-7.3', () => <AssistantPage state="nofirebase" />));
  TH.board('settings', 'set-assistant-both', page('Assistant: both providers', 'R-11.1, R-11.3, R-7.2', () => <AssistantPage state="both" />));
  TH.board('settings', 'set-assistant-remove', page('Assistant: remove the key?', 'R-10.2, R-10.3, R-10.4', () => (
    <AssistantPage state="both" over={<Dialog title={REMOVE_KEY.title} body={REMOVE_KEY.body} confirm={REMOVE_KEY.confirm} danger />} />
  )));

  /* ---- Boards: About, Privacy ---------------------------------------------------------------------- */
  TH.board('settings', 'set-about-content', page('About', 'R-15.1, R-15.3, R-15.4', () => <AboutPage />));
  TH.board('settings', 'set-licences-content', page('Open-source licences', 'R-15.2', () => <LicencesPage />));
  TH.board('settings', 'set-privacy-content', page('Privacy: assistant on', 'R-16.1, R-16.2, R-16.3', () => <PrivacyPage />));
  TH.board('settings', 'set-privacy-off', page('Privacy: assistant off', 'R-16.4', () => <PrivacyPage assistant="off" />));
  TH.board('settings', 'set-privacy-conversations', page('Privacy: delete all conversations?', 'R-17.1, R-17.2, R-17.3', () => <PrivacyPage ask="conversations" />));
  TH.board('settings', 'set-privacy-deleteall', page('Privacy: delete all app data?', 'R-18.1, R-18.2, R-18.3', () => <PrivacyPage ask="deleteall" />));
  TH.board('settings', 'set-privacy-automations', page('Privacy: remove the automations in Home Assistant too?', 'R-19.1, R-19.2, R-19.3', () => <PrivacyPage ask="automations" />));
  TH.board('settings', 'set-privacy-notremoved', page('App data deleted, automations not removed', 'R-19.4, R-19.5, R-18.4', () => <NotRemovedPage />));
})();
