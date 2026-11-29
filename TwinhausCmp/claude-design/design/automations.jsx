/*
 * twinhaus feature boards: automations. Section "automations", prefix au.
 * Spec: 15-automations-spec.md. Brief: automations-brief.md.
 * Uses the shared components of window.TH: Page, Row, SectionTitle, Reason, Note, Field, Button, IconButton,
 * Switch, Segmented, LightDot, StateBlock, Dialog, TimePicker, DatePicker. The cleaning schedule is the page the vacuum section
 * draws (vc-schedule-*); it is not drawn again here.
 * Local compositions (spec section 9): Chart, Change, Lines, Days (the vacuum's day tiles), Figure, Foot,
 * HeatForm, Form, List.
 *
 * Boards (requirement ids)
 *   au-list-content       Automations: the holiday switch, every automation with its switch (R-1.1, R-1.3, R-17, R-18.1, R-18.2)
 *   au-list-empty         no automation yet: the offer to create one (R-1.2)
 *   au-list-holiday       the holiday pause is on: the heating schedules say so (R-8.1, R-8.4)
 *   au-list-offline       not connected: view only (R-15.1 to R-15.3)
 *   au-create-content     the templates and the blank "when... then..." (R-2.1)
 *   au-create-presence    the same while a presence simulation exists (R-9.10)
 *   au-heat-blank         a new heating schedule: one line for all 7 days, no radiator yet (R-6.5, R-19.1)
 *   au-heat-content       a heating schedule: the line of Mon to Fri, one change picked (R-5.1, R-5.3, R-5.7, R-5.8, R-6.1, R-13.1)
 *   au-heat-weekend       the other line of the same schedule (R-5.4)
 *   au-heat-newline       a line that was just added and has no day yet (R-5.3)
 *   au-heat-fahrenheit    the other units: degrees Fahrenheit, 12-hour (R-5.5, R-5.6)
 *   au-heat-saving        Home Assistant is asked (R-3.1, R-5.2)
 *   au-heat-failed        publishing failed: the previous version stays (R-14.1 to R-14.3)
 *   au-heat-offline       not connected: the line can be read, nothing can be changed (R-15.2)
 *   au-heat-delete        delete asks first (R-13.2 to R-13.5)
 *   au-details-content    the radiators of a heating schedule: shared, moved, not linked (R-4.1, R-6.2, R-6.3, R-6.7, R-20.1)
 *   au-holiday-off        Holiday: no return date yet (R-7.1, R-7.2)
 *   au-holiday-set        a return date and a temperature: it can be switched on (R-7.2, R-7.4)
 *   au-holiday-date       "Back on" opens the shared DatePicker: today ringed, a day after it picked (R-7.2, R-7.3)
 *   au-holiday-early      a date that is not after today (R-7.3)
 *   au-holiday-on         the pause runs: until when, and the way to end it now (R-8.2, R-8.3, R-8.5)
 *   au-presence-off       presence simulation: rooms, an end, "Start" (R-9.1, R-9.4, R-9.5)
 *   au-presence-running   it runs: "Stop" (R-9.2, R-9.3, R-9.9)
 *   au-light-blank        a new lighting schedule: nothing picked (R-2.2, R-10)
 *   au-light-content      a lighting schedule: rooms, on, off, days (R-10.1 to R-10.4, R-13.1)
 *   au-light-time         "Switch on" opens the shared TimePicker (R-10.2)
 *   au-light-changed      it was changed in Home Assistant: publish the app's version again (R-18.1, R-18.3)
 *   au-light-failed       publishing failed (R-14.1 to R-14.3)
 *   au-timer-content      a timer: devices and minutes (R-11.1, R-11.2, R-11.3)
 *   au-blank-empty        the blank "when... then..." (the page "Your own"): nothing picked (R-2.3)
 *   au-blank-sunset       when the sun sets, then a scene (R-16.2, R-16.5)
 *   au-blank-time         when at a time on chosen days, then a device action (R-16.1, R-16.4)
 *   au-when-content       what can start it (R-16.1 to R-16.3)
 *   au-then-content       what it can do (R-16.4, R-16.5)
 *   au-rooms-content      rooms and zones to pick (R-2.4)
 *   au-devices-content    the devices of a timer to pick (R-11.2)
 *   au-name-content       the name of an automation (R-19.1, R-19.2)
 *   au-name-empty         an empty name is refused (R-19.3)
 */
(function () {
  const v = TH.v;
  const { Text, Button, IconButton, Switch, Segmented, LightDot, Row, SectionTitle, Reason, StateBlock, Dialog, Note, Field, Page, TimePicker, DatePicker } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------------- */
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  /* The chart's y axis is a window around the schedule: from its lowest to its highest level over all its
     lines, plus a margin (2 degrees Celsius, 4 Fahrenheit), in whole degrees, at least 10 (20) tall, the
     same for every line of the schedule. The sample schedule goes from 17.0 to 21.5 (63 to 71). */
  const RANGE = { celsius: { min: 15, max: 25, low: '15°', high: '25°' }, fahrenheit: { min: 57, max: 77, low: '57°', high: '77°' } };
  /* The labels under the chart, at 0, 6, 12, 18 and 24 hours, in the time format of Settings > Units. */
  const HOURS = { h24: ['00:00', '06:00', '12:00', '18:00', '24:00'], h12: ['12 am', '6 am', '12 pm', '6 pm', '12 am'] };
  const SLOTS = 48;      /* half hours in a day: the x axis */
  const TAGGED = 5;      /* a stretch of at least this many half hours has its temperature written above it */
  /* A line: the days it is added to, its name in the tabs, and its changes. A change: at (half hours from
     midnight), from (as shown), temp (number), text (as shown). The first change is at midnight. */
  const change = (at, from, temp, text) => ({ at: at, from: from, temp: temp, text: text });
  const WEEK_CHANGES = [change(0, '00:00', 17, '17.0°'), change(13, '06:30', 21, '21.0°'), change(17, '08:30', 18, '18.0°'), change(34, '17:00', 21.5, '21.5°'), change(45, '22:30', 17, '17.0°')];
  const LINES = {
    flat: { days: DAYS, tab: 'Every day', changes: [change(0, '00:00', 20, '20.0°')] },
    week: { days: WEEK, tab: 'Mon to Fri', changes: WEEK_CHANGES },
    weekend: { days: ['Sat', 'Sun'], tab: 'Sat, Sun', changes: [change(0, '00:00', 17, '17.0°'), change(16, '08:00', 21, '21.0°'), change(46, '23:00', 17, '17.0°')] },
    added: { days: [], tab: 'No days', changes: WEEK_CHANGES },
    weekF: {
      days: WEEK, tab: 'Mon to Fri',
      changes: [change(0, '12:00 am', 63, '63°'), change(13, '6:30 am', 70, '70°'), change(17, '8:30 am', 64, '64°'), change(34, '5:00 pm', 71, '71°'), change(45, '10:30 pm', 63, '63°')]
    }
  };
  const SHARED = 'Heating schedule: Living room, Office';
  const FAILED = { tone: 'danger', title: 'Couldn\'t save the automation in Home Assistant' };
  /* One entry per state of the heating schedule's page. lines: its lines, line: the one on show, picked: the
     index of the picked change. hint: the line under the days. says, note, button: the message place and
     "Save schedule". remove: the schedule exists. offline: nothing can be changed. */
  const HEAT_NEW = { title: 'New heating schedule', name: 'Heating schedule', radiators: 'Pick the radiators that follow it', lines: ['flat'], line: 'flat', picked: 0, hint: 'Every day follows this line' };
  const HEAT_OLD = {
    title: 'Heating schedule', name: SHARED, radiators: 'Radiator, Desk radiator, Corner radiator', remove: true,
    lines: ['week', 'weekend'], line: 'week', picked: 1, hint: 'Tap a day to move it to this line'
  };
  const HEAT = {
    blank: { ...HEAT_NEW, button: 'disabled', says: 'It can be saved once a radiator follows it' },
    content: HEAT_OLD,
    weekend: { ...HEAT_OLD, line: 'weekend', picked: 1 },
    newline: { ...HEAT_OLD, lines: ['week', 'weekend', 'added'], line: 'added', picked: 3, hint: 'Pick the days for this line', says: 'A line without a day is not saved' },
    fahrenheit: { ...HEAT_OLD, lines: ['weekF', 'weekend'], line: 'weekF', unit: 'fahrenheit', clock: 'h12' },
    saving: { ...HEAT_OLD, button: 'loading' },
    failed: { ...HEAT_OLD, note: { ...FAILED, body: 'The schedule stays as it was' } },
    offline: { ...HEAT_OLD, offline: true, remove: false, button: 'disabled', says: 'Home Assistant isn\'t connected, so the schedule can\'t be changed' }
  };
  /* The radiators on the page "Radiators", by room. picked: follows this schedule. other: the schedule it
     follows now, or leaves for this one. gone: no longer linked; those stand last and apart. */
  const RADIATORS = [
    { name: 'Window radiator', room: 'Bedroom', other: 'Follows Heating schedule: Bedroom' },
    { name: 'Radiator', room: 'Living room', picked: true },
    { name: 'Desk radiator', room: 'Office', picked: true },
    { name: 'Corner radiator', room: 'Office', picked: true, other: 'Moves here from Heating schedule: Bedroom' },
    { name: 'Towel radiator', room: 'Bathroom', gone: true }
  ];
  /* Every automation made in the app, by name. does: what it does, in one line. heat: a heating schedule
     (the holiday pauses it). changed: it was changed or deleted in Home Assistant's own editor. */
  const AUTOMATIONS = [
    { name: 'Cleaning schedule: Living room, Hall', does: 'Sat, 10:30', on: false },
    { name: 'Cleaning schedule: Whole home', does: 'Mon to Fri, 09:00', on: true },
    { name: 'Heating schedule: Bedroom', does: '1 radiator, the same every day', on: true, heat: true },
    { name: SHARED, does: '3 radiators, 2 lines over the week', on: true, heat: true },
    { name: 'Lighting schedule: Hall', does: 'Mon to Fri, on 17:30, off 23:00', on: true, changed: true },
    { name: 'Presence simulation', does: 'Living room and Hall', on: false },
    { name: 'Sunset scene', does: 'At sunset, Dusk in Whole home', on: true },
    { name: 'Timer: Floor lamp, Soundbar', does: 'Switches off in 30 min', on: true }
  ];
  const LIST = { content: {}, empty: { none: true }, holiday: { holiday: true }, offline: { stale: true } };
  const TEMPLATES = [
    { title: 'Heating schedule', subtitle: 'Temperatures over the day for the radiators you pick' },
    { title: 'Lighting schedule', subtitle: 'Lights on and off at set times' },
    { title: 'Presence simulation', subtitle: 'Lights go on and off while nobody is home', once: true },
    { title: 'Timer', subtitle: 'Switches devices off after some minutes' },
    { title: 'Cleaning schedule', subtitle: 'The robot vacuum cleans on set days' }
  ];
  /* A zone is picked as a zone (whatever rooms it has when the automation runs); picking its rooms one by
     one does not check it. */
  const ZONES = [{ title: 'Living area', subtitle: 'Hall, Living room' }];
  const ROOMS = [{ title: 'Living room', picked: true }, { title: 'Bedroom' }, { title: 'Bathroom' }, { title: 'Office' }, { title: 'Hall', picked: true }];
  /* What a timer can switch off: lamps, speakers and radiators, by room. */
  const DEVICES = [
    { kind: 'lamp', title: 'Bedside lamp', subtitle: 'Bedroom' }, { kind: 'radiator', title: 'Window radiator', subtitle: 'Bedroom' },
    { kind: 'lamp', title: 'Ceiling light', subtitle: 'Hall' }, { kind: 'lamp', title: 'Floor lamp', subtitle: 'Living room', picked: true },
    { kind: 'lamp', title: 'Dining pendant', subtitle: 'Living room' }, { kind: 'radiator', title: 'Radiator', subtitle: 'Living room' },
    { kind: 'speaker', title: 'Soundbar', subtitle: 'Living room', picked: true }, { kind: 'lamp', title: 'Desk lamp', subtitle: 'Office' }
  ];
  const WHEN = [
    { title: 'At a time', subtitle: 'On the days you pick', trailing: 'choice' }, { title: 'At sunrise', trailing: 'choice' },
    { title: 'At sunset', trailing: 'check' },
    { title: 'When a device changes', subtitle: 'A lamp switches on, a speaker starts to play', trailing: 'chevron' }
  ];
  const THEN = [
    { title: 'Apply a scene', subtitle: 'Of a room or a zone' }, { leading: 'lamp', title: 'Lamps', subtitle: 'On, off, brightness and colour' },
    { leading: 'radiator', title: 'Radiators', subtitle: 'A temperature' }, { leading: 'speaker', title: 'Speakers', subtitle: 'Play, pause and the volume' },
    { leading: 'vacuum', title: 'Robot vacuum', subtitle: 'Start, stop and dock' }
  ];

  /* The forms that are rows, day tiles and one figure. parts, in order: ['row', { title, subtitle, value }],
     ['title', words], ['days', picked days], ['figure', { text, unit, caption }]. says, error, note: the
     message place. action, kind, button: the button. remove: it exists, so it can be deleted. */
  const row = (title, subtitle, value) => ['row', { title: title, subtitle: subtitle, value: value }];
  const name = (text) => row('Name', text);
  const HOLIDAY_INTRO = 'The heating schedules pause and every radiator stays at one temperature until you are back';
  const holiday = (date, rest) => ({
    title: 'Holiday', lead: HOLIDAY_INTRO, action: 'Pause schedules',
    parts: [row('Back on', null, date), ['figure', { text: '16.0°', caption: 'Every radiator, while you are away' }]], ...rest
  });
  const light = (rest) => ({
    title: 'Lighting schedule', action: 'Save schedule', remove: true,
    parts: [row('Rooms', 'Hall'), row('Switch on', null, '17:30'), row('Switch off', null, '23:00'), ['days', WEEK], name('Lighting schedule: Hall')],
    says: 'Lights in Hall go on at 17:30 and off at 23:00 on Mon to Fri', ...rest
  });
  const presence = (rest) => ({
    title: 'Presence simulation', remove: true,
    parts: [row('Rooms', 'Living room, Hall'), row('Ends', null, 'When I stop it'), name('Presence simulation')], ...rest
  });
  const blank = (rest) => ({ title: 'Your own', action: 'Save automation', ...rest });
  const FORM = {
    'holiday-off': holiday('Pick a date', { button: 'disabled' }),
    'holiday-set': holiday('6 Dec', { says: 'The schedules run again on 6 Dec at 00:00. Lighting and cleaning schedules keep running' }),
    'holiday-early': holiday('Today, 29 Nov', { button: 'disabled', error: 'Pick a date after today' }),
    'holiday-on': holiday('6 Dec', {
      lead: 'Paused until 6 Dec', running: true, action: 'Resume schedules now', kind: 'secondary', says: 'Resuming puts the radiators back on their schedules at once'
    }),
    'presence-off': presence({ action: 'Start', says: 'Lamps in Living room and Hall go on and off at random times while it is dark. Other lamps stay as they are' }),
    'presence-running': presence({
      lead: 'Running until 12 Dec', running: true, action: 'Stop', says: 'When it stops, the lamps it switched on go off',
      parts: [row('Rooms', 'Living room, Hall'), row('Ends', null, '12 Dec'), name('Presence simulation')]
    }),
    'light-blank': {
      title: 'New lighting schedule', action: 'Save schedule', button: 'disabled',
      parts: [row('Rooms', 'Pick rooms or zones'), row('Switch on', null, '18:00'), row('Switch off', null, '23:00'), ['days', []], name('Lighting schedule')]
    },
    'light-content': light(),
    'light-changed': light({
      action: 'Publish again', note: { tone: 'caution', title: 'Changed in Home Assistant', body: 'The version in the app counts. Publish it to put it back' }
    }),
    'light-failed': light({ note: { ...FAILED, body: 'The schedule stays as it was' } }),
    'timer-content': {
      title: 'New timer', action: 'Start timer',
      parts: [row('Devices', 'Floor lamp, Soundbar'), ['figure', { text: '30', unit: 'min', caption: 'Until they switch off' }], name('Timer: Floor lamp, Soundbar')],
      says: 'Floor lamp and Soundbar switch off 30 minutes after you start it. Then the timer leaves the list'
    },
    'blank-empty': blank({
      button: 'disabled',
      parts: [['title', 'When'], row('Pick what starts it'), ['title', 'Then'], row('Pick what it does'), ['gap'], name('Named after what you pick')]
    }),
    'blank-sunset': blank({
      parts: [['title', 'When'], row('At sunset'), ['title', 'Then'], row('Apply a scene', 'Dusk, Whole home'), ['gap'], name('Sunset scene')],
      says: 'Applies Dusk in Whole home every day when the sun sets'
    }),
    'blank-time': blank({
      parts: [
        ['title', 'When'], row('At a time', null, '22:30'), ['days', ['Mon', 'Tue', 'Wed', 'Thu', 'Sun']],
        ['title', 'Then'], row('Switch off', 'Floor lamp, Dining pendant'), ['gap'], name('Living room lamps off')
      ],
      says: 'Switches off Floor lamp and Dining pendant at 22:30 on Mon to Thu and Sun'
    })
  };

  const COPY = {
    page: 'Automations', create: 'New automation', holiday: 'Holiday', holidayOff: 'Pauses the heating schedules', holidayOn: 'Until 6 Dec, radiators at 16.0°',
    paused: 'Paused until 6 Dec', changed: 'Changed in Home Assistant',
    emptyTitle: 'No automations yet', emptyBody: 'Start from a template, or build one from a when and a then',
    offline: 'Home Assistant isn\'t connected, so nothing can be created or changed',
    blank: 'Your own', blankHelp: 'What starts it and what it does', once: 'There is one already. Open it in the list to start it',
    add: 'New', runs: 'Home Assistant runs them, also while this phone is off', zones: 'Zones', whole: 'Whole home',
    oneLine: 'One line for every day', addLine: 'Add a line',
    from: 'From', addChange: 'Add a change', removeChange: 'Remove', save: 'Save schedule', noDays: 'Pick at least one day',
    remove: 'Delete', deleteTitle: 'Delete ' + SHARED + '?', deleteBody: 'Home Assistant stops running it. Its radiators keep the temperature they have',
    nameLabel: 'Name', radiators: 'Radiators', goneBody: '. Not linked any more, so the schedule skips it',
    nameField: 'Name of the automation', nameHelp: 'It is listed under this name', nameError: 'An automation needs a name', nameAction: 'Use this name',
    rooms: 'Rooms', devices: 'Devices', when: 'When', then: 'Then', device: 'Or a device'
  };

  const gutter = { padding: '0 ' + v('space-6') };
  const BLANK = ' ';   /* keeps a line that has nothing to say, so nothing under it moves */
  /* A leading "1" at display size starts a little inside its box; this hangs it on the gutter (raw, spec 12). */
  const HANG = '-0.06em';
  const pct = (part, of) => (100 * part / of) + '%';

  /* ---- The line of a heating schedule ---------------------------------------------------------------- */
  /* Temperature over the 24 hours as levels: a thick stroke where the temperature holds, a thin one where it
     changes. picked: the change that has the thumb, at the corner where its temperature starts; its hours are
     a band. still: view only, no thumb and no band. */
  function Chart({ line, unit = 'celsius', clock = 'h24', picked, still }) {
    const range = RANGE[unit];
    const span = range.max - range.min;
    const changes = line.changes;
    const end = (i) => (i + 1 < changes.length ? changes[i + 1].at : SLOTS);
    const y = (temp) => range.max - temp;
    const area = 'M0 ' + span + changes.map((c, i) => 'V' + y(c.temp) + 'H' + end(i)).join('') + 'V' + span + 'Z';
    const levels = changes.map((c, i) => 'M' + c.at + ' ' + y(c.temp) + 'H' + end(i)).join('');
    const steps = changes.slice(1).map((c, i) => 'M' + c.at + ' ' + y(changes[i].temp) + 'V' + y(c.temp)).join('');
    const stroke = (width) => ({ fill: 'none', stroke: v('heat'), strokeWidth: v(width) });
    const one = changes[picked];
    const edge = { position: 'absolute', right: 0 };
    /* The thumb of the change at midnight stays inside the chart: it can't move sideways. */
    const thumbLeft = one.at === 0 ? 'calc(' + v('size-thumb') + ' / 2)' : pct(one.at, SLOTS);
    return (
      <div style={{ ...gutter, marginTop: v('space-3') }}>
        <div style={{
          position: 'relative', height: 'calc(4 * ' + v('space-12') + ')',
          borderTop: v('border') + ' solid ' + v('hairline'), borderBottom: v('border') + ' solid ' + v('hairline-strong')
        }}>
          {[1, 2, 3].map((quarter) => (
            <div key={quarter} style={{ position: 'absolute', top: '100%', height: v('space-1'), left: pct(quarter, 4), width: v('border'), background: v('hairline-strong') }} />
          ))}
          {still || changes.length < 2 ? null : <div style={{ position: 'absolute', top: 0, bottom: 0, left: pct(one.at, SLOTS), width: pct(end(picked) - one.at, SLOTS), background: v('fill') }} />}
          <svg viewBox={'0 0 ' + SLOTS + ' ' + span} preserveAspectRatio="none" aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', overflow: 'visible' }}>
            <path d={area} style={{ fill: v('fill') }} />
            <path d={steps} vectorEffect="non-scaling-stroke" style={stroke('border-focus')} />
            <path d={levels} vectorEffect="non-scaling-stroke" style={stroke('size-track')} />
          </svg>
          <Text role="caption" tone="text-secondary" style={{ ...edge, top: 0, paddingTop: v('space-1') }}>{range.high}</Text>
          <Text role="caption" tone="text-secondary" style={{ ...edge, bottom: 0, paddingBottom: v('space-1') }}>{range.low}</Text>
          {changes.map((c, i) => ((i === picked && !still) || end(i) - c.at < TAGGED ? null : (
            <Text key={c.at} role="caption" tone="text-secondary" style={{
              position: 'absolute', left: pct((c.at + end(i)) / 2, SLOTS), top: pct(y(c.temp), span), transform: 'translate(-50%, -100%)', paddingBottom: v('space-2'), whiteSpace: 'nowrap'
            }}>{c.text}</Text>
          )))}
          {still ? null : (
            <div style={{
              position: 'absolute', left: thumbLeft, top: pct(y(one.temp), span), transform: 'translate(-50%, -50%)',
              width: v('size-thumb'), height: v('size-thumb'), borderRadius: v('radius-full'), background: v('knob'),
              border: v('border') + ' solid ' + v('hairline'), boxShadow: v('shadow-1'), display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}><LightDot tone="heat" /></div>
          )}
        </div>
        <div style={{ position: 'relative', marginTop: v('space-2') }}>
          <Text role="caption">{BLANK}</Text>
          {HOURS[clock].map((hour, i) => (
            <Text key={i} role="caption" tone="text-secondary" style={{ position: 'absolute', top: 0, left: pct(i, 4), whiteSpace: 'nowrap', transform: 'translateX(' + (i === 0 ? '0' : i === 4 ? '-100%' : '-50%') + ')' }}>{hour}</Text>
          ))}
        </div>
      </div>
    );
  }

  /* The picked change in words and exact controls: when it starts (a time picker), its temperature in the
     radiators' steps, and under them a new change and removing this one. The first change starts at
     midnight and stays. off: not connected. */
  function Change({ one, first, off }) {
    const look = (can) => (can && !off ? 'default' : 'disabled');
    return (
      <div style={{ ...gutter, marginTop: v('space-3') }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
          <Text role="caption" tone="text-secondary">{COPY.from}</Text>
          <Button kind="secondary" size="control-sm" state={look(!first)}>{one.from}</Button>
          <span style={{ flex: 1 }} />
          <Text role="title" tone={off ? 'text-secondary' : 'text'} style={{ marginRight: v('space-2') }}>{one.text}</Text>
          <IconButton icon="minus" kind="fill" state={look(true)} />
          <IconButton icon="plus" kind="fill" state={look(true)} />
        </div>
        <div style={{ display: 'flex', gap: v('space-2'), marginTop: v('space-3') }}>
          <Button kind="secondary" size="control-sm" state={look(true)}>{COPY.addChange}</Button>
          <Button kind="quiet" size="control-sm" state={look(!first)}>{COPY.removeChange}</Button>
        </div>
      </div>
    );
  }

  /* The lines of the schedule, named by their days, and the way to one more: always in words, without a
     plus (the plus on this page raises the temperature). */
  function Lines({ keys, current, off }) {
    return (
      <div style={{ ...gutter, display: 'flex', alignItems: 'center', gap: v('space-2'), marginTop: v('space-2') }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {keys.length > 1 ? <Segmented options={keys.map((key) => LINES[key].tab)} value={LINES[current].tab} /> : <Text role="body">{COPY.oneLine}</Text>}
        </div>
        <Button kind="quiet" size="control-sm" state={off ? 'disabled' : 'default'}>{COPY.addLine}</Button>
      </div>
    );
  }

  /* The days of the week, each on or off: the tiles of the vacuum's cleaning schedule (09-vacuum-spec.md, 4).
     off (not connected): flat, like a disabled primary button. A day that is on keeps its words and the
     deeper fill, one that is not steps back, so the days can still be read. */
  function Days({ chosen, hint, off, tight }) {
    return (
      <div style={{ ...gutter, marginTop: v('space-4') }}>
        <div style={{ display: 'flex', gap: v('space-1') }}>
          {DAYS.map((day) => {
            const on = chosen.indexOf(day) >= 0;
            return (
              <div key={day} style={{
                ...TH.type('label'), flex: 1, height: v('size-control'), borderRadius: v('radius-sm'), display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: off ? v(on ? 'fill-pressed' : 'fill') : on ? v('inverse') : v('fill'),
                color: off ? v(on ? 'text' : 'text-tertiary') : on ? v('text-on-inverse') : v('text')
              }}>{day}</div>
            );
          })}
        </div>
        <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-2'), marginBottom: tight ? 0 : v('space-2') }}>{hint || BLANK}</Text>
      </div>
    );
  }

  /* The message place and the button. The place is always size-control high (two lines of caption, or a
     Note), so the button never moves; it is empty while there is nothing to say. tight: the heating
     schedule's page, which is as high as the window. */
  function Foot({ says, error, note, action, kind = 'primary', button = 'default', tight }) {
    return (
      <div style={gutter}>
        <div style={{ height: v('size-control'), margin: tight ? v('space-2') + ' 0 ' + v('space-3') : v('space-4') + ' 0' }}>
          {note ? <Note tone={note.tone} title={note.title} body={note.body} /> : <Text role="caption" tone={error ? 'danger' : 'text-secondary'}>{error || says}</Text>}
        </div>
        <Button full kind={kind} state={button}>{action}</Button>
      </div>
    );
  }

  /* A heating schedule: who follows it, its lines, the line on show, the picked change, the line's days. */
  function HeatForm({ state }) {
    const f = HEAT[state];
    const line = LINES[f.line];
    return (
      <div>
        <Row title={COPY.radiators} subtitle={f.radiators} trailing={f.offline ? null : 'chevron'} />
        <Lines keys={f.lines} current={f.line} off={f.offline} />
        <Chart line={line} unit={f.unit} clock={f.clock} picked={f.picked} still={f.offline} />
        <Change one={line.changes[f.picked]} first={f.picked === 0} off={f.offline} />
        <Days chosen={line.days} hint={f.offline ? null : f.hint} off={f.offline} tight />
        <Row title={COPY.nameLabel} subtitle={f.name} trailing={f.offline ? null : 'chevron'} />
        <Foot says={f.says} note={f.note} action={COPY.save} button={f.button} tight />
      </div>
    );
  }

  /* ---- The other forms ------------------------------------------------------------------------------- */
  /* One large value with minus and plus at the end of its line, and what it is under it. */
  function Figure({ text, unit, caption }) {
    return (
      <div style={{ ...gutter, margin: v('space-4') + ' 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
          <Text role="display" style={{ flex: 1, fontVariantNumeric: 'proportional-nums', marginLeft: text[0] === '1' ? HANG : 0 }}>
            {text}{unit ? <span style={{ ...TH.type('body'), color: v('text-secondary'), marginLeft: v('space-2') }}>{unit}</span> : null}
          </Text>
          <IconButton icon="minus" kind="fill" />
          <IconButton icon="plus" kind="fill" />
        </div>
        <Text role="caption" tone="text-secondary">{caption}</Text>
      </div>
    );
  }

  function Form({ state }) {
    const f = FORM[state];
    return (
      <div>
        {f.lead ? <Text role="body" tone={f.running ? 'text' : 'text-secondary'} style={{ ...gutter, paddingBottom: v('space-2') }}>{f.lead}</Text> : null}
        {f.parts.map(([kind, part], i) => (
          kind === 'row' ? <Row key={i} {...part} trailing="chevron" />
            : kind === 'title' ? <SectionTitle key={i}>{part}</SectionTitle>
              : kind === 'days' ? <Days key={i} chosen={part} hint={part.length ? null : COPY.noDays} />
                : kind === 'gap' ? <div key={i} style={{ height: v('space-6') }} />
                  : <Figure key={i} {...part} />
        ))}
        <Foot says={f.says} error={f.error} note={f.note} action={f.action} kind={f.kind} button={f.button} />
      </div>
    );
  }

  /* ---- Automations: the list ------------------------------------------------------------------------- */
  /* The holiday switch first and apart, then every automation by name. A tap on a row opens it; the switch
     turns it off and on. The row of one that was changed in Home Assistant says so, with the caution dot. */
  function List({ state }) {
    const s = LIST[state];
    const rowState = s.stale ? 'stale' : 'default';
    const flip = (on) => <Switch on={on} state={s.stale ? 'disabled' : 'default'} />;
    return (
      <div>
        <Row title={COPY.holiday} subtitle={s.holiday ? COPY.holidayOn : COPY.holidayOff} trailing={flip(s.holiday)} state={rowState} divider={false} />
        {s.none ? <StateBlock title={COPY.emptyTitle} body={COPY.emptyBody} action={COPY.create} /> : (
          <div style={{ marginTop: v('space-6') }}>
            {AUTOMATIONS.map((a) => (
              <Row
                key={a.name} title={a.name} state={rowState} trailing={flip(a.on)}
                subtitle={s.holiday && a.heat ? COPY.paused : a.changed ? COPY.changed : a.does} mark={a.changed && !(s.holiday && a.heat) ? <LightDot tone="caution" /> : null}
              />
            ))}
            {s.stale
              ? <div style={{ minHeight: v('size-row'), display: 'flex', alignItems: 'center' }}><Reason title={COPY.create} body={COPY.offline} /></div>
              : <Row title={COPY.create} trailing="chevron" divider={false} />}
          </div>
        )}
      </div>
    );
  }

  /* A Reason in the place of a row between rows: as high as a row, with the row's hairline. */
  function Blocked({ title, body }) {
    return (
      <div style={{ minHeight: v('size-row'), display: 'flex', alignItems: 'center', position: 'relative' }}>
        <Reason title={title} body={body} />
        <div style={{ position: 'absolute', left: v('space-6'), right: v('space-6'), bottom: 0, height: v('border'), background: v('hairline') }} />
      </div>
    );
  }

  /* The templates, then apart the blank one. taken: a presence simulation exists, and only one can. */
  function Create({ taken }) {
    return (
      <div>
        {TEMPLATES.map((t, i) => (taken && t.once
          ? <Blocked key={t.title} title={t.title} body={COPY.once} />
          :<Row key={t.title} title={t.title} subtitle={t.subtitle} trailing="chevron" divider={i < TEMPLATES.length - 1} />))}
        <div style={{ marginTop: v('space-6') }}><Row title={COPY.blank} subtitle={COPY.blankHelp} trailing="chevron" divider={false} /></div>
        <Text role="caption" tone="text-secondary" style={{ ...gutter, marginTop: v('space-6') }}>{COPY.runs}</Text>
      </div>
    );
  }

  /* ---- The pages a row of a form opens ---------------------------------------------------------------- */
  const picks = (items) => items.map((item, i) => (
    <Row key={item.title} leading={item.kind} title={item.title} subtitle={item.subtitle} trailing={item.picked ? 'check' : 'choice'} divider={i < items.length - 1} />
  ));

  /* The radiators that can follow the schedule; one that is no longer linked stands last and apart. */
  function Details() {
    const linked = RADIATORS.filter((r) => !r.gone);
    return (
      <div>
        {linked.map((r, i) => (
          <Row key={r.name} title={r.name} subtitle={r.room} detail={r.other} trailing={r.picked ? 'check' : 'choice'} divider={i < linked.length - 1} />
        ))}
        <div style={{ marginTop: v('space-6') }}>
          {RADIATORS.filter((r) => r.gone).map((r) => <Reason key={r.name} title={r.name} body={r.room + COPY.goneBody} />)}
        </div>
      </div>
    );
  }

  /* The message place is size-control high, as on the forms (the pattern of rm-rename-*). */
  function NameForm({ value }) {
    return (
      <div style={gutter}>
        <Field label={COPY.nameField} value={value} state={value ? 'focus' : 'error'} />
        <div style={{ height: v('size-control'), marginTop: v('space-4'), marginBottom: v('space-6') }}>
          <Text role="caption" tone={value ? 'text-secondary' : 'danger'}>{value ? COPY.nameHelp : COPY.nameError}</Text>
        </div>
        <Button full state={value ? 'default' : 'disabled'}>{COPY.nameAction}</Button>
      </div>
    );
  }

  /* ---- Boards ---------------------------------------------------------------------------------------- */
  const page = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.phone, render: render });
  const remove = <Button kind="quiet" size="control-sm" tone="danger">{COPY.remove}</Button>;
  /* "New" is also at the end of the AppBar, so it is in reach however long the list is. */
  const add = <Button kind="quiet" size="control-sm">{COPY.add}</Button>;
  const list = (state) => () => <Page title={COPY.page} banner={LIST[state].stale ? 'offline' : null} trailing={LIST[state].stale ? null : add}><List state={state} /></Page>;
  const heat = (state, extra) => () => (
    <Page title={HEAT[state].title} banner={HEAT[state].offline ? 'offline' : null} trailing={HEAT[state].remove ? remove : null} {...extra}><HeatForm state={state} /></Page>
  );
  const form = (state, extra) => () => <Page title={FORM[state].title} trailing={FORM[state].remove ? remove : null} {...extra}><Form state={state} /></Page>;
  const rows = (title, items) => () => <Page title={title}>{items}</Page>;

  TH.board('automations', 'au-list-content', page('Automations', 'R-1.1, R-1.3, R-17, R-18.1, R-18.2', list('content')));
  TH.board('automations', 'au-list-empty', page('Automations: none yet', 'R-1.2', list('empty')));
  TH.board('automations', 'au-list-holiday', page('Automations: the holiday pause is on', 'R-8.1, R-8.4', list('holiday')));
  TH.board('automations', 'au-list-offline', page('Automations: not connected', 'R-15.1, R-15.2, R-15.3', list('offline')));
  TH.board('automations', 'au-create-content', page('New automation: templates and blank', 'R-2.1', rows(COPY.create, <Create />)));
  TH.board('automations', 'au-create-presence', page('New automation: a presence simulation exists', 'R-9.10', rows(COPY.create, <Create taken />)));

  TH.board('automations', 'au-heat-blank', page('New heating schedule', 'R-6.5, R-19.1', heat('blank')));
  TH.board('automations', 'au-heat-content', page('Heating schedule: Mon to Fri', 'R-5.1, R-5.3, R-5.7, R-5.8, R-6.1, R-13.1', heat('content')));
  TH.board('automations', 'au-heat-weekend', page('Heating schedule: Sat, Sun', 'R-5.4', heat('weekend')));
  TH.board('automations', 'au-heat-newline', page('Heating schedule: a new line without days', 'R-5.3', heat('newline')));
  TH.board('automations', 'au-heat-fahrenheit', page('Heating schedule: Fahrenheit, 12-hour', 'R-5.5, R-5.6', heat('fahrenheit')));
  TH.board('automations', 'au-heat-saving', page('Heating schedule: saving', 'R-3.1, R-5.2', heat('saving')));
  TH.board('automations', 'au-heat-failed', page('Heating schedule: couldn\'t be saved', 'R-14.1, R-14.2, R-14.3', heat('failed')));
  TH.board('automations', 'au-heat-offline', page('Heating schedule: not connected', 'R-15.2', heat('offline')));
  TH.board('automations', 'au-heat-delete', page('Heating schedule: delete asks first', 'R-13.2, R-13.3, R-13.4, R-13.5', heat('content', {
    over: <Dialog title={COPY.deleteTitle} body={COPY.deleteBody} confirm={COPY.remove} danger />
  })));
  TH.board('automations', 'au-details-content', page('Heating schedule: its radiators', 'R-4.1, R-6.2, R-6.3, R-6.7, R-20.1', rows(COPY.radiators, <Details />)));

  TH.board('automations', 'au-holiday-off', page('Holiday: no return date yet', 'R-7.1, R-7.2', form('holiday-off')));
  TH.board('automations', 'au-holiday-set', page('Holiday: date and temperature set', 'R-7.2, R-7.4', form('holiday-set')));
  /* The month of the sample return date; today is 29 Nov (holiday-early), so December can all be picked. */
  TH.board('automations', 'au-holiday-date', page('Holiday: picking the return date', 'R-7.2, R-7.3', form('holiday-set', {
    over: <DatePicker title="Back on" month="December 2026" first={1} days={31} picked={6} />
  })));
  TH.board('automations', 'au-holiday-early', page('Holiday: a date that is not after today', 'R-7.3', form('holiday-early')));
  TH.board('automations', 'au-holiday-on', page('Holiday: the pause runs', 'R-8.2, R-8.3, R-8.5', form('holiday-on')));
  TH.board('automations', 'au-presence-off', page('Presence simulation', 'R-9.1, R-9.4, R-9.5', form('presence-off')));
  TH.board('automations', 'au-presence-running', page('Presence simulation: running', 'R-9.2, R-9.3, R-9.9', form('presence-running')));
  TH.board('automations', 'au-light-blank', page('New lighting schedule', 'R-2.2, R-10', form('light-blank')));
  TH.board('automations', 'au-light-content', page('Lighting schedule', 'R-10.1, R-10.2, R-10.3, R-10.4, R-13.1', form('light-content')));
  TH.board('automations', 'au-light-time', page('Lighting schedule: picking the time', 'R-10.2', form('light-content', {
    over: <TimePicker title="Switch on" hour={17} minute={30} />
  })));
  TH.board('automations', 'au-light-changed', page('Lighting schedule: changed in Home Assistant', 'R-18.1, R-18.3', form('light-changed')));
  TH.board('automations', 'au-light-failed', page('Lighting schedule: couldn\'t be saved', 'R-14.1, R-14.2, R-14.3', form('light-failed')));
  TH.board('automations', 'au-timer-content', page('New timer', 'R-11.1, R-11.2, R-11.3', form('timer-content')));
  TH.board('automations', 'au-blank-empty', page('Your own: nothing picked', 'R-2.3', form('blank-empty')));
  TH.board('automations', 'au-blank-sunset', page('Your own: at sunset, a scene', 'R-16.2, R-16.5', form('blank-sunset')));
  TH.board('automations', 'au-blank-time', page('Your own: at a time, a device action', 'R-16.1, R-16.4', form('blank-time')));

  TH.board('automations', 'au-when-content', page('When: what can start it', 'R-16.1, R-16.2, R-16.3', rows(COPY.when, WHEN.map((w, i) => (
    <Row key={w.title} title={w.title} subtitle={w.subtitle} trailing={w.trailing} divider={i < WHEN.length - 1} />
  )))));
  TH.board('automations', 'au-then-content', page('Then: what it can do', 'R-16.4, R-16.5', rows(COPY.then, (
    <div>
      <Row {...THEN[0]} trailing="chevron" divider={false} />
      <SectionTitle>{COPY.device}</SectionTitle>
      {THEN.slice(1).map((t, i) => <Row key={t.title} {...t} trailing="chevron" divider={i < THEN.length - 2} />)}
    </div>
  ))));
  TH.board('automations', 'au-rooms-content', page('Rooms and zones to pick', 'R-2.4', rows(COPY.rooms, (
    <div>
      <Row title={COPY.whole} trailing="choice" divider={false} />
      <SectionTitle>{COPY.zones}</SectionTitle>
      {picks(ZONES)}
      <SectionTitle>{COPY.rooms}</SectionTitle>
      {picks(ROOMS)}
    </div>
  ))));
  TH.board('automations', 'au-devices-content', page('Timer: devices to pick', 'R-11.2', rows(COPY.devices, picks(DEVICES))));
  TH.board('automations', 'au-name-content', page('Name of an automation', 'R-19.1, R-19.2', rows(COPY.nameLabel, <NameForm value="Lighting schedule: Hall" />)));
  TH.board('automations', 'au-name-empty', page('Name of an automation: empty', 'R-19.3', rows(COPY.nameLabel, <NameForm value="" />)));
})();
