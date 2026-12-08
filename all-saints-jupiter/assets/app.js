/* All Saints Catholic School Learning — demo behavior. Everything is stored in this browser only. */
(function () {
  "use strict";
  var KEY = "ascs-lms-demo-v1";
  var D = window.ASCS || { courses: [], seedDone: [] };

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode: demo still works for this page view */ }
  }
  var state = load();
  state.done = state.done || {};
  state.undone = state.undone || {};
  state.reflections = state.reflections || {};
  state.posts = state.posts || [];

  function isDone(id) {
    if (state.undone[id]) return false;
    return !!state.done[id] || D.seedDone.indexOf(id) !== -1;
  }
  function setDone(id, v) {
    if (v) { state.done[id] = true; delete state.undone[id]; }
    else { delete state.done[id]; state.undone[id] = true; }
    save(state);
    render();
  }
  function courseStats(c) {
    var total = 0, done = 0, next = null, nextMod = null;
    c.modules.forEach(function (m) {
      m.lessons.forEach(function (l) {
        total++;
        if (isDone(l.id)) done++;
        else if (!next) { next = l; nextMod = m; }
      });
    });
    return { total: total, done: done, pct: total ? Math.round((done / total) * 100) : 0, next: next, nextMod: nextMod };
  }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function setRing(el, pct) {
    var arc = el.querySelector(".arc");
    var circ = parseFloat(arc.getAttribute("data-circ"));
    arc.style.strokeDashoffset = String(circ * (1 - pct / 100));
    el.querySelector("[data-ring-label]").textContent = pct + "%";
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", pct + " percent complete");
  }

  function render() {
    var totalDone = 0, totalLessons = 0;
    D.courses.forEach(function (c) {
      var s = courseStats(c);
      if (c.enrolled) { totalDone += s.done; totalLessons += s.total; }
      qsa('[data-course-bar="' + c.id + '"]').forEach(function (b) { b.style.width = s.pct + "%"; });
      qsa('[data-course-pct="' + c.id + '"]').forEach(function (b) { b.textContent = s.pct + "%"; });
      qsa('[data-course-ring="' + c.id + '"]').forEach(function (r) { setRing(r, c.enrolled ? s.pct : 0); });
      qsa('[data-course-done="' + c.id + '"]').forEach(function (b) { b.textContent = s.done; });
      qsa('[data-course-next="' + c.id + '"]').forEach(function (b) {
        b.textContent = s.next ? "Up next: " + s.next.title : "Course complete";
      });
      qsa('[data-course-continue="' + c.id + '"]').forEach(function (a) {
        var target = s.next && s.next.href ? s.next.href : null;
        if (!target) {
          // Fall back to the first linked lesson in the next module so the button always goes somewhere real.
          c.modules.forEach(function (m) { m.lessons.forEach(function (l) { if (!target && l.href && !isDone(l.id)) target = l.href; }); });
        }
        a.setAttribute("href", target || "#modules");
        if (!target) a.style.display = "none";
      });

      // Course outline: modules and lessons
      var currentMarked = false;
      c.modules.forEach(function (m) {
        var md = document.querySelector('[data-module="' + c.id + ":" + m.n + '"]');
        var done = m.lessons.filter(function (l) { return isDone(l.id); }).length;
        m.lessons.forEach(function (l) {
          qsa('[data-lesson="' + l.id + '"]').forEach(function (li) {
            var d = isDone(l.id);
            li.classList.toggle("is-complete", d);
            var isNext = c.enrolled && s.next && s.next.id === l.id;
            li.classList.toggle("is-next", !!isNext);
          });
        });
        if (!md || !md.querySelector("[data-mod-bar]")) return;
        var pct = Math.round((done / m.lessons.length) * 100);
        md.querySelector("[data-mod-bar]").style.width = pct + "%";
        md.querySelector("[data-mod-bar]").parentNode.classList.toggle("done", pct === 100);
        md.querySelector("[data-mod-label]").textContent = done + " of " + m.lessons.length + " lessons";
        md.classList.toggle("is-done", pct === 100);
        var cur = c.enrolled && !currentMarked && pct < 100;
        md.classList.toggle("is-current", cur);
        if (cur) { currentMarked = true; if (!md.dataset.touched) md.open = true; }
      });
    });
    qsa("[data-total-done]").forEach(function (b) { b.textContent = totalDone; });
    qsa("[data-total-lessons]").forEach(function (b) { b.textContent = totalLessons; });

    // Dashboard continue card follows real progress in Digital Citizenship.
    var dc = D.courses.filter(function (c) { return c.id === "digital-citizenship"; })[0];
    if (dc && document.querySelector("[data-continue-title]")) {
      var s = courseStats(dc);
      if (s.next && !s.next.href) {
        // The demo only builds some lesson pages: resume at the next one that exists.
        dc.modules.some(function (m) { return m.lessons.some(function (l) {
          if (!isDone(l.id) && l.href) { s.next = l; s.nextMod = m; return true; } return false; }); });
      }
      if (s.next) {
        var idx = s.nextMod.lessons.indexOf(s.next) + 1;
        document.querySelector("[data-continue-title]").textContent = s.next.title;
        document.querySelector("[data-continue-sub]").textContent = "Digital Citizenship · Module " + s.nextMod.n + " · Lesson " + idx + " of " + s.nextMod.lessons.length;
        var link = document.querySelector("[data-continue-link]");
        link.setAttribute("href", s.next.href || "course-digital-citizenship.html");
        link.firstChild.nodeValue = s.next.href ? (/quiz/.test(s.next.href) ? "Start quiz " : "Resume lesson ") : "Open course ";
      }
    }

    // Mark complete button
    qsa("[data-mark]").forEach(function (btn) {
      var d = isDone(btn.getAttribute("data-mark"));
      btn.classList.toggle("btn-primary", !d);
      btn.classList.toggle("btn-done", d);
      btn.lastChild.nodeValue = d ? " Completed" : " Mark complete";
      btn.setAttribute("aria-pressed", d ? "true" : "false");
      var t = document.querySelector("[data-complete-title]");
      var sub = document.querySelector("[data-complete-sub]");
      if (t) t.textContent = d ? "Lesson complete" : "Finished reading?";
      if (sub) sub.textContent = d ? "Your course progress is updated. Select again to undo." : "Mark this lesson complete to update your progress.";
    });

    // Admin roster: the sample learner's row follows her real progress in this browser.
    var self = document.querySelector("tr[data-self]");
    if (self && dc) {
      var ss = courseStats(dc);
      self.querySelector(".bar > span").style.width = ss.pct + "%";
      self.querySelector(".n").textContent = ss.pct + "%";
    }

    var refl = document.querySelector("[data-reflections]");
    if (refl) refl.textContent = 3 + Object.keys(state.reflections).filter(function (k) { return state.reflections[k].trim(); }).length;
  }

  // ---------- Mobile navigation
  function setNav(open) {
    document.body.classList.toggle("nav-open", open);
    qsa("[data-open-nav]").forEach(function (b) { b.setAttribute("aria-expanded", open ? "true" : "false"); });
    if (open) { var first = document.querySelector(".sidebar a"); if (first) first.focus(); }
  }
  qsa("[data-open-nav]").forEach(function (b) { b.addEventListener("click", function () { setNav(true); }); });
  qsa("[data-close-nav]").forEach(function (b) { b.addEventListener("click", function () { setNav(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setNav(false); });

  // ---------- Greeting by time of day
  var g = document.querySelector("[data-greeting]");
  if (g) {
    var h = new Date().getHours();
    g.textContent = (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + ", Ava";
  }

  // ---------- Upcoming dates relative to today, so the sample calendar never goes stale
  var up = document.querySelector("[data-upcoming]");
  if (up) {
    var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var base = new Date(); base.setHours(12, 0, 0, 0);
    var items = qsa("li", up).map(function (li) {
      var d = new Date(base);
      if (li.dataset.dow) { var want = +li.dataset.dow; var add = (want - d.getDay() + 7) % 7 || 7; d.setDate(d.getDate() + add); }
      else d.setDate(d.getDate() + (+li.dataset.in || 0));
      li.querySelector(".date b").textContent = d.getDate();
      li.querySelector(".date span").textContent = DAYS[d.getDay()];
      return { li: li, t: d.getTime() };
    });
    items.sort(function (a, b) { return a.t - b.t; }).forEach(function (x) { up.appendChild(x.li); });
  }

  // ---------- Module open state memory
  qsa("details.module").forEach(function (d) {
    d.querySelector("summary").addEventListener("click", function () { d.dataset.touched = "1"; });
  });

  // ---------- Mark complete
  qsa("[data-mark]").forEach(function (btn) {
    btn.addEventListener("click", function () { var id = btn.getAttribute("data-mark"); setDone(id, !isDone(id)); });
  });

  // ---------- Reflection autosave
  qsa("[data-reflection]").forEach(function (ta) {
    var id = ta.getAttribute("data-reflection");
    ta.value = state.reflections[id] || "";
    var flag = document.querySelector("[data-saved]");
    var timer;
    ta.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        state.reflections[id] = ta.value;
        save(state);
        if (flag) { flag.classList.add("on"); setTimeout(function () { flag.classList.remove("on"); }, 1400); }
      }, 350);
    });
  });

  // ---------- Discussion
  var thread = document.querySelector("[data-thread]");
  function addPost(text) {
    var div = document.createElement("div");
    div.className = "post";
    div.innerHTML = '<div class="avatar m" aria-hidden="true">AR</div><div><div class="who"><b>Ava R.</b> · Just now</div><p></p></div>';
    div.querySelector("p").textContent = text;
    thread.appendChild(div);
  }
  if (thread) {
    state.posts.forEach(addPost);
    var form = document.querySelector("[data-reply]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input");
      var v = input.value.trim();
      if (!v) { input.focus(); return; }
      state.posts.push(v); save(state); addPost(v); input.value = "";
    });
  }

  // ---------- Reset
  qsa("[data-reset]").forEach(function (b) {
    b.addEventListener("click", function () { localStorage.removeItem(KEY); location.reload(); });
  });

  // ---------- Quiz
  var qs = qsa("[data-q]");
  if (qs.length) {
    var answered = 0, correct = 0;
    var pill = document.querySelector("[data-progress-pill]");
    var scoreCard = document.querySelector("[data-score]");
    qs.forEach(function (q) {
      var ans = q.getAttribute("data-answer");
      var fb = q.querySelector(".feedback");
      qsa("input", q).forEach(function (inp) {
        inp.addEventListener("change", function () {
          if (q.classList.contains("answered")) return;
          q.classList.add("answered");
          answered++;
          var ok = inp.value === ans;
          if (ok) correct++;
          qsa(".opt", q).forEach(function (o) {
            var i = o.querySelector("input");
            if (i.value === ans) o.classList.add("right");
            else if (i === inp) o.classList.add("wrong");
            i.disabled = true;
          });
          fb.className = "feedback " + (ok ? "ok" : "no");
          fb.textContent = fb.getAttribute(ok ? "data-ok" : "data-no");
          pill.textContent = answered + " of " + qs.length + " answered";
          if (answered === qs.length) finish();
        });
      });
    });
    function finish() {
      var pct = Math.round((correct / qs.length) * 100);
      var pass = correct >= 4;
      setRing(scoreCard.querySelector("[data-score-ring]"), pct);
      scoreCard.querySelector("[data-score-title]").textContent = correct + " of " + qs.length + " correct";
      scoreCard.querySelector("[data-score-sub]").textContent = pass
        ? "Quiz complete. Module 3 progress is updated on your dashboard."
        : "Score 4 or more to complete the quiz. Review the lesson and try again.";
      scoreCard.classList.add("on");
      if (pass) setDone("dc-3-4", true);
      setTimeout(function () { scoreCard.scrollIntoView({ behavior: "smooth", block: "center" }); }, 250);
    }
    document.querySelector("[data-retry]").addEventListener("click", function () { location.reload(); });
  }

  // ---------- Admin filters
  var rowsBody = document.querySelector("[data-rows]");
  if (rowsBody) {
    var fq = document.querySelector("[data-filter-q]");
    var fc = document.querySelector("[data-filter-cohort]");
    var fs = document.querySelector("[data-filter-status]");
    var count = document.querySelector("[data-count]");
    var empty = document.querySelector("[data-empty]");
    function apply() {
      var q = fq.value.trim().toLowerCase(), c = fc.value, st = fs.value, shown = 0;
      qsa("tr", rowsBody).forEach(function (tr) {
        var ok = (!q || tr.dataset.name.indexOf(q) !== -1) && (!c || tr.dataset.cohort === c) && (!st || tr.dataset.status === st);
        tr.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      count.textContent = shown + " shown";
      empty.style.display = shown ? "none" : "block";
    }
    [fq, fc, fs].forEach(function (el) { el.addEventListener("input", apply); el.addEventListener("change", apply); });
  }

  render();
})();
