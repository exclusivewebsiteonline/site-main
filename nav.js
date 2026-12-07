/* Mobile menu (2026-12-07). Markup: <button class="nav-toggle" aria-controls="nav-links" aria-expanded="false" hidden> + <div class="nav-links" id="nav-links">.
   Below 860px the links become a drop-down panel: Escape, outside tap or a link tap closes it; focus moves in on open, loops
   inside while open, and returns to the button on close. Closed panel is hidden + inert. Desktop is unchanged. */
(function () {
  var btn = document.querySelector('.nav-toggle');
  var panel = btn && document.getElementById(btn.getAttribute('aria-controls'));
  if (!btn || !panel) return;
  var mq = window.matchMedia('(max-width: 860px)');
  var label = btn.querySelector('.nav-toggle-label');
  var open = false;
  document.documentElement.classList.add('has-navjs');

  function items() { return Array.prototype.slice.call(panel.querySelectorAll('a[href], button:not([disabled])')); }
  function setOpen(o, focusBtn) {
    open = o;
    btn.setAttribute('aria-expanded', String(o));
    btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    if (label) label.textContent = o ? 'Close' : 'Menu';
    if (!mq.matches) return;
    panel.hidden = !o;
    if (o) { panel.removeAttribute('inert'); var f = items()[0]; if (f) f.focus(); }
    else { panel.setAttribute('inert', ''); if (focusBtn) btn.focus(); }
  }
  function sync() {
    if (mq.matches) { btn.hidden = false; setOpen(false, false); }
    else { btn.hidden = true; open = false; btn.setAttribute('aria-expanded', 'false'); panel.hidden = false; panel.removeAttribute('inert'); }
  }
  btn.addEventListener('click', function () { setOpen(!open, true); });
  document.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); setOpen(false, true); return; }
    if (e.key !== 'Tab') return;
    var l = items(); if (!l.length) return;
    var first = l[0], last = l[l.length - 1], a = document.activeElement;
    if (e.shiftKey && a === first) { e.preventDefault(); btn.focus(); }
    else if (e.shiftKey && a === btn) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); btn.focus(); }
    else if (!e.shiftKey && a === btn) { e.preventDefault(); first.focus(); }
  });
  panel.addEventListener('click', function (e) { if (open && e.target.closest('a')) setOpen(false, false); });
  document.addEventListener('click', function (e) { if (open && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false, false); });
  if (mq.addEventListener) mq.addEventListener('change', sync); else if (mq.addListener) mq.addListener(sync);
  sync();
})();
