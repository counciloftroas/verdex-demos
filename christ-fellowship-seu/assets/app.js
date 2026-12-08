(function () {
  "use strict";
  var DATA = window.CF_DATA || { courses: [] };
  var KEY = "cfseu-demo:";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function load(k, fallback) {
    try { var v = localStorage.getItem(KEY + k); return v === null ? fallback : JSON.parse(v); } catch (err) { return fallback; }
  }
  function save(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (err) { /* storage unavailable */ } }

  // Demo reset: add ?reset to any URL
  if (/[?&]reset\b/.test(location.search)) {
    ["done", "reflection", "quiz", "posts"].forEach(function (k) { try { localStorage.removeItem(KEY + k); } catch (err) {} });
  }

  /* ---------- Mobile nav ---------- */
  var openBtn = $("[data-open-nav]");
  function setNav(open) {
    document.body.classList.toggle("nav-open", open);
    if (openBtn) openBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (openBtn) openBtn.addEventListener("click", function () { setNav(true); });
  $$("[data-close-nav]").forEach(function (el) { el.addEventListener("click", function () { setNav(false); }); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") setNav(false); });

  /* ---------- Progress model ---------- */
  function extraDone() { return load("done", []); }
  function doneSet(course) {
    var set = {};
    course.lessons.slice(0, course.baseline).forEach(function (id) { set[id] = true; });
    extraDone().forEach(function (id) { if (course.lessons.indexOf(id) > -1) set[id] = true; });
    return set;
  }
  function coursePct(course) {
    var d = doneSet(course);
    return Math.round(100 * Object.keys(d).length / course.lessons.length);
  }
  function overall() {
    var dn = 0, tot = 0;
    DATA.courses.forEach(function (c) { dn += Object.keys(doneSet(c)).length; tot += c.lessons.length; });
    return { pct: Math.round(100 * dn / tot), done: dn, total: tot };
  }
  function setRing(el, pct) {
    var val = $(".val", el), label = $(".label", el);
    if (val) { var c = parseFloat(val.getAttribute("data-c")); val.style.strokeDashoffset = (c * (1 - pct / 100)).toFixed(2); }
    if (label) label.textContent = pct + "%";
    el.setAttribute("aria-label", pct + "% complete");
  }
  function setBar(el, pct) {
    var s = $("span", el); if (s) s.style.width = pct + "%";
    el.classList.toggle("done", pct === 100);
    if (el.hasAttribute("aria-valuenow")) el.setAttribute("aria-valuenow", pct);
  }
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  function render() {
    DATA.courses.forEach(function (c) {
      var p = coursePct(c), d = doneSet(c);
      $$('[data-course-pct="' + c.id + '"]').forEach(function (el) { el.textContent = p + "%"; });
      $$('[data-course-bar="' + c.id + '"]').forEach(function (el) { setBar(el, p); });
      $$('[data-course-sub="' + c.id + '"]').forEach(function (el) { el.textContent = p === 100 ? "Completed" : c.length + " · " + c.detail; });
      $$('[data-course-pct-cell="' + c.id + '"]').forEach(function (el) {
        setBar($(".bar", el), p); $(".prog-cell > span", el.parentNode).textContent = p + "%";
        var tr = el.closest("tr"); if (tr) tr.setAttribute("data-pct", p);
      });
      // course outline rows
      $$("[data-lesson]").forEach(function (li) {
        var id = li.getAttribute("data-lesson");
        if (id.indexOf(c.id + "-") !== 0) return;
        var st = $(".st", li);
        if (d[id] && st && !st.classList.contains("done")) { st.className = "st done"; st.innerHTML = CHECK; }
      });
      $$('[data-module^="' + c.id + '-"]').forEach(function (mod) {
        var items = $$("[data-lesson]", mod), n = items.length, k = 0;
        items.forEach(function (li) { if (d[li.getAttribute("data-lesson")]) k++; });
        var lbl = $("[data-module-label]", mod); if (lbl) lbl.textContent = k + " of " + n + " done";
        var bar = $(".mprog .bar", mod); if (bar) setBar(bar, Math.round(100 * k / n));
        mod.classList.toggle("complete", k === n);
        if (k === n) mod.classList.remove("active");
      });
    });
    // "now" marker moves to the first open lesson
    $$(".lessons .st.now").forEach(function (st) { if (!st.classList.contains("done")) st.classList.remove("now"); });
    DATA.courses.forEach(function (c) {
      var d = doneSet(c);
      var next = c.lessons.filter(function (id) { return !d[id]; })[0];
      var li = next && $('[data-lesson="' + next + '"] .st'); if (li) li.classList.add("now");
    });
    $$("[data-lesson-dot]").forEach(function (dot) {
      var id = dot.getAttribute("data-lesson-dot");
      var c = DATA.courses.filter(function (x) { return id.indexOf(x.id + "-") === 0; })[0];
      if (c && doneSet(c)[id]) { dot.removeAttribute("style"); dot.className = "st done"; dot.setAttribute("style", "width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:var(--success);color:#fff;flex:none"); dot.innerHTML = CHECK; }
    });
    var ov = overall();
    $$("[data-overall-ring]").forEach(function (el) { setRing(el, ov.pct); });
    $$("[data-overall-count]").forEach(function (el) { el.textContent = ov.done + " of " + ov.total + " lessons"; });

    // Resume card and course "Continue" point at the next real page
    var lessonDone = extraDone().indexOf(DATA.lessonId) > -1;
    var quizDone = extraDone().indexOf(DATA.quizId) > -1;
    var t = $("[data-resume-title]"), l = $("[data-resume-link]");
    if (t && l && lessonDone && !quizDone) { t.textContent = "Lesson check"; l.setAttribute("href", "quiz.html"); l.firstChild.textContent = "Start lesson check "; }
    if (t && l && quizDone) { t.textContent = "Reflection and cohort discussion"; l.setAttribute("href", "course-distinction.html"); l.firstChild.textContent = "Open module 3 "; }
    var cn = $("[data-course-next]");
    if (cn && lessonDone) cn.setAttribute("href", quizDone ? "#modules" : "quiz.html");
  }

  function markDone(id) {
    var d = extraDone();
    if (d.indexOf(id) < 0) { d.push(id); save("done", d); }
    render();
  }

  /* ---------- Lesson ---------- */
  var btn = $("[data-complete]");
  if (btn) {
    var id = btn.getAttribute("data-complete");
    var paint = function () {
      var done = extraDone().indexOf(id) > -1;
      btn.textContent = done ? "Completed" : "Mark complete";
      btn.classList.toggle("is-done", done);
      btn.setAttribute("aria-pressed", done ? "true" : "false");
    };
    btn.addEventListener("click", function () {
      var d = extraDone(), i = d.indexOf(id);
      if (i > -1) { d.splice(i, 1); save("done", d); render(); } else { markDone(id); }
      paint();
    });
    paint();
  }
  var ta = $("[data-reflection]");
  if (ta) {
    var saved = $("[data-saved]"), timer;
    ta.value = load("reflection", "");
    if (ta.value) saved.textContent = "Saved on this device.";
    ta.addEventListener("input", function () {
      clearTimeout(timer);
      saved.textContent = "Saving...";
      timer = setTimeout(function () {
        save("reflection", ta.value);
        var now = new Date();
        saved.textContent = "Saved at " + now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + ".";
      }, 400);
    });
  }

  /* ---------- Quiz ---------- */
  var qs = $$("[data-q]");
  if (qs.length) {
    var total = qs.length;
    var answers = {};
    var update = function () {
      var n = Object.keys(answers).length;
      $("[data-quiz-bar]").style.width = Math.round(100 * n / total) + "%";
      $("[data-quiz-count]").textContent = n + " of " + total + " answered";
      if (n === total) {
        var right = 0; Object.keys(answers).forEach(function (k) { if (answers[k]) right++; });
        var p = Math.round(100 * right / total);
        var box = $("[data-score]"); box.classList.add("show");
        setRing($("[data-score-ring]"), p);
        $("[data-score-title]").textContent = right + " of " + total + " correct";
        $("[data-score-text]").textContent = right >= 4 ? "Lesson check passed. Your progress is updated." : "Review the lesson and try again. You need 4 of 5 to pass.";
        save("quiz", { right: right, total: total });
        if (right >= 4) markDone(DATA.quizId);
        box.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
    qs.forEach(function (q) {
      var ans = parseInt(q.getAttribute("data-answer"), 10);
      var fb = $(".feedback", q);
      $$("input", q).forEach(function (inp) {
        inp.addEventListener("change", function () {
          if (q.hasAttribute("data-locked")) return;
          q.setAttribute("data-locked", "");
          var pick = parseInt(inp.value, 10), ok = pick === ans;
          answers[q.getAttribute("data-q")] = ok;
          $$(".opt", q).forEach(function (o, i) {
            if (i === ans) o.classList.add("right");
            if (i === pick && !ok) o.classList.add("wrong");
            $("input", o).disabled = true;
          });
          fb.textContent = (ok ? "Correct. " : "Not quite. ") + fb.getAttribute("data-why");
          fb.className = "feedback show " + (ok ? "ok" : "no");
          update();
        });
      });
    });
    var retake = $("[data-retake]");
    if (retake) retake.addEventListener("click", function () {
      answers = {};
      qs.forEach(function (q) {
        q.removeAttribute("data-locked");
        $$(".opt", q).forEach(function (o) { o.classList.remove("right", "wrong"); var i = $("input", o); i.disabled = false; i.checked = false; });
        var fb = $(".feedback", q); fb.className = "feedback"; fb.textContent = "";
      });
      $("[data-score]").classList.remove("show");
      update(); window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Discussion reply ---------- */
  var reply = $("[data-reply]");
  if (reply) {
    var list = $("[data-thread]");
    var addPost = function (text, when) {
      var li = document.createElement("li");
      li.innerHTML = '<div class="avatar sm">JR</div><div><div class="name">Jordan Reyes<span class="when"></span></div><p></p></div>';
      $(".when", li).textContent = when; $("p", li).textContent = text;
      list.insertBefore(li, list.firstChild);
    };
    load("posts", []).forEach(function (t) { addPost(t, "Earlier"); });
    reply.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var inp = $("input", reply), v = inp.value.trim(); if (!v) return;
      var posts = load("posts", []); posts.push(v); save("posts", posts);
      addPost(v, "Just now"); inp.value = "";
    });
  }

  /* ---------- Admin roster ---------- */
  var tbody = $("[data-roster]");
  if (tbody) {
    var q = $("[data-filter-q]"), fc = $("[data-filter-course]"), fs = $("[data-filter-status]");
    var rows = $$("tr", tbody);
    var pctOf = function (tr) { var s = $(".prog-cell > span", tr); return parseInt(s.textContent, 10) || 0; };
    var apply = function () {
      var term = q.value.trim().toLowerCase(), course = fc.value, status = fs.value, shown = [];
      rows.forEach(function (tr) {
        var ok = (!term || tr.getAttribute("data-search").indexOf(term) > -1) &&
          (!course || tr.getAttribute("data-course") === course) &&
          (!status || tr.getAttribute("data-status") === status);
        tr.hidden = !ok; if (ok) shown.push(tr);
      });
      $("[data-empty]").classList.toggle("show", shown.length === 0);
      $("[data-count]").textContent = "Showing " + shown.length + " of " + rows.length + " learners";
      var sum = 0, okN = 0, risk = 0;
      shown.forEach(function (tr) {
        sum += pctOf(tr);
        var st = tr.getAttribute("data-status");
        if (st === "On track" || st === "Completed") okN++; else risk++;
      });
      $('[data-stat="total"]').textContent = shown.length;
      $('[data-stat="avg"]').textContent = (shown.length ? Math.round(sum / shown.length) : 0) + "%";
      $('[data-stat="ok"]').textContent = okN;
      $('[data-stat="risk"]').textContent = risk;
    };
    [q, fc, fs].forEach(function (el) { el.addEventListener("input", apply); el.addEventListener("change", apply); });
    $("[data-clear]").addEventListener("click", function () { q.value = ""; fc.value = ""; fs.value = ""; apply(); });
    // Preset filters from the hash for demo links, e.g. admin.html#status=At%20risk
    var h = decodeURIComponent(location.hash.slice(1));
    h.split("&").forEach(function (pair) {
      var kv = pair.split("="); if (kv.length !== 2) return;
      if (kv[0] === "q") q.value = kv[1];
      if (kv[0] === "course") fc.value = kv[1];
      if (kv[0] === "status") fs.value = kv[1];
    });
    render();
    apply();
  } else {
    render();
  }
})();
