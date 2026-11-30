/*
 * twinhaus layout boards: the shared frame of every screen, on phone and tablet, by day
 * and at night. Section "layouts", prefix ly. Spec: 00-foundation-spec.md, section 9.
 *
 * These boards prove the frame (where the house, the panel, the floating buttons, the
 * banner and the menu stand, and that they read on the real ground). The content inside
 * the panel and the pages is sample content: the features draw their own boards.
 *
 * Boards (all cover: shared)
 *   ly-home-rest           house, floating buttons, text on the ground (the weather now, Now), sheet at rest, mic
 *   ly-home-rest-night     the same over the night house
 *   ly-home-rest-tablet          the panel beside the model (rooms, then zones), the weather on the ground top left as on a phone (Now)
 *   ly-home-rest-night-tablet    the same over the night house
 *   ly-home-mixed-night-a   light theme at night: the card follows the theme (chosen 2026-11-30, spec 11.6)
 *   ly-menu-open           the menu: the whole screen on a phone
 *   ly-home-offline-night  not connected: banner on its own line, last known states, controls off
 *   ly-page-list           a page that is not the house: app bar and a list
 *   ly-page-list-tablet          the same page on a tablet: one column, not stretched
 */
(function () {
  const v = TH.v;
  const {
    StatusBar, NavHandle, House, TopControls, Sheet, SidePanel, PanelHead, Mic, AppBar, Menu,
    IconButton, ActionTile, Row, SectionTitle, Banner, Now, Place
  } = TH;

  /* ---- Sample data (fixtures use the same values) ---------------------------------------- */
  /* The words and values of weather.jsx (11-weather-spec.md, section 3). */
  const WEATHER = {
    day: { temperature: '7°', condition: 'rainy', word: 'Rainy', detail: 'Wind 14 km/h', line: 'Rainy, wind 14 km/h' },
    night: { temperature: '4°', condition: 'clear-night', word: 'Clear', detail: 'Wind 9 km/h', line: 'Clear, wind 9 km/h' }
  };
  const HOME = { title: 'Home', summary: '5 lights on, heating in 2 rooms', stale: 'Last known states' };
  const ACTIONS = [
    { icon: 'lamp', label: 'All lights off' },
    { icon: 'radiator', label: 'Radiators to low' },
    { icon: 'speaker', label: 'Pause speakers' },
    { icon: 'vacuum', label: 'Vacuum to dock' }
  ];
  /* Sample lamp light (device data), raw: 00-foundation-spec.md, section 10. */
  const LIGHT = { warm: '#FFD9A8', neutral: '#FFF4E8', amber: '#FF9A6B' };
  /* The entries of the tablet's home panel: the rooms A to Z, then the zones at the bottom (house-view R-20). lights:
     the light of the lamps that are on (5, as HOME.summary says). */
  const ROOMS = [
    { name: 'Bathroom', lights: [LIGHT.neutral] },
    { name: 'Bedroom', lights: [LIGHT.amber] },
    { name: 'Living room', lights: [LIGHT.warm, LIGHT.neutral, LIGHT.neutral] },
    { name: 'Office', lights: [] }
  ];
  const ZONES = [
    { name: 'Day rooms', lights: [LIGHT.warm, LIGHT.neutral, LIGHT.neutral] },   /* Living room, Office */
    { name: 'Night rooms', lights: [LIGHT.amber, LIGHT.neutral] }               /* Bedroom, Bathroom */
  ];
  const MENU = ['Home', 'Rooms', 'Zones', 'Heating', 'Speakers', 'Vacuum', 'Automations', 'Chat'];
  const MENU_FOOTER = ['Settings'];
  const SETTINGS = [
    { title: 'Connection', value: 'Connected' },
    { title: 'Devices and model' },
    { title: 'Light and dark mode', value: 'System' },
    { title: 'Units' },
    { title: 'Assistant', value: 'Off' },
    { title: 'Privacy' },
    { title: 'About' }
  ];

  /* Where the 3D view is free: under the floating buttons, above the sheet or beside the panel. */
  const underControls = 'calc(' + v('board-status') + ' + ' + v('space-2') + ' + ' + v('size-control') + ')';
  const besidePanel = 'calc(' + v('panel-width') + ' + 2 * ' + v('space-4') + ')';
  const PHONE_BOX = { top: underControls, left: 0, right: 0, bottom: v('sheet-peek') };
  const TABLET_BOX = { top: v('board-status'), left: 0, right: besidePanel, bottom: 0 };

  /* The weather now on the ground top left (Now), on a phone and on a tablet alike, never in the panel. lower: a
     banner stands on the line above, so the text starts under it; stale: the last known values. */
  function Weather({ time, lower, stale }) {
    const top = lower
      ? 'calc(' + underControls + ' + ' + v('space-2') + ' + ' + v('size-touch') + ' + ' + v('space-2') + ')'
      : 'calc(' + underControls + ' + ' + v('space-4') + ')';
    return <div style={{ position: 'absolute', left: v('space-6'), top: top }}><Now now={WEATHER[time]} stale={stale} /></div>;
  }

  const grid = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') };
  function Actions({ state }) {
    return (
      <div style={grid}>
        {ACTIONS.map((action) => <ActionTile key={action.label} icon={action.icon} label={action.label} state={state} />)}
      </div>
    );
  }

  function HomePhone({ time, stale, banner }) {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <House time={time} box={PHONE_BOX} stale={stale} />
        <StatusBar />
        <TopControls
          left={<IconButton icon="menu" kind="float" />}
          banner={banner ? <Banner kind={banner} over="canvas" /> : null}
          right={<IconButton icon="reset" kind="float" />}
        />
        <Weather time={time} lower={Boolean(banner)} stale={stale} />
        <div style={{ position: 'absolute', right: v('space-4'), bottom: 'calc(' + v('sheet-peek') + ' + ' + v('space-4') + ')' }}>
          <Mic state={stale ? 'disabled' : 'idle'} />
        </div>
        <Sheet>
          <PanelHead title={HOME.title} summary={stale ? HOME.stale : HOME.summary} />
          <Actions state={stale ? 'disabled' : 'default'} />
        </Sheet>
      </div>
    );
  }

  function HomeTablet({ time }) {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <House time={time} box={TABLET_BOX} />
        <StatusBar />
        <TopControls
          end={'calc(' + besidePanel + ' + ' + v('space-2') + ')'}
          left={<IconButton icon="menu" kind="float" />}
          right={<IconButton icon="reset" kind="float" />}
        />
        <div style={{ position: 'absolute', right: 'calc(' + besidePanel + ' + ' + v('space-2') + ')', bottom: v('space-6') }}>
          <Mic />
        </div>
        <Weather time={time} />
        <SidePanel>
          <div style={{ paddingBottom: v('space-4') }}>
            <PanelHead title={HOME.title} summary={HOME.summary} />
            <Actions />
            <SectionTitle>Rooms</SectionTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
              {ROOMS.map((room) => <Place key={room.name} name={room.name} lights={room.lights} lamps />)}
            </div>
            <SectionTitle>Zones</SectionTitle>
            <div style={grid}>{ZONES.map((zone) => <Place key={zone.name} name={zone.name} lights={zone.lights} />)}</div>
          </div>
        </SidePanel>
      </div>
    );
  }

  function SettingsPage() {
    return (
      <div style={{ maxWidth: v('content-max'), margin: '0 auto' }}>
        <AppBar title="Settings" />
        {SETTINGS.map((item, i) => (
          <Row key={item.title} title={item.title} value={item.value} trailing="chevron" divider={i < SETTINGS.length - 1} />
        ))}
      </div>
    );
  }

  TH.board('layouts', 'ly-home-rest', {
    title: 'Home level, phone', covers: 'shared', size: TH.SIZE.phone, bg: 'canvas', house: 'day',
    render: () => <HomePhone time="day" />
  });
  TH.board('layouts', 'ly-home-rest-night', {
    title: 'Home level, phone, night', covers: 'shared', size: TH.SIZE.phone, bg: 'canvas', house: 'night',
    render: () => <HomePhone time="night" />
  });
  TH.board('layouts', 'ly-home-rest-tablet', {
    title: 'Home level, tablet', covers: 'shared', size: TH.SIZE.tablet, bg: 'canvas', house: 'day',
    render: () => <HomeTablet time="day" />
  });
  TH.board('layouts', 'ly-home-rest-night-tablet', {
    title: 'Home level, tablet, night', covers: 'shared', size: TH.SIZE.tablet, bg: 'canvas', house: 'night',
    render: () => <HomeTablet time="night" />
  });
  /* The night house in an app set to the light theme: the sheet and the floating buttons follow the theme, the
     ground follows the house (variant a, chosen 2026-11-30; spec 11.6). */
  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, color: v('text') };
  TH.board('layouts', 'ly-home-mixed-night-a', {
    title: 'Light theme at night: the card follows the theme', covers: 'shared', size: TH.SIZE.phone, bg: 'canvas', house: 'night',
    render: () => <div data-theme="light" style={whole}><HomePhone time="night" /></div>
  });
  TH.board('layouts', 'ly-menu-open', {
    title: 'Menu, phone', covers: 'shared', size: TH.SIZE.phone, bg: 'surface',
    render: () => (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <Menu entries={MENU} footer={MENU_FOOTER} current="Home" full />
        <StatusBar over="page" />
        <NavHandle />
      </div>
    )
  });
  TH.board('layouts', 'ly-home-offline-night', {
    title: 'Not connected, phone, night', covers: 'shared', size: TH.SIZE.phone, bg: 'canvas', house: 'night',
    render: () => <HomePhone time="night" stale banner="retry" />
  });
  TH.board('layouts', 'ly-page-list', {
    title: 'Page with a list, phone', covers: 'shared', size: TH.SIZE.phone,
    render: () => (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <StatusBar over="page" />
        <SettingsPage />
        <NavHandle />
      </div>
    )
  });
  TH.board('layouts', 'ly-page-list-tablet', {
    title: 'Page with a list, tablet', covers: 'shared', size: TH.SIZE.tablet,
    render: () => (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <StatusBar over="page" />
        <SettingsPage />
      </div>
    )
  });
})();
