/*
 * twinhaus shared components, part 3: the pickers of a time and of a date. Shared, no boards.
 * Spec: 00-foundation-spec.md, section 8 "Pickers" (2026-11-30).
 * Boards that show them: components.jsx (cp-pickers-states), vacuum.jsx (vc-schedule-time),
 * automations.jsx (au-light-time, au-holiday-date).
 *
 * Exposes on window.TH:
 *   TimePicker, DatePicker
 *
 * Both are a modal sheet over the page (Sheet, no handle: it has one height) with a title, the
 * picker, and "Cancel" and "Set" at the end. sheet={false}: the same body on a piece of card, for
 * a specimen. narrow: on a tablet, the sheet content-max plus two gutters wide, centred.
 */
(function () {
  const v = TH.v;
  const { Text, Button, IconButton, Sheet } = TH;

  /* The words of the pickers; the caller may name the button that sets the value. */
  const WORDS = { cancel: 'Cancel', set: 'Set', weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'] };

  /* The frame of a picker: the title on the gutter, the picker on space-4, the two buttons at the end. */
  function Frame({ title, sheet, narrow, confirm, children }) {
    const body = (
      <div>
        <Text role="title" style={{ padding: '0 ' + v('space-6') }}>{title}</Text>
        <div style={{ padding: '0 ' + v('space-4'), marginTop: v('space-4') }}>{children}</div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: v('space-2'), padding: '0 ' + v('space-4'), marginTop: v('space-4') }}>
          <Button kind="quiet">{WORDS.cancel}</Button>
          <Button>{confirm || WORDS.set}</Button>
        </div>
      </div>
    );
    if (sheet) { return <Sheet peek={false} handle={false} narrow={narrow}>{body}</Sheet>; }
    return (
      <div style={{
        background: v('surface'), borderRadius: v('radius-lg'), boxShadow: v('shadow-2'), border: v('border') + ' solid ' + v('hairline'),
        padding: v('space-6') + ' 0 ' + v('space-4')
      }}>{body}</div>
    );
  }

  /* ---- TimePicker --------------------------------------------------------------------------- */
  /* Wheels: hours, minutes and, in 12-hour format, the half of the day. Five lines of size-control-sm, the
     middle one is the value, on a band of fill (radius-xs) across all wheels. The value in text, the next
     line out in text-secondary, the outer line in text-tertiary: the wheel turns away from the eye.
     hour 0..23 and minute 0..59 as numbers; twelve: the device shows 12-hour times (settings R-14). */
  const pad = (n) => String(n).padStart(2, '0');
  const TONES = ['text-tertiary', 'text-secondary', 'text', 'text-secondary', 'text-tertiary'];
  const OFFSETS = [-2, -1, 0, 1, 2];

  /* bare: the colon between the wheels, as wide as its sign. */
  function Wheel({ values, bare }) {
    return (
      <div style={{ minWidth: bare ? 0 : v('size-control'), display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
        {values.map((value, i) => (
          <div key={i} style={{ height: v('size-control-sm'), display: 'flex', alignItems: 'center' }}>
            <Text role="title" tone={TONES[i]}>{value}</Text>
          </div>
        ))}
      </div>
    );
  }

  function TimePicker({ title, hour, minute, twelve, sheet = true, narrow, confirm }) {
    const hours = OFFSETS.map((o) => {
      const h = (hour + o + 24) % 24;
      return twelve ? String((h + 11) % 12 + 1) : pad(h);
    });
    const minutes = OFFSETS.map((o) => pad((minute + o + 60) % 60));
    const blank = '';
    const half = hour < 12 ? [blank, blank, 'AM', 'PM', blank] : [blank, 'AM', 'PM', blank, blank];
    const colon = [blank, blank, ':', blank, blank];
    return (
      <Frame title={title} sheet={sheet} narrow={narrow} confirm={confirm}>
        <div style={{ position: 'relative' }}>
          <div style={{
            position: 'absolute', left: 0, right: 0, top: 'calc(2 * ' + v('size-control-sm') + ')', height: v('size-control-sm'),
            background: v('fill'), borderRadius: v('radius-xs')
          }} />
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', gap: v('space-2') }}>
            <Wheel values={hours} />
            <Wheel values={colon} bare />
            <Wheel values={minutes} />
            {twelve ? <div style={{ marginLeft: v('space-4') }}><Wheel values={half} /></div> : null}
          </div>
        </div>
      </Frame>
    );
  }

  /* ---- DatePicker --------------------------------------------------------------------------- */
  /* One month: its name with the way to the month before and after, the initials of the days (Monday
     first), the days in seven columns of at least size-touch, rows of size-touch. A day is body in a
     round of size-control-sm: picked = inverse with text-on-inverse; today = a ring of border in outline;
     a day that can't be picked = text-tertiary, nothing to tap.
     month: its name as shown; first: the column of the 1st (0 = Monday); days: how many; picked, today:
     a day of this month or null; from: the first day that can be picked (earlier ones can't);
     earlier: the way to the month before can be taken. */
  function DatePicker({ title, month, first, days, picked, today, from = 1, earlier = true, sheet = true, narrow, confirm }) {
    const cells = [];
    for (let i = 0; i < first; i += 1) { cells.push(null); }
    for (let d = 1; d <= days; d += 1) { cells.push(d); }
    const day = (d, i) => {
      if (!d) { return <div key={'x' + i} />; }
      const chosen = d === picked;
      const can = d >= from;
      return (
        <div key={d} style={{ height: v('size-touch'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            width: v('size-control-sm'), height: v('size-control-sm'), borderRadius: v('radius-full'), boxSizing: 'border-box',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: chosen ? v('inverse') : 'transparent',
            border: d === today && !chosen ? v('border') + ' solid ' + v('outline') : 'none'
          }}>
            <Text role="body" tone={chosen ? 'text-on-inverse' : can ? 'text' : 'text-tertiary'}>{d}</Text>
          </div>
        </div>
      );
    };
    const grid = { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(' + v('size-touch') + ', 1fr))' };
    return (
      <Frame title={title} sheet={sheet} narrow={narrow} confirm={confirm}>
        <div style={{ display: 'flex', alignItems: 'center', paddingLeft: v('space-2') }}>
          <Text role="label" style={{ flex: 1 }}>{month}</Text>
          <div style={{ transform: 'scaleX(-1)', display: 'flex' }}>
            <IconButton icon="chevron" state={earlier ? 'default' : 'disabled'} />
          </div>
          <IconButton icon="chevron" />
        </div>
        <div style={{ ...grid, marginTop: v('space-2') }}>
          {WORDS.weekdays.map((w, i) => (
            <Text key={i} role="caption" tone="text-tertiary" style={{ textAlign: 'center' }}>{w}</Text>
          ))}
        </div>
        <div style={grid}>{cells.map(day)}</div>
      </Frame>
    );
  }

  Object.assign(TH, { TimePicker, DatePicker });
})();
