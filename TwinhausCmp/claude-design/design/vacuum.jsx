/*
 * twinhaus feature boards: vacuum. Section "vacuum", prefix vc.
 * Spec: 09-vacuum-spec.md. Brief: vacuum-brief.md.
 * Uses the shared components of window.TH: the frame of a house screen (HouseScreen), Page, PanelHead, Row,
 * Reason, Segmented, ControlLabel, StateBlock, Snackbar, Dialog, Note, TimePicker. The arrangement of the robot's state,
 * its buttons and its choices is the one of the shared VacuumPanel (05-device-control-spec.md, section 6).
 * Local compositions (spec section 7): RobotPanel, Marked, SwitchPanel, Days, ScheduleForm.
 *
 * Boards (requirement ids)
 *   vc-page-rest                  Vacuum: docked, no room picked (R-1.1, R-2.3, R-6.1, R-6.2, R-15.3, R-18.1, R-18.2, R-18.4)
 *   vc-page-picked                two rooms picked in the house (R-2.1, R-2.2, R-2.4, R-2.5, R-19.1)
 *   vc-page-cleaning-night        cleaning the picked rooms: cleaned area and time, "Stop" leads (R-7.1, R-7.3, R-8.1, R-9.1, R-9.2, R-18.3)
 *   vc-page-pulled-night          pulled up: mode, suction, water (R-3.1, R-3.3, R-4.1, R-4.3, R-5.1, R-5.3, R-5.5, R-19.2)
 *   vc-page-nowater               the mode does not mop: no water level (R-5.4)
 *   vc-page-basic-night           a robot that cannot clean single rooms: the note, nothing marked (R-17.1, R-17.2)
 *   vc-page-suction-night         the same robot pulled up: suction only (R-3.2, R-5.2)
 *   vc-page-several               two robot vacuums: the way to the other one (R-15.1)
 *   vc-page-empty                 no robot vacuum is linked (R-16.1, R-16.2)
 *   vc-page-failed                a command failed: the state is back, a short message (R-10.1, R-10.2)
 *   vc-page-offline-night         not connected: last known state, controls disabled (R-11.1, R-11.2, R-11.3)
 *   vc-page-picked-tablet         tablet: the panel beside the house (R-2, R-3, R-4, R-5, R-6)
 *   vc-page-cleaning-night-tablet tablet, cleaning at night (R-7, R-8, R-18)
 *   vc-switch-list-night          the robot vacuums to choose from (R-15.2)
 *   vc-list-content-night         scrolled to the end: the last rooms as choice rows, the cleaning schedules (R-2.1, R-2.5, R-12, R-14.1, R-20.1, R-20.6, R-20.7)
 *   vc-list-offline-night         the same, not connected: schedules as they were, no new one (R-11.2, R-11.4)
 *   vc-schedule-blank             a new cleaning schedule, no day picked yet: it can't be saved (R-12.2, R-12.3)
 *   vc-schedule-filled            days and a time, no room: the whole home (R-12.1, R-12.4)
 *   vc-schedule-time              "Set time" opens the shared TimePicker in a sheet (R-12.1)
 *   vc-schedule-edit              an existing schedule with rooms, and its delete (R-20.2, R-20.3)
 *   vc-schedule-long              the longest case: four rooms on five single days (R-12.1)
 *   vc-schedule-saving            Home Assistant is asked (R-13.1)
 *   vc-schedule-failed            publishing failed: not saved, a short message (R-13.3, R-13.4)
 *   vc-schedule-delete            delete asks first (R-20.3, R-20.4, R-20.5)
 */
(function () {
  const v = TH.v;
  const {
    Text, Button, IconButton, Switch, Segmented, ControlLabel, LightDot, Row, SectionTitle, Reason, StateBlock, Snackbar,
    Dialog, Note, PanelHead, Page, HouseScreen, TimePicker
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------------- */
  /* The rooms of the example home in the order of the home's room list, in metres, and where a metre lands in
     the render (as in device-control.jsx and house-view.jsx). Geometry, not design values. */
  const IMAGE = { w: 1280, h: 960 };
  const ISO = { origin: [68, 618], east: [60, -34.2], south: [60, 34.2] };
  const PLAN = {
    living: { name: 'Living room', outline: [[0, 0], [5.6, 0], [5.6, 8], [0, 8]] },
    bedroom: { name: 'Bedroom', outline: [[5.6, 0], [11, 0], [11, 2.8], [5.6, 2.8]] },
    bathroom: { name: 'Bathroom', outline: [[7.2, 2.8], [11, 2.8], [11, 5], [7.2, 5]] },
    office: { name: 'Office', outline: [[7.2, 5], [11, 5], [11, 8], [7.2, 8]] },
    hall: { name: 'Hall', outline: [[5.6, 2.8], [7.2, 2.8], [7.2, 8], [5.6, 8]] }
  };
  const MARK = 0.3;   /* how strongly the stand-in tints a picked room; the viewer's own value in the app */
  const PICKED = ['living', 'bedroom'];
  /* The picks of the scrolled stills: one whose mark stays in sight above the sheet, one whose row does. */
  const PICKED_END = ['bedroom', 'hall'];
  /* From this many picked rooms on, the head's line counts them instead of naming them. */
  const NAMED = 3;

  /* Only what the integration has, with its names in its order. Water shows only while the mode mops. */
  const MODE = { label: 'Mode', options: ['Vacuum', 'Mop', 'Both'] };
  const SUCTION = { label: 'Suction', options: ['Silent', 'Standard', 'Strong', 'Turbo'], value: 'Standard' };
  const WATER = { label: 'Water', options: ['Low', 'Medium', 'High'], value: 'Medium' };
  const FULL = [{ ...MODE, value: 'Both' }, SUCTION, WATER];
  /* state, stats: what the robot does and its battery, plus the cleaned area and the time when it reports them.
     rooms: the integration can clean selected rooms. start, stop, dock: whether the button does anything now.
     moving: it cleans or returns, so "Stop" is the action that leads. */
  const ROBOT = { name: 'Robot vacuum', rooms: true, choices: FULL };
  const ROBOTS = {
    docked: { ...ROBOT, state: 'Docked', stats: '100% battery', dot: { off: true }, start: true, stop: false, dock: false },
    cleaning: {
      ...ROBOT, state: 'Cleaning', stats: '62% battery, 18 m² in 24 min', dot: { tone: 'clean' }, moving: true, start: false, stop: true, dock: true
    },
    dry: {
      ...ROBOT, state: 'Docked', stats: '100% battery', dot: { off: true }, start: true, stop: false, dock: false,
      choices: [{ ...MODE, value: 'Vacuum' }, SUCTION]
    },
    basic: {
      name: 'Robot vacuum', rooms: false, state: 'Docked', stats: '100% battery', dot: { off: true }, start: true, stop: false, dock: false,
      choices: [{ label: 'Suction', options: ['Quiet', 'Normal', 'Max'], value: 'Normal' }]
    }
  };
  /* Two linked robot vacuums, in the order they were linked; the first is shown when the page opens. */
  const LINKED = [
    { name: 'Robot vacuum', summary: 'Docked, 100% battery', dot: { off: true } },
    { name: 'Bedroom robot', summary: 'Cleaning, 47% battery', dot: { tone: 'clean' } }
  ];
  /* Every cleaning schedule, also the ones made with the template in Automations. */
  const SCHEDULES = [
    { title: 'Mon to Fri, 09:00', rooms: 'Whole home', on: true },
    { title: 'Sat, 10:30', rooms: 'Living room, Hall', on: false }
  ];
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  /* One entry per state of the schedule's form. days, rooms: what is picked. button: the state of "Save
     schedule". line: what the schedule will do, in words. note: what stands in the message place instead.
     remove: the schedule exists, so it can be deleted. */
  const FORM = {
    blank: { title: 'New schedule', time: '09:00', days: [], rooms: [], button: 'disabled' },
    filled: { title: 'New schedule', time: '09:00', days: ['Mon', 'Wed', 'Fri'], rooms: [], line: 'Cleans the whole home on Mon, Wed and Fri at 09:00' },
    edit: {
      title: 'Cleaning schedule', time: '10:30', days: ['Sat'], rooms: ['living', 'hall'], remove: true,
      line: 'Cleans Living room and Hall on Sat at 10:30'
    },
    long: {
      title: 'Cleaning schedule', time: '10:30', days: ['Mon', 'Tue', 'Thu', 'Sat', 'Sun'], rooms: ['living', 'bedroom', 'bathroom', 'office'], remove: true,
      line: 'Cleans Living room, Bedroom, Bathroom and Office on Mon, Tue, Thu, Sat and Sun at 10:30'
    },
    saving: {
      title: 'New schedule', time: '09:00', days: ['Mon', 'Wed', 'Fri'], rooms: [], button: 'loading',
      line: 'Cleans the whole home on Mon, Wed and Fri at 09:00'
    },
    failed: {
      title: 'New schedule', time: '09:00', days: ['Mon', 'Wed', 'Fri'], rooms: [],
      note: { tone: 'danger', title: 'Couldn\'t be saved in Home Assistant', body: 'The schedule was not saved' }
    }
  };

  const COPY = {
    whole: 'Whole home', pickHint: 'Whole home, or tap the rooms to clean', stale: 'Last known state',
    allRooms: 'All rooms', countRooms: ' rooms',
    start: 'Start', stop: 'Stop', dock: 'Dock', noRooms: 'Whole home. This robot can\'t clean single rooms',
    rooms: 'Rooms', schedules: 'Cleaning schedules', newSchedule: 'New schedule',
    offlineSchedule: 'Home Assistant isn\'t connected, so a schedule can\'t be saved',
    change: 'Other robots', robots: 'Robot vacuums',
    emptyTitle: 'No robot vacuum linked', emptyBody: 'Link a robot vacuum and it shows up here', emptyAction: 'Devices and model',
    failed: 'Couldn\'t start Robot vacuum',
    /* The other messages of a failed command (R-10.2); not on a board. */
    stopFailed: 'Couldn\'t stop Robot vacuum', dockFailed: 'Couldn\'t send Robot vacuum to its dock', choiceFailed: 'Couldn\'t set Suction to Turbo',
    setTime: 'Set time', timeTitle: 'Starts at', noDays: 'Pick at least one day', save: 'Save schedule', remove: 'Delete schedule',
    settings: 'Cleans with the mode and levels the robot is set to at that time',
    deleteTitle: 'Delete this schedule?', deleteBody: 'Home Assistant stops running it, and it leaves Automations too'
  };

  const gutter = { padding: '0 ' + v('space-6') };
  const BLANK = ' ';   /* keeps a line that has nothing to say, so nothing under it moves */

  /* A leading "1" at display size starts a little inside its box; this hangs it on the gutter (raw, spec 9). */
  const HANG = '-0.06em';

  /* ---- The Vacuum page: the panel over the house ---------------------------------------------------- */
  /* The picked rooms as the viewer marks them: a stand-in drawn over the render. stale: with the model. */
  function Marked({ box, picked, stale }) {
    const at = ([x, y]) => (ISO.origin[0] + x * ISO.east[0] + y * ISO.south[0]).toFixed(1) + ' ' + (ISO.origin[1] + x * ISO.east[1] + y * ISO.south[1]).toFixed(1);
    return (
      <div style={{ position: 'absolute', ...box, opacity: stale ? v('opacity-stale') : 1 }}>
        <svg viewBox={'0 0 ' + IMAGE.w + ' ' + IMAGE.h} aria-hidden="true" style={{ width: '100%', height: '100%' }}>
          {picked.map((key) => (
            <path
              key={key} d={'M' + PLAN[key].outline.map(at).join('L') + 'Z'} vectorEffect="non-scaling-stroke"
              style={{ fill: v('clean'), fillOpacity: MARK, stroke: v('clean'), strokeWidth: v('border-focus'), strokeLinejoin: 'round' }}
            />
          ))}
        </svg>
      </div>
    );
  }

  /* What the robot does, then Start, Stop and Dock. The places stay: Start takes the width the other two
     leave. The primary look is on the action that applies: Start, or Stop while the robot moves. */
  function Robot({ robot, stale }) {
    const look = (works) => (works && !stale ? 'default' : 'disabled');
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2') }}>
          <span style={{ display: 'flex', opacity: stale ? v('opacity-disabled') : 1 }}><LightDot {...robot.dot} /></span>
          <Text role="body">{robot.state}</Text>
        </div>
        <Text role="caption" tone="text-secondary">{robot.stats}</Text>
        <div style={{ display: 'flex', gap: v('space-2'), marginTop: v('space-4') }}>
          <div style={{ flex: 1 }}>
            <Button full kind={robot.moving && robot.start ? 'secondary' : 'primary'} state={look(robot.start)}>{COPY.start}</Button>
          </div>
          <Button kind={robot.moving ? 'primary' : 'secondary'} state={look(robot.stop)}>{COPY.stop}</Button>
          <Button kind="secondary" state={look(robot.dock)}>{COPY.dock}</Button>
        </div>
      </div>
    );
  }

  function Choices({ choices, stale }) {
    return choices.map((choice) => (
      <div key={choice.label} style={{ marginTop: v('space-6') }}>
        <ControlLabel disabled={stale} style={{ marginBottom: v('space-2') }}>{choice.label}</ControlLabel>
        <Segmented options={choice.options} value={choice.value} state={stale ? 'disabled' : 'default'} />
      </div>
    ));
  }

  /* "Whole home" (chosen while no room is picked), then every room as a choice row. */
  function RoomRows({ picked, state, last }) {
    const keys = Object.keys(PLAN);
    return (
      <div>
        <Row title={COPY.whole} trailing={picked.length ? 'choice' : 'check'} state={state} />
        {keys.map((key, i) => (
          <Row key={key} title={PLAN[key].name} trailing={picked.indexOf(key) < 0 ? 'choice' : 'check'} state={state} divider={last || i < keys.length - 1} />
        ))}
      </div>
    );
  }

  /* The lists stand twice as far from what is above them (space-12 with the title's own space-6) as the
     robot's choices from each other (space-6): they are not settings of the robot. */
  const apart = { marginTop: v('space-6') };

  /* The second way to pick, the same as in "Pick rooms" of device-control. */
  function Rooms({ picked, stale }) {
    return (
      <div style={apart}>
        <SectionTitle>{COPY.rooms}</SectionTitle>
        <RoomRows picked={picked} state={stale ? 'stale' : 'default'} last />
      </div>
    );
  }

  /* A tap on a schedule opens it; the switch turns it off and on. stale: not connected. */
  function Schedules({ stale }) {
    return (
      <div style={{ ...apart, paddingBottom: v('space-4') }}>
        <SectionTitle>{COPY.schedules}</SectionTitle>
        {SCHEDULES.map((schedule) => (
          <Row
            key={schedule.title} title={schedule.title} subtitle={schedule.rooms} state={stale ? 'stale' : 'default'}
            trailing={<Switch on={schedule.on} state={stale ? 'disabled' : 'default'} />}
          />
        ))}
        {stale
          ? <div style={{ minHeight: v('size-row'), display: 'flex', alignItems: 'center' }}><Reason title={COPY.newSchedule} body={COPY.offlineSchedule} /></div>
          : <Row title={COPY.newSchedule} trailing="chevron" divider={false} />}
      </div>
    );
  }

  /* part: what a still of the panel shows.
       rest    the phone sheet at rest: the head, the state and the buttons
       pulled  the sheet pulled up: also mode, suction and water. This is as high as the sheet goes
       list    the pulled-up sheet scrolled to its end: the head stays, and in the height the state, the
               buttons and the choices had, the end of the rooms and the cleaning schedules
       all     everything (the tablet's panel)
     several: more than one robot vacuum is linked, so the head has the way to the others. */
  function RobotPanel({ robot, picked = [], part = 'rest', stale, several }) {
    const names = picked.map((key) => PLAN[key].name);
    const chosen = names.length === Object.keys(PLAN).length ? COPY.allRooms : names.length > NAMED ? names.length + COPY.countRooms : names.join(', ');
    const summary = stale ? COPY.stale : !robot.rooms ? COPY.noRooms : names.length ? chosen : COPY.pickHint;
    const upper = (
      <div style={{ ...gutter, paddingBottom: part === 'pulled' || part === 'list' ? v('space-6') : 0 }}>
        <Robot robot={robot} stale={stale} />
        {part === 'rest' ? null : <Choices choices={robot.choices} stale={stale} />}
      </div>
    );
    const lists = (
      <div>
        {robot.rooms ? <Rooms picked={picked} stale={stale} /> : null}
        <Schedules stale={stale} />
      </div>
    );
    return (
      <div>
        <PanelHead
          title={robot.name} summary={summary}
          trailing={several ? <Button kind="secondary" size="control-sm">{COPY.change}</Button> : null}
        />
        {part === 'list' ? (
          <div style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{ opacity: 0 }}>{upper}</div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>{lists}</div>
          </div>
        ) : upper}
        {part === 'all' ? lists : null}
      </div>
    );
  }

  /* The robot vacuums to choose from: each with what it does. A tap shows that one and closes the list. */
  function SwitchPanel({ current }) {
    return (
      <div style={{ paddingBottom: v('space-2') }}>
        <PanelHead title={COPY.robots} trailing={<IconButton icon="close" kind="fill" />} />
        {LINKED.map((robot, i) => (
          <Row
            key={robot.name} title={robot.name} subtitle={robot.summary} mark={<LightDot {...robot.dot} />}
            trailing={robot.name === current ? 'check' : 'choice'} divider={i < LINKED.length - 1}
          />
        ))}
      </div>
    );
  }

  /* ---- A cleaning schedule --------------------------------------------------------------------------- */
  /* The days of the week, each on or off. On is ink, like a switch that is on. */
  function Days({ chosen }) {
    return (
      <div style={{ display: 'flex', gap: v('space-1') }}>
        {DAYS.map((day) => {
          const on = chosen.indexOf(day) >= 0;
          return (
            <div key={day} style={{
              ...TH.type('label'), flex: 1, height: v('size-control'), borderRadius: v('radius-sm'),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: on ? v('inverse') : v('fill'), color: on ? v('text-on-inverse') : v('text')
            }}>{day}</div>
          );
        })}
      </div>
    );
  }

  /* The time is the one large figure; it stands alone in its line, so it takes proportional figures and its
     first digit hangs on the gutter. Under the days one line is kept for "Pick at least one day". The
     message place above the button is always size-control high (two lines of caption, or a Note), and the
     line about the robot's settings never changes, so "Save schedule" never moves. */
  function ScheduleForm({ state }) {
    const f = FORM[state];
    return (
      <div>
        <div style={{ ...gutter, display: 'flex', alignItems: 'center', gap: v('space-4') }}>
          <Text role="display" style={{ flex: 1, fontVariantNumeric: 'proportional-nums', marginLeft: f.time[0] === '1' ? HANG : 0 }}>{f.time}</Text>
          <Button kind="secondary">{COPY.setTime}</Button>
        </div>
        <div style={{ ...gutter, marginTop: v('space-6'), marginBottom: v('space-2') }}>
          <Days chosen={f.days} />
          <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-2') }}>{f.days.length ? BLANK : COPY.noDays}</Text>
        </div>
        <RoomRows picked={f.rooms} />
        <div style={gutter}>
          <div style={{ height: v('size-control'), margin: v('space-4') + ' 0' }}>
            {f.note
              ? <Note tone={f.note.tone} title={f.note.title} body={f.note.body} />
              : <Text role="caption" tone="text-secondary">{f.line}</Text>}
          </div>
          <Button full state={f.button || 'default'}>{COPY.save}</Button>
          <Text role="caption" tone="text-secondary" style={{ marginTop: v('space-2') }}>{COPY.settings}</Text>
        </div>
      </div>
    );
  }

  /* ---- Boards ---------------------------------------------------------------------------------------- */
  const board = (title, covers, time, size, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = (title, covers, time, render) => board(title, covers, time, TH.SIZE.phone, render);
  const tablet = (title, covers, time, render) => board(title, covers, time, TH.SIZE.tablet, render);
  const page = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.phone, render: render });

  /* The page is a house screen at home level, so every room can be tapped; it leaves with back.
     key: the robot's state. extra: picked, part, stale, several, notice. */
  const vacuum = (time, key, extra) => () => {
    const e = extra || {};
    const picked = e.picked || [];
    return (
      <HouseScreen
        time={time} left="back" stale={e.stale} peek={!e.part || e.part === 'rest'} notice={e.notice}
        banner={e.stale ? 'offline' : null} mic={e.stale ? 'disabled' : 'idle'}
        marks={(box) => <Marked box={box} picked={picked} stale={e.stale} />}
      >
        <RobotPanel robot={ROBOTS[key]} picked={picked} part={e.part} stale={e.stale} several={e.several} />
      </HouseScreen>
    );
  };
  const vacuumTablet = (time, key) => () => (
    <HouseScreen tablet time={time} left="back" marks={(box) => <Marked box={box} picked={PICKED} />}>
      <RobotPanel robot={ROBOTS[key]} picked={PICKED} part="all" />
    </HouseScreen>
  );

  /* Vacuum */
  TH.board('vacuum', 'vc-page-rest', phone('Vacuum', 'R-1.1, R-2.3, R-6.1, R-6.2, R-15.3, R-18.1, R-18.2, R-18.4', 'day', vacuum('day', 'docked')));
  TH.board('vacuum', 'vc-page-picked', phone('Vacuum: two rooms picked', 'R-2.1, R-2.2, R-2.4, R-2.5, R-19.1', 'day', vacuum('day', 'docked', { picked: PICKED })));
  TH.board('vacuum', 'vc-page-cleaning-night', phone('Vacuum: cleaning', 'R-7.1, R-7.3, R-8.1, R-9.1, R-9.2, R-18.3', 'night', vacuum('night', 'cleaning', { picked: PICKED })));
  TH.board('vacuum', 'vc-page-pulled-night', phone('Vacuum: mode, suction, water', 'R-3.1, R-3.3, R-4.1, R-4.3, R-5.1, R-5.3, R-5.5, R-19.2', 'night', vacuum('night', 'cleaning', { picked: PICKED, part: 'pulled' })));
  TH.board('vacuum', 'vc-page-nowater', phone('Vacuum: a mode without mopping', 'R-5.4', 'day', vacuum('day', 'dry', { part: 'pulled' })));
  TH.board('vacuum', 'vc-page-basic-night', phone('Vacuum: a robot that cannot clean single rooms', 'R-17.1, R-17.2', 'night', vacuum('night', 'basic')));
  TH.board('vacuum', 'vc-page-suction-night', phone('Vacuum: a robot with suction only', 'R-3.2, R-5.2', 'night', vacuum('night', 'basic', { part: 'pulled' })));
  TH.board('vacuum', 'vc-page-several', phone('Vacuum: two robot vacuums', 'R-15.1', 'day', vacuum('day', 'docked', { several: true })));
  TH.board('vacuum', 'vc-page-empty', phone('Vacuum: no robot vacuum linked', 'R-16.1, R-16.2', 'day', () => (
    <HouseScreen time="day" left="back" fit>
      <StateBlock title={COPY.emptyTitle} body={COPY.emptyBody} action={COPY.emptyAction} />
    </HouseScreen>
  )));
  TH.board('vacuum', 'vc-page-failed', phone('Vacuum: a command failed', 'R-10.1, R-10.2', 'day', vacuum('day', 'docked', { picked: PICKED, notice: <Snackbar text={COPY.failed} over="canvas" /> })));
  TH.board('vacuum', 'vc-page-offline-night', phone('Vacuum: not connected', 'R-11.1, R-11.2, R-11.3', 'night', vacuum('night', 'cleaning', { picked: PICKED, stale: true })));
  TH.board('vacuum', 'vc-page-picked-tablet', tablet('Vacuum, tablet', 'R-2, R-3, R-4, R-5, R-6', 'day', vacuumTablet('day', 'docked')));
  TH.board('vacuum', 'vc-page-cleaning-night-tablet', tablet('Vacuum, tablet, cleaning', 'R-7, R-8, R-18', 'night', vacuumTablet('night', 'cleaning')));
  TH.board('vacuum', 'vc-switch-list-night', phone('Vacuum: the robot vacuums to choose from', 'R-15.2', 'night', () => (
    <HouseScreen time="night" left="back" fit><SwitchPanel current={LINKED[0].name} /></HouseScreen>
  )));
  TH.board('vacuum', 'vc-list-content-night', phone('Vacuum: rooms and cleaning schedules', 'R-2.1, R-2.5, R-12, R-14.1, R-20.1, R-20.6, R-20.7', 'night', vacuum('night', 'docked', { picked: PICKED_END, part: 'list' })));
  TH.board('vacuum', 'vc-list-offline-night', phone('Vacuum: cleaning schedules, not connected', 'R-11.2, R-11.4', 'night', vacuum('night', 'docked', { picked: PICKED_END, part: 'list', stale: true })));

  /* A cleaning schedule. One that exists has "Delete schedule" as the page's one action, in the AppBar. */
  const remove = <Button kind="quiet" size="control-sm" tone="danger">{COPY.remove}</Button>;
  const schedule = (state, extra) => () => (
    <Page title={FORM[state].title} trailing={FORM[state].remove ? remove : null} {...extra}><ScheduleForm state={state} /></Page>
  );
  TH.board('vacuum', 'vc-schedule-blank', page('New cleaning schedule: no day yet', 'R-12.2, R-12.3', schedule('blank')));
  TH.board('vacuum', 'vc-schedule-filled', page('New cleaning schedule: the whole home', 'R-12.1, R-12.4', schedule('filled')));
  TH.board('vacuum', 'vc-schedule-time', page('New cleaning schedule: picking the time', 'R-12.1', schedule('filled', {
    over: <TimePicker title={COPY.timeTitle} hour={9} minute={0} />
  })));
  TH.board('vacuum', 'vc-schedule-edit', page('A cleaning schedule', 'R-20.2, R-20.3', schedule('edit')));
  TH.board('vacuum', 'vc-schedule-long', page('A cleaning schedule: the longest sentence', 'R-12.1', schedule('long')));
  TH.board('vacuum', 'vc-schedule-saving', page('Cleaning schedule: saving', 'R-13.1', schedule('saving')));
  TH.board('vacuum', 'vc-schedule-failed', page('Cleaning schedule: couldn\'t be saved', 'R-13.3, R-13.4', schedule('failed')));
  TH.board('vacuum', 'vc-schedule-delete', page('Cleaning schedule: delete asks first', 'R-20.3, R-20.4, R-20.5', schedule('edit', {
    over: <Dialog title={COPY.deleteTitle} body={COPY.deleteBody} confirm={COPY.remove} danger />
  })));
})();
