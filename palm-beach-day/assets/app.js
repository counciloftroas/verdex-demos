(function () {
  'use strict';
  var D = window.PBDA;
  var KEY = 'palm-beach-day:progress';
  var RKEY = 'palm-beach-day:reflection';

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (err) { /* storage blocked: fall back to seed */ }
    return { done: D.seed.slice() };
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (err) {} }
  var state = load();
  function isDone(id) { return state.done.indexOf(id) !== -1; }
  function markDone(id) { if (!isDone(id)) { state.done.push(id); save(state); } }

  function course(id) { return D.courses.filter(function (c) { return c.id === id; })[0]; }
  function lessonsOf(c) { var out = []; c.modules.forEach(function (m) { out = out.concat(m.lessons); }); return out; }
  function pctOf(list) {
    if (!list.length) return 0;
    var n = list.filter(function (l) { return isDone(l.id); }).length;
    return Math.round((n / list.length) * 100);
  }
  function setBar(el, pct) {
    var span = el.querySelector('span');
    if (span) span.style.width = pct + '%';
    el.setAttribute('aria-valuenow', pct);
  }
  function setRing(key, pct) {
    var r = document.querySelector('[data-ring="' + key + '"]');
    if (!r) return;
    var circ = parseFloat(r.getAttribute('data-circ'));
    r.querySelector('.fill').style.strokeDashoffset = (circ * (1 - pct / 100)).toFixed(2);
    var lab = document.querySelector('[data-ring-label="' + key + '"]');
    if (lab) lab.textContent = pct + '%';
    r.setAttribute('aria-label', 'Progress ' + pct + ' percent');
  }
  function nextLesson(c) {
    var all = lessonsOf(c);
    for (var i = 0; i < all.length; i++) if (!isDone(all[i].id)) return all[i];
    return null;
  }

  function hydrate() {
    D.courses.forEach(function (c) {
      var p = pctOf(lessonsOf(c));
      document.querySelectorAll('[data-course-pct="' + c.id + '"]').forEach(function (el) { el.textContent = p + '%'; });
      document.querySelectorAll('[data-course-bar="' + c.id + '"]').forEach(function (el) { setBar(el, p); });
    });

    // overall
    var all = [];
    D.courses.forEach(function (c) { all = all.concat(lessonsOf(c)); });
    var doneCount = all.filter(function (l) { return isDone(l.id); }).length;
    setRing('overall', Math.round((doneCount / all.length) * 100));
    var ld = document.querySelector('[data-stat="lessons-done"]'); if (ld) ld.textContent = doneCount;
    var lt = document.querySelector('[data-stat="lessons-total"]'); if (lt) lt.textContent = all.length;

    // modules on course pages
    var firstOpen = null;
    document.querySelectorAll('[data-module]').forEach(function (el) {
      var parts = el.getAttribute('data-module').split(':');
      var m = course(parts[0]).modules[parseInt(parts[1], 10) - 1];
      var n = m.lessons.filter(function (l) { return isDone(l.id); }).length;
      var p = Math.round((n / m.lessons.length) * 100);
      el.querySelector('[data-module-label]').textContent = n + ' of ' + m.lessons.length + ' complete';
      setBar(el.querySelector('[data-module-bar]'), p);
      el.classList.toggle('complete', p === 100);
      if (p < 100 && !firstOpen) { firstOpen = el; el.classList.add('active'); }
      var num = el.querySelector('[data-module-num]');
      if (num) num.innerHTML = p === 100 ? '<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span class="sr-only">Module ' + m.n + ' complete</span>' : String(m.n);
    });
    if (firstOpen && !document.querySelector('details[open][data-module]')) firstOpen.open = true;

    // single-module bar (lesson page)
    document.querySelectorAll('[data-module-bar-solo]').forEach(function (el) {
      var parts = el.getAttribute('data-module-bar-solo').split(':');
      var m = course(parts[0]).modules[parseInt(parts[1], 10) - 1];
      var n = m.lessons.filter(function (l) { return isDone(l.id); }).length;
      setBar(el, Math.round((n / m.lessons.length) * 100));
      var lab = document.querySelector('[data-module-label-solo]');
      if (lab) lab.textContent = n + ' of ' + m.lessons.length + ' lessons complete';
    });

    // lesson ticks
    document.querySelectorAll('[data-lesson]').forEach(function (li) {
      li.classList.toggle('done', isDone(li.getAttribute('data-lesson')));
    });

    // resume buttons
    document.querySelectorAll('[data-resume]').forEach(function (a) {
      var c = course(a.getAttribute('data-resume'));
      var nl = nextLesson(c);
      if (!nl) { a.firstChild.textContent = 'Review course '; a.href = '#'; return; }
      a.href = nl.href || ('#' + 'module-' + nl.id);
      if (!nl.href) {
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          var li = document.querySelector('[data-lesson="' + nl.id + '"]');
          if (li) { var d = li.closest('details'); d.open = true; li.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
        });
      }
    });

    // coming-up items disappear once done
    document.querySelectorAll('[data-up]').forEach(function (li) { li.hidden = isDone(li.getAttribute('data-up')); });

    // dashboard continue card
    var dc = course('digital-citizenship');
    var link = document.querySelector('[data-continue-link]');
    if (link && isDone(D.lessonId)) {
      document.querySelector('[data-continue-title]').textContent = isDone(D.quizId) ? 'Writing with Google Docs' : 'Quiz: Finding, judging and citing sources';
      link.href = isDone(D.quizId) ? 'course-digital-citizenship.html' : 'quiz.html';
      link.firstChild.textContent = isDone(D.quizId) ? 'Open course ' : 'Take the quiz ';
    }
    void dc;
  }

  // ---------- mobile nav
  function navSetup() {
    document.querySelectorAll('[data-nav-open]').forEach(function (b) {
      b.addEventListener('click', function () { document.body.classList.add('nav-open'); });
    });
    document.querySelectorAll('[data-nav-close]').forEach(function (b) {
      b.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') document.body.classList.remove('nav-open'); });
  }

  // ---------- lesson
  function lessonSetup() {
    var ta = document.querySelector('[data-reflection]');
    if (ta) {
      var st = document.querySelector('[data-save-state]');
      var wc = document.querySelector('[data-wordcount]');
      var count = function () {
        var n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
        wc.textContent = n + (n === 1 ? ' word' : ' words');
      };
      try { ta.value = localStorage.getItem(RKEY) || ''; } catch (err) {}
      count();
      if (ta.value) st.textContent = 'Saved on this device';
      var t;
      ta.addEventListener('input', function () {
        count();
        st.textContent = 'Saving';
        clearTimeout(t);
        t = setTimeout(function () {
          try { localStorage.setItem(RKEY, ta.value); st.textContent = 'Saved on this device'; }
          catch (err) { st.textContent = 'Could not save on this device'; }
        }, 400);
      });
    }
    var btn = document.querySelector('[data-mark-complete]');
    if (btn) {
      var paint = function () {
        if (isDone(D.lessonId)) {
          btn.classList.remove('btn-primary'); btn.classList.add('btn-success');
          btn.querySelector('span').textContent = 'Completed';
          btn.disabled = true;
          var nx = document.querySelector('[data-next]');
          if (nx) { nx.classList.remove('btn-ghost'); nx.classList.add('btn-primary'); }
        }
      };
      paint();
      btn.addEventListener('click', function () { markDone(D.lessonId); paint(); hydrate(); });
    }
  }

  // ---------- quiz
  function quizSetup() {
    var qs = document.querySelectorAll('[data-q]');
    if (!qs.length) return;
    var answered = 0, correct = 0, total = qs.length;
    var bar = document.querySelector('[data-quiz-bar]');
    var cnt = document.querySelector('[data-quiz-count]');
    qs.forEach(function (q) {
      var ans = q.getAttribute('data-answer');
      var fb = q.querySelector('[data-feedback]');
      q.querySelectorAll('input').forEach(function (inp) {
        inp.addEventListener('change', function () {
          if (q.getAttribute('data-locked')) return;
          q.setAttribute('data-locked', '1');
          answered++;
          var ok = inp.value === ans;
          if (ok) correct++;
          q.querySelectorAll('.opt').forEach(function (o) {
            var i = o.querySelector('input');
            o.classList.add('locked');
            if (i.value === ans) o.classList.add('correct');
            else if (i === inp) o.classList.add('wrong');
            i.disabled = true;
          });
          fb.className = 'feedback show ' + (ok ? 'ok' : 'no');
          fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + fb.getAttribute('data-why');
          setBar(bar, Math.round(answered / total * 100));
          cnt.textContent = answered + ' of ' + total + ' answered';
          if (answered === total) finish();
        });
      });
    });
    function finish() {
      var box = document.querySelector('[data-score]');
      box.hidden = false;
      var pct = Math.round(correct / total * 100);
      setRing('quiz', pct);
      var pass = correct >= 4;
      document.querySelector('[data-score-title]').textContent = 'You scored ' + correct + ' of ' + total;
      document.querySelector('[data-score-text]').textContent = pass
        ? 'Module 3 is complete. Your progress is updated on the dashboard and the course outline.'
        : 'Review the lesson on citing sources, then try again. You need 4 correct to complete Module 3.';
      if (pass) { markDone(D.lessonId); markDone(D.quizId); hydrate(); }
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    var retry = document.querySelector('[data-retry]');
    if (retry) retry.addEventListener('click', function () { window.location.reload(); });
  }

  // ---------- admin
  function adminSetup() {
    var body = document.querySelector('[data-roster]');
    if (!body) return;
    var search = document.querySelector('[data-roster-search]');
    var cohort = document.querySelector('[data-roster-cohort]');
    var segs = document.querySelectorAll('[data-status-filter]');
    var status = '';
    var counter = document.querySelector('[data-roster-count]');
    var empty = document.querySelector('[data-roster-empty]');
    function apply() {
      var q = search.value.trim().toLowerCase();
      var c = cohort.value;
      var shown = 0, rows = body.querySelectorAll('tr');
      rows.forEach(function (tr) {
        var ok = (!q || tr.getAttribute('data-name').indexOf(q) !== -1) &&
                 (!c || tr.getAttribute('data-cohort') === c) &&
                 (!status || tr.getAttribute('data-status') === status);
        tr.hidden = !ok;
        if (ok) shown++;
      });
      counter.textContent = shown + ' of ' + rows.length + ' shown';
      empty.style.display = shown ? 'none' : 'block';
    }
    search.addEventListener('input', apply);
    cohort.addEventListener('change', apply);
    segs.forEach(function (b) {
      b.addEventListener('click', function () {
        status = b.getAttribute('data-status-filter');
        segs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        apply();
      });
    });
    // allow ?q= / ?status= for QA screenshots
    var params = new URLSearchParams(window.location.search);
    if (params.get('q')) search.value = params.get('q');
    if (params.get('status')) { segs.forEach(function (b) { if (b.getAttribute('data-status-filter') === params.get('status')) b.click(); }); }
    apply();
  }

  // ?reset=1 restores the seeded sample progress
  if (/[?&]reset=1/.test(window.location.search)) {
    try { localStorage.removeItem(KEY); localStorage.removeItem(RKEY); } catch (err) {}
    state = { done: D.seed.slice() };
  }

  navSetup();
  if (window.location.hash === '#menu') document.body.classList.add('nav-open');
  hydrate();
  lessonSetup();
  quizSetup();
  adminSetup();
})();
