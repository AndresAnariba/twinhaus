/*
 * twinhaus feature boards: assistant. Section "assistant", prefix as.
 * Spec: 16-assistant-spec.md. Brief: assistant-brief.md.
 * Uses the shared components of window.TH (Page, HouseScreen, Mic, Row, Field, Note, StateBlock, Snackbar,
 * PanelHead, DeviceList, LampPanel, ActionTile, LightDot, TH.light). Local compositions (spec section 9):
 * Swatch, Said, Deeds, Talk, Bar, Chat, LiveCard. The panels under the house are sample content: house-view,
 * device-control and quick-actions draw their own boards.
 *
 * Boards (requirement ids)
 *   as-chat-empty            a new conversation: what to ask, the two voice buttons (R-1, R-4, R-8.1, R-24.2)
 *   as-chat-typing           text written: "Send" takes the place of the two voice buttons (R-1.1, R-8.2)
 *   as-chat-waiting          the message is sent, the answer is on its way (R-1.1)
 *   as-chat-content          answers, each action listed with "Undo" (R-1.2, R-2.1 to R-2.3, R-12.1, R-13.4, R-22.1, R-22.4)
 *   as-chat-undone           one action undone, the others can still be (R-12.2, R-12.3, R-12.5, R-12.7)
 *   as-chat-scrolled         a long conversation at its end: two actions of one answer (R-12.1, R-12.7, R-24.1)
 *   as-chat-asks             asks which room; only the home and the app (R-7.3, R-22.3, R-23.1)
 *   as-chat-confirm          before a hard-to-undo action: what it is about to do, waits for OK (R-11.1 to R-11.4, R-11.7, R-11.8)
 *   as-chat-confirmed        one declined, one given OK and listed with "Undo" (R-11.5, R-11.6, R-12.4, R-12.6)
 *   as-chat-recording        record then answer: recording (R-8.1, R-9.1)
 *   as-chat-recorded         the transcript and the written answer (R-9.1 to R-9.3)
 *   as-chat-live             live mode in the chat: both sides as text, "End" (R-6.2 to R-6.4, R-8.3, R-10.3, R-18)
 *   as-chat-spoken           a conversation held with the microphone button, in Chat (R-15.2)
 *   as-chat-unreachable      "Couldn't reach the assistant", the message stays (R-20.1 to R-20.3)
 *   as-chat-permission       the microphone is not allowed: why, the phone's settings, typing works (R-21.1, R-21.2)
 *   as-chat-unheard          "Didn't catch that" (R-21.3)
 *   as-chat-offline          Home Assistant not connected: it answers, changes nothing (R-19.1)
 *   as-chat-failed           a command failed (R-14.3)
 *   as-chat-off              "The assistant is off" (R-3.1, R-16.1, R-16.2)
 *   as-chat-noprovider       "Set up a provider in Settings" (R-17.2)
 *   as-list-content          Conversations, "New conversation" (R-15.1, R-24.1 to R-24.3)
 *   as-chat-content-tablet   tablet: the conversation in one column
 *   as-list-content-tablet   tablet: Conversations
 *   as-mic-hidden-night      assistant off or no provider: no microphone button (R-3.2, R-17.1)
 *   as-mic-listening         home level, live mode started (R-5.1, R-6.1, R-7.4)
 *   as-mic-listening-night   room level (R-5.2, R-7.1)
 *   as-mic-heard-night       the user's words as text, the answer on its way (R-6.3, R-10.1)
 *   as-mic-answer-night      the view moved to the lamp: answer, action, "Undo" (R-5.3, R-6.2, R-7.2, R-10.2, R-12.1, R-13.1, R-14.1, R-14.2)
 *   as-mic-several           several rooms changed: home level (R-2.1, R-13.3)
 *   as-mic-scene-night       a scene made for the room looked at (R-2.3, R-22.2, R-22.4)
 *   as-mic-confirm-night     asks first, over the house (R-11.2, R-11.5, R-11.6)
 *   as-mic-unheard           "Didn't catch that" (R-21.3)
 *   as-mic-permission        the microphone is not allowed (R-21.1)
 *   as-mic-unreachable       "Couldn't reach the assistant" (R-20.1, R-20.2)
 *   as-mic-offline-night     Home Assistant not connected (R-19.1)
 *   as-mic-failed-night      a command failed: the model is back (R-14.3)
 *   as-mic-listening-night-tablet  tablet, room level (R-5.2, R-7.1)
 *   as-mic-answer-night-tablet     tablet, device level (R-12.1, R-13.1)
 */
(function () {
  const v = TH.v;
  const {
    Icon, Text, Spinner, Button, IconButton, Field, Row, LightDot, ActionTile, StateBlock, Note, Snackbar, Mic, PanelHead, Page,
    HouseScreen, DeviceList, LampPanel
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------------- */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B', violet: '#B79CFF' };
  const PROVIDER = 'Firebase';   /* the provider in use (settings R-11) */
  /* The lights of a scene's lamps, in the order of the lamps. */
  const SCENE = { sunset: [LIGHT.amber, LIGHT.warm, LIGHT.violet], evening: [LIGHT.warm, LIGHT.amber] };
  /* One action of the assistant. icon: the kind of device; swatch: a scene's lights; dot: a lamp's light;
     fail: the command failed. state: done (default, "Undo") | undone | cancelled (OK not given). */
  const DID = {
    lightsOff: { icon: 'lamp', title: 'All lights off', line: '3 lamps were on' },
    lightsBack: { icon: 'lamp', title: 'All lights off', line: 'Undone, the 3 lamps are on again', state: 'undone' },
    sunset: { swatch: SCENE.sunset, title: 'Scene Sunset created', line: 'Living room, 4 lamps' },
    automation: { icon: 'radiator', title: 'Automation created', line: 'Bedroom to 21.0°, weekdays 7:00' },
    livingOff: { icon: 'lamp', title: 'Living room lights off', line: '2 lamps were on' },
    paused: { icon: 'speaker', title: 'Speakers paused', line: 'Soundbar, Kitchen speaker' },
    dimmed: { icon: 'lamp', dot: LIGHT.warm, title: 'Floor lamp to 30%', line: 'Living room, was 60%' },
    remove: { swatch: SCENE.evening, title: 'Delete the scene Evening', line: 'Living room, 3 lamps' },
    removed: { swatch: SCENE.evening, title: 'Scene Evening deleted', line: 'Living room, 3 lamps' },
    kept: { icon: 'lamp', title: 'Rename Uplight to Corner lamp', line: 'Cancelled', state: 'cancelled' },
    deskFailed: { fail: true, title: 'Couldn\'t turn on Desk lamp' },
    dimFailed: { fail: true, title: 'Couldn\'t dim Floor lamp' }
  };
  /* A conversation, oldest first. you: the user's words (spoken: by voice; pending: still being said);
     it: the assistant's; did: its actions; ask: the action it waits for OK on (confirm: the button);
     wait: the answer is on its way; lost: the provider was not reached; note: a line about the conversation. */
  const FIRST = [
    { you: 'Turn all lights off' }, { it: 'All lights are off.' }, { did: [DID.lightsOff] },
    { you: 'Make a scene for the living room that looks like a sunset' }, { it: 'Sunset is saved for Living room.' }, { did: [DID.sunset] },
    { you: 'Heat the bedroom to 21° at 7 on weekdays' }, { it: 'The automation is on. It runs Monday to Friday at 7:00.' }, { did: [DID.automation] }
  ];
  const DIM = [{ you: 'Dim the floor lamp to 30%', spoken: true }, { it: 'Floor lamp is at 30%.' }, { did: [DID.dimmed] }];
  const TALK = {
    content: FIRST,
    undone: [FIRST[0], FIRST[1], { did: [DID.lightsBack] }].concat(FIRST.slice(3)),
    scrolled: FIRST.concat([
      { you: 'Living room lights off, and pause the music' }, { it: 'The lights are off and the speakers are paused.' }, { did: [DID.livingOff, DID.paused] }
    ]),
    waiting: [FIRST[0], { wait: true }],
    asks: [
      { you: 'Make a scene that looks like a sunset' }, { it: 'Which room or zone is it for?' }, { you: 'The living room' },
      { it: 'Sunset is saved for Living room.' }, { did: [DID.sunset] },
      { you: 'What should I cook tonight?' }, { it: 'I can only help with the home and the app.' }
    ],
    confirm: [{ you: 'Delete the evening scene' }, { it: 'Evening is a scene of Living room. Delete it?' }, { ask: DID.remove, confirm: 'Delete' }],
    confirmed: [
      { you: 'Rename the uplight to Corner lamp' }, { it: 'Rename Uplight to Corner lamp?' }, { did: [DID.kept] },
      { you: 'Delete the evening scene' }, { it: 'Evening is a scene of Living room. Delete it?' }, { did: [DID.removed] }
    ],
    recorded: [{ you: 'Is the bedroom radiator on?', spoken: true }, { it: 'Yes. It heats to 21.0°, and the room is at 19.5° now.' }],
    live: DIM.concat([{ you: 'And the pendant', spoken: true, pending: true }]),
    spoken: [{ note: 'By voice, at Living room' }].concat(DIM),
    lost: [{ you: 'Turn all lights off' }, { lost: true }],
    offline: [{ you: 'Turn on the floor lamp' }, { it: 'I can\'t change devices until Home Assistant reconnects.' }],
    failed: [{ you: 'Turn on the desk lamp' }, { it: 'Desk lamp didn\'t answer.' }, { did: [DID.deskFailed] }]
  };
  /* Conversations, newest first: the first words, then when, where it was spoken, and its actions. */
  const LIST = [
    { title: 'Turn all lights off', line: 'Today, 3 actions' },
    { title: 'Dim the floor lamp to 30%', line: 'Today, by voice at Living room, 1 action' },
    { title: 'Is the bedroom radiator on?', line: 'Yesterday' },
    { title: 'Make a scene that looks like a sunset', line: '24 Nov, 1 action' },
    { title: 'Delete the evening scene', line: '22 Nov, 1 action' }
  ];
  const TYPED = 'Turn all lights o';
  const RECORDED = '0:07';
  /* Board frame only: the share of the phone board the system keyboard takes. */
  const KEYBOARD = { height: '34%', label: 'Keyboard, drawn by the system' };

  /* The house under the microphone button (sample content). */
  const HOME = { title: 'Home', day: 'Lights off, heating off', night: '3 lights on, heating in 4 rooms', stale: 'Last known states' };
  const ACTIONS = [
    { icon: 'lamp', label: 'All lights off' }, { icon: 'radiator', label: 'Radiators to low' },
    { icon: 'speaker', label: 'Pause speakers' }, { icon: 'vacuum', label: 'Vacuum to dock' }
  ];
  const ROOM = { name: 'Living room', summary: '2 lights on, 19.5°, 2 speakers playing', lights: [LIGHT.warm, LIGHT.neutral] };
  const DEVICES = [
    { kind: 'lamp', name: 'Floor lamp', level: '60%', dot: { color: LIGHT.warm }, control: 'switch-on' },
    { kind: 'lamp', name: 'Dining pendant', level: '80%', dot: { color: LIGHT.neutral }, control: 'switch-on' },
    { kind: 'lamp', name: 'Uplight', summary: 'Off', dot: { off: true }, control: 'switch-off' },
    { kind: 'lamp', name: 'Kitchen spots', summary: 'Off', dot: { off: true }, control: 'switch-off' },
    { kind: 'radiator', name: 'Radiator', summary: 'Heating, now 19.5°', dot: { tone: 'heat' }, target: '21.0°' },
    { kind: 'speaker', name: 'Soundbar', summary: 'Playing, volume 30%', dot: { tone: 'sound' }, control: 'pause' }
  ];
  const AT_REST = 2;   /* devices the room's sheet holds at rest */
  const LAMP = { name: 'Floor lamp', room: 'Living room', color: LIGHT.warm };
  const LEVEL = { before: { level: 0.6, levelText: '60%' }, after: { level: 0.3, levelText: '30%' } };
  /* Stand-ins for the viewer's room and device cameras on the example home's render, not design values. */
  const VIEW = { room: { x: 0.33, y: 0.68, zoom: 1.9 }, lamp: { x: 0.43, y: 0.79, zoom: 2.8 } };
  /* What the live card says over the house. */
  const LIVE = {
    home: { status: 'Listening', line: 'Looking at the whole house' },
    room: { status: 'Listening', line: 'Looking at Living room' },
    heard: { heard: 'Dim the floor lamp to 30%' },
    answer: { heard: 'Dim the floor lamp to 30%', said: 'Floor lamp is at 30%.', did: [DID.dimmed] },
    several: { heard: 'Turn all lights off', said: 'All lights are off.', did: [DID.lightsOff] },
    scene: { heard: 'Make a scene that looks like a sunset', said: 'Sunset is saved for Living room.', did: [DID.sunset] },
    confirm: { heard: 'Delete the evening scene', said: 'Delete the scene Evening?', ask: 'Delete' },
    unheard: { status: 'Didn\'t catch that', line: 'Still listening' },
    lost: { status: 'Couldn\'t reach the assistant', line: 'Tap the microphone to try again' },
    offline: { heard: 'Turn on the uplight', said: 'I can\'t change devices until Home Assistant reconnects.' },
    failed: { heard: 'Dim the floor lamp to 30%', said: 'Floor lamp didn\'t answer.', did: [DID.dimFailed] }
  };

  const COPY = {
    chat: 'Chat', conversations: 'Conversations', newOne: 'New conversation', message: 'Message', send: 'Send', undo: 'Undo', cancel: 'Cancel',
    emptyTitle: 'Ask for anything the app can do',
    emptyBody: 'Turn all lights off. Make a scene that looks like a sunset. Create an automation.',
    sent: 'Your words, and the rooms and devices they need, go to ',
    record: 'Record a message', recordLine: 'Speak, see your words, get a written answer',
    live: 'Talk live', liveLine: 'A spoken conversation, answered aloud',
    recording: 'Recording', listening: 'Listening', end: 'End', thinking: 'Thinking',
    lost: 'Couldn\'t reach the assistant', notSent: 'This message was not sent', again: 'Send again', unheard: 'Didn\'t catch that',
    micTitle: 'twinhaus can\'t use the microphone', micBody: 'Recording and talking live need it. Typing works without.',
    micAction: 'Phone settings', micShort: 'Voice needs the microphone',
    offTitle: 'The assistant is off', offBody: 'While it is off, nothing is sent to a provider.',
    setupTitle: 'Set up a provider in Settings',
    setupBody: 'The assistant runs on Firebase or on your own Claude API key. This build has no Firebase, and no key is stored.',
    settings: 'Assistant settings', kept: 'Conversations are kept on this phone. Settings > Privacy deletes them.'
  };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const column = { maxWidth: v('content-max'), margin: '0 auto', width: '100%' };
  const card = { background: v('surface'), border: v('border') + ' solid ' + v('hairline'), borderRadius: v('radius-md') };
  const undo = <Button kind="secondary" size="control-sm">{COPY.undo}</Button>;

  /* ---- Local compositions ---------------------------------------------------------------------- */
  /* The lights of a scene in the box of an icon: the swatch of SceneTile, smaller. */
  function Swatch({ lights, size = 'icon' }) {
    return (
      <span style={{
        width: v('size-' + size), height: v('size-' + size), borderRadius: v('radius-full'), flex: 'none', boxSizing: 'border-box',
        background: TH.light(lights), border: v('border') + ' solid ' + v('hairline-strong')
      }} />
    );
  }
  /* What leads an action: a failure, a scene's lights, or the kind of device. small: in the live card, where
     a lamp is its light dot. */
  function lead(action, small) {
    const size = small ? 'icon-sm' : 'icon';
    if (action.fail) { return <Icon name="alert" size={size} tone="danger" />; }
    if (action.swatch) { return <Swatch lights={action.swatch} size={size} />; }
    if (small && action.dot) { return <LightDot color={action.dot} />; }
    return <Icon name={action.icon} size={size} tone="text-secondary" />;
  }

  /* The user's words: a block of fill at the right. spoken: said, not typed. pending: still being said. */
  function Said({ children, spoken, pending }) {
    return (
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 ' + v('space-2') }}>
        <div style={{ maxWidth: '80%', display: 'flex', gap: v('space-2'), background: v('fill'), borderRadius: v('radius-sm'), padding: v('space-3') + ' ' + v('space-4') }}>
          {spoken ? <span style={{ display: 'flex', alignItems: 'center', height: v('space-6') }}><Icon name="mic" size="icon-sm" tone="text-secondary" /></span> : null}
          <Text role="body" tone={pending ? 'text-secondary' : 'text'}>{children}</Text>
        </div>
      </div>
    );
  }

  /* The actions of one answer, each with "Undo": a card on the page. ask: the card waits for OK on its one
     action instead, with the way out and the button that does it. */
  function Deeds({ actions, ask }) {
    return (
      <div style={{ ...card, margin: '0 ' + v('space-2'), overflow: 'hidden' }}>
        {actions.map((action, i) => (
          <Row
            key={action.title} pad="space-4" leading={lead(action)} title={action.title} subtitle={action.line}
            mark={action.dot ? <LightDot color={action.dot} /> : null} tone={action.state ? 'text-secondary' : 'text'}
            trailing={ask || action.state || action.fail ? null : undo} divider={i < actions.length - 1}
          />
        ))}
        {ask ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: v('space-2'), padding: '0 ' + v('space-4') + ' ' + v('space-4') }}>
            <Button kind="quiet">{COPY.cancel}</Button>
            <Button kind="danger">{ask}</Button>
          </div>
        ) : null}
      </div>
    );
  }

  /* A conversation. Space says who follows whom: space-6 before the user's words, space-4 before an answer,
     space-3 before what belongs to the answer. */
  function Talk({ items }) {
    const gap = (item, i) => (i === 0 ? 0 : v(item.you || item.note ? 'space-6' : item.did || item.ask || item.lost ? 'space-3' : 'space-4'));
    const part = (item) => {
      if (item.note) { return <Text role="caption" tone="text-secondary" style={{ padding: '0 ' + v('space-6'), marginBottom: 'calc(-1 * ' + v('space-2') + ')' }}>{item.note}</Text>; }
      if (item.you) { return <Said spoken={item.spoken} pending={item.pending}>{item.you}</Said>; }
      if (item.it) { return <Text role="body" style={{ padding: '0 ' + v('space-6') }}>{item.it}</Text>; }
      if (item.did) { return <Deeds actions={item.did} />; }
      if (item.ask) { return <Deeds actions={[item.ask]} ask={item.confirm} />; }
      if (item.wait) {
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2'), padding: '0 ' + v('space-6'), color: v('text-secondary') }}>
            <Spinner /><Text role="caption" tone="text-secondary">{COPY.thinking}</Text>
          </div>
        );
      }
      return (
        <div style={{ padding: '0 ' + v('space-6') }}>
          <Note tone="danger" title={COPY.lost} body={COPY.notSent}>
            <div style={{ marginTop: v('space-2') }}><Button kind="secondary" size="control-sm">{COPY.again}</Button></div>
          </Note>
        </div>
      );
    };
    return <div>{items.map((item, i) => <div key={i} style={{ marginTop: gap(item, i) }}>{part(item)}</div>)}</div>;
  }

  /* The line at the foot of Chat. mode: empty (the field and the two voice buttons) | typed (the field and
     "Send") | recording | live. */
  function Bar({ mode }) {
    const box = (children) => (
      <div style={{ flex: 1, minWidth: 0, height: v('size-control'), borderRadius: v('radius-sm'), background: v('fill'), display: 'flex', alignItems: 'center', gap: v('space-2'), padding: '0 ' + v('space-4') }}>
        <Icon name="wave" />{children}
      </div>
    );
    const field = (props) => <div style={{ flex: 1, minWidth: 0 }}><Field {...props} /></div>;
    const parts = {
      empty: [field({ placeholder: COPY.message }), <IconButton icon="mic" kind="fill" />, <IconButton icon="wave" kind="fill" />],
      typed: [field({ value: TYPED, state: 'focus' }), <Button>{COPY.send}</Button>],
      recording: [
        <IconButton icon="close" kind="fill" />,
        box([<Text key="a" role="body" style={{ flex: 1 }}>{COPY.recording}</Text>, <Text key="b" role="label" tone="text-secondary">{RECORDED}</Text>]),
        <Button>{COPY.send}</Button>
      ],
      live: [box(<Text role="body">{COPY.listening}</Text>), <Button>{COPY.end}</Button>]
    };
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: v('space-2') }}>
        {parts[mode].map((part, i) => <React.Fragment key={i}>{part}</React.Fragment>)}
      </div>
    );
  }

  /* Menu > Chat. talk: one of TALK; intro: what stands in a new conversation. bar: the mode of Bar, or none.
     scrolled: the conversation is longer than the page and stands at its end, under the compact AppBar.
     above: a notice over the bar. keyboard: the system keyboard is open under the page. */
  function Chat({ talk, intro, bar = 'empty', scrolled, banner, tablet, above, keyboard }) {
    const lifted = tablet || keyboard;
    const body = talk ? <Talk items={talk} /> : intro;
    const page = (
      /* tablet also takes the navigation handle away, which the keyboard covers (asked for: Page nav) */
      <Page title={COPY.chat} compact={scrolled} banner={banner} tablet={lifted} trailing={bar ? <Button kind="quiet" size="control-sm">{COPY.conversations}</Button> : null}>
        {scrolled ? null : <div style={{ paddingTop: talk ? v('space-2') : 0 }}>{body}</div>}
        {scrolled ? (
          <div style={{
            position: 'absolute', left: 0, right: 0, top: 'calc(' + v('board-status') + ' + ' + v('size-row') + ')',
            bottom: 'calc(' + v('board-nav') + ' + ' + v('size-control') + ' + ' + v('space-4') + ')', overflow: 'hidden',
            display: 'flex', flexDirection: 'column', justifyContent: 'flex-end'
          }}>
            <div style={{ ...column, flex: 'none', paddingBottom: v('space-4') }}>{body}</div>
          </div>
        ) : null}
        {bar ? (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: lifted ? 0 : v('board-nav'), background: v('page') }}>
            <div style={{ ...column, padding: v('space-1') + ' ' + v('space-4') + ' ' + v(tablet ? 'space-4' : 'space-2') }}>
              {above ? <div style={{ marginBottom: v('space-2') }}>{above}</div> : null}
              <Bar mode={bar} />
            </div>
          </div>
        ) : null}
      </Page>
    );
    if (!keyboard) { return page; }
    return (
      <div style={whole}>
        <div style={{ ...whole, bottom: KEYBOARD.height }}>{page}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: KEYBOARD.height, background: v('track'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Text role="caption">{KEYBOARD.label}</Text>
        </div>
      </div>
    );
  }

  /* A new conversation: what can be asked, where the words go, and what the two voice buttons do. */
  const intro = (
    <div>
      <div style={{ padding: '0 ' + v('space-6') + ' ' + v('space-4') }}>
        <Text role="title">{COPY.emptyTitle}</Text>
        <Text role="body" tone="text-secondary" style={{ marginTop: v('space-2') }}>{COPY.emptyBody}</Text>
      </div>
      <Row leading="mic" title={COPY.record} subtitle={COPY.recordLine} />
      <Row leading="wave" title={COPY.live} subtitle={COPY.liveLine} divider={false} />
      <Text role="caption" tone="text-secondary" style={{ padding: v('space-4') + ' ' + v('space-6') }}>{COPY.sent + PROVIDER + '.'}</Text>
    </div>
  );
  const permission = (
    <div style={{ ...card, padding: v('space-4') }}>
      <Note title={COPY.micTitle} body={COPY.micBody}>
        <div style={{ marginTop: v('space-3') }}><Button kind="secondary" size="control-sm" icon="external">{COPY.micAction}</Button></div>
      </Note>
    </div>
  );

  /* Live mode over the house: the last thing each side said, in the line of the microphone button.
     status, line: a state of live mode in place of words. heard: the user's words; said: the assistant's.
     did: its actions, each with "Undo". ask: it waits for OK; the word of the button that does it. */
  function LiveCard({ status, line, heard, said, did = [], ask }) {
    return (
      <div style={{ ...card, minHeight: v('size-mic'), boxShadow: v('shadow-1'), padding: v('space-3') + ' ' + v('space-4'), display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {status ? <Text role="label">{status}</Text> : null}
        {line ? <Text role="caption" tone="text-secondary">{line}</Text> : null}
        {heard ? <Text role={said ? 'caption' : 'body'} tone="text-secondary">{heard}</Text> : null}
        {said ? <Text role="body" style={{ marginTop: v('space-1') }}>{said}</Text> : null}
        {did.map((action) => (
          <div key={action.title} style={{ display: 'flex', alignItems: 'center', gap: v('space-2'), marginTop: v('space-2'), minHeight: v('size-control-sm') }}>
            {lead(action, true)}
            <Text role="label" style={{ flex: 1, minWidth: 0 }}>{action.title}</Text>
            {action.fail ? null : undo}
          </div>
        ))}
        {ask ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: v('space-2'), marginTop: v('space-3') }}>
            <Button kind="quiet">{COPY.cancel}</Button>
            <Button kind="danger">{ask}</Button>
          </div>
        ) : null}
      </div>
    );
  }

  /* The panel under the house, by level (sample content). */
  const PANEL = {
    home: (time, stale) => (
      <div>
        <PanelHead title={HOME.title} summary={stale ? HOME.stale : HOME[time]} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
          {ACTIONS.map((action) => <ActionTile key={action.label} icon={action.icon} label={action.label} state={stale ? 'disabled' : 'default'} />)}
        </div>
      </div>
    ),
    room: (time, stale, all) => (
      <div>
        <PanelHead title={ROOM.name} summary={ROOM.summary} light={ROOM.lights} trailing={<IconButton icon="close" kind="fill" over="light" />} />
        <DeviceList devices={all ? DEVICES : DEVICES.slice(0, AT_REST)} lamps="tiles" />
      </div>
    ),
    lamp: (time, stale, all, level) => <LampPanel lamp={{ ...LAMP, ...LEVEL[level || 'after'] }} on more={false} />
  };

  /* A house screen with live mode. level: home | room | lamp. live: one of LIVE, shown in the live card.
     mic: the state of the microphone button, or false. On a phone the card and the button stand on one
     bottom line, so the button keeps its place while the card grows (asked for: Sheet notice, spec 9). */
  const stage = (level, time, extra = {}) => () => {
    const live = extra.live ? <LiveCard {...extra.live} /> : null;
    const paired = live && !extra.tablet;
    const mic = extra.mic === undefined ? 'idle' : extra.mic;
    return (
      <HouseScreen
        time={time} tablet={extra.tablet} view={VIEW[level]} stale={extra.stale} banner={extra.stale ? 'offline' : null}
        fit={Boolean(extra.tablet && level === 'lamp')} light={level === 'room' ? ROOM.lights : null} mic={paired ? false : mic}
        notice={paired ? (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: v('space-4') }}>
            <div style={{ flex: 1, minWidth: 0 }}>{live}</div>
            <Mic state={mic} />
          </div>
        ) : live || extra.notice}
      >
        {PANEL[level](time, extra.stale, extra.tablet, extra.level)}
      </HouseScreen>
    );
  };

  /* ---- Boards: Menu > Chat ------------------------------------------------------------------------ */
  const page = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.phone, render: render });
  const wide = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.tablet, render: render });
  const chat = (props) => () => <Chat {...props} />;
  const stop = (title, body) => () => <Page title={COPY.chat}><StateBlock title={title} body={body} action={COPY.settings} /></Page>;
  const list = (tablet) => () => (
    <Page title={COPY.conversations} tablet={tablet} trailing={<Button kind="quiet" size="control-sm">{COPY.newOne}</Button>}>
      {LIST.map((one) => <Row key={one.title} title={one.title} subtitle={one.line} trailing="chevron" />)}
      <Text role="caption" tone="text-secondary" style={{ padding: v('space-4') + ' ' + v('space-6') }}>{COPY.kept}</Text>
    </Page>
  );

  TH.board('assistant', 'as-chat-empty', page('Chat: a new conversation', 'R-1, R-4, R-8.1, R-24.2', chat({ intro: intro })));
  TH.board('assistant', 'as-chat-typing', page('Chat: text written', 'R-1.1, R-8.2', chat({ intro: intro, bar: 'typed', keyboard: true })));
  TH.board('assistant', 'as-chat-waiting', page('Chat: waiting for the answer', 'R-1.1', chat({ talk: TALK.waiting })));
  TH.board('assistant', 'as-chat-content', page('Chat: answers and actions', 'R-1.2, R-2.1 to R-2.3, R-12.1, R-13.4, R-22.1, R-22.4', chat({ talk: TALK.content })));
  TH.board('assistant', 'as-chat-undone', page('Chat: an action undone', 'R-12.2, R-12.3, R-12.5, R-12.7', chat({ talk: TALK.undone })));
  TH.board('assistant', 'as-chat-scrolled', page('Chat: the end of a long conversation', 'R-12.1, R-12.7, R-24.1', chat({ talk: TALK.scrolled, scrolled: true })));
  TH.board('assistant', 'as-chat-asks', page('Chat: asks which room; only the home and the app', 'R-7.3, R-22.3, R-23.1', chat({ talk: TALK.asks })));
  TH.board('assistant', 'as-chat-confirm', page('Chat: waits for OK', 'R-11.1 to R-11.4, R-11.7, R-11.8', chat({ talk: TALK.confirm })));
  TH.board('assistant', 'as-chat-confirmed', page('Chat: OK not given, OK given', 'R-11.5, R-11.6, R-12.4, R-12.6', chat({ talk: TALK.confirmed })));
  TH.board('assistant', 'as-chat-recording', page('Chat: recording', 'R-8.1, R-9.1', chat({ talk: TALK.recorded, bar: 'recording' })));
  TH.board('assistant', 'as-chat-recorded', page('Chat: transcript and written answer', 'R-9.1 to R-9.3', chat({ talk: TALK.recorded })));
  TH.board('assistant', 'as-chat-live', page('Chat: live mode', 'R-6.2 to R-6.4, R-8.3, R-10.3, R-18', chat({ talk: TALK.live, bar: 'live' })));
  TH.board('assistant', 'as-chat-spoken', page('Chat: a conversation held with the microphone button', 'R-15.2', chat({ talk: TALK.spoken })));
  TH.board('assistant', 'as-chat-unreachable', page('Chat: couldn\'t reach the assistant', 'R-20.1 to R-20.3', chat({ talk: TALK.lost })));
  TH.board('assistant', 'as-chat-permission', page('Chat: the microphone is not allowed', 'R-21.1, R-21.2', chat({ talk: FIRST.slice(0, 3), above: permission })));
  TH.board('assistant', 'as-chat-unheard', page('Chat: didn\'t catch that', 'R-21.3', chat({ talk: TALK.recorded, above: <Snackbar text={COPY.unheard} /> })));
  TH.board('assistant', 'as-chat-offline', page('Chat: Home Assistant not connected', 'R-19.1', chat({ talk: TALK.offline, banner: 'offline' })));
  TH.board('assistant', 'as-chat-failed', page('Chat: a command failed', 'R-14.3', chat({ talk: TALK.failed })));
  TH.board('assistant', 'as-chat-off', page('Chat: the assistant is off', 'R-3.1, R-16.1, R-16.2', stop(COPY.offTitle, COPY.offBody)));
  TH.board('assistant', 'as-chat-noprovider', page('Chat: no provider set up', 'R-17.2', stop(COPY.setupTitle, COPY.setupBody)));
  TH.board('assistant', 'as-list-content', page('Conversations', 'R-15.1, R-24.1 to R-24.3', list()));
  TH.board('assistant', 'as-chat-content-tablet', wide('Chat, tablet', 'R-1, R-12.1', chat({ talk: TALK.content, tablet: true })));
  TH.board('assistant', 'as-list-content-tablet', wide('Conversations, tablet', 'R-24', list(true)));

  /* ---- Boards: the microphone button over the house ------------------------------------------------ */
  const house = (title, covers, time, render, size) => ({ title: title, covers: covers, size: size || TH.SIZE.phone, bg: 'canvas', house: time, render: render });
  const denied = <Snackbar text={COPY.micShort} action={COPY.micAction} over="canvas" />;

  TH.board('assistant', 'as-mic-hidden-night', house('No microphone button: assistant off or no provider', 'R-3.2, R-17.1', 'night', stage('home', 'night', { mic: false })));
  TH.board('assistant', 'as-mic-listening', house('Live mode at home level', 'R-5.1, R-6.1, R-7.4', 'day', stage('home', 'day', { mic: 'listening', live: LIVE.home })));
  TH.board('assistant', 'as-mic-listening-night', house('Live mode at room level', 'R-5.2, R-7.1', 'night', stage('room', 'night', { mic: 'listening', live: LIVE.room })));
  TH.board('assistant', 'as-mic-heard-night', house('Live mode: the user\'s words, the answer on its way', 'R-6.3, R-10.1', 'night', stage('room', 'night', { mic: 'thinking', live: LIVE.heard })));
  TH.board('assistant', 'as-mic-answer-night', house('Live mode: the view moved to the lamp', 'R-5.3, R-6.2, R-7.2, R-10.2, R-12.1, R-13.1, R-14.1, R-14.2', 'night', stage('lamp', 'night', { mic: 'listening', live: LIVE.answer })));
  TH.board('assistant', 'as-mic-several', house('Live mode: several rooms changed, home level', 'R-2.1, R-13.3', 'day', stage('home', 'day', { mic: 'listening', live: LIVE.several })));
  TH.board('assistant', 'as-mic-scene-night', house('Live mode: a scene for the room looked at', 'R-2.3, R-22.2, R-22.4', 'night', stage('room', 'night', { mic: 'listening', live: LIVE.scene })));
  TH.board('assistant', 'as-mic-confirm-night', house('Live mode: waits for OK', 'R-11.2, R-11.5, R-11.6', 'night', stage('room', 'night', { mic: 'listening', live: LIVE.confirm })));
  TH.board('assistant', 'as-mic-unheard', house('Live mode: didn\'t catch that', 'R-21.3', 'day', stage('home', 'day', { mic: 'listening', live: LIVE.unheard })));
  TH.board('assistant', 'as-mic-permission', house('The microphone is not allowed', 'R-21.1', 'day', stage('home', 'day', { notice: denied })));
  TH.board('assistant', 'as-mic-unreachable', house('Live mode: couldn\'t reach the assistant', 'R-20.1, R-20.2', 'day', stage('home', 'day', { live: LIVE.lost })));
  TH.board('assistant', 'as-mic-offline-night', house('Live mode: Home Assistant not connected', 'R-19.1', 'night', stage('home', 'night', { mic: 'listening', stale: true, live: LIVE.offline })));
  TH.board('assistant', 'as-mic-failed-night', house('Live mode: a command failed', 'R-14.3', 'night', stage('lamp', 'night', { mic: 'listening', live: LIVE.failed, level: 'before' })));
  TH.board('assistant', 'as-mic-listening-night-tablet', house('Live mode at room level, tablet', 'R-5.2, R-7.1', 'night', stage('room', 'night', { mic: 'listening', live: LIVE.room, tablet: true }), TH.SIZE.tablet));
  TH.board('assistant', 'as-mic-answer-night-tablet', house('Live mode: the view moved to the lamp, tablet', 'R-12.1, R-13.1', 'night', stage('lamp', 'night', { mic: 'listening', live: LIVE.answer, tablet: true }), TH.SIZE.tablet));
})();
