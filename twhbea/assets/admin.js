(function () {
  var q = document.getElementById('q'), co = document.getElementById('cohort'), st = document.getElementById('status');
  var rows = Array.prototype.slice.call(document.querySelectorAll('#rows tr'));
  function apply() {
    var term = q.value.trim().toLowerCase(), n = 0;
    rows.forEach(function (r) {
      var show = (!term || r.textContent.toLowerCase().indexOf(term) > -1) &&
        (!co.value || r.dataset.cohort === co.value) && (!st.value || r.dataset.status === st.value);
      r.hidden = !show; if (show) n++;
    });
    document.getElementById('count').textContent = n + (n === 1 ? ' learner' : ' learners');
    document.getElementById('empty').style.display = n ? 'none' : 'block';
  }
  [q, co, st].forEach(function (el) { el.addEventListener('input', apply); el.addEventListener('change', apply); });
})();
