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
 *   ly-home-rest-tablet          the panel beside the model, the weather in its head (NowHead), nothing on the ground
 *   ly-home-rest-night-tablet    the same over the night house
 *   ly-home-mixed-night-a   variant a for the owner: light theme at night, card follows the theme
 *   ly-home-mixed-night-b   variant b: the card follows the house, like the ground
 *   ly-menu-open           the menu: the whole screen on a phone
 *   ly-home-offline-night  not connected: banner on its own line, last known states, controls off
 *   ly-page-list           a page that is not the house: app bar and a list
 *   ly-page-list-tablet          the same page on a tablet: one column, not stretched
 */
(function () {
  const v = TH.v;
  const {
    StatusBar, NavHandle, House, TopControls, Sheet, SidePanel, PanelHead, Mic, AppBar, Menu,
    IconButton, ActionTile, Row, SectionTitle, Banner, Now, NowHead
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
  const ROOMS = [
    { name: 'Living room', summary: '3 lights on, 21.5°, speaker playing' },
    { name: 'Bedroom', summary: '1 light on, 18.0°' },
    { name: 'Office', summary: 'Lights off, 20.0°' },
    { name: 'Bathroom', summary: '1 light on, 22.0°' }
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

  /* The weather now on the ground of a phone (Now). lower: a banner stands on the line above, so the text starts
     under it; stale: the last known values. On a tablet it stands in the panel's head (NowHead), not on the ground. */
  function Weather({ time, lower, stale }) {
    const top = lower
      ? 'calc(' + underControls + ' + ' + v('space-2') + ' + ' + v('size-touch') + ' + ' + v('space-2') + ')'
      : 'calc(' + underControls + ' + ' + v('space-4') + ')';
    return <div style={{ position: 'absolute', left: v('space-6'), top: top }}><Now now={WEATHER[time]} stale={stale} /></div>;
  }

  function Actions({ state }) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: v('space-2'), padding: '0 ' + v('space-6') }}>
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
        <SidePanel>
          <PanelHead title={HOME.title} summary={HOME.summary} trailing={<NowHead now={WEATHER[time]} />} />
          <Actions />
          <SectionTitle>Rooms</SectionTitle>
          {ROOMS.map((room, i) => (
            <Row key={room.name} title={room.name} subtitle={room.summary} trailing="chevron" divider={i < ROOMS.length - 1} />
          ))}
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
  /* Variants for the owner to choose (review finding 5). Both show the night house in an app set to the
     light theme. a: as specified, the sheet and the floating buttons follow the theme. b: they follow the
     house like the ground does; the theme then decides pages, menu and dialogs only. */
  const whole = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, color: v('text') };
  TH.board('layouts', 'ly-home-mixed-night-a', {
    title: 'Variant a: light theme at night, card follows the theme', covers: 'shared', size: TH.SIZE.phone, bg: 'canvas', house: 'night',
    render: () => <div data-theme="light" style={whole}><HomePhone time="night" /></div>
  });
  TH.board('layouts', 'ly-home-mixed-night-b', {
    title: 'Variant b: light theme at night, card follows the house', covers: 'shared', size: TH.SIZE.phone, bg: 'canvas', house: 'night',
    render: () => <div data-theme="dark" style={whole}><HomePhone time="night" /></div>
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
