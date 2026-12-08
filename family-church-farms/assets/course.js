/* Renders a course outline page from FC.courses (course-<id>.html). */
FC.page = function () {
  var id = document.body.getAttribute("data-course");
  var c = FC.course(id);
  if (!c) return;
  if (id !== "residency") {
    var a = document.querySelector('.nav a[href="course-residency.html"]');
    if (a) { a.classList.remove("active"); a.removeAttribute("aria-current"); }
    var cat = document.querySelector('.nav a[href="catalog.html"]');
    if (cat) { cat.classList.add("active"); cat.setAttribute("aria-current", "page"); }
  }
  var s = FC.courseStats(c), nx = FC.next(c);
  document.getElementById("crumb").textContent = c.short;
  var chev = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  var startHref = nx && nx.lesson[2] ? nx.lesson[2] : (id === "residency" ? "lesson.html" : "#m" + (nx ? nx.mi + 1 : 1));
  var startLabel = s.pct === 100 ? "Review course" : s.done ? "Continue" : "Start course";

  var mods = c.modules.map(function (m, mi) {
    var ms = FC.moduleStats(c, mi);
    var state = ms.pct === 100 ? "complete" : (nx && nx.mi === mi ? "current" : "");
    var lessons = m.lessons.map(function (l, li) {
      var k = c.id + ":" + mi + ":" + li, d = FC.isDone(k);
      var title = l[2] ? '<a class="t" href="' + l[2] + '">' + FC.esc(l[0]) + "</a>" : '<span class="t">' + FC.esc(l[0]) + "</span>";
      return '<li class="' + (d ? "done" : "") + '"><span class="ic">' + (d ? FC.check : "") + "</span>" + title + '<span class="kind">' + l[1] + "</span></li>";
    }).join("");
    return '<details class="card module ' + state + '" id="m' + (mi + 1) + '"' + (state === "current" ? " open" : "") + ">" +
      '<summary><span class="num">' + (ms.pct === 100 ? FC.check.replace("<svg", '<svg style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2.5"') : mi + 1) + "</span>" +
      "<div><h3>" + FC.esc(m.t) + '</h3><div class="sub">Module ' + (mi + 1) + " · " + m.lessons.length + " lessons</div></div>" +
      '<div class="prog"><span>' + ms.done + " of " + ms.total + "</span>" + FC.bar(ms.pct, "Module " + (mi + 1) + " progress") + "</div>" + chev + "</summary>" +
      '<ul class="lessons">' + lessons + "</ul></details>";
  }).join("");

  document.getElementById("course").innerHTML =
    '<section class="card course-hero">' +
    '<div class="body"><h1>' + FC.esc(c.title) + '</h1><span class="audience">' + c.audience + '</span><p class="muted">' + c.desc + "</p>" +
    '<div class="facts"><div><b>' + c.modules.length + "</b>modules</div><div><b>" + FC.lessonCount(c) + "</b>lessons</div><div><b>" + c.length + "</b>" + c.hours + " total</div></div>" +
    '<div class="actions"><a class="btn btn-primary" href="' + startHref + '">' + startLabel + "</a>" +
    (nx ? '<span class="muted small">Next: ' + FC.esc(nx.lesson[0]) + "</span>" : '<span class="pill ok">Completed</span>') + "</div></div>" +
    '<div class="ph" style="background-image:url(\'' + c.photo + '\')" role="img" aria-label=""></div></section>' +
    '<div class="course-layout"><div>' + mods + "</div>" +
    '<div class="side-stack">' +
    '<section class="card"><div style="display:flex;align-items:center;gap:20px">' + FC.ring(s.pct, 88, 8, false, "Course progress") +
    '<div><h3>Course progress</h3><p class="muted small">' + s.done + " of " + s.total + " lessons complete</p></div></div></section>" +
    '<section class="card"><h3 style="margin-bottom:12px">Your cohort</h3><div class="stack">' +
    ({ residency: ["MV", "HB", "CT"], serve: ["AW", "LF", "GO", "BC"], "first-connection": ["RM", "SH", "OP"] }[id] || []).map(function (x, i) { return '<span class="avatar ' + ["sky", "cream", "", "sky"][i] + '">' + x + "</span>"; }).join("") +
    '</div><p class="muted small">' + (id === "residency" ? "You and 3 other residents · weekly huddle with your coach" : id === "serve" ? "Serve teams at The Farms · 8 and 9:30 am" : "December First Connection at The Farms") + '</p><a class="btn btn-ghost" style="margin-top:16px;width:100%" href="dashboard.html">Open discussion</a></section>' +
    "</div></div>";
};
