/* Church Answers Learning demo: progress lives in localStorage (sample data). */
(function () {
  var D = window.CA_DATA || { courses: [], seed: [] };
  var KEY = "ca-demo-done-v1";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) return new Set(v); } catch (e) {}
    return new Set(D.seed);
  }
  function save(set) { try { localStorage.setItem(KEY, JSON.stringify(Array.from(set))); } catch (e) {} }
  var done = load();

  function ids(course) {
    var out = [];
    course.modules.forEach(function (m, mi) {
      for (var li = 0; li < m.n; li++) out.push(course.id + ":" + mi + ":" + li);
      if (m.quiz) out.push(course.id + ":quiz:" + mi);
    });
    return out;
  }
  function modIds(course, mi) {
    var m = course.modules[mi], out = [];
    for (var li = 0; li < m.n; li++) out.push(course.id + ":" + mi + ":" + li);
    if (m.quiz) out.push(course.id + ":quiz:" + mi);
    return out;
  }
  function count(list) { return list.filter(function (i) { return done.has(i); }).length; }
  function pct(a, b) { return b ? Math.round((100 * a) / b) : 0; }

  function setBar(el, p) {
    if (!el) return;
    var i = el.querySelector("i"); if (i) i.style.width = p + "%";
    el.setAttribute("aria-valuenow", p);
    el.classList.toggle("done", p >= 100);
  }
  function setRing(el, p) {
    if (!el) return;
    var arc = el.querySelector(".arc"), c = parseFloat(arc.getAttribute("data-c"));
    arc.setAttribute("stroke-dashoffset", (c * (1 - p / 100)).toFixed(2));
    el.querySelector("b").textContent = p + "%";
    el.setAttribute("aria-label", p + "% complete");
  }

  function render() {
    var allD = 0, allT = 0;
    D.courses.forEach(function (c) {
      var list = ids(c), d = count(list), t = list.length, p = pct(d, t);
      allD += d; allT += t;
      $$('[data-course-bar="' + c.id + '"]').forEach(function (el) { setBar(el, p); });
      $$('[data-course-pct="' + c.id + '"]').forEach(function (el) { el.textContent = p + "%"; });
      $$('[data-course-count="' + c.id + '"]').forEach(function (el) {
        var txt = el.textContent.trim();
        el.textContent = /^\d+ of \d+/.test(txt) ? txt.replace(/^\d+ of \d+/, d + " of " + t) : d + " of " + t + " lessons";
      });
      $$('[data-ring="' + c.id + '"]').forEach(function (el) { setRing(el, p); });
      c.modules.forEach(function (m, mi) {
        var box = $('[data-module="' + c.id + ":" + mi + '"]'); if (!box) return;
        var ml = modIds(c, mi), md = count(ml), mp = pct(md, ml.length);
        setBar($("[data-mod-bar]", box), mp);
        var lab = $("[data-mod-label]", box); if (lab) lab.textContent = md + " of " + ml.length + " done";
        box.classList.toggle("complete", mp === 100);
      });
    });
    $$('[data-ring="overall"]').forEach(function (el) { setRing(el, pct(allD, allT)); });
    $$("[data-overall-pct]").forEach(function (el) { el.textContent = pct(allD, allT) + "%"; });
    $$("[data-lessons-done]").forEach(function (el) { el.textContent = done.size; });
    $$("[data-lesson]").forEach(function (li) {
      var id = li.getAttribute("data-lesson"), isDone = done.has(id);
      li.classList.toggle("done", isDone);
      if (isDone) li.classList.remove("current");
      else if (id === D.current) li.classList.add("current");
      var st = li.querySelector(".st");
      if (st && li.classList.contains("lesson")) st.innerHTML = isDone ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' : "";
    });
    // once Session 3 is done, the quiz becomes the "current" step
    if (done.has(D.current) && !done.has(D.quizId)) {
      $$('[data-lesson="' + D.quizId + '"]').forEach(function (li) { li.classList.add("current"); });
      var t = $("[data-resume-title]"), l = $("[data-resume-link]");
      if (t) t.textContent = "Check your understanding: Recognizing Risk quiz";
      if (l) l.setAttribute("href", "quiz.html");
    }
  }

  /* mobile menu */
  var rail = $("#rail"), mb = $(".menu-btn");
  if (mb) mb.addEventListener("click", function () {
    var open = rail.classList.toggle("open");
    mb.setAttribute("aria-expanded", open ? "true" : "false");
    mb.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  /* lesson page */
  var ta = $("#reflection"), saved = $("#saved"), RK = "ca-demo-reflection-v1";
  if (ta) {
    try { ta.value = localStorage.getItem(RK) || ""; } catch (e) {}
    if (ta.value) saved.textContent = "Saved on this device.";
    var tmr;
    ta.addEventListener("input", function () {
      clearTimeout(tmr);
      saved.textContent = "Saving…";
      tmr = setTimeout(function () {
        try { localStorage.setItem(RK, ta.value); } catch (e) {}
        saved.textContent = ta.value ? "Saved on this device." : "";
      }, 350);
    });
  }
  var cb = $("#complete");
  function paintComplete() {
    if (!cb) return;
    var isDone = done.has(D.current);
    cb.classList.toggle("done", isDone);
    cb.querySelector("span").textContent = isDone ? "Completed · undo" : "Mark lesson complete";
  }
  if (cb) {
    paintComplete();
    cb.addEventListener("click", function () {
      if (done.has(D.current)) done.delete(D.current); else done.add(D.current);
      save(done); render(); paintComplete();
    });
  }

  /* quiz: answers are saved so the result survives a reload */
  var qs = $$(".q[data-q]"), QK = "ca-demo-quiz-v1";
  if (qs.length) {
    var answered = 0, right = 0, picks = {};
    var qcount = $("#qcount"), qbar = $("#qbar"), score = $("#score");
    var answer = function (q, pick, restoring) {
      if (q.classList.contains("answered")) return;
      var want = parseInt(q.getAttribute("data-right"), 10), ok = pick === want;
      q.classList.add("answered");
      $$("input", q).forEach(function (inp) {
        inp.disabled = true;
        var v = parseInt(inp.value, 10);
        if (v === pick) inp.checked = true;
        if (v === want) inp.closest(".opt").classList.add("right");
        else if (v === pick) inp.closest(".opt").classList.add("wrong");
      });
      var fb = $(".feedback", q);
      fb.textContent = (ok ? "Correct. " : "Not quite. ") + fb.getAttribute("data-why");
      fb.className = "feedback show " + (ok ? "ok" : "no");
      answered++; if (ok) right++;
      picks[q.getAttribute("data-q")] = pick;
      try { localStorage.setItem(QK, JSON.stringify(picks)); } catch (e) {}
      qcount.textContent = answered + " of " + qs.length + " answered";
      setBar(qbar, pct(answered, qs.length));
      if (answered === qs.length) {
        var p = pct(right, qs.length), pass = right >= 4;
        setRing($("#qring"), p);
        $("#score-title").textContent = "You scored " + right + " of " + qs.length;
        $("#score-text").textContent = pass ? "Recognizing Risk is complete. Your progress has been updated." : "Score 4 or more to complete the module. Review the lesson and try again.";
        if (pass) { done.add(D.quizId); done.add(D.current); save(done); render(); }
        score.classList.add("show");
        if (!restoring) score.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
    qs.forEach(function (q) {
      q.addEventListener("change", function (ev) { answer(q, parseInt(ev.target.value, 10), false); });
    });
    try {
      var prev = JSON.parse(localStorage.getItem(QK) || "{}");
      qs.forEach(function (q) { var k = q.getAttribute("data-q"); if (prev[k] !== undefined) answer(q, prev[k], true); });
    } catch (e) {}
    $("#retake").addEventListener("click", function () {
      answered = 0; right = 0; picks = {};
      try { localStorage.removeItem(QK); } catch (e) {}
      qs.forEach(function (q) {
        q.classList.remove("answered");
        $$("input", q).forEach(function (inp) { inp.disabled = false; inp.checked = false; inp.closest(".opt").classList.remove("right", "wrong"); });
        $(".feedback", q).className = "feedback";
      });
      qcount.textContent = "0 of " + qs.length + " answered"; setBar(qbar, 0);
      score.classList.remove("show");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* admin filters */
  var q = $("#q");
  if (q) {
    var fc = $("#fcourse"), fs = $("#fstatus"), rows = $$("#rows tr");
    var filter = function () {
      var s = q.value.trim().toLowerCase(), n = 0;
      rows.forEach(function (r) {
        var show = (!s || r.getAttribute("data-name").indexOf(s) > -1) &&
          (!fc.value || r.getAttribute("data-course") === fc.value) &&
          (!fs.value || r.getAttribute("data-status") === fs.value);
        r.style.display = show ? "" : "none"; if (show) n++;
      });
      $("#count").textContent = n + (n === 1 ? " learner" : " learners");
      $("#empty").classList.toggle("show", n === 0);
    };
    [q, fc, fs].forEach(function (el) { el.addEventListener("input", filter); el.addEventListener("change", filter); });
    var ex = $("[data-export]");
    if (ex) ex.addEventListener("click", function (ev) {
      ev.preventDefault();
      var head = "Name,Role,Course,Cohort,Progress,Last active,Status\n";
      var body = D.learners.map(function (l) {
        var title = (D.courses.filter(function (c) { return c.id === l.course; })[0] || {}).title;
        return [l.name, l.role, title, l.cohort, l.progress + "%", l.last, l.status].map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(",");
      }).join("\n");
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([head + body], { type: "text/csv" }));
      a.download = "church-answers-learners-sample.csv";
      document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* admin reminders (demo only, nothing is sent) */
  $$("[data-nudge]").forEach(function (btn) {
    btn.addEventListener("click", function () { btn.textContent = "Reminder queued"; btn.classList.add("sent"); btn.disabled = true; });
  });

  /* discussion reply (local only) */
  var rf = $("[data-reply]");
  if (rf) rf.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var inp = $("input", rf), v = inp.value.trim(); if (!v) return;
    var div = document.createElement("div");
    div.className = "post";
    div.innerHTML = '<div class="avatar a2">MO</div><div><div class="who"><b>Megan Ortiz</b> · Just now</div><p></p></div>';
    div.querySelector("p").textContent = v;
    rf.parentNode.insertBefore(div, rf);
    inp.value = "";
  });

  render();
})();
