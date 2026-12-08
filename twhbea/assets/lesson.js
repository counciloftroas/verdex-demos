(function () {
  var ta = document.getElementById('reflection'), saved = document.getElementById('saved');
  var RK = 'twhbea-demo:reflection:' + window.TWH_LESSON, t;
  try { ta.value = localStorage.getItem(RK) || ''; if (ta.value) saved.textContent = 'Saved on this device.'; } catch (e) {}
  ta.addEventListener('input', function () {
    clearTimeout(t);
    t = setTimeout(function () {
      try { localStorage.setItem(RK, ta.value); saved.textContent = 'Saved on this device.'; } catch (e) { saved.textContent = 'Could not save in this browser.'; }
    }, 300);
  });
  var btn = document.getElementById('complete');
  btn.addEventListener('click', function () { window.TWH.setDone(!window.TWH.isDone()); });
})();
