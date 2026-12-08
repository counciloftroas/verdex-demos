/* Nine31 Leadership Learning demo: progress, lesson, quiz and roster behaviour. All data stays in localStorage. */
(function () {
  var KEY = "n31-demo";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();
  state.done = state.done || {};

  var P = window.N31_PROGRESS || {};
  var CHECK = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  function doneCount(id) {
    var c = P[id]; if (!c) return 0;
    return c.base + c.dyn.filter(function (l) { return state.done[l]; }).length;
  }
  function pct(id) { var c = P[id]; return c ? Math.round(100 * doneCount(id) / c.total) : 0; }
  function setRing(el, p) {
    if (!el) return;
    var v = el.querySelector(".val"), circ = parseFloat(v.getAttribute("data-circ"));
    v.style.strokeDashoffset = (circ * (1 - p / 100)).toFixed(2);
    el.querySelector(".ring-label").textContent = p + "%";
    el.setAttribute("aria-label", p + "% complete");
  }
  function setBar(el, p) { el.querySelector("i").style.width = p + "%"; el.setAttribute("aria-valuenow", p); }

  function render() {
    Object.keys(P).forEach(function (id) {
      var p = pct(id);
      document.querySelectorAll('[data-bar="' + id + '"]').forEach(function (b) { setBar(b, p); });
      document.querySelectorAll('[data-pct="' + id + '"]').forEach(function (e) { e.textContent = p + "%"; });
      document.querySelectorAll('[data-done="' + id + '"]').forEach(function (e) { e.textContent = doneCount(id); });
      setRing(document.querySelector('[data-ring="' + id + '"]'), p);
    });
    var all = 0, tot = 0;
    Object.keys(P).forEach(function (id) { all += doneCount(id); tot += P[id].total; });
    setRing(document.querySelector('[data-ring="all"]'), Math.round(100 * all / tot));
    document.querySelectorAll("[data-alldone]").forEach(function (e) { e.textContent = all; });

    // lesson rows + module progress for the live session (calling, module 2)
    var dyn = (P.calling && P.calling.dyn) || [];
    var firstOpen = dyn.filter(function (l) { return !state.done[l]; })[0];
    document.querySelectorAll("[data-lesson]").forEach(function (r) {
      var id = r.getAttribute("data-lesson");
      r.classList.toggle("done", !!state.done[id]);
      r.classList.toggle("current", !state.done[id] && id === firstOpen);
    });
    document.querySelectorAll("[data-mini]").forEach(function (r) {
      var id = r.getAttribute("data-mini");
      r.classList.toggle("done", !!state.done[id]);
      r.classList.toggle("current", !state.done[id] && id === firstOpen);
    });
    var m = dyn.filter(function (l) { return state.done[l]; }).length;
    document.querySelectorAll('[data-modbar="calling-2"]').forEach(function (b) { setBar(b, Math.round(100 * m / dyn.length)); });
    document.querySelectorAll('[data-modtxt="calling-2"]').forEach(function (e) { e.textContent = m + " of " + dyn.length + " complete"; });
    document.querySelectorAll('[data-module="calling-2"]').forEach(function (e) {
      e.classList.toggle("done", m === dyn.length); e.classList.toggle("active", m < dyn.length);
    });
    // Resume button follows the learner: lesson first, then the session check
    document.querySelectorAll("[data-resume]").forEach(function (a) {
      if (state.done["calling-2-1"] && !state.done["calling-2-2"]) { a.href = "quiz.html"; a.firstChild.textContent = "Take the session check "; }
      else if (state.done["calling-2-1"] && state.done["calling-2-2"]) { a.href = "course-calling.html"; a.firstChild.textContent = "Open course "; }
    });
    var rc = document.querySelector("[data-reflections]");
    if (rc) rc.textContent = 4 + (state.reflection && state.reflection.trim() ? 1 : 0);
  }

  // Mobile menu
  var btn = document.getElementById("menuBtn");
  if (btn) btn.addEventListener("click", function () {
    var open = document.body.classList.toggle("nav-open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    btn.querySelector("svg").innerHTML = open ? '<path d="M18 6 6 18M6 6l12 12"/>' : '<path d="M4 6h16M4 12h16M4 18h16"/>';
  });

  function initLesson() {
    var ta = document.getElementById("reflection"), st = document.getElementById("saveState");
    var sb = document.getElementById("saveBtn"), cb = document.getElementById("completeBtn");
    ta.value = state.reflection || "";
    var t;
    function persist(msg) {
      var d = new Date(), when = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      state.reflection = ta.value;
      state.reflectionAt = d.toLocaleDateString([], { month: "short", day: "numeric" }) + " at " + when;
      save(state); render();
      st.textContent = msg + " " + when;
    }
    if (state.reflectionAt && ta.value) st.textContent = "Saved " + state.reflectionAt;
    ta.addEventListener("input", function () {
      st.textContent = "Saving…"; clearTimeout(t);
      t = setTimeout(function () { persist("Saved at"); }, 600);
    });
    sb.addEventListener("click", function () { persist("Saved at"); });
    function paint() {
      var d = !!state.done["calling-2-1"];
      cb.classList.toggle("is-done", d);
      cb.querySelector("span").textContent = d ? "Completed · undo" : "Mark lesson complete";
    }
    cb.addEventListener("click", function () {
      state.done["calling-2-1"] = !state.done["calling-2-1"]; save(state); paint(); render();
    });
    paint();
  }

  function initQuiz() {
    var qs = [].slice.call(document.querySelectorAll(".q")), answered = 0, right = 0;
    var bar = document.getElementById("quizBar"), ac = document.getElementById("answered");
    var score = document.getElementById("score");
    qs.forEach(function (q) {
      var a = +q.getAttribute("data-a"), fb = q.querySelector(".fb");
      q.querySelectorAll(".opt").forEach(function (o) {
        o.addEventListener("click", function () {
          var i = +o.getAttribute("data-i"), ok = i === a;
          q.querySelectorAll(".opt").forEach(function (x) {
            x.disabled = true;
            if (+x.getAttribute("data-i") === a) x.classList.add("right");
          });
          if (!ok) o.classList.add("wrong");
          fb.querySelector("b").textContent = ok ? "Correct." : "Not quite.";
          fb.classList.add("show");
          answered++; if (ok) right++;
          ac.textContent = answered; setBar(bar, Math.round(100 * answered / qs.length));
          if (answered === qs.length) finish();
        });
      });
    });
    function finish() {
      var p = Math.round(100 * right / qs.length), pass = right >= 4;
      document.getElementById("scoreTitle").textContent = "You scored " + right + " of " + qs.length;
      document.getElementById("scoreMsg").textContent = pass
        ? "Session check complete. Your course progress has been updated."
        : "Review the lesson and try again. You need 4 of 5 to complete this step.";
      setRing(document.getElementById("scoreRing"), p);
      score.classList.add("show");
      state.quizBest = Math.max(state.quizBest || 0, right);
      if (pass) state.done["calling-2-2"] = true;
      save(state); render();
      score.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    document.getElementById("retake").addEventListener("click", function () {
      answered = 0; right = 0; ac.textContent = 0; setBar(bar, 0); score.classList.remove("show");
      qs.forEach(function (q) {
        q.querySelector(".fb").classList.remove("show");
        q.querySelectorAll(".opt").forEach(function (x) { x.disabled = false; x.classList.remove("right", "wrong"); });
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function initAdmin() {
    var q = document.getElementById("q"), fc = document.getElementById("fc"), fs = document.getElementById("fs");
    var rows = [].slice.call(document.querySelectorAll("#roster tr"));
    var empty = document.getElementById("empty"), line = document.getElementById("countLine");
    function apply() {
      var term = q.value.trim().toLowerCase(), c = fc.value, s = fs.value, n = 0;
      rows.forEach(function (r) {
        var show = (!term || r.getAttribute("data-search").indexOf(term) > -1) &&
          (!c || r.getAttribute("data-cohort") === c) && (!s || r.getAttribute("data-status") === s);
        r.style.display = show ? "" : "none"; if (show) n++;
      });
      empty.classList.toggle("show", n === 0);
      line.textContent = "Showing " + n + " of " + rows.length + " learners";
    }
    [q, fc, fs].forEach(function (el) { el.addEventListener("input", apply); el.addEventListener("change", apply); });
    var ib = document.getElementById("inviteBtn"), inote = document.getElementById("inviteNote");
    if (ib) ib.addEventListener("click", function () { inote.textContent = "Invitations are turned off in this demo."; });
    document.getElementById("clear").addEventListener("click", function (e) { e.preventDefault(); q.value = ""; fc.value = ""; fs.value = ""; apply(); });
  }

  window.N31 = { initLesson: initLesson, initQuiz: initQuiz, initAdmin: initAdmin, render: render };
  render();
})();
