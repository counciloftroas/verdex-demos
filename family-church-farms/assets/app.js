/* Shared shell + progress store for the Family Church in The Farms Learning demo. */
(function () {
  var FC = window.FC;
  var KEY = "fcfarms.done.v1";

  /* ---------- progress store (localStorage, seeded with sample data) ---------- */
  function load() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) return v; } catch (e) {}
    return FC.seedDone.slice();
  }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }
  FC.done = load();
  FC.isDone = function (k) { return FC.done.indexOf(k) !== -1; };
  FC.markDone = function (k) { if (!FC.isDone(k)) { FC.done.push(k); save(FC.done); } };
  FC.unmark = function (k) { FC.done = FC.done.filter(function (x) { return x !== k; }); save(FC.done); };
  FC.reset = function () { try { localStorage.removeItem(KEY); localStorage.removeItem("fcfarms.reflection.v1"); localStorage.removeItem("fcfarms.quiz.v1"); } catch (e) {} location.reload(); };
  FC.course = function (id) { return FC.courses.filter(function (c) { return c.id === id; })[0]; };
  FC.lessonCount = function (c) { return c.modules.reduce(function (n, m) { return n + m.lessons.length; }, 0); };
  FC.moduleStats = function (c, mi) {
    var m = c.modules[mi], d = 0;
    m.lessons.forEach(function (_, li) { if (FC.isDone(c.id + ":" + mi + ":" + li)) d++; });
    return { done: d, total: m.lessons.length, pct: Math.round(d / m.lessons.length * 100) };
  };
  FC.courseStats = function (c) {
    var d = 0, t = 0;
    c.modules.forEach(function (m, mi) { var s = FC.moduleStats(c, mi); d += s.done; t += s.total; });
    return { done: d, total: t, pct: Math.round(d / t * 100) };
  };
  FC.overall = function () {
    var d = 0, t = 0;
    FC.courses.forEach(function (c) { var s = FC.courseStats(c); d += s.done; t += s.total; });
    return { done: d, total: t, pct: Math.round(d / t * 100) };
  };
  FC.next = function (c) {
    for (var mi = 0; mi < c.modules.length; mi++) for (var li = 0; li < c.modules[mi].lessons.length; li++)
      if (!FC.isDone(c.id + ":" + mi + ":" + li)) return { mi: mi, li: li, lesson: c.modules[mi].lessons[li] };
    return null;
  };

  /* ---------- small render helpers ---------- */
  FC.esc = function (s) { return String(s).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; }); };
  FC.bar = function (pct, label) {
    return '<div class="bar' + (pct >= 100 ? " done" : "") + '" role="progressbar" aria-label="' + FC.esc(label || "Progress") + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>';
  };
  FC.ring = function (pct, size, stroke, dark, label) {
    size = size || 96; stroke = stroke || 8;
    var r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    return '<div class="ring' + (dark ? " dark" : "") + '" style="width:' + size + "px;height:" + size + 'px" role="img" aria-label="' + FC.esc(label || "Progress") + " " + pct + '%">' +
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '"><circle class="track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke + '"/>' +
      '<circle class="arc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="' + stroke + '" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '"/></svg>' +
      '<div class="val">' + pct + "%</div></div>";
  };
  FC.check = '<svg viewBox="0 0 12 12"><path d="M2.5 6.2l2.2 2.2 4.8-4.9"/></svg>';

  var I = {
    dash: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H19"/></svg>',
    route: '<svg viewBox="0 0 24 24"><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H17a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h8.5"/></svg>',
    lesson: '<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
    quiz: '<svg viewBox="0 0 24 24"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/></svg>',
    people: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    reset: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    out: '<svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'
  };
  FC.icons = I;

  var MAIL = "mailto:rick@verdex.life?subject=Family%20Church%20in%20The%20Farms%20LMS%20walkthrough";
  var TEL = "tel:+15613399273";
  FC.MAIL = MAIL; FC.TEL = TEL;
  var VERDEX = '<img src="assets/verdex-mark.svg" alt="" width="18" height="16">';

  function shell() {
    var page = document.body.getAttribute("data-page");
    var main = document.querySelector("main.content");
    if (!main) return;
    var ov = FC.overall();
    var links = [
      ["dashboard.html", "dashboard", "Dashboard", I.dash],
      ["catalog.html", "catalog", "Courses", I.book],
      ["course-residency.html", "course", "My pathway", I.route],
      ["lesson.html", "lesson", "Current lesson", I.lesson],
      ["quiz.html", "quiz", "Quiz", I.quiz],
      ["divider"],
      ["admin.html", "admin", "Admin roster", I.people]
    ];
    var nav = links.map(function (l) {
      if (l[0] === "divider") return '<div class="divider" role="separator"></div>';
      return '<a href="' + l[0] + '"' + (page === l[1] ? ' class="active" aria-current="page"' : "") + ">" + l[3] + "<span>" + l[2] + "</span></a>";
    }).join("");

    var aside = document.createElement("aside");
    aside.className = "sidebar";
    aside.id = "sidebar";
    aside.setAttribute("aria-label", "Main navigation");
    aside.innerHTML =
      '<a class="brand" href="dashboard.html"><img src="assets/fc-icon.png" alt="Family Church logo" width="40" height="40"><div><b>Family Church</b><span>in The Farms · Learning</span></div></a>' +
      '<div class="side-profile">' + FC.ring(ov.pct, 52, 5, true, "Overall progress") + '<div class="who"><b>' + FC.learner.name + "</b><span>" + FC.learner.meta + "</span></div></div>" +
      '<nav class="nav">' + nav + "</nav>" +
      '<div class="side-foot">' +
      '<div class="side-cta"><b>Book a 15-minute walkthrough</b><p>Rick Preato, Verdex<br><a href="' + MAIL + '">rick@verdex.life</a><br><a href="' + TEL + '">(561) 339-9273</a></p><a class="btn btn-light" href="' + MAIL + '">Book a walkthrough</a></div>' +
      '<a class="powered" href="https://www.verdex.life/lms">' + VERDEX + "<span>Powered by Verdex</span></a>" +
      "</div>";

    var top = document.createElement("header");
    top.className = "topbar";
    top.innerHTML = '<button class="menu" type="button" aria-label="Open menu" aria-controls="sidebar" aria-expanded="false">' + I.menu + "</button>" +
      '<a class="tb-brand" href="dashboard.html"><img src="assets/fc-icon.png" alt="" width="32" height="32"><span>The Farms Learning</span></a>' +
      '<a class="tb-call" href="' + MAIL + '">Book a 15-minute walkthrough</a>';

    var foot = document.createElement("footer");
    foot.className = "foot";
    foot.innerHTML = "<span>A working demo built by Verdex for Family Church in The Farms. All learner data is sample data. " +
      '<a href="#" data-reset>Reset demo</a></span>' +
      '<a class="verdex" href="https://www.verdex.life/lms"><img src="assets/verdex-mark-dark.svg" alt="" width="18" height="16"> Powered by Verdex</a>';

    var walk = document.createElement("section");
    walk.className = "card walk-inline";
    walk.innerHTML = '<h2 style="font-size:20px">Book a 15-minute walkthrough</h2><p class="muted small" style="margin:8px 0 16px">Rick Preato, Verdex · <a href="' + MAIL + '">rick@verdex.life</a> · <a href="' + TEL + '">(561) 339-9273</a></p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-primary" href="' + MAIL + '">' + I.mail + 'Email Rick</a><a class="btn btn-ghost" href="' + TEL + '">Call (561) 339-9273</a></div>';

    var wrap = document.createElement("div");
    wrap.className = "shell";
    var mainCol = document.createElement("div");
    mainCol.className = "main";
    main.parentNode.insertBefore(wrap, main);
    wrap.appendChild(aside);
    wrap.appendChild(mainCol);
    mainCol.appendChild(top);
    mainCol.appendChild(main);
    main.appendChild(walk);
    mainCol.appendChild(foot);

    var btn = top.querySelector(".menu");
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (document.body.classList.contains("nav-open") && !aside.contains(e.target) && !btn.contains(e.target)) {
        document.body.classList.remove("nav-open"); btn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") document.body.classList.remove("nav-open"); });
    foot.querySelector("[data-reset]").addEventListener("click", function (e) { e.preventDefault(); FC.reset(); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    shell();
    if (typeof FC.page === "function") FC.page();
  });
})();
