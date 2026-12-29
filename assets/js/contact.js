/* Get in Touch form (home page): posts to the Apps Script backend, which files the
 * message in the Sheet's "Messages" tab and emails it to Griffin. */
(function () {
  var cfg = window.GHC_CONFIG || {};
  var form = document.getElementById('contact-form');
  if (!form) return;

  var submit = document.getElementById('contact-submit');
  var status = document.getElementById('contact-status');
  var thanks = document.getElementById('contact-thanks');
  var emailInput = document.getElementById('c-email');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'form-status' + (kind ? ' ' + kind : '');
  }

  function fail() {
    setStatus('Something went wrong. Please try again, or email ' + cfg.CONTACT_EMAIL + '.', 'error');
    submit.disabled = false;
  }

  function succeed() {
    form.hidden = true;
    thanks.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var data = {
      action: 'contact',
      name: document.getElementById('c-name').value.trim(),
      email: emailInput.value.trim(),
      message: document.getElementById('c-message').value.trim(),
      website: document.getElementById('c-website').value // spam trap: people never see it
    };
    if (!data.name || !data.email || !data.message) {
      setStatus('Please fill in your name, email, and message.', 'error');
      return;
    }
    if (!emailInput.checkValidity()) {
      setStatus('Please check your email address.', 'error');
      return;
    }

    submit.disabled = true;
    setStatus('Sending…', '');

    // Local preview (no backend): simulate success
    if (!cfg.APPS_SCRIPT_URL) { setTimeout(succeed, 500); return; }

    fetch(cfg.APPS_SCRIPT_URL, { method: 'POST', body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (res.ok) succeed(); else fail(); })
      .catch(fail);
  });
})();
