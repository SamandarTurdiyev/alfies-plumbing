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

  // Booking form: sends the request to /api/lead, which forwards it to Telegram.
  var form = document.getElementById('quote');
  if (!form) return;
  var started = Date.now();
  var button = form.querySelector('button[type="submit"]');
  var buttonHtml = button.innerHTML;
  var preview = document.getElementById('form-msg');
  var error = document.getElementById('form-error');

  function show(el) {
    el.hidden = false;
    el.setAttribute('tabindex', '-1');
    el.focus();
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    error.hidden = true;

    // Form switched off in the admin panel: show the preview note, send nothing.
    if (form.dataset.live !== 'true') { show(preview); return; }
    if (!window.fetch) { form.submit(); return; }

    var data = new FormData(form);
    var payload = {
      need: data.get('need'),
      postcode: data.get('postcode'),
      phone: data.get('phone'),
      'bot-field': data.get('bot-field'),
      started: started
    };

    button.disabled = true;
    button.textContent = form.dataset.sending || 'Sending…';

    fetch(form.dataset.endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (b) { return { ok: res.ok && b.ok, body: b }; }); })
      .then(function (r) {
        if (r.ok) { window.location.href = form.getAttribute('action'); return; }
        throw new Error((r.body && r.body.error) || 'send failed');
      })
      .catch(function () {
        button.disabled = false;
        button.innerHTML = buttonHtml;
        show(error);
      });
  });
})();
