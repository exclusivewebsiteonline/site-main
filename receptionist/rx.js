/* Receptionist demo request form: validates, normalizes the phone to E.164 and posts to Web3Forms.
   Email subject: "[Receptionist demo request] <brokerage>" (filterable). */
(function () {
  var form = document.getElementById('rx-form');
  if (!form) return;
  form.noValidate = true;
  var $ = function (id) { return document.getElementById(id); };
  var btn = $('rx-submit'), errBox = $('rx-error');
  var intent = 'demo', plan = '';
  var COPY = {
    demo: {
      eyebrow: 'Free demo', title: 'Get my demo call',
      intro: 'Your agent is built from your website, then it calls your mobile in a few minutes.',
      submit: 'Get my demo call', subject: '[Receptionist demo request]', type: 'receptionist_demo_call'
    },
    trial: {
      eyebrow: 'Free trial', title: 'Start your free trial',
      intro: 'Tell us your brokerage and website. We build your agent from your own site, it calls your mobile for a demo in a few minutes, and we set up your 7-day free trial.',
      submit: 'Start free trial', subject: '[Receptionist trial request]', type: 'receptionist_trial_request'
    }
  };
  function setIntent(next, chosenPlan) {
    intent = next === 'trial' ? 'trial' : 'demo';
    if (intent === 'demo') plan = '';
    else if (typeof chosenPlan === 'string') plan = chosenPlan;
    var c = COPY[intent];
    $('rx-eyebrow').textContent = c.eyebrow;
    $('rx-title').textContent = c.title + (intent === 'trial' && plan ? ' (' + plan + ' plan)' : '');
    $('rx-intro').textContent = c.intro;
    btn.textContent = c.submit;
    $('rx-subject').value = c.subject;
    $('rx-type').value = c.type;
    $('rx-intent').value = intent;
    $('rx-plan').value = plan;
    $('rx-trial-note').hidden = intent !== 'trial';
    Array.prototype.forEach.call(document.querySelectorAll('.rx-intent-btn'), function (b) {
      var on = b.getAttribute('data-intent') === intent;
      b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-intent]') : null;
    if (!a) return;
    var next = a.getAttribute('data-intent');
    if (a.tagName === 'A') {
      e.preventDefault();
      setIntent(next, a.getAttribute('data-plan') || '');
      var card = document.getElementById('demo');
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', next === 'trial' ? '#trial' : '#demo');
      setTimeout(function () { $('rx-brokerage').focus({ preventScroll: true }); }, 450);
    } else {
      setIntent(next, '');
    }
  });
  if (location.hash === '#trial') setIntent('trial', '');

  function toE164(raw) {
    var s = String(raw || '').trim();
    var digits = s.replace(/\D/g, '');
    if (/^\+/.test(s) && !/^\+1/.test(s)) return null;        // US/Canada numbers only
    if (digits.length === 11 && digits[0] === '1') digits = digits.slice(1);
    if (digits.length !== 10) return null;
    if (/^[01]/.test(digits) || /^\d{3}[01]/.test(digits)) return null; // invalid NANP area code / exchange
    return '+1' + digits;
  }
  function normUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    try { var x = new URL(u); if (!/\./.test(x.hostname)) return ''; return x.href; } catch (e) { return ''; }
  }
  function setErr(id, msg) {
    var el = $(id + '-err'); var field = $(id).closest('.field');
    if (el) el.textContent = msg || '';
    if (field) field.classList.toggle('has-error', !!msg);
    return !msg;
  }
  function validate() {
    var ok = true, first = null;
    function chk(id, msg) { if (!setErr(id, msg)) { ok = false; if (!first) first = $(id); } }
    chk('rx-brokerage', $('rx-brokerage').value.trim() ? '' : 'Please enter your brokerage name.');
    chk('rx-website', normUrl($('rx-website').value) ? '' : 'Please enter your website, like yourbrokerage.com.');
    chk('rx-name', $('rx-name').value.trim() ? '' : 'Please enter your name.');
    chk('rx-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('rx-email').value.trim()) ? '' : 'Please enter a valid email address.');
    chk('rx-phone', toE164($('rx-phone').value) ? '' : 'Please enter a US mobile number, like (516) 555-0123.');
    chk('rx-consent', $('rx-consent').checked ? '' : 'Please tick the box so your agent can call you.');
    if (first) first.focus();
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.hidden = true;
    if (!validate()) return;
    var brokerage = $('rx-brokerage').value.trim().replace(/\s+/g, ' ');
    var e164 = toE164($('rx-phone').value);
    var site = normUrl($('rx-website').value);
    var reqId = 'rx-' + new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, '') + '-' + Math.random().toString(36).slice(2, 6);
    var subjectPrefix = COPY[intent].subject;
    $('rx-subject').value = subjectPrefix + ' ' + brokerage;
    $('rx-e164').value = e164;
    $('rx-reqid').value = reqId;
    var payload = {
      access_key: form.access_key.value,
      subject: subjectPrefix + ' ' + brokerage,
      intent: intent,
      plan: plan,
      from_name: form.from_name.value,
      replyto: $('rx-email').value.trim(),
      request_type: COPY[intent].type,
      request_id: reqId,
      brokerage: brokerage,
      website: site,
      contact_name: $('rx-name').value.trim(),
      email: $('rx-email').value.trim(),
      phone_e164: e164,
      phone_as_typed: $('rx-phone').value.trim(),
      consent: 'yes',
      consent_text: 'I agree to receive a call from an AI agent at this number about this demo or free trial.',
      submitted_at_utc: new Date().toISOString(),
      page: form.page.value,
      botcheck: $('rx-honey').checked
    };
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.success) throw new Error((j && j.message) || 'failed');
      var first = payload.contact_name.split(' ')[0];
      var num = e164.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, '($1) $2-$3');
      var trialLine = intent === 'trial' ? '<p>We&rsquo;ll also contact you to set up your 7-day free trial' + (plan ? ' on the ' + plan + ' plan' : '') + '. No card needed.</p>' : '';
      $('rx-body').innerHTML =
        '<div class="thanks" tabindex="-1" id="rx-thanks"><div class="thanks-mark" aria-hidden="true">&#10003;</div>' +
        '<h2>Thanks' + (first ? ', ' + first.replace(/[<>&"]/g, '') : '') + '.</h2>' +
        '<p>Your agent is being built from your website now. It will call <strong>' + num + '</strong> within a few minutes.</p>' + trialLine +
        '<p>Can&rsquo;t wait? <a href="tel:+15165143537">Call our sample agent at +1 (516) 514-3537</a>.</p></div>';
      var t = $('rx-thanks'); if (t) t.focus();
    }).catch(function () {
      btn.disabled = false; btn.textContent = COPY[intent].submit;
      errBox.innerHTML = 'Sorry, that didn&rsquo;t go through. Please try again, or email <a href="mailto:hello@exclusivewebsite.online?subject=Receptionist%20demo">hello@exclusivewebsite.online</a>.';
      errBox.hidden = false;
    });
  });
})();
