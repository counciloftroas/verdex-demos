/* The Pine School Learning demo: navigation, progress (localStorage), lesson, quiz, roster. */
(function () {
  'use strict';
  var KEY = 'pine-demo-v1';
  var MODEL = window.PINE_MODEL || {};
  var LIVE = 'ai-classroom';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ }
  }
  var state = load();
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- mobile nav */
  $all('[data-nav-open]').forEach(function (b) {
    b.addEventListener('click', function () { document.body.classList.add('nav-open'); var c = $('.side-close'); if (c) c.focus(); });
  });
  $all('[data-nav-close]').forEach(function (b) {
    b.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') document.body.classList.remove('nav-open'); });

  /* ---------- progress */
  function extra() { return (state.lesson ? 1 : 0) + (state.quiz ? 1 : 0); }
  function courseDone(id) { return (MODEL[id] ? MODEL[id].done : 0) + (id === LIVE ? extra() : 0); }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }

  function setBar(el, p) {
    var s = el.querySelector('span'); if (s) s.style.width = p + '%';
    el.setAttribute('aria-valuenow', p);
  }
  function setRing(el, p) {
    var arc = el.querySelector('.ring-arc'); var circ = parseFloat(arc.getAttribute('data-circ'));
    arc.setAttribute('stroke-dashoffset', (circ * (1 - p / 100)).toFixed(2));
    el.querySelector('[data-ring-label]').textContent = p + '%';
    el.setAttribute('aria-label', p + '% complete');
  }

  function render() {
    var allDone = 0, allTotal = 0;
    Object.keys(MODEL).forEach(function (id) {
      var d = courseDone(id), t = MODEL[id].total, p = pct(d, t);
      allDone += d; allTotal += t;
      $all('[data-course-pct="' + id + '"]').forEach(function (el) { el.textContent = p + '%'; });
      $all('[data-course-bar="' + id + '"]').forEach(function (el) { setBar(el, p); });
      $all('[data-course-count="' + id + '"]').forEach(function (el) { el.textContent = d; });
      $all('[data-course-ring="' + id + '"]').forEach(function (el) { setRing(el, p); });
    });
    $all('[data-overall-count]').forEach(function (el) { el.textContent = allDone; });
    $all('[data-overall-ring]').forEach(function (el) { setRing(el, pct(allDone, allTotal)); });

    // Module 3 of the live course
    var m3 = (state.lesson ? 1 : 0) + (state.quiz ? 1 : 0);
    var m3total = MODEL[LIVE] ? MODEL[LIVE].modules[2] : 4;
    $all('[data-module-bar="' + LIVE + '-3"]').forEach(function (el) { setBar(el, pct(m3, m3total)); });
    $all('[data-module-count="' + LIVE + '-3"]').forEach(function (el) { el.textContent = m3; });

    function stat(key, done, next) {
      $all('[data-lesson-stat="' + key + '"]').forEach(function (el) {
        el.className = 'lstat ' + (done ? 'done' : (next ? 'next' : 'todo'));
        el.innerHTML = done ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' : '';
      });
    }
    stat('ai-3-1', !!state.lesson, !state.lesson);
    stat('ai-3-2', false, !!state.lesson);
    stat('ai-3-4', !!state.quiz, false);

    // Continue card on dashboard
    var cont = $('[data-continue]');
    if (cont) {
      var label = $('[data-continue-label]');
      var h = cont.closest('.continue').querySelector('.continue-title');
      var meta = cont.closest('.continue').querySelector('.meta');
      if (state.lesson && !state.quiz) {
        cont.href = 'quiz.html'; label.textContent = 'Take the module check';
        h.textContent = 'Module 3 check for understanding'; meta.textContent = 'AI in the Classroom · Module 3 · 5 questions';
      } else if (state.lesson && state.quiz) {
        cont.href = 'course-ai-classroom.html'; label.textContent = 'Open next lesson';
        h.textContent = 'Thinking routines that pair well with AI'; meta.textContent = 'AI in the Classroom · Module 3, lesson 2 · 12 min';
      }
    }

    // Lesson complete button
    var btn = $('[data-complete]');
    if (btn) {
      btn.classList.toggle('is-done', !!state.lesson);
      $('[data-complete-label]').textContent = state.lesson ? 'Completed · undo' : 'Mark lesson complete';
    }
  }

  var cb = $('[data-complete]');
  if (cb) cb.addEventListener('click', function () { state.lesson = !state.lesson; save(state); render(); });

  /* ---------- reflection */
  var ta = $('#reflection');
  if (ta) {
    var note = $('[data-save-state]');
    if (state.reflection) { ta.value = state.reflection; note.textContent = 'Saved on this device.'; }
    var t;
    ta.addEventListener('input', function () {
      state.reflection = ta.value; save(state);
      clearTimeout(t);
      note.textContent = 'Saving…';
      t = setTimeout(function () {
        state.reflection = ta.value; save(state);
        var d = new Date();
        note.textContent = 'Saved on this device at ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.';
      }, 400);
    });
  }

  /* ---------- quiz */
  var quiz = $('[data-quiz]');
  if (quiz) {
    var qs = $all('.q', quiz), answered = 0, right = 0;
    function updateProgress() {
      $('[data-answered]').textContent = answered;
      setBar($('[data-quiz-bar]'), pct(answered, qs.length));
      if (answered === qs.length) {
        var box = $('[data-score]'); box.hidden = false;
        setRing($('[data-score-ring]'), pct(right, qs.length));
        var pass = right >= 4;
        $('[data-score-title]').textContent = right + ' of ' + qs.length + ' correct';
        $('[data-score-text]').textContent = pass
          ? 'Module check complete. Your course progress has been updated.'
          : 'Review the lesson and try again. You need 4 of 5 to complete the module check.';
        if (pass) { state.quiz = true; save(state); render(); }
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    qs.forEach(function (q) {
      var ans = q.getAttribute('data-answer');
      $all('input', q).forEach(function (inp) {
        inp.addEventListener('change', function () {
          if (q.classList.contains('is-locked')) return;
          q.classList.add('is-locked');
          var ok = inp.value === ans;
          answered++; if (ok) right++;
          $all('.opt', q).forEach(function (o) {
            var i = o.querySelector('input');
            if (i.value === ans) o.classList.add('is-right');
            else if (i === inp) o.classList.add('is-wrong');
            i.disabled = true;
          });
          var fb = $('[data-feedback]', q);
          fb.className = 'feedback ' + (ok ? 'good' : 'bad');
          fb.innerHTML = '<b>' + (ok ? 'Correct.' : 'Not quite.') + '</b>' + fb.getAttribute('data-why');
          updateProgress();
        });
      });
    });
    $('[data-retake]').addEventListener('click', function () {
      answered = 0; right = 0;
      qs.forEach(function (q) {
        q.classList.remove('is-locked');
        $all('.opt', q).forEach(function (o) { o.classList.remove('is-right', 'is-wrong'); var i = o.querySelector('input'); i.disabled = false; i.checked = false; });
        var fb = $('[data-feedback]', q); fb.className = 'feedback'; fb.textContent = '';
      });
      $('[data-score]').hidden = true; updateProgress();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- upcoming dates stay a few school days ahead of today */
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  $all('[data-due]').forEach(function (el) {
    var d = new Date(); d.setDate(d.getDate() + parseInt(el.getAttribute('data-due'), 10));
    if (d.getDay() === 6) d.setDate(d.getDate() + 2); else if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    if (el.getAttribute('data-due-fmt') === 'short') el.textContent = MON[d.getMonth()] + ' ' + d.getDate();
    else el.innerHTML = '<b>' + d.getDate() + '</b>' + MON[d.getMonth()];
  });

  /* ---------- discussion reply (local only) */
  var reply = $('[data-reply]');
  if (reply) reply.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var input = reply.querySelector('input'); var v = input.value.trim(); if (!v) return;
    var post = document.createElement('div'); post.className = 'post is-new';
    post.innerHTML = '<span class="avatar avatar-sm">JE</span><div><p class="post-who">Jordan Ellis <span class="meta">· just now</span></p><p></p></div>';
    post.querySelector('div p:last-child').textContent = v;
    reply.parentNode.insertBefore(post, reply); input.value = '';
    $all('[data-post-count]').forEach(function (el) { el.textContent = (parseInt(el.textContent, 10) || 0) + 1; });
  });

  /* ---------- roster filters */
  var search = $('[data-search]');
  if (search) {
    var cohort = $('[data-filter-cohort]'), status = $('[data-filter-status]');
    var rows = $all('[data-row]');
    function apply() {
      var q = search.value.trim().toLowerCase(), c = cohort.value, s = status.value, n = 0;
      rows.forEach(function (r) {
        var show = (!q || r.getAttribute('data-name').indexOf(q) !== -1) &&
          (!c || r.getAttribute('data-cohort') === c) && (!s || r.getAttribute('data-status') === s);
        r.hidden = !show; if (show) n++;
      });
      $('[data-count]').textContent = n;
      $('[data-empty]').hidden = n !== 0;
    }
    [search, cohort, status].forEach(function (el) { el.addEventListener('input', apply); el.addEventListener('change', apply); });
    $('[data-clear]').addEventListener('click', function () { search.value = ''; cohort.value = ''; status.value = ''; apply(); });
  }

  /* ---------- reset */
  $all('[data-reset]').forEach(function (b) {
    b.addEventListener('click', function () { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); });
  });

  render();
})();
