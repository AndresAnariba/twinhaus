/*
 * twinhaus icons. Shared, no boards. Spec: 00-foundation-spec.md, section 6.
 * Exposes: TH.Icon, TH.ICONS (the names).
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

  /* size: 'icon' | 'icon-sm'; tone: a colour token name, or nothing to inherit */
  function Icon({ name, size = 'icon', tone }) {
    const parts = ICONS[name] || [];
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

  TH.Icon = Icon;
  TH.ICONS = Object.keys(ICONS);
})();
