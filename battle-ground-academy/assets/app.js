(function () {
  var D = window.BGA;
  var KEY = 'bga-demo-done-v1';

  /* ---------- progress store ---------- */
  function done() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) return s; } catch (e) {}
    return D.seedDone.slice();
  }
  function setDone(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  function isDone(k) { return done().indexOf(k) > -1; }
  function course(id) { return D.courses.filter(function (c) { return c.id === id; })[0]; }
  function count(c) { return c.modules.reduce(function (a, m) { return a + m.l.length; }, 0); }
  function modPct(c, mi) {
    var m = c.modules[mi], d = done(), n = 0;
    m.l.forEach(function (_, li) { if (d.indexOf(c.id + '-' + mi + '-' + li) > -1) n++; });
    return { n: n, of: m.l.length, pct: Math.round(n / m.l.length * 100) };
  }
  function coursePct(c) {
    var d = done(), n = 0;
    c.modules.forEach(function (m, mi) { m.l.forEach(function (_, li) { if (d.indexOf(c.id + '-' + mi + '-' + li) > -1) n++; }); });
    return { n: n, of: count(c), pct: Math.round(n / count(c) * 100) };
  }
  function nextLesson(c) {
    for (var mi = 0; mi < c.modules.length; mi++) for (var li = 0; li < c.modules[mi].l.length; li++)
      if (!isDone(c.id + '-' + mi + '-' + li)) return { mi: mi, li: li };
    return null;
  }
  function lessonHref(c, mi, li) { return (c.id + '-' + mi + '-' + li) === D.lessonKey ? 'lesson.html' : 'course-' + c.id + '.html#m' + (mi + 1); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }

  window.BGAStore = { done: done, setDone: setDone, isDone: isDone, course: course, coursePct: coursePct, modPct: modPct, nextLesson: nextLesson, lessonHref: lessonHref, esc: esc, count: count };

  /* ---------- icons (one stroke set) ---------- */
  var I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/>',
    doc: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    check: '<path d="M9 11.5 11.5 14 16 9"/><circle cx="12" cy="12" r="9"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2A6.5 6.5 0 0 1 21.5 20"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; }
  window.BGAIcon = icon;

  var MAIL = 'mailto:rick@verdex.life?subject=Battle%20Ground%20Academy%20LMS%20walkthrough';
  var TEL = 'tel:+15613399273';
  function walk() {
    return '<div class="walk"><b>Book a 15-minute walkthrough</b>' +
      '<small>Rick Preato, Verdex<br><a href="' + MAIL + '">rick@verdex.life</a><br><a href="' + TEL + '">(561) 339-9273</a></small>' +
      '<a class="btn btn-accent" href="' + MAIL + '">Book a walkthrough</a></div>';
  }
  var POWER = '<a class="powered" href="https://www.verdex.life/lms" rel="noopener"><img src="assets/verdex-mark.svg" alt="">Powered by Verdex</a>';

  function shell() {
    var root = document.querySelector('[data-page]');
    if (!root) return;
    var page = root.getAttribute('data-page');
    var L = D.learner;
    var items = [
      ['dashboard', 'dashboard.html', 'home', 'Dashboard'],
      ['catalog', 'catalog.html', 'grid', 'Course catalog'],
      ['course', 'course-ame.html', 'book', 'EL Capstone'],
      ['lesson', 'lesson.html', 'doc', 'Current lesson'],
      ['quiz', 'quiz.html', 'check', 'Lesson check']
    ];
    var nav = items.map(function (it) {
      return '<a href="' + it[1] + '"' + (page === it[0] ? ' aria-current="page"' : '') + '>' + icon(it[2]) + it[3] + '</a>';
    }).join('');
    nav += '<div class="nav-label">Faculty</div><a href="admin.html"' + (page === 'admin' ? ' aria-current="page"' : '') + '>' + icon('users') + 'Roster and progress</a>';

    var side = document.createElement('aside');
    side.className = 'side'; side.id = 'side'; side.setAttribute('aria-label', 'Main navigation');
    side.innerHTML =
      '<a class="side-brand" href="dashboard.html"><img src="assets/logo-white.svg" alt="Battle Ground Academy"><span>Learning</span></a>' +
      '<nav class="nav">' + nav + '</nav>' +
      '<div class="side-foot">' + walk() + POWER +
      '<div class="me"><span class="av">' + L.initials + '</span><div><b>' + L.name + '</b><span>' + L.grade + ' · sample learner</span></div></div></div>';

    var top = document.createElement('header');
    top.className = 'topbar';
    top.innerHTML = '<a class="tb-brand" href="dashboard.html"><img src="assets/logo-white.svg" alt="Battle Ground Academy">Learning</a>' +
      '<button class="menu-btn" type="button" aria-controls="side" aria-expanded="false" aria-label="Open menu">' + icon('menu') + '</button>';

    var scrim = document.createElement('div'); scrim.className = 'scrim';
    var main = root.querySelector('.main');
    root.insertBefore(side, root.firstChild);
    root.appendChild(scrim);
    main.insertBefore(top, main.firstChild);

    var foot = document.createElement('div');
    foot.className = 'walk-foot';
    foot.innerHTML = walk() + POWER;
    main.querySelector('.wrap').appendChild(foot);

    var btn = top.querySelector('.menu-btn');
    function toggle(open) {
      document.body.classList.toggle('nav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.innerHTML = icon(open ? 'close' : 'menu');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { toggle(!document.body.classList.contains('nav-open')); });
    scrim.addEventListener('click', function () { toggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  }

  /* ---------- shared renderers ---------- */
  window.BGARing = function (pct, size, stroke) {
    size = size || 72; stroke = stroke || 7;
    var r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px" role="img" aria-label="' + pct + '% complete">' +
      '<svg width="' + size + '" height="' + size + '"><circle class="tr" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke + '"/>' +
      '<circle class="fg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/></svg>' +
      '<b style="font-size:' + Math.round(size * (pct === 100 ? .2 : .25)) + 'px">' + pct + '%</b></div>';
  };
  window.BGABar = function (pct, cls) {
    return '<div class="bar ' + (cls || '') + (pct >= 100 ? ' done' : '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>';
  };

  /* course page */
  function renderCourse() {
    var el = document.querySelector('[data-course]');
    if (!el) return;
    var c = course(el.getAttribute('data-course'));
    var cp = coursePct(c), nx = nextLesson(c);
    var nextTxt = nx ? 'Module ' + (nx.mi + 1) + ': ' + c.modules[nx.mi].l[nx.li] : 'Course complete';
    var html =
      '<div class="crumb"><a href="catalog.html">Course catalog</a> / ' + esc(c.short) + '</div>' +
      '<section class="card c-hero"><div class="body">' +
      '<h1>' + esc(c.title) + '</h1><p class="muted">' + esc(c.blurb) + '</p>' +
      '<div class="facts"><span class="pill">' + c.modules.length + ' modules</span><span class="pill">' + count(c) + ' lessons</span><span class="pill">' + esc(c.length) + '</span><span class="pill">' + esc(c.credit) + '</span></div>' +
      '<div class="row">' + BGARing(cp.pct, 64, 6) + '<div class="grow"><b style="color:var(--heading)">' + cp.n + ' of ' + cp.of + ' lessons complete</b><div class="small muted">Next: ' + esc(nextTxt) + '</div></div>' +
      (nx ? '<a class="btn btn-primary" href="' + lessonHref(c, nx.mi, nx.li) + '">' + (cp.n ? 'Continue' : 'Start course') + '</a>' : '') +
      '</div></div><div class="ph"><img src="' + c.img + '" alt=""></div></section>' +
      '<div class="sec-title"><h2>Modules</h2></div><div class="mods">';
    c.modules.forEach(function (m, mi) {
      var mp = modPct(c, mi);
      var state = mp.pct === 100 ? 'complete' : (nx && nx.mi === mi ? 'active' : '');
      html += '<details class="card mod ' + state + '" id="m' + (mi + 1) + '"' + (state === 'active' ? ' open' : '') + '><summary>' +
        '<span class="num">' + (mi + 1) + '</span><div><h3>' + esc(m.t) + '</h3><div class="sub">' + m.l.length + ' lessons' + (mp.pct === 100 ? ' · complete' : state === 'active' ? ' · in progress' : '') + '</div></div>' +
        '<div class="mp">' + BGABar(mp.pct, 'thin') + '<span>' + mp.n + '/' + mp.of + '</span></div>' +
        '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><ul class="plain lessons">';
      m.l.forEach(function (t, li) {
        var k = c.id + '-' + mi + '-' + li, d = isDone(k), live = k === D.lessonKey;
        html += '<li class="' + (d ? 'done' : '') + '"><span class="ck">' + '<svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-8"/></svg></span>' +
          (live ? '<a href="lesson.html">' + esc(t) + '</a>' : '<span class="t">' + esc(t) + '</span>') +
          '<span class="dur">' + (live ? '<a class="pill info" href="quiz.html" style="text-decoration:none">Lesson check</a>' : (d ? 'Done' : (12 + ((mi * 3 + li * 5) % 4) * 4) + ' min')) + '</span></li>';
      });
      html += '</ul></details>';
    });
    html += '</div>';
    el.innerHTML = html;
    if (location.hash) { var t = document.querySelector(location.hash); if (t && t.tagName === 'DETAILS') { t.open = true; } }
  }

  document.addEventListener('DOMContentLoaded', function () { shell(); renderCourse(); });
})();
