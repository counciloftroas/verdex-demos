/* Loggerhead Marinelife Center demo: progress, lesson, quiz, roster and nav.
   Data comes from assets/data.js (window.LMC). State lives in localStorage
   under keys prefixed with the demo slug. */
(function () {
  "use strict";
  var D = window.LMC;
  var P = D.slug + ":";

  function read(key, fallback) {
    try { var v = localStorage.getItem(P + key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(P + key, JSON.stringify(value)); } catch (e) { /* storage blocked */ }
  }

  /* ---------- Progress ---------- */
  function doneSet() {
    var s = {};
    D.seed.forEach(function (id) { s[id] = true; });
    read("done", []).forEach(function (id) { s[id] = true; });
    return s;
  }
  function lessonIds(courseId, moduleIndex) {
    var c = D.courses[courseId];
    if (moduleIndex !== undefined) return c.modules[moduleIndex].lessons.map(function (l) { return l.id; });
    var all = [];
    c.modules.forEach(function (m) { m.lessons.forEach(function (l) { all.push(l.id); }); });
    return all;
  }
  function pct(ids, done) {
    if (!ids.length) return 0;
    var n = ids.filter(function (id) { return done[id]; }).length;
    return Math.round((n / ids.length) * 100);
  }
  function countDone(ids, done) { return ids.filter(function (id) { return done[id]; }).length; }

  function overall(done) {
    var ids = [];
    D.enrolled.forEach(function (c) { ids = ids.concat(lessonIds(c)); });
    return pct(ids, done);
  }

  function setRing(el, value) {
    var arc = el.querySelector(".arc");
    var label = el.querySelector("text");
    var r = parseFloat(arc.getAttribute("r"));
    var c = 2 * Math.PI * r;
    arc.style.strokeDasharray = c;
    arc.style.strokeDashoffset = c * (1 - value / 100);
    if (label) label.textContent = value + "%";
    el.setAttribute("aria-label", "Progress " + value + " percent");
  }

  function paint() {
    var done = doneSet();
    document.querySelectorAll("[data-course-pct]").forEach(function (el) {
      var v = pct(lessonIds(el.getAttribute("data-course-pct")), done);
      apply(el, v);
    });
    document.querySelectorAll("[data-module-pct]").forEach(function (el) {
      var parts = el.getAttribute("data-module-pct").split("|");
      var v = pct(lessonIds(parts[0], parseInt(parts[1], 10)), done);
      apply(el, v);
    });
    document.querySelectorAll("[data-module-count]").forEach(function (el) {
      var parts = el.getAttribute("data-module-count").split("|");
      var ids = lessonIds(parts[0], parseInt(parts[1], 10));
      el.textContent = countDone(ids, done) + " of " + ids.length;
    });
    document.querySelectorAll("[data-module-num]").forEach(function (el) {
      var parts = el.getAttribute("data-module-num").split("|");
      var ids = lessonIds(parts[0], parseInt(parts[1], 10));
      var complete = countDone(ids, done) === ids.length;
      el.classList.toggle("done", complete);
      el.innerHTML = complete ? D.icons.check : String(parseInt(parts[1], 10) + 1);
    });
    document.querySelectorAll("[data-course-count]").forEach(function (el) {
      var ids = lessonIds(el.getAttribute("data-course-count"));
      el.textContent = countDone(ids, done) + " of " + ids.length + " lessons";
    });
    document.querySelectorAll("[data-overall]").forEach(function (el) { apply(el, overall(done)); });
    document.querySelectorAll("[data-total-done]").forEach(function (el) {
      var ids = [];
      D.enrolled.forEach(function (c) { ids = ids.concat(lessonIds(c)); });
      el.textContent = countDone(ids, done);
    });
    document.querySelectorAll("[data-lesson]").forEach(function (el) {
      el.classList.toggle("done", !!done[el.getAttribute("data-lesson")]);
    });
    paintContinue(done);
  }

  function apply(el, v) {
    if (el.classList.contains("ring")) setRing(el, v);
    else if (el.classList.contains("bar")) {
      el.querySelector("span").style.width = v + "%";
      el.setAttribute("aria-valuenow", v);
    } else el.textContent = v + "%";
  }

  function paintContinue(done) {
    var box = document.querySelector("[data-continue]");
    if (!box) return;
    var c = D.courses[D.lessonCourse];
    var next = null, mi = 0;
    c.modules.some(function (m, i) {
      return m.lessons.some(function (l) { if (!done[l.id]) { next = l; mi = i; return true; } return false; });
    });
    var title = box.querySelector("[data-continue-title]");
    var meta = box.querySelector("[data-continue-meta]");
    var link = box.querySelector("[data-continue-link]");
    if (!next) {
      title.textContent = "You finished " + c.title;
      meta.textContent = "Your sign-off is next. The Education team will reach out to schedule it.";
      link.textContent = "Review course";
      link.setAttribute("href", "course-" + c.id + ".html");
      return;
    }
    title.textContent = next.title;
    meta.textContent = "Module " + (mi + 1) + ": " + c.modules[mi].title + " · " + next.minutes + " min";
    if (next.id === D.lessonId) {
      link.textContent = "Resume lesson";
      link.setAttribute("href", "lesson.html");
    } else {
      link.textContent = "Open course";
      link.setAttribute("href", "course-" + c.id + ".html");
    }
  }

  /* ---------- Mobile nav ---------- */
  function nav() {
    var btn = document.querySelector("[data-menu]");
    if (!btn) return;
    function set(open) {
      document.body.classList.toggle("nav-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function () { set(!document.body.classList.contains("nav-open")); });
    var scrim = document.querySelector(".scrim");
    if (scrim) scrim.addEventListener("click", function () { set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
  }

  /* ---------- Lesson ---------- */
  function lesson() {
    var btn = document.querySelector("[data-complete]");
    if (!btn) return;
    var id = btn.getAttribute("data-complete");
    function render() {
      var isDone = !!doneSet()[id];
      btn.classList.toggle("is-done", isDone);
      btn.innerHTML = isDone ? D.icons.check + " Completed" : "Mark lesson complete";
      btn.setAttribute("aria-pressed", isDone ? "true" : "false");
      var next = document.querySelector("[data-next]");
      if (next) next.hidden = !isDone;
    }
    btn.addEventListener("click", function () {
      var list = read("done", []);
      var i = list.indexOf(id);
      if (i === -1) list.push(id); else list.splice(i, 1);
      write("done", list);
      render();
      paint();
    });
    render();

    var ta = document.querySelector("[data-reflection]");
    var status = document.querySelector("[data-saved]");
    if (ta) {
      var key = "reflection:" + ta.getAttribute("data-reflection");
      ta.value = read(key, "");
      if (ta.value) status.textContent = "Saved on this device.";
      var t;
      ta.addEventListener("input", function () {
        status.textContent = "Saving...";
        clearTimeout(t);
        t = setTimeout(function () {
          write(key, ta.value);
          status.textContent = ta.value ? "Saved on this device." : "";
        }, 400);
      });
    }
  }

  /* ---------- Quiz ---------- */
  function quiz() {
    var root = document.querySelector("[data-quiz]");
    if (!root) return;
    var qs = D.quiz;
    var answered = 0, right = 0;
    root.querySelectorAll(".q").forEach(function (card, qi) {
      var q = qs[qi];
      var buttons = card.querySelectorAll(".opt");
      var fb = card.querySelector(".fb");
      buttons.forEach(function (b, oi) {
        b.addEventListener("click", function () {
          var ok = oi === q.answer;
          buttons.forEach(function (x, xi) {
            x.disabled = true;
            if (xi === q.answer) x.classList.add("right");
          });
          if (!ok) b.classList.add("wrong");
          fb.innerHTML = "<b>" + (ok ? "Correct." : "Not quite.") + "</b> " + q.why;
          fb.classList.add("show");
          answered += 1;
          if (ok) right += 1;
          if (answered === qs.length) finish();
        });
      });
    });
    function finish() {
      var box = document.querySelector("[data-score]");
      box.querySelector("[data-score-value]").textContent = right + " of " + qs.length;
      var pctv = Math.round((right / qs.length) * 100);
      setRing(box.querySelector(".ring"), pctv);
      box.querySelector("[data-score-msg]").textContent = right >= 4
        ? "You passed the Module 3 knowledge check. Your result is saved."
        : "You need 4 of 5 to pass. Review the lesson and try again.";
      var best = read("quiz-best", 0);
      if (right > best) write("quiz-best", right);
      box.classList.add("show");
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    var retry = document.querySelector("[data-retry]");
    if (retry) retry.addEventListener("click", function () { location.reload(); });
  }

  /* ---------- Admin roster ---------- */
  function roster() {
    var table = document.querySelector("[data-roster]");
    if (!table) return;
    var q = document.querySelector("[data-filter-q]");
    var cohort = document.querySelector("[data-filter-cohort]");
    var status = document.querySelector("[data-filter-status]");
    var count = document.querySelector("[data-roster-count]");
    var empty = document.querySelector("[data-roster-empty]");
    function run() {
      var term = q.value.trim().toLowerCase();
      var shown = 0;
      table.querySelectorAll("tbody tr").forEach(function (tr) {
        var ok = (!term || tr.getAttribute("data-search").indexOf(term) !== -1)
          && (!cohort.value || tr.getAttribute("data-cohort") === cohort.value)
          && (!status.value || tr.getAttribute("data-status") === status.value);
        tr.hidden = !ok;
        if (ok) shown += 1;
      });
      count.textContent = shown + " of " + table.querySelectorAll("tbody tr").length + " learners";
      empty.classList.toggle("show", shown === 0);
    }
    [q, cohort, status].forEach(function (el) { el.addEventListener("input", run); el.addEventListener("change", run); });
    run();
  }

  /* ---------- Discussion composer (local only) ---------- */
  function composer() {
    var form = document.querySelector("[data-composer]");
    if (!form) return;
    var list = document.querySelector("[data-posts]");
    function add(text) {
      var div = document.createElement("div");
      div.className = "post";
      div.innerHTML = '<span class="avatar">' + D.learner.initials + '</span><div><div class="by"><b></b>Just now</div><p></p></div>';
      div.querySelector("b").textContent = D.learner.name;
      div.querySelector("p").textContent = text;
      list.appendChild(div);
    }
    read("posts", []).forEach(add);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input");
      var text = input.value.trim();
      if (!text) return;
      var saved = read("posts", []);
      saved.push(text);
      write("posts", saved);
      add(text);
      input.value = "";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    nav();
    lesson();
    quiz();
    roster();
    composer();
    paint();
  });
})();
