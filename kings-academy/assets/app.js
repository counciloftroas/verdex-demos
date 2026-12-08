/* The King's Academy Learning demo. State lives in localStorage only. */
(function () {
  var KEY = "tka-verdex-demo";
  var LESSON_MODULE = "5";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var state = load();
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  function bonus(el) {
    if (!state.lessonDone) return 0;
    var c = el.getAttribute("data-course");
    var m = el.getAttribute("data-module");
    if (c !== "worldview" && c !== "all") return 0;
    if (m && m !== LESSON_MODULE) return 0;
    return 1;
  }

  function renderProgress() {
    $$("[data-k]").forEach(function (el) {
      var base = +el.getAttribute("data-base"), tot = +el.getAttribute("data-total");
      if (!tot) return;
      var done = base + bonus(el);
      var p = Math.round((100 * done) / tot);
      var k = el.getAttribute("data-k");
      if (k === "pct") el.textContent = el.textContent.replace(/\d+%/, p + "%");
      else if (k === "count" || k === "mcount") el.textContent = el.textContent.replace(/^\d+/, done);
      else if (k === "doneall") el.textContent = done;
      else if (k === "bar") { el.style.width = p + "%"; el.parentNode.setAttribute("aria-valuenow", p); }
      else if (k === "ring") {
        var c = +el.getAttribute("data-c");
        el.style.strokeDashoffset = (c * (1 - p / 100)).toFixed(2);
        var wrap = el.closest(".ring");
        if (wrap) wrap.setAttribute("aria-label", p + "% complete");
        var lab = wrap && wrap.querySelector(".label");
        if (lab && !lab.hasAttribute("data-k")) lab.textContent = p + "%";
      }
    });
    var done = !!state.lessonDone;
    $$('[data-row="lesson"]').forEach(function (li) {
      li.classList.toggle("done", done); li.classList.toggle("now", !done);
      var st = li.querySelector(".st"); if (st) st.innerHTML = done ? CHECK : "";
    });
    $$('[data-row="next"]').forEach(function (li) { li.classList.toggle("now", done); });
    $$("[data-continue]").forEach(function (a) {
      var label = done ? "Review lesson" : "Resume lesson";
      a.firstChild.nodeValue = label + " ";
    });
    var btn = $("[data-complete]");
    if (btn) {
      btn.querySelector("span").textContent = done ? "Lesson complete" : "Mark lesson complete";
      btn.classList.toggle("btn-primary", !done); btn.classList.toggle("btn-navy", done);
      btn.setAttribute("aria-pressed", done ? "true" : "false");
      btn.title = done ? "Click to mark as not complete" : "";
    }
    $$("[data-quiz-best]").forEach(function (el) {
      if (state.quizBest != null) el.textContent = "Best score " + state.quizBest + " of 5";
    });
    $$('[data-row="quiz"]').forEach(function (li) {
      var passed = state.quizBest != null && state.quizBest >= 4;
      li.classList.toggle("done", passed);
      var st = li.querySelector(".st"); if (st) st.innerHTML = passed ? CHECK : "";
    });
  }

  // Mark complete
  var completeBtn = $("[data-complete]");
  if (completeBtn) completeBtn.addEventListener("click", function () {
    state.lessonDone = !state.lessonDone; save(state); renderProgress();
  });

  // Reflection autosave
  var ta = $("[data-reflection]"), saved = $("[data-saved]"), timer;
  if (ta) {
    ta.value = state.reflection || "";
    if (state.reflection) saved.textContent = "Saved on this device.";
    ta.addEventListener("input", function () {
      clearTimeout(timer);
      saved.textContent = "Saving…";
      timer = setTimeout(function () { state.reflection = ta.value; save(state); saved.textContent = "Saved on this device."; }, 400);
    });
  }

  // Discussion reply
  var reply = $("[data-reply]"), posts = $("#posts");
  function addPost(text, prepend) {
    var d = document.createElement("div");
    d.className = "post";
    d.innerHTML = '<div class="avatar">AT</div><div><p class="who">Ava Thompson <span>· just now</span></p><p></p></div>';
    d.querySelectorAll("p")[1].textContent = text;
    posts.insertBefore(d, posts.firstChild);
  }
  if (reply && posts) {
    (state.posts || []).forEach(function (t) { addPost(t); });
    reply.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = reply.querySelector("input"), t = input.value.trim();
      if (!t) { input.focus(); return; }
      state.posts = (state.posts || []).concat([t]); save(state);
      addPost(t); input.value = "";
    });
  }

  // Catalog filter
  var chips = $$("[data-filter]");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
      $$("[data-program]").forEach(function (card) {
        card.style.display = f === "All" || card.getAttribute("data-program") === f ? "" : "none";
      });
    });
  });

  // Quiz
  var qs = $$("[data-q]");
  if (qs.length) {
    var answered = 0, right = 0;
    var progressText = $("[data-progress-text]");
    function ringSvg(p) {
      var size = 96, sw = 9, r = (size - sw) / 2, c = 2 * Math.PI * r;
      return '<div class="ring" style="width:96px;height:96px"><svg width="96" height="96"><circle class="track" cx="48" cy="48" r="' + r + '" stroke-width="9"/><circle class="arc" cx="48" cy="48" r="' + r + '" stroke-width="9" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + (c * (1 - p / 100)).toFixed(2) + '"/></svg><span class="label">' + p + '%</span></div>';
    }
    function finish() {
      var box = $("[data-score]");
      var p = Math.round((right / qs.length) * 100);
      $("[data-score-ring]").innerHTML = ringSvg(p);
      $("[data-score-title]").textContent = right + " of " + qs.length + " correct";
      $("[data-score-text]").textContent = right >= 4
        ? "Well done. Your best score is saved to the course outline."
        : "Review the lesson and try again. Your best score is the one that counts.";
      box.classList.add("show");
      state.quizBest = Math.max(state.quizBest || 0, right); save(state);
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    qs.forEach(function (q) {
      var a = +q.getAttribute("data-a");
      var fb = q.querySelector(".feedback");
      q.querySelectorAll(".opt").forEach(function (opt) {
        opt.addEventListener("click", function () {
          var i = +opt.getAttribute("data-i");
          q.querySelectorAll(".opt").forEach(function (o) { o.disabled = true; });
          q.querySelectorAll(".opt")[a].classList.add("right");
          var ok = i === a;
          if (!ok) opt.classList.add("wrong");
          fb.innerHTML = "<b>" + (ok ? "Correct." : "Not quite.") + "</b> ";
          fb.appendChild(document.createTextNode(fb.getAttribute("data-why")));
          fb.classList.add("show");
          answered++; if (ok) right++;
          progressText.textContent = answered + " of " + qs.length + " answered";
          if (answered === qs.length) finish();
        });
      });
    });
    var retake = $("[data-retake]");
    retake.addEventListener("click", function () {
      answered = 0; right = 0;
      qs.forEach(function (q) {
        q.querySelectorAll(".opt").forEach(function (o) { o.disabled = false; o.classList.remove("right", "wrong"); });
        var fb = q.querySelector(".feedback"); fb.classList.remove("show"); fb.textContent = "";
      });
      $("[data-score]").classList.remove("show");
      progressText.textContent = "0 of " + qs.length + " answered";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Admin filters
  var search = $("[data-search]"), cohort = $("[data-cohort]"), status = $("[data-status]");
  if (search) {
    var rows = $$("[data-rows] tr"), label = $("[data-count-label]"), empty = $("[data-empty]");
    function apply() {
      var q = search.value.trim().toLowerCase(), c = cohort.value, s = status.value, shown = 0;
      rows.forEach(function (r) {
        var ok = (!q || r.getAttribute("data-name").indexOf(q) > -1 || r.getAttribute("data-course").indexOf(q) > -1) &&
          (!c || r.getAttribute("data-cohort") === c) && (!s || r.getAttribute("data-status") === s);
        r.style.display = ok ? "" : "none"; if (ok) shown++;
      });
      label.textContent = shown + " of " + rows.length + " learners";
      empty.style.display = shown ? "none" : "block";
    }
    [search, cohort, status].forEach(function (el) { el.addEventListener("input", apply); el.addEventListener("change", apply); });
    var csv = $("[data-csv]");
    if (csv) csv.addEventListener("click", function () {
      var lines = [["Learner", "Cohort", "Course", "Progress", "Last active", "Status"]];
      rows.forEach(function (r) {
        if (r.style.display === "none") return;
        lines.push($$("td", r).map(function (td) { return td.textContent.replace(/\s+/g, " ").trim(); }));
      });
      var text = lines.map(function (l) { return l.map(function (v) { return '"' + v.replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
      a.download = "tka-roster-sample.csv"; document.body.appendChild(a); a.click(); a.remove();
    });
  }

  renderProgress();
})();
