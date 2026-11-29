/*
 * twinhaus icons. Shared, no boards. Spec: 00-foundation-spec.md, section 6.
 * Exposes: TH.Icon, TH.ICONS (the names), TH.CONDITIONS (the weather conditions, by Home Assistant's
 * name, in the order of wt-conditions-set; 11-weather-spec.md, section 2), TH.Mark (the assistant's mark
 * and its waiting state; 16-assistant-spec.md, section 5; used by assistant.jsx and Mic).
 * One set: 24 x 24 grid, line only, stroke from --icon-stroke, round caps and joins, colour
 * from the text role of the place it stands in. Path data is geometry, not a design value.
 */
(function () {
  const v = TH.v;

  /* name -> list of [element, attributes]. Coordinates are on the 24 x 24 grid. */
  const ICONS = {
    menu: [['path', { d: 'M4 8.5h16M4 15.5h16' }]],
    back: [['path', { d: 'M19 12H5M11 6l-6 6 6 6' }]],
    close: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
    chevron: [['path', { d: 'M9.5 6l6 6-6 6' }]],
    check: [['path', { d: 'M5 12.5l4.5 4.5L19 7.5' }]],
    external: [['path', { d: 'M13.5 5.5h5v5M18.5 5.5l-8 8M10 7H6.5a1 1 0 0 0-1 1v9.5a1 1 0 0 0 1 1H16a1 1 0 0 0 1-1V14' }]],
    plus: [['path', { d: 'M12 5v14M5 12h14' }]],
    minus: [['path', { d: 'M5 12h14' }]],
    undo: [['path', { d: 'M8 5.5L4 9.5l4 4M4 9.5h10a5 5 0 0 1 0 10h-3' }]],
    reset: [['path', { d: 'M5 12a7 7 0 1 0 2.2-5.1M5 4.5v3.5h3.5' }]],
    power: [['path', { d: 'M12 3.5v8M7.2 6.8a7.2 7.2 0 1 0 9.6 0' }]],
    mic: [
      ['path', { d: 'M12 3a3 3 0 0 0-3 3v5.5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z' }],
      ['path', { d: 'M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3' }]
    ],
    wave: [['path', { d: 'M6 10v4M9 7.5v9M12 9.5v5M15 5.5v13M18 10v4' }]],
    lamp: [['path', { d: 'M8.6 3.5h6.8l3.1 8h-13zM12 11.5v9M8.5 20.5h7' }]],
    radiator: [
      ['path', { d: 'M5 6.5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z' }],
      ['path', { d: 'M8 6.5v11M12 6.5v11M16 6.5v11M6.5 17.5v2.5M17.5 17.5v2.5' }]
    ],
    speaker: [
      ['path', { d: 'M9 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z' }],
      ['circle', { cx: 12, cy: 14.5, r: 2.75 }],
      ['path', { d: 'M12 7.25v.01' }]
    ],
    vacuum: [
      ['circle', { cx: 12, cy: 12, r: 8.5 }],
      ['circle', { cx: 12, cy: 12, r: 3 }],
      ['path', { d: 'M12 6.25v.01' }]
    ],
    sun: [
      ['circle', { cx: 12, cy: 12, r: 3.5 }],
      ['path', { d: 'M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6' }]
    ],
    thermometer: [
      ['path', { d: 'M12 3a2 2 0 0 0-2 2v9.3a4 4 0 1 0 4 0V5a2 2 0 0 0-2-2z' }],
      ['path', { d: 'M12 9.5v7.5' }]
    ],
    play: [['path', { d: 'M8 5.5v13l10.5-6.5z' }]],
    pause: [['path', { d: 'M8.5 5.5v13M15.5 5.5v13' }]],
    previous: [['path', { d: 'M7 6v12M18 6.5v11l-8.5-5.5z' }]],
    next: [['path', { d: 'M17 6v12M6 6.5v11l8.5-5.5z' }]],
    alert: [['path', { d: 'M12 4.5l8.7 15H3.3zM12 10.5v4M12 17v.01' }]],
    offline: [
      ['circle', { cx: 12, cy: 12, r: 8.5 }],
      ['path', { d: 'M6 6l12 12' }]
    ]
  };

  /* The weather conditions (11-weather-spec.md, section 2). Eight are a small cloud in the upper two thirds;
     what falls has the lower third. sunny is the icon sun. */
  const CLOUD = 'M7 18.5a4 4 0 0 1-.9-7.9 5.5 5.5 0 0 1 10.5-.2 4.1 4.1 0 0 1 .4 8.1z';
  const CLOUD_UP = 'M7.9 13.5a3.4 3.4 0 0 1-.8-6.7 4.7 4.7 0 0 1 9-.2 3.5 3.5 0 0 1 .3 6.9z';
  const BOLT = 'M13 15.5l-3 3.5h4l-3 3.5';
  const up = (d) => [['path', { d: CLOUD_UP }], ['path', { d: d }]];
  const CONDITIONS = {
    sunny: ICONS.sun,
    'clear-night': [['path', { d: 'M20 13.2A8.2 8.2 0 1 1 10.8 4a6.4 6.4 0 0 0 9.2 9.2z' }]],
    /* the sun stands behind the cloud's shoulder and is cut by it; three rays of the sun's length */
    partlycloudy: [
      ['path', { d: 'M6.5 20a3.3 3.3 0 0 1-.6-6.5 4.5 4.5 0 0 1 8.5-.3 3.4 3.4 0 0 1 .4 6.8z' }],
      ['path', { d: 'M10.6 10.3a3.5 3.5 0 1 1 3.7 2.7' }],
      ['path', { d: 'M14 4.2V2.4M17.8 5.7l1.3-1.3M19.3 9.5h1.8' }]
    ],
    cloudy: [['path', { d: CLOUD }]],
    fog: up('M5 17h14M7.5 20.5h9'),
    rainy: up('M9.5 16.5l-1.5 4M14.5 16.5l-1.5 4'),
    pouring: up('M8 16.5l-2 5.5M12.5 16.5l-2 5.5M17 16.5l-2 5.5'),
    'snowy-rainy': up('M9.5 16.5l-1.5 4M15.5 17.2v4.6M13.2 19.5h4.6'),
    snowy: up('M8.5 17.2v4.6M6.2 19.5h4.6M15.5 17.2v4.6M13.2 19.5h4.6'),
    hail: [['path', { d: CLOUD_UP }], ['circle', { cx: 8, cy: 18.5, r: 1.2 }], ['circle', { cx: 12, cy: 20.8, r: 1.2 }], ['circle', { cx: 16, cy: 18.5, r: 1.2 }]],
    lightning: up(BOLT),
    'lightning-rainy': up(BOLT + 'M7.5 16.5l-1.5 4M18 16.5l-1.5 4'),
    windy: [['path', { d: 'M3.5 9.5h9a2.5 2.5 0 1 0-2.5-2.5M3.5 13.5h14a2.5 2.5 0 1 1-2.5 2.5M3.5 17.5h7' }]],
    'windy-variant': up('M4.5 17.5H16a2 2 0 1 1-2 2'),
    /* weather out of the ordinary, not a failure: the mark stands inside the cloud (the app's failures use alert) */
    exceptional: [['path', { d: CLOUD }], ['path', { d: 'M12 10.5v3.5M12 16.2v.01' }]]
  };

  /* name: a name of ICONS or of CONDITIONS. size: 'icon' | 'icon-sm'; tone: a colour token name, or nothing to inherit */
  function Icon({ name, size = 'icon', tone }) {
    const parts = ICONS[name] || CONDITIONS[name] || [];
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{
          width: v('size-' + size),
          height: v('size-' + size),
          flex: 'none',
          stroke: tone ? v(tone) : 'currentColor',
          strokeWidth: v('icon-stroke'),
          strokeLinecap: 'round',
          strokeLinejoin: 'round'
        }}
      >
        {parts.map(([Tag, attrs], i) => <Tag key={i} {...attrs} />)}
      </svg>
    );
  }

  /* The assistant's mark: the model of a house as a line drawing in the box of an icon (16-assistant-spec.md,
     section 5). drawing: the answer is on its way; the drawing is faint and a stretch of the outline, a third of
     it, runs round it in ink, as the plan is drawn while the house loads. The board shows one frame of the run,
     the stretch on the left wall and the back of the roof (raw values, 16-assistant-spec.md, section 11).
     on: 'page' (default): faint hairline-strong, stretch text, finished text-secondary.
         'ink': on the microphone button: the button's own ink (currentColor), the faint drawing at
         opacity-disabled of it. */
  const MARK_OUTLINE = 'M12 21L4 17V10L8 2L16 6L20 10V17Z';
  const MARK_INSIDE = 'M12 21V14M4 10L12 14L16 6M12 14L20 10';
  function Mark({ drawing, size = 'icon', on = 'page' }) {
    const ink = on === 'ink';
    const line = { strokeWidth: v('icon-stroke'), strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' };
    const rest = ink ? 'currentColor' : v(drawing ? 'hairline-strong' : 'text-secondary');
    const faint = ink && drawing ? { opacity: v('opacity-disabled') } : {};
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: v('size-' + size), height: v('size-' + size), flex: 'none' }}>
        <g style={faint}>
          <path d={MARK_OUTLINE} style={{ ...line, stroke: rest }} />
          <path d={MARK_INSIDE} style={{ ...line, stroke: rest }} />
        </g>
        {drawing ? <path d={MARK_OUTLINE} pathLength="100" strokeDasharray="32 68" strokeDashoffset="-16" style={{ ...line, stroke: ink ? 'currentColor' : v('text') }} /> : null}
      </svg>
    );
  }

  TH.Icon = Icon;
  TH.ICONS = Object.keys(ICONS);
  TH.CONDITIONS = Object.keys(CONDITIONS);
  TH.Mark = Mark;
})();
