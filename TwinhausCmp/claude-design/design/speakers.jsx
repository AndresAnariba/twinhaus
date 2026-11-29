/*
 * twinhaus feature boards: speakers. Section "speakers", prefix sp.
 * Spec: 08-speakers-spec.md. Brief: speakers-brief.md.
 * Uses the shared components of window.TH (Page, Row, LabeledSlider, Slider, Sheet, PanelHead, StateBlock,
 * Snackbar, the icons previous and next). Local compositions (spec section 8): Cover (a stand-in for the
 * cover Home Assistant delivers), Transport, SpeakerCard, CheckMark, GroupSheet, Playing.
 *
 * Boards (requirement ids)
 *   sp-list-content          Speakers: one card per speaker, a group on one card, by room (R-1.1, R-2.1 to R-2.6, R-10.2, R-11.1 to R-11.3, R-14.3)
 *   sp-list-scrolled         the end of the page: no previous and next, no cover, not in the model yet (R-10.1, R-14.7, R-15.1)
 *   sp-list-volume           the volume of a group under the finger (R-5.1, R-13.1, R-17.1)
 *   sp-list-unreachable      one speaker unreachable, the others usable (R-16.1 to R-16.3)
 *   sp-list-offline          not connected: last known states, controls disabled (R-9.1, R-9.2)
 *   sp-list-failed           a command failed: the state is back, a short message (R-8.1 to R-8.3)
 *   sp-list-empty            Home Assistant has no speakers (R-15.2)
 *   sp-group-content         "All speakers": a check and a volume per speaker (R-12.1)
 *   sp-group-changed         one speaker added, one taken out: "Apply" (R-6.1, R-6.2, R-12.2, R-12.3)
 *   sp-group-failed          a volume set in the sheet failed (R-8.3, R-12.4)
 *   sp-playing-content       now playing: progress, shuffle, repeat (R-14.1, R-14.2, R-14.4 to R-14.6)
 *   sp-playing-plain         now playing: a speaker that offers none of them (R-14.7)
 *   sp-list-content-tablet   tablet: the cards in one column (R-1.1, R-11)
 *   sp-group-changed-tablet  tablet: "All speakers" (R-12)
 *   sp-playing-content-tablet tablet: the cover beside the title (R-14.4)
 */
(function () {
  const v = TH.v;
  const {
    Icon, Text, Button, IconButton, Switch, Segmented, Slider, LabeledSlider, ControlLabel, Row, LightDot, StateBlock,
    Snackbar, Sheet, PanelHead, Page
  } = TH;

  /* ---- Sample data (fixtures use the same values; the example home in the evening, all invented) ---- */
  /* A cover is a picture Home Assistant delivers. The boards hold no picture, so two flat stand-ins are drawn
     here: a field and a few shapes on a 48 grid. Their colours are media data, not design values. */
  const ART = {
    lanterns: {
      field: '#2B3A55',
      marks: [['circle', { cx: 15, cy: 31, r: 7, fill: '#FFD9A8' }], ['circle', { cx: 30, cy: 19, r: 9, fill: '#FF9A6B' }], ['circle', { cx: 39, cy: 35, r: 4, fill: '#FFD9A8' }]]
    },
    harbour: {
      field: '#C9D6CF',
      marks: [['path', { d: 'M0 30h48v18H0z', fill: '#35524C' }], ['circle', { cx: 33, cy: 21, r: 5, fill: '#35524C' }]]
    }
  };
  /* at, length: where the track is and how long it is, as Home Assistant reports them; progress: the same as 0..1.
     A stream has neither, and this one has no cover. */
  const TRACKS = {
    lanterns: { title: 'Paper Lanterns', artist: 'The Low Tide', art: ART.lanterns, at: '1:24', length: '3:52', progress: 0.36 },
    harbour: { title: 'Slow Harbour', artist: 'Mira Coste', art: ART.harbour, at: '0:48', length: '4:10', progress: 0.19 },
    radio: { title: 'Morning programme', artist: 'Radio North' }
  };
  /* state: playing | paused | idle (nothing to play) | unreachable. volume: 0..1. can: what the speaker supports;
     a control it does not support is not shown. unplaced: not in the model yet. */
  const FULL = { skip: true, progress: true, shuffle: true, repeat: true };
  const SPEAKERS = {
    bedroom: { name: 'Bedroom speaker', room: 'Bedroom', state: 'paused', track: TRACKS.harbour, volume: 0.15, can: FULL, shuffle: false, repeat: 'Off' },
    soundbar: { name: 'Soundbar', room: 'Living room', state: 'playing', track: TRACKS.lanterns, volume: 0.3, can: FULL, shuffle: true, repeat: 'All' },
    kitchen: { name: 'Kitchen speaker', room: 'Living room', state: 'playing', track: TRACKS.lanterns, volume: 0.2, can: FULL },
    desk: { name: 'Desk speaker', room: 'Office', state: 'playing', track: TRACKS.radio, volume: 0.4, can: {} },
    shelf: { name: 'Shelf speaker', room: 'Office', state: 'idle', volume: 0.25, can: FULL, unplaced: true }
  };
  /* One card per speaker or group, by room (the order of Rooms: by name), then by name. The first speaker of
     a group gives the card its place. */
  const CARDS = [['bedroom'], ['soundbar', 'kitchen'], ['desk'], ['shelf']];
  const TAIL = 1;   /* sp-list-scrolled starts at this card */
  /* What a board changes in SPEAKERS. */
  const CASE = {
    volume: { soundbar: { volume: 0.4 }, kitchen: { volume: 0.3 } },   /* the group's slider dragged from 25% to 35% */
    unreachable: { bedroom: { state: 'unreachable' } }
  };
  /* "All speakers", opened from the card of Soundbar and Kitchen speaker. */
  const GROUP = { opened: ['soundbar', 'kitchen'], changed: ['soundbar', 'desk'] };
  const REPEAT = ['Off', 'All', 'One'];

  const COPY = {
    speakers: 'Speakers', group: 'Group', volume: 'Volume', groupVolume: 'Group volume',
    playing: 'Playing', paused: 'Paused', idle: 'Nothing playing', unreachable: 'Unreachable', unplaced: 'not in the model yet',
    empty: 'No speakers yet', emptyBody: 'Home Assistant has no speakers. One you add there shows up here.', emptyAction: 'Devices and model',
    failed: 'Couldn\'t pause Soundbar', volumeFailed: 'Couldn\'t set the volume of Kitchen speaker',
    all: 'All speakers', allLine: 'Checked speakers play together', apply: 'Apply',
    shuffle: 'Shuffle', repeat: 'Repeat'
  };

  const gutter = '0 ' + v('space-6');
  const clip = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };
  const percent = (volume) => Math.round(volume * 100) + '%';
  const home = (patch) => {
    const speakers = {};
    Object.keys(SPEAKERS).forEach((key) => { speakers[key] = { ...SPEAKERS[key], ...((patch || {})[key] || {}) }; });
    return speakers;
  };
  const dot = (speaker) => <LightDot {...(speaker.state === 'playing' ? { tone: 'sound' } : { off: true })} />;

  /* ---- Local compositions ---------------------------------------------------------------------- */
  /* The cover of what plays. large: as wide as its place, on the now-playing view; otherwise the size of a
     control, in a card. No cover: a piece of fill with the wave. */
  function Cover({ art, large }) {
    const box = large ? { width: '100%', aspectRatio: '1 / 1', borderRadius: v('radius-sm') } : { width: v('size-control'), height: v('size-control'), borderRadius: v('radius-xs') };
    return (
      <div style={{ ...box, flex: 'none', overflow: 'hidden', border: v('border') + ' solid ' + v('hairline'), background: v('fill'), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {art ? (
          <svg viewBox="0 0 48 48" aria-hidden="true" style={{ width: '100%', height: '100%' }}>
            <rect width="48" height="48" fill={art.field} />
            {art.marks.map(([Tag, attrs], i) => <Tag key={i} {...attrs} />)}
          </svg>
        ) : <Icon name="wave" tone="text-tertiary" />}
      </div>
    );
  }

  /* Previous, play or "Pause", next. skip: the speaker offers previous and next. wide: the now-playing view.
     flush: the last icon ends on the edge of the text beside the row. */
  function Transport({ playing, skip, state = 'default', wide, flush }) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: v(wide ? 'space-6' : 'space-1'), marginRight: flush && skip ? 'calc(-1 * ' + v('space-3') + ')' : 0 }}>
        {skip ? <IconButton icon="previous" state={state} /> : null}
        <IconButton icon={playing ? 'pause' : 'play'} kind="fill" state={state} />
        {skip ? <IconButton icon="next" state={state} /> : null}
      </div>
    );
  }

  /* The line under a speaker's name: its state, its room, in a group its own volume. */
  function line(speaker, grouped) {
    return [COPY[speaker.state], speaker.room, grouped && speaker.state !== 'unreachable' ? percent(speaker.volume) : null, speaker.unplaced ? COPY.unplaced : null]
      .filter(Boolean).join(', ');
  }

  /* One speaker, or the speakers that play together. members: the speakers; the first one's track and state
     are the card's. stale: not connected. pressed: the finger is on the volume. */
  function SpeakerCard({ members, stale, pressed }) {
    const lead = members[0];
    const grouped = members.length > 1;
    const gone = lead.state === 'unreachable';
    const blocked = stale || gone;
    const look = blocked ? 'disabled' : 'default';
    const volume = members.reduce((sum, speaker) => sum + speaker.volume, 0) / members.length;
    const group = <div style={{ marginRight: 'calc(-1 * ' + v('space-4') + ')' }}><Button kind="quiet" size="control-sm" tone="text-secondary" state={look}>{COPY.group}</Button></div>;
    return (
      <div style={{ background: v('surface'), border: v('border') + ' solid ' + v('hairline'), borderRadius: v('radius-md'), paddingBottom: v('space-2') }}>
        {members.map((speaker, i) => (
          <Row
            key={speaker.name} pad="space-4" title={speaker.name} subtitle={line(speaker, grouped)} mark={dot(speaker)}
            trailing={i === 0 ? group : null} state={blocked ? 'stale' : 'default'} divider={false}
          />
        ))}
        {lead.track && !gone ? (
          <Row
            pad="space-4" leading={<Cover art={lead.track.art} />} title={lead.track.title} subtitle={lead.track.artist} state={blocked ? 'stale' : 'default'}
            trailing={<Transport playing={lead.state === 'playing'} skip={lead.can.skip} state={look} flush />} divider={false}
          />
        ) : null}
        <div style={{ padding: v('space-3') + ' ' + v('space-4') + ' 0' }}>
          <LabeledSlider
            label={grouped ? COPY.groupVolume : COPY.volume} valueText={gone ? null : percent(volume)} value={gone ? 0 : volume}
            state={blocked ? 'disabled' : pressed ? 'pressed' : 'default'}
          />
        </div>
      </div>
    );
  }

  /* patch: a CASE. tail: the page has scrolled, the list starts at that card. pressed: the first speaker of the
     card whose volume is under the finger. */
  function Cards({ patch, stale, tail = 0, pressed }) {
    const speakers = home(patch);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: v('space-2'), padding: '0 ' + v('space-2') }}>
        {CARDS.slice(tail).map((keys) => (
          <SpeakerCard key={keys[0]} members={keys.map((key) => speakers[key])} stale={stale} pressed={keys[0] === pressed} />
        ))}
      </div>
    );
  }

  /* A check that says "several": a box, not the round mark of "one of these". Local until the shared Row
     has it (spec section 8). */
  function CheckMark({ checked }) {
    return (
      <span style={{
        width: v('size-icon'), height: v('size-icon'), flex: 'none', borderRadius: v('radius-xs'), display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: checked ? v('inverse') : 'transparent', color: v('text-on-inverse'), border: checked ? 'none' : v('border') + ' solid ' + v('outline')
      }}>
        {checked ? <Icon name="check" size="icon-sm" /> : null}
      </span>
    );
  }

  /* "All speakers": every speaker with a check and its own volume. checked: the speakers that will play
     together. changed: the checks differ from the group as it is, so "Apply" does something.
     The head and "Apply" stay; the list between them scrolls. The board shows SHEET.rows speakers and the
     top of the next one: the sheet's largest height leaves the page's head and the line of a notice free. */
  const SHEET = { rows: 3 };
  const unit = v('size-row') + ' - ' + v('space-2') + ' + ' + v('size-touch') + ' + ' + v('space-4');
  function GroupSheet({ checked, changed, notice, tablet }) {
    return (
      <Sheet peek={false} handle={false} nav={!tablet} narrow={tablet} notice={notice ? <Snackbar text={notice} /> : null}>
        <PanelHead title={COPY.all} summary={COPY.allLine} trailing={<IconButton icon="close" kind="fill" />} />
        <div style={{ height: 'calc(' + SHEET.rows + ' * (' + unit + ') + ' + v('size-control') + ')', overflow: 'hidden' }}>
          {Object.keys(SPEAKERS).map((key) => {
            const speaker = SPEAKERS[key];
            return (
              <div key={key} style={{ marginBottom: v('space-4') }}>
                <Row title={speaker.name} subtitle={speaker.room} trailing={<CheckMark checked={checked.indexOf(key) >= 0} />} divider={false} />
                <div style={{ display: 'flex', alignItems: 'center', gap: v('space-2'), padding: gutter, marginTop: 'calc(-1 * ' + v('space-2') + ')' }}>
                  <div style={{ flex: 1 }}><Slider value={speaker.volume} /></div>
                  <Text role="label" tone="text-secondary" style={{ width: v('size-control-sm'), textAlign: 'right' }}>{percent(speaker.volume)}</Text>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ padding: v('space-4') + ' ' + v('space-6') + ' ' + v(tablet ? 'space-4' : 'space-2'), borderTop: v('border') + ' solid ' + v('hairline') }}>
          <Button full state={changed ? 'default' : 'disabled'}>{COPY.apply}</Button>
        </div>
      </Sheet>
    );
  }

  /* Now playing. members: the speakers of the card. side: the cover stands beside the title (tablet). */
  function Playing({ members, side }) {
    const lead = members[0];
    const track = lead.track;
    const volume = members.reduce((sum, speaker) => sum + speaker.volume, 0) / members.length;
    const words = (
      <div style={{ flex: 1, minWidth: 0 }}>
        <Text role="headline" style={clip}>{track.title}</Text>
        <Text role="body" tone="text-secondary" style={clip}>{track.artist}</Text>
      </div>
    );
    const cover = <Cover art={track.art} large />;
    return (
      <div>
        {side ? (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: v('space-6'), padding: v('space-2') + ' ' + v('space-6') + ' 0' }}>
            <div style={{ width: '40%', flex: 'none' }}>{cover}</div>
            {words}
          </div>
        ) : (
          <div>
            <div style={{ padding: v('space-2') + ' ' + v('space-12') + ' ' + v('space-6') }}>{cover}</div>
            <div style={{ display: 'flex', padding: gutter }}>{words}</div>
          </div>
        )}
        {lead.can.progress ? (
          <div style={{ padding: v('space-6') + ' ' + v('space-6') + ' 0' }}>
            <div style={{ height: v('size-track'), borderRadius: v('radius-full'), background: v('track'), overflow: 'hidden' }}>
              <div style={{ width: Math.round(track.progress * 100) + '%', height: '100%', background: v(lead.state === 'playing' ? 'sound' : 'text-tertiary') }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: v('space-2') }}>
              <Text role="caption" tone="text-secondary">{track.at}</Text>
              <Text role="caption" tone="text-secondary">{track.length}</Text>
            </div>
          </div>
        ) : null}
        <div style={{ padding: v('space-6') + ' 0 ' + v('space-4') }}><Transport playing={lead.state === 'playing'} skip={lead.can.skip} wide /></div>
        {lead.can.shuffle ? <Row title={COPY.shuffle} trailing={<Switch on={lead.shuffle} />} divider={false} /> : null}
        {lead.can.repeat ? (
          <div style={{ padding: v('space-2') + ' ' + v('space-6') + ' ' + v('space-6') }}>
            <ControlLabel style={{ marginBottom: v('space-2') }}>{COPY.repeat}</ControlLabel>
            <Segmented options={REPEAT} value={lead.repeat} />
          </div>
        ) : null}
        <div style={{ padding: gutter }}>
          <LabeledSlider label={members.length > 1 ? COPY.groupVolume : COPY.volume} valueText={percent(volume)} value={volume} />
        </div>
      </div>
    );
  }

  /* ---- Boards -------------------------------------------------------------------------------------- */
  const page = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.phone, render: render });
  const tablet = (title, covers, render) => ({ title: title, covers: covers, size: TH.SIZE.tablet, render: render });
  const notice = (
    <div style={{ position: 'absolute', left: v('space-4'), right: v('space-4'), bottom: 'calc(' + v('board-nav') + ' + ' + v('space-4') + ')' }}>
      <Snackbar text={COPY.failed} />
    </div>
  );
  /* extra: patch, stale, tail, pressed (Cards); failed: the snackbar; over: what stands on top; tablet. */
  const list = (extra = {}) => () => (
    <Page title={COPY.speakers} compact={Boolean(extra.tail)} banner={extra.stale ? 'offline' : null} tablet={extra.tablet} over={extra.over}>
      <Cards patch={extra.patch} stale={extra.stale} tail={extra.tail} pressed={extra.pressed} />
      {extra.failed ? notice : null}
    </Page>
  );
  const names = (keys) => keys.map((key) => SPEAKERS[key].name).join(', ');
  const playing = (keys, extra = {}) => () => (
    <Page title={names(keys)} compact tablet={extra.tablet}>
      <Playing members={keys.map((key) => SPEAKERS[key])} side={extra.tablet} />
    </Page>
  );

  /* Speakers */
  TH.board('speakers', 'sp-list-content', page('Speakers', 'R-1.1, R-2.1 to R-2.6, R-10.2, R-11.1 to R-11.3, R-14.3', list()));
  TH.board('speakers', 'sp-list-scrolled', page('Speakers, the end of the page', 'R-10.1, R-14.7, R-15.1', list({ tail: TAIL })));
  TH.board('speakers', 'sp-list-volume', page('Speakers: the volume of a group under the finger', 'R-5.1, R-13.1, R-17.1', list({ patch: CASE.volume, pressed: 'soundbar' })));
  TH.board('speakers', 'sp-list-unreachable', page('Speakers: one speaker unreachable', 'R-16.1 to R-16.3', list({ patch: CASE.unreachable })));
  TH.board('speakers', 'sp-list-offline', page('Speakers: not connected', 'R-9.1, R-9.2', list({ stale: true })));
  TH.board('speakers', 'sp-list-failed', page('Speakers: a command failed', 'R-8.1 to R-8.3', list({ failed: true })));
  TH.board('speakers', 'sp-list-empty', page('Speakers: no speakers', 'R-15.2', () => (
    <Page title={COPY.speakers}><StateBlock title={COPY.empty} body={COPY.emptyBody} action={COPY.emptyAction} /></Page>
  )));

  /* All speakers */
  TH.board('speakers', 'sp-group-content', page('All speakers', 'R-12.1', list({ over: <GroupSheet checked={GROUP.opened} /> })));
  TH.board('speakers', 'sp-group-changed', page('All speakers: one added, one taken out', 'R-6.1, R-6.2, R-12.2, R-12.3', list({ over: <GroupSheet checked={GROUP.changed} changed /> })));
  TH.board('speakers', 'sp-group-failed', page('All speakers: a volume failed', 'R-8.3, R-12.4', list({ over: <GroupSheet checked={GROUP.opened} notice={COPY.volumeFailed} /> })));

  /* Now playing */
  TH.board('speakers', 'sp-playing-content', page('Now playing', 'R-14.1, R-14.2, R-14.4 to R-14.6', playing(['soundbar', 'kitchen'])));
  TH.board('speakers', 'sp-playing-plain', page('Now playing: no progress, shuffle, repeat, previous or next', 'R-14.7', playing(['desk'])));

  /* Tablet */
  TH.board('speakers', 'sp-list-content-tablet', tablet('Speakers, tablet', 'R-1.1, R-11', list({ tablet: true })));
  TH.board('speakers', 'sp-group-changed-tablet', tablet('All speakers, tablet', 'R-12', list({ tablet: true, over: <GroupSheet checked={GROUP.changed} changed tablet /> })));
  TH.board('speakers', 'sp-playing-content-tablet', tablet('Now playing, tablet', 'R-14.4', playing(['soundbar', 'kitchen'], { tablet: true })));
})();
