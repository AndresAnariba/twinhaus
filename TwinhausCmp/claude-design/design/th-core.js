/*
 * twinhaus design: the board registry, the gallery and the single-board page.
 * Plain JavaScript, loaded before every board file. No boards in this file.
 *
 * A board file calls   TH.board('<section>', '<board id>', { title, covers, size, house, bg, render })
 *   section  gallery section; a board ref is <section>/<board id>
 *   size     one of TH.SIZE; a missing h means "as tall as the content"
 *   house    'day' | 'night' for boards drawn over the 3D house (default 'day')
 *   bg       'page' (default) | 'surface' | 'canvas' | 'none'
 *   covers   requirement ids, or 'shared'
 * The page is  index.html                          the gallery
 *              index.html?board=<ref>&theme=dark   one board, nothing else (preview/shot.py)
 */
(function () {
  'use strict';
  var TH = (window.TH = window.TH || {});
  TH.boards = [];

  /* Board sizes in dp. Raw values: listed in 00-foundation-spec.md, section 9. */
  TH.SIZE = {
    phone: { w: 412, h: 915 },
    tablet: { w: 1280, h: 800 },
    column: { w: 412 },
    wide: { w: 840 }
  };

  TH.board = function (section, id, spec) {
    var board = { section: section, id: id };
    Object.keys(spec).forEach(function (key) { board[key] = spec[key]; });
    TH.boards.push(board);
  };

  /* v('space-4') -> 'var(--space-4)' */
  TH.v = function (name) { return 'var(--' + name + ')'; };

  function frame(board, theme) {
    var h = React.createElement;
    var bg = board.bg || 'page';
    var style = {
      width: board.size.w + 'px',
      position: 'relative',
      overflow: 'hidden',
      color: 'var(--text)',
      background: bg === 'none' ? 'transparent' : 'var(--' + bg + ')'
    };
    if (board.size.h) { style.height = board.size.h + 'px'; }
    return h('div', {
      className: 'th-frame',
      'data-theme': theme,
      'data-house': board.house || 'day',
      'data-board': board.id,
      style: style
    }, board.render());
  }

  function whenSettled(done) {
    var fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    fonts.then(function () {
      var images = Array.prototype.slice.call(document.images);
      return Promise.all(images.map(function (img) {
        if (img.complete) { return null; }
        return new Promise(function (resolve) { img.onload = img.onerror = resolve; });
      }));
    }).then(function () {
      requestAnimationFrame(function () { requestAnimationFrame(done); });
    });
  }

  function mountOne(root, ref, theme) {
    var board = TH.boards.filter(function (b) { return b.section + '/' + b.id === ref; })[0];
    if (!board) {
      document.documentElement.dataset.ready = 'missing';
      return;
    }
    document.body.className = 'th-single';
    var holder = React.createElement('div', { id: 'shot', style: { display: 'inline-block' } }, frame(board, theme));
    ReactDOM.createRoot(root).render(holder);
    whenSettled(function () { document.documentElement.dataset.ready = 'ok'; });
  }

  function Gallery() {
    var h = React.createElement;
    var state = React.useState('light');
    var theme = state[0];
    var sections = [];
    TH.boards.forEach(function (b) { if (sections.indexOf(b.section) < 0) { sections.push(b.section); } });
    return h('div', { className: 'th-gallery' },
      h('header', { className: 'th-gallery-head' },
        h('h1', null, 'twinhaus design'),
        h('p', null, TH.boards.length + ' boards. Theme: ',
          h('button', { onClick: function () { state[1](theme === 'light' ? 'dark' : 'light'); } }, theme))),
      sections.map(function (section) {
        return h('section', { key: section },
          h('h2', null, section),
          h('div', { className: 'th-gallery-row' },
            TH.boards.filter(function (b) { return b.section === section; }).map(function (b) {
              return h('figure', { key: b.id },
                frame(b, theme),
                h('figcaption', null, h('code', null, b.section + '/' + b.id), ' ', b.title, ' (', b.covers, ')'));
            })));
      }));
  }

  TH.mount = function () {
    var root = document.getElementById('root');
    var query = new URLSearchParams(window.location.search);
    var ref = query.get('board');
    if (ref) {
      mountOne(root, ref, query.get('theme') === 'dark' ? 'dark' : 'light');
    } else {
      ReactDOM.createRoot(root).render(React.createElement(Gallery));
      whenSettled(function () { document.documentElement.dataset.ready = 'ok'; });
    }
  };
})();
