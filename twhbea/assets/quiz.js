(function () {
  var qs = Array.prototype.slice.call(document.querySelectorAll('.q')), answered = 0, right = 0;
  var tally = document.getElementById('tally'), score = document.getElementById('score');
  qs.forEach(function (q) {
    q.addEventListener('change', function (ev) {
      if (q.dataset.done) return;
      q.dataset.done = '1'; answered++;
      var pick = +ev.target.value, ans = +q.dataset.answer, ok = pick === ans;
      if (ok) right++;
      var opts = q.querySelectorAll('.opt');
      opts[ans].classList.add('right'); if (!ok) opts[pick].classList.add('wrong');
      q.querySelectorAll('input').forEach(function (i) { i.disabled = true; });
      var fb = q.querySelector('.fb'); fb.textContent = ok ? q.dataset.ok : q.dataset.no; fb.className = 'fb ' + (ok ? 'right' : 'wrong');
      tally.textContent = answered + ' of ' + qs.length + ' answered';
      if (answered === qs.length) {
        document.getElementById('score-num').textContent = right + ' / ' + qs.length;
        document.getElementById('score-msg').textContent = right === qs.length ? 'Every answer right. You are ready to teach this lesson.'
          : right >= 3 ? 'A solid result. Review the lesson for the ones you missed.' : 'Read the lesson again, then try once more.';
        score.classList.add('show');
        try { localStorage.setItem('twhbea-demo:quiz', right + '/' + qs.length); } catch (e) {}
        score.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });
  document.getElementById('retry').addEventListener('click', function () {
    answered = 0; right = 0; score.classList.remove('show'); tally.textContent = '0 of ' + qs.length + ' answered';
    qs.forEach(function (q) {
      delete q.dataset.done; q.querySelector('.fb').textContent = ''; q.querySelector('.fb').className = 'fb';
      q.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('right', 'wrong'); });
      q.querySelectorAll('input').forEach(function (i) { i.disabled = false; i.checked = false; });
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
