(function () {
  document.querySelectorAll('.ba').forEach(function (ba) {
    var r = ba.querySelector('.ba-range');
    function set() { ba.style.setProperty('--pos', r.value + '%'); }
    r.addEventListener('input', set);
    set();
  });
  var filters = document.querySelectorAll('.idea-filters button');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.f;
      filters.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      document.querySelectorAll('.idea-card').forEach(function (card) {
        card.hidden = f !== 'all' && card.dataset.cat.split(' ').indexOf(f) < 0;
      });
    });
  });
  var form = document.getElementById('quote');
  if (!form) return;
  form.addEventListener('submit', function (ev) {
    // While "preview mode" is on in the admin panel, the form is not sent.
    if (document.querySelector('meta[name="site-live"]')) return;
    ev.preventDefault();
    var msg = document.getElementById('form-msg');
    msg.hidden = false;
    msg.setAttribute('tabindex', '-1');
    msg.focus();
  });
})();
