/*
 * twinhaus feature boards: device-linking. Section "device-linking", prefix dl.
 * Spec: 04-device-linking-spec.md. Brief: device-linking-brief.md.
 * Uses the shared components of window.TH. Local compositions (spec section 11): Model (the
 * shared House under a sample camera, as in house-view.jsx), Phone and Tablet (the setup
 * sheet over the model), Mark (the ring and the marker). The home level behind the banner is sample content.
 *
 * Boards (requirement ids)
 *   dl-rooms-loading           setup, step 1: the registries are being read (R-1.1, R-4.1)
 *   dl-rooms-content           rooms and their suggested areas (R-1.2, R-6.1, R-6.2, R-6.3, R-6.5)
 *   dl-rooms-content-night     the same over the night house
 *   dl-rooms-content-tablet    the same on a tablet: the list in the panel
 *   dl-rooms-error             Home Assistant can't be read (R-20.1, R-20.2, R-20.3)
 *   dl-area-pick               the area of one room: any area, or none (R-6.4, R-6.5, R-6.6, R-6.8)
 *   dl-device-lamp             setup, step 2: one device, the view zoomed to it; a lamp (R-5.1, R-7.1, R-7.4, R-9.1, R-10.1, R-10.5)
 *   dl-device-lamp-night       the same over the night house
 *   dl-device-lamp-night-tablet  the same on a tablet, over the night house
 *   dl-device-speaker          a speaker plays a short sound (R-7.2, R-7.3, R-10.2, R-10.8, R-10.9)
 *   dl-device-vacuum-night     the robot plays its locate sound; its room has no area (R-6.7, R-10.3)
 *   dl-device-radiator         a radiator: name and room only (R-10.4)
 *   dl-device-multi            a lamp with several bulbs (R-10.7, R-11.1, R-11.2)
 *   dl-pick-content            nothing matches by name: the list, area first (R-8.1 to R-8.4, R-11.7)
 *   dl-pick-empty-night        nothing of this kind in Home Assistant (R-8.5, R-8.6)
 *   dl-done-content            the end of the setup: what is left on both sides (R-12.1, R-12.2, R-12.3)
 *   dl-done-empty              the end of the setup, nothing left over
 *   dl-model-content           Settings > Devices and model (R-1.3, R-12.4, R-18.1, R-18.2, R-21.2)
 *   dl-model-scrolled          the end of the same list: "Not in the model yet", "Other devices" (R-12.4, R-13.4, R-13.5, R-16.6)
 *   dl-model-rooms             the rooms and their areas (R-21.1, R-21.3)
 *   dl-linked-content          one linked device: name, link, change, remove (R-18.3, R-18.4, R-19.1)
 *   dl-linked-multi            a lamp with several bulbs: the group's name, each bulb (R-19.4, R-19.5, R-19.8)
 *   dl-linked-limited          not an administrator: the name can't be changed (R-19.3, R-19.9)
 *   dl-linked-failed           a rename failed: the old name stays (R-19.6, R-19.7)
 *   dl-linked-unlink           remove the link: asks first (R-18.4)
 *   dl-room-content            one room: its name and its area (R-19.2, R-6.4)
 *   dl-room-noarea             a room without an area keeps the model's name (R-19.10, R-21.3)
 *   dl-entity-content          a device that is not in the model yet (R-13.2, R-17.4)
 *   dl-banner-shown            after a rebuild: new devices in the model (R-16.2, R-16.3, R-16.4)
 *   dl-banner-shown-night      the same over the night house
 *   dl-place-start             placing a marker: the room is open, tap the spot (R-17.1, R-17.4)
 *   dl-place-placed            the marker stands: move it, remove it, done (R-17.2, R-17.3, R-17.5)
 *   dl-place-placed-night      the same over the night house
 *   dl-notlinked-offer         a tap on a model device that is not linked (R-15.1, R-22.1)
 */
(function () {
  const v = TH.v;
  const {
    Text, Spinner, Button, IconButton, Segmented, Field, Row, SectionTitle, DeviceRow, ActionTile, StateBlock, Dialog, Note, Banner,
    StatusBar, House, TopControls, Sheet, SidePanel, PanelHead, Mic, Page
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home, all invented) ---------- */
  const COUNT = { devices: 15, linked: 13 };
  const USER = { limited: 'Sam' };
  /* The rooms of the model and the area each one goes with. A room shows its area's name (R-21). */
  const ROOMS = [
    { model: 'Living room + kitchen', area: 'Living room' }, { model: 'Bedroom', area: 'Bedroom' }, { model: 'Hall', area: null },
    { model: 'Bathroom', area: 'Bathroom' }, { model: 'Office', area: 'Office' }
  ];
  /* The areas of Home Assistant. room: the model room that already goes with it. */
  const AREAS = [
    { name: 'Living room', room: 'Living room + kitchen' }, { name: 'Bedroom', room: 'Bedroom' }, { name: 'Bathroom', room: 'Bathroom' },
    { name: 'Office', room: 'Office' }, { name: 'Garden' }
  ];

  const COPY = {
    rooms: 'Rooms',
    roomsSummary: 'Each room of the model goes with an area in Home Assistant. Tap one to change it.',
    reading: 'Reading your areas and devices from Home Assistant',
    unreadable: 'Couldn\'t read your devices from Home Assistant',
    unreadableBody: 'Check that Home Assistant is running, then try again. Links you confirmed earlier are kept.',
    tryAgain: 'Try again', skipSetup: 'Skip for now', next: 'Continue',
    noArea: 'No area', noAreaLine: 'Its devices are matched from the whole home',
    areaQuestion: 'Which area in Home Assistant goes with this room?',
    fromFile: 'Set when the model was built', bestMatch: 'Best match in Home Assistant',
    link: 'Link', skip: 'Skip this device', addBulb: 'Add a bulb',
    radiator: 'A radiator has nothing to flash or play. Check the name and the room.',
    nothing: 'Nothing of this kind in Home Assistant',
    nothingBody: 'Home Assistant has no robot vacuum, so this one stays without a link. You can link it later in Settings.',
    leftModel: 'In the model, not linked', leftHome: 'In Home Assistant, not in the model',
    doneSummary: 'What is left over stays in Settings, under Devices and model.',
    doneAll: 'Every device of the model goes with one in Home Assistant, and none is left over.',
    done: 'Done', notInModel: 'Not in the model yet',
    other: 'Other devices', otherNote: 'Devices in no area, or in an area that goes with no room.',
    nameHome: 'Name in Home Assistant', nameApp: 'Name in the app',
    groupHelp: 'The name of the group is kept on this phone.',
    notAdmin: USER.limited + ' is not an administrator in Home Assistant, so names can\'t be changed from the app.',
    banner: 'New devices in the model', bannerAction: 'Link them', linkThis: 'Link this device'
  };

  /* One entry per device step of the setup. name: the device in the model. where: its room and its
     place in the room's turn. origin: why this candidate is offered. test: the confirm action of the kind. */
  const STEP = {
    lamp: {
      kind: 'lamp', name: 'Floor lamp', where: 'Living room, 1 of 7', origin: COPY.fromFile, view: 'floorLamp',
      candidates: [{ name: 'Living room floor lamp', area: 'Living room' }], test: 'Flash it', add: true
    },
    speaker: {
      kind: 'speaker', name: 'Kitchen speaker', where: 'Living room, 7 of 7', origin: COPY.bestMatch, view: 'kitchenSpeaker',
      candidates: [{ name: 'Speaker in the kitchen', area: 'Living room' }], test: 'Play a sound'
    },
    vacuum: {
      kind: 'vacuum', name: 'Robot vacuum', where: 'Hall, 1 of 1', origin: COPY.bestMatch, view: 'vacuum',
      candidates: [{ name: 'Robot', area: COPY.noArea }], test: 'Play its sound'
    },
    radiator: {
      kind: 'radiator', name: 'Radiator', where: 'Bedroom, 3 of 3', origin: COPY.fromFile, view: 'bedroomRadiator',
      candidates: [{ name: 'Bedroom radiator', area: 'Bedroom' }], note: COPY.radiator
    },
    multi: {
      kind: 'lamp', name: 'Floor lamp', where: 'Bedroom, 2 of 3', origin: COPY.bestMatch, view: 'bedroomLamp',
      candidates: ['1', '2', '3'].map((n) => ({ name: 'Bedroom lamp, bulb ' + n, area: 'Bedroom' })),
      test: 'Flash all', add: true, link: 'Link 3 bulbs'
    }
  };
  /* The list when nothing matches by name. taken: the entity already goes with another model device. */
  const PICK = {
    kind: 'lamp', name: 'Uplight', where: 'Living room, 3 of 7. Nothing matches by name, so pick it from the list.',
    groups: [
      { title: 'Living room', rows: [{ name: 'Corner lamp' }, { name: 'Living room floor lamp', taken: 'Linked to Floor lamp' }] },
      { title: 'Rest of the home', rows: [{ name: 'Desk lamp', area: 'Office' }] }
    ]
  };
  const EMPTY = { name: 'Robot vacuum', where: 'Hall, 1 of 1' };
  /* What is left on both sides. [kind, name, room or area] */
  const LEFT = {
    model: [['lamp', 'Uplight', 'Living room'], ['radiator', 'Radiator', 'Bathroom']],
    home: [['lamp', 'Corner lamp', 'Living room'], ['lamp', 'Desk lamp', 'Office'], ['speaker', 'Garden speaker', 'Garden']]
  };

  /* Settings > Devices and model. A row: [kind, name in Home Assistant, the model's name of the device it is linked to].
     top: the start of the list; end: after scrolling. */
  const inModel = (name) => 'In the model: ' + name;
  const LIST = {
    setup: { title: 'Linking setup', subtitle: COUNT.linked + ' of ' + COUNT.devices + ' devices linked' },
    tabs: ['Devices', 'Rooms'],
    top: [
      { title: 'Not linked', rows: LEFT.model },
      {
        title: 'Living room', rows: [
          ['lamp', 'Living room floor lamp', inModel('Floor lamp')], ['lamp', 'Lamp over the table', inModel('Dining pendant')],
          ['lamp', 'Kitchen ceiling', inModel('Kitchen spots')], ['radiator', 'Living room radiator', inModel('Radiator')],
          ['speaker', 'TV soundbar', inModel('Soundbar')], ['speaker', 'Speaker in the kitchen', inModel('Kitchen speaker')]
        ]
      }
    ],
    end: [
      { title: 'Hall', rows: [['vacuum', 'Robot', inModel('Robot vacuum')]] },
      {
        title: 'Office', rows: [
          ['lamp', 'Office ceiling', inModel('Pendant')], ['radiator', 'Office radiator', inModel('Radiator')],
          ['speaker', 'Shelf speaker', inModel('Speaker')], ['lamp', 'Desk lamp', COPY.notInModel]
        ]
      },
      { title: COPY.other, rows: [['speaker', 'Garden speaker', 'Garden']], note: COPY.otherNote }
    ]
  };
  const change = { title: 'Change the link', trailing: 'chevron' };
  const remove = { title: 'Remove the link', tone: 'danger' };
  /* One device opened from the list. rows: [title, subtitle, trailing]. field: the Field state. */
  const LINKED = {
    content: {
      title: 'Living room floor lamp', label: COPY.nameHome, section: 'Link',
      rows: [['Floor lamp', 'Device in the model, Living room'], ['light.example_living_floor_lamp', 'Entity in Home Assistant']],
      actions: [change, { title: COPY.addBulb, subtitle: 'For a lamp with several bulbs', trailing: 'chevron' }, remove]
    },
    multi: {
      title: 'Bedroom floor lamp', label: COPY.nameApp, help: COPY.groupHelp, section: 'Bulbs',
      rows: ['1', '2', '3'].map((n) => ['Bedroom lamp, bulb ' + n, 'light.example_bedroom_floor_lamp_' + n, 'chevron']),
      actions: [{ title: COPY.addBulb, trailing: 'chevron' }, { title: 'Remove all links', tone: 'danger' }]
    },
    entity: {
      title: 'Desk lamp', label: COPY.nameHome, section: COPY.notInModel,
      rows: [['light.example_desk_lamp', 'Entity in Home Assistant, Office']],
      actions: [{ title: 'Place in the house', subtitle: 'Mark where it stands in Office', trailing: 'chevron' }, { title: 'Link to a device in the model', trailing: 'chevron' }]
    }
  };
  /* locked: no field, the name is the page's headline and the reason stands under it (as on dl-room-noarea).
     failed: a notice; the field is not marked, the name in it is not wrong. */
  LINKED.limited = { ...LINKED.content, locked: COPY.notAdmin };
  LINKED.failed = { ...LINKED.content, failed: { title: 'Couldn\'t rename it in Home Assistant', body: 'The name stays as it was.' } };
  const UNLINK = {
    title: 'Remove the link?',
    body: 'Floor lamp stays in the model and shows as not linked. Living room floor lamp stays in Home Assistant.',
    confirm: 'Remove'
  };
  const ROOM = {
    content: { title: 'Living room', rename: true, rows: [['Area', 'Living room', 'chevron'], ['Name in the model', 'Living room + kitchen']] },
    noarea: {
      title: 'Hall', rows: [['Area', COPY.noArea, 'chevron']],
      note: 'Hall goes with no area in Home Assistant, so it keeps the model\'s name and can\'t be renamed.'
    }
  };
  const PLACE = {
    name: 'Desk lamp',
    start: { summary: 'Tap the spot in Office where it stands.', quiet: 'Cancel' },
    placed: { summary: 'Drag the marker to move it.', primary: COPY.done, quiet: 'Remove the marker', mark: 'marker' }
  };
  const NOT_LINKED = { name: 'Uplight', where: 'Living room, not linked', body: 'Nothing in Home Assistant goes with this lamp yet, so it can\'t be switched from here.' };
  /* The home level behind the banner: sample content, drawn by house-view. */
  const HOME = { title: 'Home', day: 'Lights off, heating off', night: '3 lights on, heating in 4 rooms' };
  const ACTIONS = [
    { icon: 'lamp', label: 'All lights off' }, { icon: 'radiator', label: 'Radiators to low' },
    { icon: 'speaker', label: 'Pause speakers' }, { icon: 'vacuum', label: 'Vacuum to dock' }
  ];

  /* The camera of a board: which point of the example home's render (0..1 of its width and height)
     stands in the middle of the free area, and how much closer than the home framing. Stand-ins for
     the viewer's zoom to a device and to a room, not design values (spec section 13.7). */
  const IMAGE = { w: 1280, h: 960 };
  const VIEW = {
    floorLamp: { x: 0.428, y: 0.795, zoom: 2.8 },
    bedroomLamp: { x: 0.412, y: 0.297, zoom: 2.8 },
    kitchenSpeaker: { x: 0.099, y: 0.567, zoom: 2.8 },
    bedroomRadiator: { x: 0.441, y: 0.322, zoom: 2.8 },
    vacuum: { x: 0.545, y: 0.547, zoom: 2.8 },
    uplight: { x: 0.478, y: 0.6, zoom: 2.8 },
    hall: { x: 0.606, y: 0.608, zoom: 2.4 },
    office: { x: 0.784, y: 0.551, zoom: 2.4 }
  };

  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };
  const gutter = '0 ' + v('space-6');
  const stack = (gap) => ({ display: 'flex', flexDirection: 'column', gap: v(gap) });
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const besidePanel = 'calc(' + v('panel-width') + ' + 2 * ' + v('space-4') + ')';
  const TABLET_BOX = { top: v('board-status'), left: 0, right: besidePanel, bottom: 0 };

  /* ---- Local compositions: the model, the marker, the frames --------------------------------- */
  /* view: one of VIEW, or nothing for the home framing. The 3D view fills the window; box is only
     where the model is framed (what setPadding leaves). */
  function Model({ time, box, view }) {
    if (!view) { return <House time={time} box={box} />; }
    const shift = 'translate(' + (50 - view.x * 100) + '%, ' + (50 - view.y * 100) + '%)';
    return (
      <div style={{ position: 'absolute', ...box, display: 'flex', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 'none', width: '100%', aspectRatio: IMAGE.w + ' / ' + IMAGE.h, transform: 'scale(' + view.zoom + ') ' + shift }}>
          <House time={time} box={whole} />
        </div>
      </div>
    );
  }

  /* What the viewer draws on the model; the boards stand in for it, in the middle of the free area.
     kind 'ring': "this device", a ring around the device the step asks about, the same on every step.
     kind 'marker': a placed marker, an ink disc that follows the house; its centre is the spot and its
     touch target is size-touch (the box around it). */
  function Mark({ box, kind }) {
    const round = { borderRadius: v('radius-full'), display: 'flex', alignItems: 'center', justifyContent: 'center' };
    return (
      <div style={{ position: 'absolute', ...box, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ ...round, width: v('size-touch'), height: v('size-touch'), border: kind === 'ring' ? v('border-focus') + ' solid ' + v('on-canvas') : 'none' }}>
          {kind === 'marker' ? (
            <div style={{ ...round, width: v('size-icon'), height: v('size-icon'), background: v('on-canvas'), boxShadow: v('shadow-1') }}>
              <span style={{ width: v('size-dot'), height: v('size-dot'), borderRadius: v('radius-full'), background: v('canvas') }} />
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  /* Phone: the step is a sheet as tall as its content; the model takes what is left above it. The
     board measures the sheet the way the app does before it calls setPadding. back: one step back. */
  function Phone({ time, view, back, mark, children }) {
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
    const box = { top: back ? underControls : v('board-status'), left: 0, right: 0, bottom: sheet + 'px' };
    return (
      <div style={whole}>
        <Model time={time} box={box} view={VIEW[view]} />
        {mark ? <Mark box={box} kind={mark} /> : null}
        <StatusBar />
        {back ? <TopControls left={<IconButton icon="back" kind="float" />} /> : null}
        <div ref={holder}><Sheet peek={false} handle={false}>{children}</Sheet></div>
      </div>
    );
  }

  /* Width 840 and more: the step is the panel beside the model, as tall as its content. */
  function Tablet({ time, view, mark, children }) {
    return (
      <div style={whole}>
        <Model time={time} box={TABLET_BOX} view={VIEW[view]} />
        {mark ? <Mark box={TABLET_BOX} kind={mark} /> : null}
        <StatusBar />
        <SidePanel fit>{children}</SidePanel>
      </div>
    );
  }

  /* The actions under a step: the kind's own confirm beside the main one, a quiet one below. */
  function Actions({ test, primary, quiet }) {
    return (
      <div style={{ ...stack('space-2'), padding: v('space-4') + ' ' + v('space-6') + ' ' + v('space-2') }}>
        {primary ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(' + (test ? 2 : 1) + ', minmax(0, 1fr))', gap: v('space-2') }}>
            {test ? <Button kind="secondary" full>{test}</Button> : null}
            <Button full>{primary}</Button>
          </div>
        ) : null}
        {quiet ? <Button kind="quiet" full>{quiet}</Button> : null}
      </div>
    );
  }

  const devices = (rows, trailing) => rows.map(([kind, name, line], i) => (
    <DeviceRow key={name} kind={kind} name={name} summary={line} trailing={trailing} divider={i < rows.length - 1} />
  ));
  /* The close button leaves the setup; what was confirmed so far is kept (R-1.7). */
  const leave = <IconButton icon="close" kind="fill" />;

  /* ---- The setup: rooms ----------------------------------------------------------------------- */
  function RoomsStep({ state }) {
    if (state === 'error') {
      return (
        <div>
          <StateBlock kind="error" title={COPY.unreadable} body={COPY.unreadableBody} />
          <Actions primary={COPY.tryAgain} quiet={COPY.skipSetup} />
        </div>
      );
    }
    if (state === 'loading') {
      return (
        <div>
          <PanelHead title={COPY.rooms} summary={COPY.reading} trailing={<Spinner size="icon" />} />
          <Actions quiet={COPY.skipSetup} />
        </div>
      );
    }
    return (
      <div>
        <PanelHead title={COPY.rooms} summary={COPY.roomsSummary} />
        {ROOMS.map((room, i) => (
          <Row key={room.model} title={room.model} value={room.area || COPY.noArea} trailing="chevron" divider={i < ROOMS.length - 1} />
        ))}
        <Actions primary={COPY.next} quiet={COPY.skipSetup} />
      </div>
    );
  }

  /* The area of one room. chosen: an area's name, or nothing for "No area". */
  function AreaStep({ room, chosen }) {
    return (
      <div>
        <PanelHead title={room} summary={COPY.areaQuestion} />
        {AREAS.map((area) => (
          <Row
            key={area.name} title={area.name} subtitle={area.room ? 'Goes with ' + area.room : null}
            trailing={area.name === chosen ? 'check' : 'choice'}
          />
        ))}
        <Row title={COPY.noArea} subtitle={COPY.noAreaLine} trailing={chosen ? 'choice' : 'check'} divider={false} />
      </div>
    );
  }

  /* ---- The setup: one device ------------------------------------------------------------------ */
  function DeviceStep({ s }) {
    return (
      <div>
        <PanelHead title={s.name} summary={s.where} trailing={leave} />
        <SectionTitle>{s.origin}</SectionTitle>
        {s.candidates.map((c, i) => (
          <DeviceRow key={c.name} kind={s.kind} name={c.name} summary={c.area} trailing="chevron" divider={s.add || i < s.candidates.length - 1} />
        ))}
        {s.add ? <Row leading="plus" title={COPY.addBulb} divider={false} /> : null}
        {s.note ? <Text role="caption" tone="text-secondary" style={{ padding: v('space-2') + ' ' + v('space-6') + ' 0' }}>{s.note}</Text> : null}
        <Actions test={s.test} primary={s.link || COPY.link} quiet={COPY.skip} />
      </div>
    );
  }

  function PickStep() {
    return (
      <div>
        <PanelHead title={PICK.name} summary={PICK.where} trailing={leave} />
        {PICK.groups.map((group) => (
          <div key={group.title}>
            <SectionTitle>{group.title}</SectionTitle>
            {group.rows.map((row, i) => (
              <DeviceRow
                key={row.name} kind={PICK.kind} name={row.name} summary={row.taken || row.area} divider={i < group.rows.length - 1}
                state={row.taken ? 'stale' : 'default'} trailing={row.taken ? null : 'choice'}
              />
            ))}
          </div>
        ))}
        <Actions quiet={COPY.skip} />
      </div>
    );
  }

  function EmptyStep() {
    return (
      <div>
        <PanelHead title={EMPTY.name} summary={EMPTY.where} trailing={leave} />
        <StateBlock title={COPY.nothing} body={COPY.nothingBody} />
        <Actions primary={COPY.next} />
      </div>
    );
  }

  /* left: there are leftovers to show. */
  function DoneStep({ left }) {
    const linked = left ? COUNT.linked : COUNT.devices;
    return (
      <div>
        <PanelHead title={linked + ' of ' + COUNT.devices + ' linked'} summary={left ? COPY.doneSummary : COPY.doneAll} />
        {left ? <SectionTitle>{COPY.leftModel}</SectionTitle> : null}
        {left ? devices(LEFT.model) : null}
        {left ? <SectionTitle>{COPY.leftHome}</SectionTitle> : null}
        {left ? devices(LEFT.home) : null}
        <Actions primary={COPY.done} />
      </div>
    );
  }

  /* ---- Over the house after the setup ---------------------------------------------------------- */
  function PlaceStep({ s }) {
    return (
      <div>
        <PanelHead title={PLACE.name} summary={s.summary} />
        <Actions primary={s.primary} quiet={s.quiet} />
      </div>
    );
  }

  function NotLinked() {
    return (
      <div>
        <PanelHead title={NOT_LINKED.name} summary={NOT_LINKED.where} trailing={leave} />
        <Text role="body" tone="text-secondary" style={{ padding: gutter }}>{NOT_LINKED.body}</Text>
        <Actions primary={COPY.linkThis} />
      </div>
    );
  }

  /* The home level at the first start after a rebuild. The banner stands in the banner's line. */
  function HomeLevel({ time }) {
    return (
      <div style={whole}>
        <House time={time} box={{ top: underControls, left: 0, right: 0, bottom: v('sheet-peek') }} />
        <StatusBar />
        <TopControls
          left={<IconButton icon="menu" kind="float" />}
          banner={<Banner text={COPY.banner} action={COPY.bannerAction} />}
        />
        <div style={{ position: 'absolute', right: v('space-4'), bottom: 'calc(' + v('sheet-peek') + ' + ' + v('space-4') + ')' }}><Mic /></div>
        <Sheet>
          <PanelHead title={HOME.title} summary={HOME[time]} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: gutter }}>
            {ACTIONS.map((action) => <ActionTile key={action.label} icon={action.icon} label={action.label} />)}
          </div>
        </Sheet>
      </div>
    );
  }

  /* ---- Settings > Devices and model ------------------------------------------------------------- */
  function Groups({ groups }) {
    return groups.map((group) => (
      <div key={group.title}>
        <SectionTitle>{group.title}</SectionTitle>
        {devices(group.rows, 'chevron')}
        {group.note ? <Text role="caption" tone="text-secondary" style={{ padding: v('space-2') + ' ' + v('space-6') }}>{group.note}</Text> : null}
      </div>
    ));
  }

  /* tab: Devices | Rooms. scrolled: the end of the device list. */
  function ModelPage({ tab = 'Devices', scrolled }) {
    return (
      <Page title="Devices and model" compact={scrolled}>
        {scrolled ? null : <Row title={LIST.setup.title} subtitle={LIST.setup.subtitle} trailing="chevron" divider={false} />}
        {scrolled ? null : <div style={{ padding: v('space-2') + ' ' + v('space-6') + ' 0' }}><Segmented options={LIST.tabs} value={tab} /></div>}
        {tab === 'Devices' ? <Groups groups={scrolled ? LIST.end : LIST.top} /> : (
          <div style={{ paddingTop: v('space-4') }}>
            {ROOMS.map((room, i) => (
              <Row
                key={room.model} title={room.area || room.model} trailing="chevron" divider={i < ROOMS.length - 1}
                subtitle={room.area ? (room.area === room.model ? null : 'In the model: ' + room.model) : COPY.noArea}
              />
            ))}
          </div>
        )}
      </Page>
    );
  }

  function LinkedPage({ state, over }) {
    const d = LINKED[state];
    return (
      <Page title={d.title} compact={!d.locked} over={over}>
        <div style={{ ...stack('space-2'), padding: (d.locked ? '0 ' : v('space-2') + ' ') + v('space-6') + ' 0' }}>
          {d.locked ? <Text role="caption" tone="text-secondary">{d.locked}</Text> : <Field label={d.label} value={d.title} help={d.help} />}
          {d.failed ? <Note tone="danger" title={d.failed.title} body={d.failed.body} /> : null}
        </div>
        <SectionTitle>{d.section}</SectionTitle>
        {d.rows.map(([title, subtitle, trailing], i) => (
          <Row key={title} title={title} subtitle={subtitle} trailing={trailing} divider={i < d.rows.length - 1} />
        ))}
        <div style={{ marginTop: v('space-6') }}>
          {d.actions.map((action, i) => (
            <Row key={action.title} title={action.title} subtitle={action.subtitle} tone={action.tone} trailing={action.trailing} divider={i < d.actions.length - 1} />
          ))}
        </div>
      </Page>
    );
  }

  function RoomPage({ state }) {
    const r = ROOM[state];
    return (
      <Page title={r.title} compact={r.rename}>
        <div style={{ padding: (r.rename ? v('space-2') : '0') + ' ' + v('space-6') + ' ' + v('space-4') }}>
          {r.rename ? <Field label={COPY.nameHome} value={r.title} /> : <Text role="body" tone="text-secondary">{r.note}</Text>}
        </div>
        {r.rows.map(([title, value, trailing], i) => (
          <Row key={title} title={title} value={value} trailing={trailing} divider={i < r.rows.length - 1} />
        ))}
      </Page>
    );
  }

  /* ---- Boards ------------------------------------------------------------------------------------ */
  const over = (size) => (title, covers, time, render) => ({ title: title, covers: covers, size: size, bg: 'canvas', house: time, render: render });
  const phone = over(TH.SIZE.phone);
  const tablet = over(TH.SIZE.tablet);
  const page = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.phone, render: render });
  const rooms = (state, time = 'day') => () => <Phone time={time}><RoomsStep state={state} /></Phone>;
  const device = (step, time = 'day') => () => <Phone time={time} view={STEP[step].view} mark="ring"><DeviceStep s={STEP[step]} /></Phone>;
  const place = (state, time = 'day') => () => <Phone time={time} view="office" mark={PLACE[state].mark}><PlaceStep s={PLACE[state]} /></Phone>;

  /* The setup: rooms */
  TH.board('device-linking', 'dl-rooms-loading', phone('Setup: reading Home Assistant', 'R-1.1, R-4.1', 'day', rooms('loading')));
  TH.board('device-linking', 'dl-rooms-content', phone('Setup: rooms', 'R-1.2, R-6.1, R-6.2, R-6.3, R-6.5', 'day', rooms('content')));
  TH.board('device-linking', 'dl-rooms-content-night', phone('Setup: rooms, night', 'R-6.1, R-6.2, R-6.3', 'night', rooms('content', 'night')));
  TH.board('device-linking', 'dl-rooms-content-tablet', tablet('Setup: rooms, tablet', 'R-6.1, R-6.2, R-6.3', 'day', () => <Tablet time="day"><RoomsStep state="content" /></Tablet>));
  TH.board('device-linking', 'dl-rooms-error', phone('Setup: Home Assistant can\'t be read', 'R-20.1, R-20.2, R-20.3', 'day', rooms('error')));
  TH.board('device-linking', 'dl-area-pick', phone('Setup: the area of a room', 'R-6.4, R-6.5, R-6.6, R-6.8', 'day', () => <Phone time="day" view="hall" back><AreaStep room="Hall" /></Phone>));

  /* The setup: devices */
  TH.board('device-linking', 'dl-device-lamp', phone('Setup: a lamp', 'R-5.1, R-7.1, R-7.4, R-9.1, R-10.1, R-10.5', 'day', device('lamp')));
  TH.board('device-linking', 'dl-device-lamp-night', phone('Setup: a lamp, night', 'R-9.1, R-10.1', 'night', device('lamp', 'night')));
  TH.board('device-linking', 'dl-device-lamp-night-tablet', tablet('Setup: a lamp, tablet, night', 'R-9.1, R-10.1', 'night', () => (
    <Tablet time="night" view={STEP.lamp.view} mark="ring"><DeviceStep s={STEP.lamp} /></Tablet>
  )));
  TH.board('device-linking', 'dl-device-speaker', phone('Setup: a speaker', 'R-7.2, R-7.3, R-10.2, R-10.8, R-10.9', 'day', device('speaker')));
  TH.board('device-linking', 'dl-device-vacuum-night', phone('Setup: the robot vacuum, night', 'R-6.7, R-10.3', 'night', device('vacuum', 'night')));
  TH.board('device-linking', 'dl-device-radiator', phone('Setup: a radiator', 'R-10.4', 'day', device('radiator')));
  TH.board('device-linking', 'dl-device-multi', phone('Setup: a lamp with several bulbs', 'R-10.7, R-11.1, R-11.2', 'day', device('multi')));
  TH.board('device-linking', 'dl-pick-content', phone('Setup: pick from the list', 'R-8.1, R-8.2, R-8.3, R-8.4, R-11.7', 'day', () => <Phone time="day" view="uplight" mark="ring"><PickStep /></Phone>));
  TH.board('device-linking', 'dl-pick-empty-night', phone('Setup: nothing of this kind, night', 'R-8.5, R-8.6', 'night', () => <Phone time="night" view="vacuum" mark="ring"><EmptyStep /></Phone>));
  TH.board('device-linking', 'dl-done-content', phone('Setup: done, leftovers', 'R-12.1, R-12.2, R-12.3', 'day', () => <Phone time="day"><DoneStep left /></Phone>));
  TH.board('device-linking', 'dl-done-empty', phone('Setup: done, nothing left over', 'R-12.3', 'day', () => <Phone time="day"><DoneStep /></Phone>));

  /* Settings > Devices and model */
  TH.board('device-linking', 'dl-model-content', page('Devices and model', 'R-1.3, R-12.4, R-18.1, R-18.2, R-21.2',() => <ModelPage />));
  TH.board('device-linking', 'dl-model-scrolled', page('Devices and model: the end of the list', 'R-12.4, R-13.4, R-13.5, R-16.6',() => <ModelPage scrolled />));
  TH.board('device-linking', 'dl-model-rooms', page('Devices and model: rooms', 'R-21.1, R-21.3', () => <ModelPage tab="Rooms" />));
  TH.board('device-linking', 'dl-linked-content', page('A linked device', 'R-18.3, R-18.4, R-19.1', () => <LinkedPage state="content" />));
  TH.board('device-linking', 'dl-linked-multi', page('A lamp with several bulbs', 'R-19.4, R-19.5, R-19.8', () => <LinkedPage state="multi" />));
  TH.board('device-linking', 'dl-linked-limited', page('A linked device: not an administrator', 'R-19.3, R-19.9', () => <LinkedPage state="limited" />));
  TH.board('device-linking', 'dl-linked-failed', page('A linked device: rename failed', 'R-19.6, R-19.7', () => <LinkedPage state="failed" />));
  TH.board('device-linking', 'dl-linked-unlink', page('Remove the link?', 'R-18.4', () => (
    <LinkedPage state="content" over={<Dialog title={UNLINK.title} body={UNLINK.body} confirm={UNLINK.confirm} danger />} />
  )));
  TH.board('device-linking', 'dl-room-content', page('A room', 'R-19.2, R-6.4', () => <RoomPage state="content" />));
  TH.board('device-linking', 'dl-room-noarea', page('A room without an area', 'R-19.10, R-21.3', () => <RoomPage state="noarea" />));
  TH.board('device-linking', 'dl-entity-content', page('A device that is not in the model yet', 'R-13.2, R-17.4', () => <LinkedPage state="entity" />));

  /* Over the house after the setup */
  TH.board('device-linking', 'dl-banner-shown', phone('New devices in the model', 'R-16.2, R-16.3, R-16.4', 'day', () => <HomeLevel time="day" />));
  TH.board('device-linking', 'dl-banner-shown-night', phone('New devices in the model, night', 'R-16.3, R-16.4', 'night', () => <HomeLevel time="night" />));
  TH.board('device-linking', 'dl-place-start', phone('Placing a marker: tap the spot', 'R-17.1, R-17.4', 'day', place('start')));
  TH.board('device-linking', 'dl-place-placed', phone('Placing a marker: placed', 'R-17.2, R-17.3, R-17.5', 'day', place('placed')));
  TH.board('device-linking', 'dl-place-placed-night', phone('Placing a marker: placed, night', 'R-17.2, R-17.3, R-17.5', 'night', place('placed', 'night')));
  TH.board('device-linking', 'dl-notlinked-offer', phone('A model device that is not linked', 'R-15.1, R-22.1', 'day', () => <Phone time="day" view="uplight" mark="ring"><NotLinked /></Phone>));
})();
