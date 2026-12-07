/* Shops page search (2026-12-07): filters the cards by shop name, maker, category, place, handle and description.
   Copied into site-main/shops/ by build-shops-page.py. Without JS the search box stays hidden (CSS: .js .shop-search). */
(function () {
  var input = document.getElementById('shop-search-input');
  if (!input) return;
  var status = document.getElementById('shop-search-status');
  var nav = document.querySelector('.shops-nav');
  var cats = Array.prototype.slice.call(document.querySelectorAll('.shop-cat'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.shop-cat .shop-card'));
  function norm(s) { s = (s || '').toLowerCase(); return s.normalize ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : s; }
  cards.forEach(function (c) {
    var sec = c.closest('.shop-cat'), t = sec && sec.querySelector('.shop-cat-title'), line = c.querySelector('.shop-card-line'), title = c.querySelector('.shop-card-title');
    var d = c.dataset;
    c._hay = norm([d.name || (title && title.textContent), d.maker, d.place, d.handle, d.cat || (t && t.textContent), line && line.textContent].join(' '));
  });
  var timer;
  function run() {
    var raw = input.value.trim(), words = norm(raw).split(/\s+/).filter(Boolean), n = 0;
    cards.forEach(function (c) {
      var ok = words.every(function (w) { return c._hay.indexOf(w) !== -1; });
      c.hidden = words.length ? !ok : false;
      if (ok) n++;
    });
    cats.forEach(function (s) {
      if (words.length) { s.classList.add('is-searching'); s.hidden = !s.querySelector('.shop-card:not([hidden])'); }
      else { s.classList.remove('is-searching'); s.hidden = false; }
    });
    if (nav) nav.hidden = words.length > 0;
    status.textContent = !words.length ? '' : (n === 0 ? 'No shops match \u201c' + raw + '\u201d. Try another word.' : n + (n === 1 ? ' shop matches.' : ' shops match.'));
  }
  input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
  input.addEventListener('search', run);
  if (input.value) run();
})();
