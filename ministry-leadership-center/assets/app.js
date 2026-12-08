/* Ministry Leadership Center Learning - demo behaviour (progress, reflection, quiz, roster filters).
   All state is local to this browser (localStorage). */
(function () {
  var KEY = "mlc-demo-v1";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();
  state.complete = state.complete || [];
  state.reflections = state.reflections || {};

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function toast(msg) {
    var t = $(".toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  function doneSet() {
    var set = {};
    (window.MLC ? MLC.courses : []).forEach(function (c) { c.baseline.forEach(function (id) { set[id] = 1; }); });
    state.complete.forEach(function (id) { set[id] = 1; });
    return set;
  }

  function setRing(el, pct) {
    var arc = el.querySelector(".arc"); if (!arc) return;
    var len = parseFloat(arc.getAttribute("stroke-dasharray"));
    arc.setAttribute("stroke-dashoffset", (len * (1 - pct / 100)).toFixed(2));
    var l = el.querySelector(".label"); if (l) l.textContent = pct + "%";
    el.setAttribute("aria-label", "Progress " + pct + "%");
  }
  function setAll(sel, fn) { $$(sel).forEach(fn); }

  function render() {
    if (!window.MLC) return;
    var done = doneSet(), totalAll = 0, doneAll = 0;
    MLC.courses.forEach(function (c) {
      var total = 0, d = 0, currentFound = false;
      c.modules.forEach(function (lessons, mi) {
        var md = 0;
        lessons.forEach(function (id) {
          total++; var isDone = !!done[id]; if (isDone) { d++; md++; }
          setAll('[data-lesson="' + id + '"]', function (li) {
            li.classList.toggle("is-complete", isDone);
            li.classList.toggle("is-current", !isDone && !currentFound);
          });
          if (!isDone && !currentFound) currentFound = true;
        });
        var key = c.id + ":" + mi, mp = Math.round(md * 100 / lessons.length);
        setAll('[data-mbar="' + key + '"]', function (b) { b.style.width = mp + "%"; });
        setAll('[data-mtext="' + key + '"]', function (t) { t.textContent = md + " of " + lessons.length; });
        setAll('[data-module="' + key + '"]', function (m) {
          m.classList.toggle("is-done", md === lessons.length);
          m.classList.toggle("is-active", md > 0 && md < lessons.length || (md === 0 && mi > 0 && c.modules[mi - 1].every(function (id) { return done[id]; })));
        });
      });
      var pct = Math.round(d * 100 / total);
      totalAll += total; doneAll += d;
      setAll('[data-pct="course:' + c.id + '"]', function (e) { e.textContent = pct + "%"; });
      setAll('[data-bar="course:' + c.id + '"]', function (e) { e.style.width = pct + "%"; });
      setAll('[data-count="course:' + c.id + '"]', function (e) { e.textContent = d; });
      setAll('[data-ring="course:' + c.id + '"]', function (e) { setRing(e, pct); });
    });
    var all = Math.round(doneAll * 100 / totalAll);
    setAll('[data-pct="overall"]', function (e) { e.textContent = all + "%"; });
    setAll('[data-count="overall"]', function (e) { e.textContent = doneAll; });
    setAll('[data-ring="overall"]', function (e) { setRing(e, all); });
    var refl = 2 + Object.keys(state.reflections).filter(function (k) { return state.reflections[k] && state.reflections[k].trim(); }).length;
    setAll("[data-reflections]", function (e) { e.textContent = refl; });
    $$("[data-complete]").forEach(function (b) {
      var isDone = !!done[b.getAttribute("data-complete")];
      b.classList.toggle("is-done", isDone);
      b.textContent = isDone ? "Completed" : "Mark complete";
      b.setAttribute("aria-pressed", isDone ? "true" : "false");
    });
  }

  // mark complete (toggle)
  $$("[data-complete]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-complete"), i = state.complete.indexOf(id);
      if (i === -1) { state.complete.push(id); toast("Lesson marked complete. Progress updated."); }
      else { state.complete.splice(i, 1); toast("Lesson marked incomplete."); }
      save(state); render();
    });
  });

  // reflection autosave
  $$("[data-reflection]").forEach(function (ta) {
    var id = ta.getAttribute("data-reflection"), out = $("[data-saved]");
    ta.value = state.reflections[id] || "";
    if (ta.value && out) out.textContent = "Saved on this device.";
    var t;
    ta.addEventListener("input", function () {
      clearTimeout(t); if (out) out.textContent = "Saving…";
      t = setTimeout(function () {
        state.reflections[id] = ta.value; save(state);
        var d = new Date();
        if (out) out.textContent = "Saved on this device at " + d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + ".";
        render();
      }, 400);
    });
  });

  // greeting
  setAll("[data-greet]", function (e) {
    var h = new Date().getHours();
    e.textContent = (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + ", Jordan";
  });

  // discussion reply (local only)
  setAll("[data-reply]", function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var input = f.querySelector("input"), v = (input.value || "").trim(); if (!v) return;
      var p = document.createElement("div"); p.className = "post";
      p.innerHTML = '<div class="avatar c">JE</div><div><div class="who"><b>Jordan Ellis</b> · Just now</div><p></p></div>';
      p.querySelector("p").textContent = v;
      f.parentNode.insertBefore(p, f); input.value = ""; toast("Posted to your cohort.");
    });
  });

  // quiz
  var qs = $$("[data-q]");
  if (qs.length) {
    var answered = 0, correct = 0;
    function updateTop() {
      var b = $("[data-quizbar]"); if (b) b.style.width = Math.round(answered * 100 / qs.length) + "%";
      var c = $("[data-quizcount]"); if (c) c.textContent = answered + " of " + qs.length + " answered";
      if (answered === qs.length) {
        var pct = Math.round(correct * 100 / qs.length), s = $("[data-score]");
        s.classList.add("show"); setRing($('[data-ring="quiz"]'), pct);
        $("[data-scoretitle]").textContent = correct + " of " + qs.length + " correct";
        $("[data-scoretext]").textContent = pct >= 80 ? "Well done. This lesson check is recorded as complete." : "Review the lesson and try again. You need 4 of 5 to complete the check.";
        if (pct >= 80) {
          var id = "beyond-the-numbers-2-3";
          if (state.complete.indexOf(id) === -1) { state.complete.push(id); save(state); render(); }
        }
        s.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    qs.forEach(function (q) {
      var ans = +q.getAttribute("data-answer"), fb = q.querySelector(".fb");
      $$(".opt", q).forEach(function (o) {
        o.addEventListener("click", function () {
          var i = +o.getAttribute("data-i"), ok = i === ans;
          $$(".opt", q).forEach(function (x) { x.disabled = true; });
          o.classList.add(ok ? "correct" : "wrong");
          if (!ok) $$(".opt", q)[ans].classList.add("correct");
          fb.innerHTML = "<b>" + (ok ? "Correct." : "Not quite.") + "</b> ";
          fb.appendChild(document.createTextNode(fb.getAttribute("data-why")));
          fb.classList.add("show");
          answered++; if (ok) correct++; updateTop();
        });
      });
    });
    var retry = $("[data-retry]");
    if (retry) retry.addEventListener("click", function () {
      answered = 0; correct = 0;
      qs.forEach(function (q) { $$(".opt", q).forEach(function (x) { x.disabled = false; x.classList.remove("correct", "wrong"); }); q.querySelector(".fb").classList.remove("show"); });
      $("[data-score]").classList.remove("show"); updateTop(); window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // roster filters
  var roster = $("[data-roster]");
  if (roster) {
    var qi = $("[data-filter-q]"), fc = $("[data-filter-cohort]"), fs = $("[data-filter-status]");
    function apply() {
      var q = (qi.value || "").toLowerCase().replace(/[\u2018\u2019]/g, "'").trim(), c = fc.value, s = fs.value, n = 0;
      $$("tr", roster).forEach(function (tr) {
        var show = (!q || tr.getAttribute("data-search").replace(/[\u2018\u2019]/g, "'").indexOf(q) > -1) && (!c || tr.getAttribute("data-cohort") === c) && (!s || tr.getAttribute("data-status") === s);
        tr.style.display = show ? "" : "none"; if (show) n++;
      });
      $("[data-rowcount]").textContent = n + (n === 1 ? " learner" : " learners");
      $("[data-empty]").style.display = n ? "none" : "block";
    }
    [qi, fc, fs].forEach(function (el) { el.addEventListener("input", apply); el.addEventListener("change", apply); });
    $("[data-clear]").addEventListener("click", function () { qi.value = ""; fc.value = ""; fs.value = ""; apply(); });
  }

  render();
  requestAnimationFrame(function () { document.documentElement.classList.add("ready"); });
})();
