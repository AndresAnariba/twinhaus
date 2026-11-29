/*
 * twinhaus feature boards: assistant. Section "assistant", prefix as.
 * Spec: 16-assistant-spec.md. Brief: assistant-brief.md.
 * Uses the shared components of window.TH (Page, HouseScreen, Mic, Row, Field, Note, StateBlock, Snackbar,
 * PanelHead, AppBar, DeviceList, LampPanel, ActionTile, LightDot, TH.swatch, Mark). Local compositions (spec section 9):
 * Head, Foot, Day, Swatch, Bubble, Said, Deeds, Talk, Bar, Chat, LiveCard. The panels under the house are sample
 * content: house-view, device-control and quick-actions draw their own boards.
 *
 * Boards (requirement ids)
 *   as-chat-empty            the conversation is empty: what to ask, the two voice buttons, at the foot (R-1, R-4, R-8.1, R-15.3)
 *   as-chat-typing           text written: "Send" takes the place of the two voice buttons (R-1.1, R-8.2)
 *   as-chat-waiting          the message is sent, the mark is being drawn where the answer will stand (R-1.1, R-30.1)
 *   as-chat-content          the one conversation: a date, a time on every message, actions with "Undo"
 *                            (R-1.2, R-2.1, R-2.3, R-12.1, R-13.4, R-22.1, R-22.4, R-27, R-28.1, R-28.2, R-29.1, R-29.2, R-29.4, R-30.2)
 *   as-chat-days             two days before today, "Wednesday, 25 November" and "Yesterday", times in 12-hour format, an automation (R-2.2, R-28.1 to R-28.3, R-29.3)
 *   as-chat-undone           one action undone, the others can still be (R-12.2, R-12.3, R-12.5, R-12.7)
 *   as-chat-scrolled         a long conversation at its end: two actions of one answer (R-12.1, R-12.7, R-27.1, R-28.2)
 *   as-chat-asks             asks which room; only the home and the app (R-7.3, R-22.3, R-23.1)
 *   as-chat-confirm          before a hard-to-undo action: what it is about to do, waits for OK (R-11.1 to R-11.4, R-11.7, R-11.8)
 *   as-chat-confirmed        one declined, one given OK and listed with "Undo" (R-11.5, R-11.6, R-12.4, R-12.6)
 *   as-chat-recording        record then answer: recording (R-8.1, R-9.1)
 *   as-chat-recorded         the transcript and the written answer (R-9.1 to R-9.3)
 *   as-chat-live             live mode in the chat: both sides as text, "End" (R-6.2 to R-6.4, R-8.3, R-10.3, R-18)
 *   as-chat-spoken           what was said with the microphone button, in the one conversation (R-15.2)
 *   as-chat-unreachable      "Couldn't reach the assistant", the message stays (R-20.1 to R-20.3)
 *   as-chat-permission       the microphone is not allowed: why, the phone's settings, typing works (R-21.1, R-21.2)
 *   as-chat-unheard          "Didn't catch that" (R-21.3)
 *   as-chat-offline          Home Assistant not connected: it answers, changes nothing (R-19.1)
 *   as-chat-failed           a command failed (R-14.3)
 *   as-chat-off              "The assistant is off" (R-3.1, R-16.1, R-16.2)
 *   as-chat-noprovider       "Set up a provider in Settings" (R-17.2)
 *   as-chat-content-tablet   tablet: the conversation in one column (R-1, R-12.1, R-29)
 *   as-mic-hidden-night      assistant off or no provider: no microphone button (R-3.2, R-17.1)
 *   as-mic-listening         home level, live mode started (R-5.1, R-6.1, R-7.4)
 *   as-mic-listening-night   room level (R-5.2, R-7.1)
 *   as-mic-saying            the user's words while they are said: the outline bubble (R-6.3)
 *   as-mic-heard-night       the user's words in the bubble, the answer on its way (R-6.3, R-10.1)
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
    Icon, Text, Button, IconButton, Field, Row, LightDot, ActionTile, StateBlock, Note, Snackbar, Mic, PanelHead, Page, AppBar,
    HouseScreen, DeviceList, LampPanel, Mark
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------------- */
  /* Every time on a board, beside a message and inside its words, goes through clock (R-29.3).
     '9:12' or '21:40' as the user's setting has it (settings R-14): 24-hour as given, or 12-hour. */
  const clock = (at, twelve) => {
    if (!twelve) { return at; }
    const [h, m] = at.split(':').map(Number);
    return ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM');
  };
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B', violet: '#B79CFF' };
  const PROVIDER = 'Firebase';   /* the provider in use (settings R-11) */
  /* The lights of a scene's lamps, in the order of the lamps. */
  const SCENE = { sunset: [LIGHT.amber, LIGHT.warm, LIGHT.violet], evening: [LIGHT.warm, LIGHT.amber] };
  /* The lamps that were on before "All lights off" (what "Undo" turns on again), and in Living room. */
  const WERE_ON = { home: [LIGHT.warm, LIGHT.neutral, LIGHT.amber], living: [LIGHT.warm, LIGHT.neutral] };
  /* One action of the assistant, led by what it changed in the home. lights: the lights it touched, in the
     order of the lamps (one lamp, the lamps that were on, a scene's lamps); icon: the kind of a device
     without a light, or a lamp whose light it did not touch; fail: the command failed.
     state: done (default, "Undo") | undone | cancelled (OK not given). */
  const DID = {
    lightsOff: { lights: WERE_ON.home, title: 'All lights off', line: '3 lamps were on' },
    lightsBack: { lights: WERE_ON.home, title: 'All lights off', line: 'Undone, the 3 lamps are on again', state: 'undone' },
    sunset: { lights: SCENE.sunset, title: 'Scene Sunset created', line: 'Living room, 4 lamps' },
    automation: (twelve) => ({ icon: 'radiator', title: 'Automation created', line: 'Bedroom to 21.0°, weekdays ' + clock('7:00', twelve) }),
    livingOff: { lights: WERE_ON.living, title: 'Living room lights off', line: '2 lamps were on' },
    paused: { icon: 'speaker', title: 'Speakers paused', line: 'Soundbar, Kitchen speaker' },
    dimmed: { lights: [LIGHT.warm], title: 'Floor lamp to 30%', line: 'Living room, was 60%' },
    remove: { lights: SCENE.evening, title: 'Delete the scene Evening', line: 'Living room, 3 lamps' },
    removed: { lights: SCENE.evening, title: 'Scene Evening deleted', line: 'Living room, 3 lamps' },
    kept: { icon: 'lamp', title: 'Rename Uplight to Corner lamp', line: 'Cancelled', state: 'cancelled' },
    deskFailed: { fail: true, title: 'Couldn\'t turn on Desk lamp' },
    dimFailed: { fail: true, title: 'Couldn\'t dim Floor lamp' }
  };
  /* The date above the first message of a day (OQ-24, accepted): "Today", "Yesterday", otherwise the weekday
     and the date written out. The sample's today is Friday 27 November (fixed, never the current date). */
  const DAY = { older: 'Wednesday, 25 November', yesterday: 'Yesterday', today: 'Today' };
  /* The conversation, oldest first. day: the date above the first message of a day. you: the user's words
     (spoken: by voice, where: the place looked at; pending: still being said). it: the assistant's words;
     did: its actions. at: when the message was sent or the answer arrived, 24-hour (the board formats it for
     12-hour); on the assistant's side the first part of an answer carries it. ask: the action it waits for OK
     on (confirm: the button). wait: the answer is on its way. lost: the provider was not reached. */
  const SUNSET = 'It uses the four lamps there, from amber by the window to violet at the back.';
  const FIRST = [
    { day: DAY.today },
    { you: 'Turn all lights off', at: '9:12' }, { did: [DID.lightsOff], at: '9:12' },
    { you: 'Make a scene for the living room that looks like a sunset', at: '9:14' }, { it: SUNSET, at: '9:14' }, { did: [DID.sunset] }
  ];
  const HEAT = (at, twelve) => [
    { you: 'Heat the bedroom to 21° at 7 on weekdays', at: at },
    { it: 'It is on, and runs Monday to Friday. The radiator goes back to its schedule at ' + clock('9:00', twelve) + '.', at: at },
    { did: [DID.automation(twelve)] }
  ];
  const DIM = [{ you: 'Dim the floor lamp to 30%', spoken: true, at: '9:24' }, { did: [DID.dimmed], at: '9:24' }];
  const RADIATOR = [{ you: 'Is the bedroom radiator on?', spoken: true, at: '9:10' }, { it: 'Yes. It heats to 21.0°, and the room is at 19.5° now.', at: '9:10' }];
  const TALK = {
    content: FIRST,
    /* The tablet's page is lower: the scene is answered by its card alone, so the day starts under the name. */
    tablet: FIRST.slice(0, 4).concat([{ did: [DID.sunset], at: '9:14' }]),
    undone: FIRST.slice(0, 2).concat([{ did: [DID.lightsBack], at: '9:12' }]).concat(FIRST.slice(3)),
    scrolled: FIRST.slice(1).concat(HEAT('9:21'), [
      { you: 'Living room lights off, and pause the music', at: '9:26' }, { did: [DID.livingOff, DID.paused], at: '9:26' }
    ]),
    days: [{ day: DAY.older }].concat(HEAT('21:40', true), [{ day: DAY.yesterday }, FIRST[1], FIRST[2]]),
    waiting: FIRST.slice(0, 2).concat([{ wait: true }]),
    asks: [
      { day: DAY.today }, { you: 'Make a scene that looks like a sunset', at: '9:02' }, { it: 'Which room or zone is it for?', at: '9:02' },
      { you: 'The living room', at: '9:03' }, { it: SUNSET, at: '9:03' }, { did: [DID.sunset] },
      { you: 'What should I cook tonight?', at: '9:05' }, { it: 'I can only help with the home and the app.', at: '9:05' }
    ],
    confirm: [
      { day: DAY.today }, { you: 'Delete the evening scene', at: '9:08' }, { it: 'Evening is a scene of Living room. Delete it?', at: '9:08' },
      { ask: DID.remove, confirm: 'Delete' }
    ],
    confirmed: [
      { day: DAY.today }, { you: 'Rename the uplight to Corner lamp', at: '9:06' }, { it: 'Uplight is a lamp of Living room. Rename it?', at: '9:06' },
      { did: [DID.kept] },
      { you: 'Delete the evening scene', at: '9:08' }, { it: 'Evening is a scene of Living room. Delete it?', at: '9:08' }, { did: [DID.removed] }
    ],
    recorded: [{ day: DAY.today }].concat(RADIATOR),
    live: [{ day: DAY.today }].concat(DIM, [{ you: 'And the pendant', spoken: true, pending: true }]),
    spoken: [{ day: DAY.today }, { ...DIM[0], where: 'Living room' }, DIM[1]],
    lost: [{ day: DAY.today }, { you: 'Turn all lights off', at: '9:12' }, { lost: true }],
    offline: [{ day: DAY.today }, { you: 'Turn on the floor lamp', at: '9:16' }, { it: 'I can\'t change devices until Home Assistant reconnects.', at: '9:16' }],
    failed: [{ day: DAY.today }, { you: 'Turn on the desk lamp', at: '9:18' }, { did: [DID.deskFailed], at: '9:18' }]
  };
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
    saying: { heard: 'Dim the floor lamp', pending: true },
    heard: { heard: 'Dim the floor lamp to 30%' },
    answer: { said: 'Done, down from 60%.', did: [DID.dimmed] },
    several: { said: 'Three lamps were on.', did: [DID.lightsOff] },
    scene: { said: 'It uses the four lamps here.', did: [DID.sunset] },
    confirm: { about: DID.remove, said: 'Delete the scene Evening?', ask: 'Delete' },
    unheard: { status: 'Didn\'t catch that', line: 'Still listening' },
    lost: { alert: true, status: 'Couldn\'t reach the assistant', line: 'Tap the microphone to try again' },
    denied: { status: 'Voice needs the microphone', line: 'twinhaus is not allowed to use it', action: 'Phone settings' },
    offline: { heard: 'Turn on the uplight', said: 'I can\'t change devices until Home Assistant reconnects.' },
    failed: { did: [DID.dimFailed] }
  };

  const COPY = {
    chat: 'Chat', message: 'Message', send: 'Send', undo: 'Undo', cancel: 'Cancel',
    emptyTitle: 'Ask for lights, scenes, heating or an automation',
    examples: ['Turn all lights off', 'Make a scene that looks like a sunset', 'Heat the bedroom to 21° at 7 on weekdays'],
    sent: 'Your words, and the rooms and devices they need, go to ',
    kept: '. The conversation is kept on this device; Settings > Privacy deletes it.',
    record: 'Record a message', recordLine: 'Speak, see your words, get a written answer',
    live: 'Talk live', liveLine: 'A spoken conversation, answered aloud',
    recording: 'Recording', listening: 'Listening', end: 'End', in: 'In ',
    lost: 'Couldn\'t reach the assistant', notSent: 'This message was not sent', again: 'Send again', unheard: 'Didn\'t catch that',
    micTitle: 'twinhaus can\'t use the microphone', micBody: 'Recording and talking live need it. Typing works without.',
    micAction: 'Phone settings',
    offTitle: 'The assistant is off', offBody: 'While it is off, nothing is sent to a provider.',
    setupTitle: 'Set up a provider in Settings',
    setupBody: 'The assistant runs on Firebase or on your own Claude API key. This build has no Firebase, and no key is stored.',
    settings: 'Assistant settings'
  };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const column = { maxWidth: v('content-max'), margin: '0 auto', width: '100%', boxSizing: 'border-box' };
  /* A local card: radius-sm while it is one row or one state high, radius-md when it holds more. */
  const card = (tall) => ({ background: v('surface'), border: v('border') + ' solid ' + v('hairline'), borderRadius: v(tall ? 'radius-md' : 'radius-sm') });
  const undo = <Button kind="secondary" size="control-sm">{COPY.undo}</Button>;

  /* ---- Local compositions ---------------------------------------------------------------------- */
  /* The line over an answer: the assistant's mark alone, on the gutter. It says who answers before the words
     do, and it is the place the waiting state stands in. drawing: the answer is on its way (R-30). */
  function Head({ drawing }) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', minHeight: v('size-icon'), marginBottom: v('space-1'), padding: '0 ' + v('space-6') }}>
        <Mark drawing={drawing} size="icon" />
      </div>
    );
  }

  /* The line under a message (owner, 2026-11-29: "the time should be below the message"): space-1 under it,
     as high as the Head, so both sides keep one rhythm. end: at the right, under the user's bubble. */
  function Foot({ end, pad, children }) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: end ? 'flex-end' : 'flex-start', gap: v('space-2'), minHeight: v('size-icon'), marginTop: v('space-1'), padding: '0 ' + v(pad) }}>
        {children}
      </div>
    );
  }

  /* The date above the first message of a day, in the middle (owner, 2026-11-29: "Put the date in the
     middle"): a hairline on each side, from the block edge to space-3 before the words. */
  function Day({ children }) {
    const line = <div style={{ flex: 1, height: v('border'), background: v('hairline') }} />;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: v('space-3'), padding: '0 ' + v('space-4') }}>
        {line}<Text role="caption" tone="text-secondary">{children}</Text>{line}
      </div>
    );
  }

  /* The lights of a scene in the box of an icon: the glossy disc of SceneTile, smaller. */
  function Swatch({ lights, size = 'icon' }) {
    return (
      <span style={{
        width: v('size-' + size), height: v('size-' + size), borderRadius: v('radius-full'), flex: 'none', boxSizing: 'border-box',
        background: TH.swatch(lights), border: v('border') + ' solid ' + v('hairline-strong')
      }} />
    );
  }
  /* What leads an action: a failure; the lights it touched as one disc (one lamp's light, the lamps that
     were on, a scene's lamps); or the kind of a device without a light. small: in the live card, where one
     lamp is its light dot. */
  function lead(action, small) {
    const size = small ? 'icon-sm' : 'icon';
    if (action.fail) { return <Icon name="alert" size={size} tone="danger" />; }
    if (small && action.lights && action.lights.length === 1) { return <LightDot color={action.lights[0]} />; }
    if (action.lights) { return <Swatch lights={action.lights} size={size} />; }
    return <Icon name={action.icon} size={size} tone="text-secondary" />;
  }

  /* The user's words: a bubble of ink at the right, on the block edge, never nearer the left edge than
     space-12 more. radius-md with the bottom-right corner at radius-xs, so it points down to its Foot.
     The Foot stands at the right on the gutter: the mic icon when spoken, the place looked at, the time it was
     sent. pending: still being said, an outline of hairline-strong with the words in text-secondary, no time. */
  /* The bubble alone, shared by Said and the live card. over: over the house, where the outline takes the
     card's surface and both take shadow-1, so the words read on the model by day and at night. */
  function Bubble({ pending, over, children }) {
    return (
      <div style={{
        boxSizing: 'border-box', padding: v('space-3') + ' ' + v('space-4'),
        borderRadius: v('radius-md') + ' ' + v('radius-md') + ' ' + v('radius-xs') + ' ' + v('radius-md'),
        background: pending ? (over ? v('surface') : 'transparent') : v('inverse'),
        border: v('border') + ' solid ' + (pending ? v('hairline-strong') : v('inverse')),
        boxShadow: over ? v('shadow-1') : 'none'
      }}>
        <Text role="body" tone={pending ? 'text-secondary' : 'text-on-inverse'}>{children}</Text>
      </div>
    );
  }

  function Said({ children, pending, at, twelve, spoken, where }) {
    const words = (where ? COPY.in + where + (at ? ', ' : '') : '') + (at ? clock(at, twelve) : '');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', padding: '0 ' + v('space-4') + ' 0 calc(' + v('space-4') + ' + ' + v('space-12') + ')' }}>
        <Bubble pending={pending}>{children}</Bubble>
        {spoken || words ? (
          <Foot end pad="space-2">
            {spoken ? <Icon name="mic" size="icon-sm" tone="text-secondary" /> : null}
            {words ? <Text role="caption" tone="text-secondary">{words}</Text> : null}
          </Foot>
        ) : null}
      </div>
    );
  }

  /* The actions of one answer, each with "Undo": a card on the page. ask: the card waits for OK on its one
     action instead, with the way out and the button that does it. */
  function Deeds({ actions, ask }) {
    return (
      <div style={{ ...card(ask || actions.length > 1), margin: '0 ' + v('space-4'), overflow: 'hidden' }}>
        {actions.map((action, i) => (
          <Row
            key={action.title} pad="space-2" leading={lead(action)} title={action.title} subtitle={action.line}
            tone={action.state ? 'text-secondary' : 'text'}
            trailing={ask || action.state || action.fail ? null : undo} divider={i < actions.length - 1}
          />
        ))}
        {ask ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: v('space-2'), padding: v('space-2'), paddingTop: 0, marginTop: v('space-2') }}>
            <Button kind="quiet">{COPY.cancel}</Button>
            <Button kind="danger">{ask}</Button>
          </div>
        ) : null}
      </div>
    );
  }

  /* The conversation, one exchange after another. Space says who follows whom: space-8 before a date and
     before the user's words (a new exchange), space-4 after a date and before an answer, space-3 before
     what belongs to the answer. The first part of an answer carries its time (at) and gets the Head; the time
     stands in the Foot under the last part of that answer (the words, the card, or the card that asks). */
  function Talk({ items, twelve }) {
    const gap = (item, i) => {
      if (i === 0) { return 0; }
      if (item.day) { return v('space-8'); }
      if (items[i - 1].day) { return v('space-4'); }
      if (item.you) { return v('space-8'); }
      return v(item.at || item.wait ? 'space-4' : 'space-3');
    };
    const foot = {};
    items.forEach((item, i) => {
      if (item.you || !item.at) { return; }
      let last = i;
      while (last + 1 < items.length && (items[last + 1].it || items[last + 1].did || items[last + 1].ask) && !items[last + 1].at) { last += 1; }
      foot[last] = item.at;
    });
    const head = (item) => (item.at ? <Head /> : null);
    const part = (item) => {
      if (item.day) { return <Day>{item.day}</Day>; }
      if (item.you) {
        return (
          <Said pending={item.pending} at={item.at} twelve={twelve} spoken={item.spoken} where={item.where}>{item.you}</Said>
        );
      }
      if (item.it) { return <div>{head(item)}<Text role="body" style={{ padding: '0 ' + v('space-6') }}>{item.it}</Text></div>; }
      if (item.did) { return <div>{head(item)}<Deeds actions={item.did} /></div>; }
      if (item.ask) { return <Deeds actions={[item.ask]} ask={item.confirm} />; }
      if (item.wait) { return <Head drawing />; }
      return (
        <div style={{ padding: '0 ' + v('space-6') }}>
          <Note tone="danger" title={COPY.lost} body={COPY.notSent}>
            <div style={{ marginTop: v('space-2') }}><Button kind="secondary" size="control-sm">{COPY.again}</Button></div>
          </Note>
        </div>
      );
    };
    const time = (i) => (foot[i] ? <Foot pad="space-6"><Text role="caption" tone="text-secondary">{clock(foot[i], twelve)}</Text></Foot> : null);
    return <div>{items.map((item, i) => <div key={i} style={{ marginTop: gap(item, i) }}>{part(item)}{time(i)}</div>)}</div>;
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

  /* Menu > Chat: the one conversation. talk: one of TALK; intro: what stands while it is empty. Both stand at
     the foot of the column, space-6 above the bar, and grow upwards. bar: the mode of Bar. scrolled: the
     page is compact (its name beside the arrow). under: the conversation is longer than the page and runs
     under the compact AppBar, which then stands on a hairline. above: a notice over the bar. keyboard: the
     system keyboard is open under the page. twelve: times in 12-hour format.
     The conversation starts under the whole AppBar, never in the name's space; space-4 more at its top, so a
     date at the top stands space-8 under the name, as a date does under the day before (spec 1). */
  function Chat({ talk, intro, bar = 'empty', scrolled, under, banner, tablet, above, keyboard, twelve }) {
    const lifted = tablet || keyboard;
    /* The AppBar's height, taken from the AppBar itself (the pattern of heating.jsx). */
    const head = <div style={{ visibility: 'hidden' }}><AppBar title={COPY.chat} compact={scrolled} /></div>;
    const page = (
      /* tablet also takes the navigation handle away, which the keyboard covers (asked for: Page nav) */
      <Page title={COPY.chat} compact={scrolled} banner={banner} tablet={lifted}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: lifted ? 0 : v('board-nav'), display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 'none', borderBottom: v('border') + ' solid ' + (under ? v('hairline') : 'transparent') }}>{head}</div>
          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
            <div style={{ ...column, flex: 'none', paddingTop: v('space-4'), paddingBottom: v('space-6') }}>{talk ? <Talk items={talk} twelve={twelve} /> : intro}</div>
          </div>
          <div style={{ ...column, padding: '0 ' + v('space-4') + ' ' + v(tablet ? 'space-4' : 'space-2') }}>
            {above ? <div style={{ marginBottom: v('space-2') }}>{above}</div> : null}
            <Bar mode={bar} />
          </div>
        </div>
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

  /* The conversation while it is empty: what can be asked, what the two voice buttons beside it do, and
     where the words go. */
  const intro = (
    <div>
      <div style={{ padding: '0 ' + v('space-6') }}>
        <div style={{ marginBottom: v('space-3') }}><Mark size="icon" /></div>
        <Text role="title">{COPY.emptyTitle}</Text>
        <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2'), marginTop: v('space-3') }}>
          {COPY.examples.map((one) => <Text key={one} role="body" tone="text-secondary">{one}</Text>)}
        </div>
      </div>
      <div style={{ marginTop: v('space-4') }}>
        <Row leading="mic" title={COPY.record} subtitle={COPY.recordLine} />
        <Row leading="wave" title={COPY.live} subtitle={COPY.liveLine} divider={false} />
      </div>
      <Text role="caption" tone="text-secondary" style={{ padding: v('space-2') + ' ' + v('space-6') + ' 0' }}>{COPY.sent + PROVIDER + COPY.kept}</Text>
    </div>
  );
  const permission = (
    /* on the bar's space-4 edge; space-2 inside, as the rows of Deeds, so the words stand on the gutter */
    <div style={{ ...card(true), padding: v('space-4') + ' ' + v('space-2') }}>
      <Note title={COPY.micTitle} body={COPY.micBody}>
        <div style={{ marginTop: v('space-3') }}><Button kind="secondary" size="control-sm" icon="external">{COPY.micAction}</Button></div>
      </Note>
    </div>
  );

  /* Live mode over the house: the last thing each side said, beside the microphone button.
     status, line: a state of live mode in place of words (alert: a failure, led by the alert mark); action:
     the button of the state. heard: the user's words; said: the assistant's. about: the action it asks about.
     did: its actions, each with "Undo". ask: it waits for OK; the word of the button that does it.
     The user's words are the chat's bubble (Bubble over), standing on its own at the right above the card,
     space-2 apart; alone it is all there is (pending: still being said, the outline). The card is the
     assistant's side. */
  function LiveCard({ alert, status, line, action, heard, pending, about, said, did = [], ask }) {
    const tall = Boolean(did.length || ask || action);
    const bubble = heard ? <div style={{ display: 'flex', justifyContent: 'flex-end' }}><Bubble pending={pending} over>{heard}</Bubble></div> : null;
    if (!(status || action || about || said || did.length || ask)) { return bubble; }
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2') }}>
      {bubble}
      <div style={{ ...card(tall), minHeight: v('size-mic'), boxSizing: 'border-box', boxShadow: v('shadow-1'), padding: v('space-3') + ' ' + v('space-4'), display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {status ? (
          <div style={{ display: 'flex', gap: v('space-2'), alignItems: 'flex-start' }}>
            {alert ? <Icon name="alert" size="icon-sm" tone="danger" /> : null}
            <div style={{ flex: 1, minWidth: 0 }}>
              <Text role="label">{status}</Text>
              {line ? <Text role="caption" tone="text-secondary">{line}</Text> : null}
            </div>
          </div>
        ) : null}
        {action ? <div style={{ marginTop: v('space-3') }}><Button kind="secondary" size="control-sm" icon="external">{action}</Button></div> : null}
        {about ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
            {lead(about, true)}<Text role="caption" tone="text-secondary">{about.line}</Text>
          </div>
        ) : null}
        {said ? <Text role="body" style={{ marginTop: about ? v('space-1') : 0 }}>{said}</Text> : null}
        {did.map((one) => (
          <div key={one.title} style={{ display: 'flex', alignItems: 'center', gap: v('space-2'), marginTop: said ? v('space-2') : 0, minHeight: v('size-control-sm') }}>
            {lead(one, true)}
            <Text role="label" style={{ flex: 1, minWidth: 0 }}>{one.title}</Text>
            {one.fail ? null : undo}
          </div>
        ))}
        {ask ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: v('space-2'), marginTop: v('space-3') }}>
            <Button kind="quiet">{COPY.cancel}</Button>
            <Button kind="danger">{ask}</Button>
          </div>
        ) : null}
      </div>
      </div>
    );
  }

  /* The panel under the house, by level (sample content). */
  const PANEL = {
    home: (time, stale) => (
      <div>
        <PanelHead title={HOME.title} summary={stale ? HOME.stale : HOME[time]} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
          {ACTIONS.map((one) => <ActionTile key={one.label} icon={one.icon} label={one.label} state={stale ? 'disabled' : 'default'} />)}
        </div>
      </div>
    ),
    room: (time, stale, all) => (
      <div>
        <PanelHead title={ROOM.name} summary={ROOM.summary} light={ROOM.lights} trailing={<IconButton icon="close" kind="fill" />} />
        <DeviceList devices={all ? DEVICES : DEVICES.slice(0, AT_REST)} lamps="tiles" />
      </div>
    ),
    lamp: (time, stale, all, level) => <LampPanel lamp={{ ...LAMP, ...LEVEL[level || 'after'] }} on more={false} />
  };

  /* A house screen with live mode. level: home | room | lamp. live: one of LIVE, shown in the live card.
     mic: the state of the microphone button, or false. The card stands left of the button on one bottom line,
     space-4 from the button's edge (its listening ring is inside the button), so the button keeps its place while
     the card grows: on a phone in the sheet's notice line, with the button passed inside the notice so it stays
     on the card's bottom line (asked for: Sheet notice, spec 9); on a tablet beside the button at the bottom
     right of the model's area (HouseScreen beside). */
  const stage = (level, time, extra = {}) => () => {
    const mic = extra.mic === undefined ? 'idle' : extra.mic;
    const card = extra.live ? <LiveCard {...extra.live} /> : null;
    const pair = card && !extra.tablet ? (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: v('space-4') }}>
        <div style={{ flex: 1, minWidth: 0 }}>{card}</div>
        <Mic state={mic} />
      </div>
    ) : null;
    return (
      <HouseScreen
        time={time} tablet={extra.tablet} view={VIEW[level]} stale={extra.stale} banner={extra.stale ? 'offline' : null}
        fit={Boolean(extra.tablet && level === 'lamp')} light={level === 'room' ? ROOM.lights : null} mic={pair ? false : mic}
        notice={pair || (extra.tablet ? card : null)} beside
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

  TH.board('assistant', 'as-chat-empty', page('Chat: the conversation is empty', 'R-1, R-4, R-8.1, R-15.3', chat({ intro: intro })));
  TH.board('assistant', 'as-chat-typing', page('Chat: text written', 'R-1.1, R-8.2', chat({ intro: intro, bar: 'typed', keyboard: true, scrolled: true })));
  TH.board('assistant', 'as-chat-waiting', page('Chat: waiting for the answer', 'R-1.1, R-30.1', chat({ talk: TALK.waiting })));
  TH.board('assistant', 'as-chat-content', page('Chat: the one conversation', 'R-1.2, R-2.1, R-2.3, R-12.1, R-13.4, R-22.1, R-22.4, R-27, R-28.1, R-28.2, R-29.1, R-29.2, R-29.4, R-30.2', chat({ talk: TALK.content })));
  TH.board('assistant', 'as-chat-days', page('Chat: two days, 12-hour times', 'R-2.2, R-28.1 to R-28.3, R-29.3', chat({ talk: TALK.days, twelve: true })));
  TH.board('assistant', 'as-chat-undone', page('Chat: an action undone', 'R-12.2, R-12.3, R-12.5, R-12.7', chat({ talk: TALK.undone })));
  TH.board('assistant', 'as-chat-scrolled', page('Chat: the end of a long conversation', 'R-12.1, R-12.7, R-27.1, R-28.2', chat({ talk: TALK.scrolled, scrolled: true, under: true })));
  TH.board('assistant', 'as-chat-asks', page('Chat: asks which room; only the home and the app', 'R-7.3, R-22.3, R-23.1', chat({ talk: TALK.asks, scrolled: true, under: true })));
  TH.board('assistant', 'as-chat-confirm', page('Chat: waits for OK', 'R-11.1 to R-11.4, R-11.7, R-11.8', chat({ talk: TALK.confirm })));
  TH.board('assistant', 'as-chat-confirmed', page('Chat: OK not given, OK given', 'R-11.5, R-11.6, R-12.4, R-12.6', chat({ talk: TALK.confirmed })));
  TH.board('assistant', 'as-chat-recording', page('Chat: recording', 'R-8.1, R-9.1', chat({ talk: TALK.recorded, bar: 'recording' })));
  TH.board('assistant', 'as-chat-recorded', page('Chat: transcript and written answer', 'R-9.1 to R-9.3', chat({ talk: TALK.recorded })));
  TH.board('assistant', 'as-chat-live', page('Chat: live mode', 'R-6.2 to R-6.4, R-8.3, R-10.3, R-18', chat({ talk: TALK.live, bar: 'live' })));
  TH.board('assistant', 'as-chat-spoken', page('Chat: what was said with the microphone button', 'R-15.2', chat({ talk: TALK.spoken })));
  TH.board('assistant', 'as-chat-unreachable', page('Chat: couldn\'t reach the assistant', 'R-20.1 to R-20.3', chat({ talk: TALK.lost })));
  TH.board('assistant', 'as-chat-permission', page('Chat: the microphone is not allowed', 'R-21.1, R-21.2', chat({ talk: FIRST.slice(0, 5), above: permission })));
  TH.board('assistant', 'as-chat-unheard', page('Chat: didn\'t catch that', 'R-21.3', chat({ talk: TALK.recorded, above: <Snackbar text={COPY.unheard} /> })));
  TH.board('assistant', 'as-chat-offline', page('Chat: Home Assistant not connected', 'R-19.1', chat({ talk: TALK.offline, banner: 'offline' })));
  TH.board('assistant', 'as-chat-failed', page('Chat: a command failed', 'R-14.3', chat({ talk: TALK.failed })));
  TH.board('assistant', 'as-chat-off', page('Chat: the assistant is off', 'R-3.1, R-16.1, R-16.2', stop(COPY.offTitle, COPY.offBody)));
  TH.board('assistant', 'as-chat-noprovider', page('Chat: no provider set up', 'R-17.2', stop(COPY.setupTitle, COPY.setupBody)));
  TH.board('assistant', 'as-chat-content-tablet', wide('Chat, tablet', 'R-1, R-12.1, R-29', chat({ talk: TALK.tablet, tablet: true })));

  /* ---- Boards: the microphone button over the house ------------------------------------------------ */
  const house = (title, covers, time, render, size) => ({ title: title, covers: covers, size: size || TH.SIZE.phone, bg: 'canvas', house: time, render: render });

  TH.board('assistant', 'as-mic-hidden-night', house('No microphone button: assistant off or no provider', 'R-3.2, R-17.1', 'night', stage('home', 'night', { mic: false })));
  TH.board('assistant', 'as-mic-listening', house('Live mode at home level', 'R-5.1, R-6.1, R-7.4', 'day', stage('home', 'day', { mic: 'listening', live: LIVE.home })));
  TH.board('assistant', 'as-mic-listening-night', house('Live mode at room level', 'R-5.2, R-7.1', 'night', stage('room', 'night', { mic: 'listening', live: LIVE.room })));
  TH.board('assistant', 'as-mic-saying', house('Live mode: the user\'s words while they are said', 'R-6.3', 'day', stage('room', 'day', { mic: 'listening', live: LIVE.saying })));
  TH.board('assistant', 'as-mic-heard-night', house('Live mode: the user\'s words, the answer on its way', 'R-6.3, R-10.1', 'night', stage('room', 'night', { mic: 'thinking', live: LIVE.heard })));
  TH.board('assistant', 'as-mic-answer-night', house('Live mode: the view moved to the lamp', 'R-5.3, R-6.2, R-7.2, R-10.2, R-12.1, R-13.1, R-14.1, R-14.2', 'night', stage('lamp', 'night', { mic: 'listening', live: LIVE.answer })));
  TH.board('assistant', 'as-mic-several', house('Live mode: several rooms changed, home level', 'R-2.1, R-13.3', 'day', stage('home', 'day', { mic: 'listening', live: LIVE.several })));
  TH.board('assistant', 'as-mic-scene-night', house('Live mode: a scene for the room looked at', 'R-2.3, R-22.2, R-22.4', 'night', stage('room', 'night', { mic: 'listening', live: LIVE.scene })));
  TH.board('assistant', 'as-mic-confirm-night', house('Live mode: waits for OK', 'R-11.2, R-11.5, R-11.6', 'night', stage('room', 'night', { mic: 'listening', live: LIVE.confirm })));
  TH.board('assistant', 'as-mic-unheard', house('Live mode: didn\'t catch that', 'R-21.3', 'day', stage('home', 'day', { mic: 'listening', live: LIVE.unheard })));
  TH.board('assistant', 'as-mic-permission', house('The microphone is not allowed', 'R-21.1', 'day', stage('home', 'day', { live: LIVE.denied })));
  TH.board('assistant', 'as-mic-unreachable', house('Live mode: couldn\'t reach the assistant', 'R-20.1, R-20.2', 'day', stage('home', 'day', { live: LIVE.lost })));
  TH.board('assistant', 'as-mic-offline-night', house('Live mode: Home Assistant not connected', 'R-19.1', 'night', stage('home', 'night', { mic: 'listening', stale: true, live: LIVE.offline })));
  TH.board('assistant', 'as-mic-failed-night', house('Live mode: a command failed', 'R-14.3', 'night', stage('lamp', 'night', { mic: 'listening', live: LIVE.failed, level: 'before' })));
  TH.board('assistant', 'as-mic-listening-night-tablet', house('Live mode at room level, tablet', 'R-5.2, R-7.1', 'night', stage('room', 'night', { mic: 'listening', live: LIVE.room, tablet: true }), TH.SIZE.tablet));
  TH.board('assistant', 'as-mic-answer-night-tablet', house('Live mode: the view moved to the lamp, tablet', 'R-12.1, R-13.1', 'night', stage('lamp', 'night', { mic: 'listening', live: LIVE.answer, tablet: true }), TH.SIZE.tablet));
})();
