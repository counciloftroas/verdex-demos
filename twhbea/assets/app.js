/* Shared progress: sample state from data.js, plus the one lesson a visitor can complete (localStorage). */
(function () {
  var KEY = 'twhbea-demo:done:' + window.TWH_LESSON;
  function isDone() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  window.TWH = {
    isDone: isDone,
    setDone: function (v) { try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {} render(); }
  };
  function render() {
    var extra = isDone() ? 1 : 0;
    document.querySelectorAll('[data-p]').forEach(function (el) {
      var p = window.TWH_PROGRESS[el.getAttribute('data-p')]; if (!p) return;
      var done = p.done + (p.extra ? extra : 0), pct = Math.round(100 * done / p.total);
      var mode = el.getAttribute('data-mode');
      if (mode === 'bar') { el.firstElementChild.style.width = pct + '%'; el.setAttribute('aria-valuenow', pct); }
      else if (mode === 'pct') el.textContent = pct + '%';
      else if (mode === 'count') el.textContent = done + ' of ' + p.total;
      else if (mode === 'ring') {
        var c = parseFloat(el.getAttribute('data-circ'));
        el.querySelector('.ring-arc').style.strokeDashoffset = (c * (1 - pct / 100)).toFixed(2);
        el.querySelector('b').textContent = pct + '%';
        el.setAttribute('aria-label', 'Overall progress ' + pct + ' percent');
      }
    });
    document.querySelectorAll('[data-lesson="' + window.TWH_LESSON + '"]').forEach(function (el) {
      el.classList.toggle('is-done', !!extra);
    });
  }
  render();
})();
/* Open the module a #mN link points to. */
(function () {
  function openHash() { var el = location.hash && document.getElementById(location.hash.slice(1)); if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView({ block: 'start' }); } }
  window.addEventListener('hashchange', openHash); openHash();
})();
