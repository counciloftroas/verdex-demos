/* TSOM Learning demo. Sample progress is kept in localStorage on this device only. */
(function () {
  var KEY = { lesson: 'tsom.demo.m5l1.done', quiz: 'tsom.demo.m5.quiz', reflect: 'tsom.demo.m5l1.reflection' };
  var DOC_TOTAL = 27, DOC_BASE = 13, TRACK_COURSES = 9, TRACK_DONE = 8;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function state() {
    var lessonDone = get(KEY.lesson) === '1';
    var quizScore = get(KEY.quiz);
    var quizDone = quizScore !== null;
    var docDone = DOC_BASE + (lessonDone ? 1 : 0) + (quizDone ? 1 : 0);
    var docPct = Math.round((docDone / DOC_TOTAL) * 100);
    var trackPct = Math.round(((TRACK_DONE + docDone / DOC_TOTAL) / TRACK_COURSES) * 100);
    var m5Done = (lessonDone ? 1 : 0) + (quizDone ? 1 : 0);
    return { lessonDone: lessonDone, quizDone: quizDone, quizScore: quizScore, docDone: docDone, docPct: docPct, trackPct: trackPct, m5Done: m5Done };
  }

  function setRing(el, pct) {
    var arc = el.querySelector('.arc');
    var num = el.querySelector('.ring-num');
    if (arc) {
      var c = parseFloat(arc.getAttribute('data-c'));
      arc.style.strokeDashoffset = String(c * (1 - pct / 100));
    }
    if (num) num.textContent = pct + '%';
  }

  function render() {
    var s = state();
    $all('[data-doc-pct]').forEach(function (el) { el.textContent = s.docPct + '%'; });
    $all('[data-doc-count]').forEach(function (el) { el.textContent = s.docDone + ' of ' + DOC_TOTAL; });
    $all('[data-doc-bar]').forEach(function (el) { el.style.width = s.docPct + '%'; });
    $all('[data-track-pct]').forEach(function (el) { el.textContent = s.trackPct + '%'; });
    $all('[data-ring="track"]').forEach(function (el) { setRing(el, s.trackPct); });
    $all('[data-ring="doc"]').forEach(function (el) { setRing(el, s.docPct); });
    $all('[data-m5-count]').forEach(function (el) { el.textContent = s.m5Done + ' of 4'; });
    $all('[data-m5-bar]').forEach(function (el) { el.style.width = (s.m5Done / 4 * 100) + '%'; });
    $all('[data-lesson="m5l1"]').forEach(function (el) { el.className = 'l-ic ' + (s.lessonDone ? 'done' : 'cur'); });
    $all('[data-lesson="m5q"]').forEach(function (el) { el.className = 'l-ic ' + (s.quizDone ? 'done' : (s.lessonDone ? 'cur' : '')); });
    $all('[data-lesson-state]').forEach(function (el) {
      el.textContent = s.lessonDone ? 'Completed' : 'In progress';
      el.className = 'pill ' + (s.lessonDone ? 'ok' : 'or');
    });
    $all('[data-quiz-state]').forEach(function (el) {
      el.textContent = s.quizDone ? ('Score ' + s.quizScore + ' of 5') : 'Not started';
    });
    // Continue card points at the next thing to do.
    $all('[data-continue]').forEach(function (el) {
      var t = el.querySelector('[data-continue-title]');
      var a = el.querySelector('[data-continue-link]');
      var sub = el.querySelector('[data-continue-sub]');
      if (!s.lessonDone) { if (t) t.textContent = 'The Promise of the Father'; if (sub) sub.textContent = 'Module 5 · Lesson 1 · 12 min read'; if (a) { a.href = 'lesson.html'; a.lastChild.textContent = 'Resume lesson'; } }
      else if (!s.quizDone) { if (t) t.textContent = 'Lesson check: The Promise of the Father'; if (sub) sub.textContent = 'Module 5 · 5 questions'; if (a) { a.href = 'quiz.html'; a.lastChild.textContent = 'Take the check'; } }
      else { if (t) t.textContent = 'The Initial Physical Evidence'; if (sub) sub.textContent = 'Module 5 · Lesson 3 · 14 min read'; if (a) { a.href = 'course-pentecostal-doctrine.html#m5'; a.lastChild.textContent = 'Open module'; } }
    });
    var mark = document.getElementById('mark-complete');
    if (mark) {
      mark.lastChild.textContent = s.lessonDone ? 'Completed' : 'Mark lesson complete';
      mark.classList.toggle('btn-primary', !s.lessonDone);
      mark.classList.toggle('btn-ghost', s.lessonDone);
      mark.setAttribute('aria-pressed', s.lessonDone ? 'true' : 'false');
    }
  }

  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  // Mobile drawer
  function nav() {
    var btn = document.querySelector('[data-nav-toggle]');
    var scrim = document.querySelector('.scrim');
    function close() { document.body.classList.remove('nav-open'); if (btn) btn.setAttribute('aria-expanded', 'false'); }
    if (btn) btn.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if (scrim) scrim.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  // Lesson page
  function lesson() {
    var ta = document.getElementById('reflection');
    var status = document.getElementById('save-state');
    if (ta) {
      var saved = get(KEY.reflect);
      if (saved) { ta.value = saved; status.textContent = 'Saved on this device.'; }
      var h;
      ta.addEventListener('input', function () {
        status.textContent = 'Saving…';
        clearTimeout(h);
        h = setTimeout(function () { set(KEY.reflect, ta.value); status.textContent = ta.value ? 'Saved on this device.' : ''; }, 400);
      });
    }
    var mark = document.getElementById('mark-complete');
    if (mark) mark.addEventListener('click', function () {
      if (get(KEY.lesson) === '1') { del(KEY.lesson); toast('Lesson marked as not complete'); }
      else { set(KEY.lesson, '1'); toast('Lesson complete. Course progress updated.'); }
      render();
    });
  }

  // Quiz page
  function quiz() {
    var root = document.querySelector('[data-quiz]');
    if (!root) return;
    var qs = $all('.q', root), answered = 0, right = 0;
    qs.forEach(function (q) {
      var correct = q.getAttribute('data-answer');
      $all('.opt', q).forEach(function (o) {
        o.addEventListener('click', function () {
          if (q.getAttribute('data-done')) return;
          q.setAttribute('data-done', '1');
          var ok = o.getAttribute('data-k') === correct;
          o.classList.add(ok ? 'right' : 'wrong');
          if (!ok) q.querySelector('.opt[data-k="' + correct + '"]').classList.add('right');
          $all('.opt', q).forEach(function (x) { x.disabled = true; });
          var fb = q.querySelector('.feedback');
          fb.querySelector('b').textContent = ok ? 'Correct. ' : 'Not quite. ';
          fb.classList.add('show');
          answered++; if (ok) right++;
          document.getElementById('quiz-progress').textContent = answered + ' of ' + qs.length + ' answered';
          if (answered === qs.length) {
            set(KEY.quiz, String(right));
            var sc = document.getElementById('score');
            document.getElementById('score-num').textContent = right + ' of ' + qs.length;
            document.getElementById('score-msg').textContent = right >= 4 ? 'Well done. This lesson check is recorded in your course progress.' : 'Recorded. Review the lesson and try again any time before class.';
            sc.classList.add('show');
            render();
            sc.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });
    });
    var retry = document.getElementById('retry');
    if (retry) retry.addEventListener('click', function () { window.location.reload(); });
  }

  // Admin roster
  function admin() {
    var table = document.querySelector('[data-roster]');
    if (!table) return;
    var q = document.getElementById('f-search'), c = document.getElementById('f-cohort'), st = document.getElementById('f-status');
    var rows = $all('tbody tr', table), count = document.getElementById('f-count'), empty = document.getElementById('f-empty');
    function apply() {
      var term = (q.value || '').toLowerCase().trim(), n = 0;
      rows.forEach(function (r) {
        var show = (!term || r.getAttribute('data-name').indexOf(term) > -1) &&
          (!c.value || r.getAttribute('data-cohort') === c.value) &&
          (!st.value || r.getAttribute('data-status') === st.value);
        r.style.display = show ? '' : 'none';
        if (show) n++;
      });
      count.textContent = n + (n === 1 ? ' learner' : ' learners');
      empty.style.display = n ? 'none' : 'block';
    }
    [q, c, st].forEach(function (el) { el.addEventListener('input', apply); el.addEventListener('change', apply); });
    apply();
  }

  // Discussion reply (demo only, stays on the page)
  function discussion() {
    var f = document.querySelector('[data-reply]');
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var i = f.querySelector('input');
      if (!i.value.trim()) return;
      var list = document.querySelector('[data-posts]');
      var d = document.createElement('div');
      d.className = 'post';
      d.innerHTML = '<div class="avatar a4">JA</div><div><div class="who"><b>You</b> <span>· just now</span></div><p></p></div>';
      d.querySelector('p').textContent = i.value.trim();
      list.appendChild(d);
      i.value = '';
      toast('Reply posted to your cohort (demo)');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    nav(); lesson(); quiz(); admin(); discussion(); render();
  });
})();
