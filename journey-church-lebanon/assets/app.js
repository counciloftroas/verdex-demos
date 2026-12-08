(function () {
  'use strict';
  var KEY = 'tjc-demo.done';
  var DATA = window.TJC_DATA || {};

  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  function extraDone() {
    try { return JSON.parse(store(KEY) || '[]'); } catch (e) { return []; }
  }
  function doneSet() {
    var s = {};
    Object.keys(DATA).forEach(function (c) { DATA[c].baseline.forEach(function (id) { s[id] = 1; }); });
    extraDone().forEach(function (id) { s[id] = 1; });
    return s;
  }
  function markDone(id) {
    var list = extraDone();
    if (list.indexOf(id) === -1) { list.push(id); store(KEY, JSON.stringify(list)); }
    render();
  }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }

  function render() {
    var done = doneSet();
    var allD = 0, allT = 0;
    Object.keys(DATA).forEach(function (c) {
      var cd = 0, ct = 0;
      Object.keys(DATA[c].modules).forEach(function (m) {
        var ids = DATA[c].modules[m];
        var md = ids.filter(function (id) { return done[id]; }).length;
        cd += md; ct += ids.length;
        var key = c + '-' + m;
        each('[data-mod-count="' + key + '"]', function (el) { el.textContent = md + ' of ' + ids.length; });
        each('[data-mod-bar="' + key + '"]', function (el) {
          el.style.width = pct(md, ids.length) + '%';
          el.parentNode.setAttribute('aria-valuenow', pct(md, ids.length));
        });
        each('[data-module="' + key + '"]', function (el) { el.classList.toggle('done', md === ids.length); });
      });
      var finished = Object.keys(DATA[c].modules).filter(function (m) {
        return DATA[c].modules[m].every(function (id) { return done[id]; });
      }).length;
      each('[data-mods-done="' + c + '"]', function (el) { el.textContent = finished + (finished === 1 ? ' module' : ' modules'); });
      allD += cd; allT += ct;
      var p = pct(cd, ct);
      each('[data-course-pct="' + c + '"]', function (el) { el.textContent = p + '%'; });
      each('[data-course-bar="' + c + '"]', function (el) {
        el.style.width = p + '%';
        el.parentNode.setAttribute('aria-valuenow', p);
      });
      each('[data-course-state="' + c + '"]', function (el) {
        el.textContent = p === 0 ? 'Not started' : (p === 100 ? 'Complete' : 'In progress');
      });
    });
    each('[data-item]', function (el) { el.classList.toggle('done', !!done[el.getAttribute('data-item')]); });
    each('[data-overall-done]', function (el) { el.textContent = allD; });
    setRing('overall', pct(allD, allT));
    each('[data-complete]', function (btn) {
      var isDone = !!done[btn.getAttribute('data-complete')];
      btn.textContent = isDone ? 'Lesson complete' : 'Mark lesson complete';
      btn.classList.toggle('is-done', isDone);
      btn.disabled = isDone;
    });
    each('[data-resume-btn]', function (a) {
      if (done['herm-3-1']) { a.setAttribute('href', 'quiz.html'); a.firstChild.nodeValue = 'Take the module check '; }
    });
  }

  function setRing(key, p) {
    each('[data-ring="' + key + '"]', function (el) {
      var arc = el.querySelector('.arc');
      var c = parseFloat(arc.getAttribute('data-circ'));
      arc.setAttribute('stroke-dashoffset', (c * (1 - p / 100)).toFixed(2));
      el.setAttribute('aria-label', 'Progress ' + p + ' percent');
      var v = el.querySelector('[data-ring-val]');
      if (v) v.textContent = p + '%';
    });
  }

  // Mobile navigation
  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    each('[data-open-nav]', function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  each('[data-open-nav]', function (b) { b.addEventListener('click', function () { setNav(true); }); });
  each('[data-close-nav]', function (b) { b.addEventListener('click', function () { setNav(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });

  // Lesson: reflection and completion
  var ta = document.getElementById('reflection');
  if (ta) {
    var RK = 'tjc-demo.reflection.herm-3-1';
    var status = document.querySelector('[data-save-status]');
    var saved = store(RK);
    if (saved) { ta.value = saved; status.textContent = 'Saved on this device'; }
    var t;
    ta.addEventListener('input', function () {
      status.textContent = 'Saving';
      clearTimeout(t);
      t = setTimeout(function () { store(RK, ta.value); status.textContent = 'Saved on this device'; }, 400);
    });
  }
  each('[data-complete]', function (btn) {
    btn.addEventListener('click', function () { markDone(btn.getAttribute('data-complete')); });
  });

  // Dashboard: post a reply in the cohort thread (kept on the page only)
  each('[data-reply]', function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input');
      var text = input.value.trim();
      if (!text) return;
      var post = document.createElement('div');
      post.className = 'post';
      post.innerHTML = '<span class="avatar">SM</span><div><div class="who"><b>Sarah Mitchell</b> · Just now</div><p></p></div>';
      post.querySelector('p').textContent = text;
      document.getElementById('posts').appendChild(post);
      input.value = '';
    });
  });

  // Quiz
  var qs = document.querySelectorAll('[data-q]');
  if (qs.length) {
    var total = qs.length;
    var title = document.querySelector('[data-score-title]');
    var text = document.querySelector('[data-score-text]');
    var back = document.querySelector('[data-back]');
    var score = function () {
      var answered = 0, right = 0;
      each('[data-q]', function (q) {
        if (q.dataset.done) { answered++; if (q.dataset.done === 'ok') right++; }
      });
      setRing('quiz', pct(right, total));
      if (answered < total) {
        title.textContent = answered + ' of ' + total + ' answered';
        text.textContent = right + ' correct so far.';
        return;
      }
      if (right >= 4) {
        title.textContent = 'You scored ' + right + ' of ' + total;
        text.textContent = 'You passed the Module 3 check. Your group leader can see your result.';
        markDone('herm-3-q');
        back.hidden = false;
      } else {
        title.textContent = 'You scored ' + right + ' of ' + total;
        text.textContent = 'You need 4 to pass. Review the lesson and retake the check.';
      }
    };
    each('[data-q]', function (q) {
      var ans = q.getAttribute('data-answer');
      var fb = q.querySelector('.fb');
      Array.prototype.forEach.call(q.querySelectorAll('input'), function (inp) {
        inp.addEventListener('change', function () {
          if (q.dataset.done) return;
          var ok = inp.value === ans;
          q.dataset.done = ok ? 'ok' : 'no';
          Array.prototype.forEach.call(q.querySelectorAll('input'), function (o) {
            o.disabled = true;
            if (o.value === ans) o.parentNode.classList.add('correct');
          });
          if (!ok) inp.parentNode.classList.add('wrong');
          fb.textContent = (ok ? 'Correct. ' : 'Not quite. ') + fb.getAttribute('data-why');
          fb.className = 'fb show ' + (ok ? 'ok' : 'no');
          score();
        });
      });
    });
    document.querySelector('[data-retake]').addEventListener('click', function () {
      each('[data-q]', function (q) {
        delete q.dataset.done;
        q.querySelector('.fb').className = 'fb';
        Array.prototype.forEach.call(q.querySelectorAll('input'), function (o) {
          o.disabled = false; o.checked = false; o.parentNode.classList.remove('correct', 'wrong');
        });
      });
      back.hidden = true;
      text.textContent = 'Choose an answer to see feedback right away.';
      score();
      window.scrollTo(0, 0);
    });
  }

  // Admin filters
  var fq = document.querySelector('[data-filter-q]');
  if (fq) {
    var fc = document.querySelector('[data-filter-cohort]');
    var fs = document.querySelector('[data-filter-status]');
    var rows = document.querySelectorAll('[data-rows] tr');
    var apply = function () {
      var q = fq.value.trim().toLowerCase(), shown = 0;
      Array.prototype.forEach.call(rows, function (r) {
        var ok = (!q || r.dataset.name.indexOf(q) > -1 || r.dataset.course.indexOf(q) > -1) &&
          (!fc.value || r.dataset.cohort === fc.value) &&
          (!fs.value || r.dataset.status === fs.value);
        r.hidden = !ok;
        if (ok) shown++;
      });
      document.querySelector('[data-empty]').style.display = shown ? 'none' : 'block';
      document.querySelector('[data-count]').textContent = 'Showing ' + shown + ' of ' + rows.length + ' learners';
    };
    fq.addEventListener('input', apply);
    fc.addEventListener('change', apply);
    fs.addEventListener('change', apply);
  }

  render();
})();
