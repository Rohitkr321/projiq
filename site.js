/* Projiq site: phone menu for the shared nav. */
(function () {
  var btn = document.getElementById('pq-ham'), menu = document.getElementById('pq-mob'), close = document.getElementById('pq-mob-close');
  if (!btn || !menu) return;
  function open() { menu.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; if (close) close.focus(); }
  function shut() { var was = menu.classList.contains('open'); menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; if (was) btn.focus(); }
  menu.setAttribute('aria-modal', 'true');
  menu.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(menu.querySelectorAll('a[href],button'), function (el) { return el.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  btn.addEventListener('click', function () { menu.classList.contains('open') ? shut() : open(); });
  if (close) close.addEventListener('click', shut);
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', shut); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
})();

/* WhatsApp button on every page (the homepage has its own copy, so skip if one exists). */
(function () {
  if (document.getElementById('wa-float')) return;
  var msg = encodeURIComponent("Hi, I'm interested in Projiq. Can you tell me more?");
  var wrap = document.createElement('div');
  wrap.id = 'wa-float';
  wrap.innerHTML =
    '<div id="wa-tooltip" role="tooltip"><span class="wa-tt-dot"></span>Chat with us on WhatsApp</div>' +
    '<a id="wa-btn" href="https://wa.me/919353751856?text=' + msg + '" target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">' +
    '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M16 .5C7.44.5.5 7.44.5 16c0 2.84.74 5.6 2.14 8.03L.5 31.5l7.65-2.11A15.45 15.45 0 0016 31.5c8.56 0 15.5-6.94 15.5-15.5S24.56.5 16 .5zm0 28.3a12.76 12.76 0 01-6.5-1.77l-.47-.28-4.54 1.25 1.22-4.6-.3-.48A12.74 12.74 0 013.2 16 12.8 12.8 0 0116 3.2 12.8 12.8 0 0128.8 16 12.8 12.8 0 0116 28.8zm7.02-9.6c-.38-.19-2.26-1.12-2.61-1.24-.35-.13-.6-.19-.86.19-.25.38-.98 1.24-1.2 1.5-.22.25-.44.28-.82.1-.38-.2-1.6-.6-3.05-1.9-1.13-1-1.89-2.23-2.11-2.6-.22-.38-.02-.58.17-.77.17-.17.38-.44.57-.66.19-.22.25-.38.38-.63.13-.25.06-.47-.03-.66-.1-.19-.86-2.1-1.18-2.87-.31-.75-.63-.65-.86-.66h-.73c-.25 0-.66.1-1.01.47-.35.38-1.32 1.3-1.32 3.16s1.35 3.66 1.54 3.91c.19.25 2.66 4.07 6.44 5.71.9.39 1.6.62 2.15.8.9.28 1.73.24 2.38.14.73-.11 2.26-.93 2.58-1.82.32-.9.32-1.67.22-1.82-.09-.16-.35-.25-.73-.44z"/></svg></a>';
  document.body.appendChild(wrap);
  var tip = document.getElementById('wa-tooltip'), btn = document.getElementById('wa-btn');
  btn.addEventListener('mouseenter', function () { tip.classList.add('show'); });
  btn.addEventListener('mouseleave', function () { tip.classList.remove('show'); });
  btn.addEventListener('click', function () { tip.classList.remove('show'); });
})();

/* Back to top on every page (pages that already have one keep their own). */
(function () {
  var bt = document.getElementById('back-top');
  if (!bt) {
    bt = document.createElement('button');
    bt.className = 'back-top'; bt.id = 'back-top'; bt.type = 'button';
    bt.setAttribute('aria-label', 'Back to top');
    bt.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14V4M4 9l5-5 5 5"/></svg>';
    bt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(bt);
  }
  function upd() { var on = window.scrollY > 320; bt.classList.toggle('visible', on); document.documentElement.classList.toggle('bt-on', on); }
  window.addEventListener('scroll', upd, { passive: true }); upd();
})();

/* Footer year: the page says 2026; show the current year. */
(function () {
  var y = String(new Date().getFullYear());
  document.querySelectorAll('.pq-foot-bot span:first-child').forEach(function (el) {
    el.innerHTML = el.innerHTML.replace(/(&copy;|\u00a9)\s*\d{4}/, '$1 ' + y);
  });
})();
