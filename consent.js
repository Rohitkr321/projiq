/* Projiq website analytics consent.
   Google Analytics is loaded only after the visitor accepts. The choice is kept in this browser.
   window.projiqConsent.reset() shows the choice again (linked from the Privacy Policy). */
(function () {
  var KEY = 'projiq_analytics';
  var GA_ID = 'G-RHZ0CDYYFV';

  function loadGA() {
    if (window.__projiqGA) return;
    window.__projiqGA = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });
  }

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* storage off */ } }

  function banner() {
    if (document.getElementById('pq-consent')) return;
    var css = document.createElement('style');
    css.textContent =
      '#pq-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483000;max-width:560px;margin:0 auto;' +
      'background:#0E0F11;color:#F4F5F6;border:1px solid rgba(255,255,255,.13);border-radius:14px;padding:16px 18px;' +
      'box-shadow:0 12px 40px rgba(0,0,0,.5);font:14px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
      'display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px}' +
      '#pq-consent p{margin:0;flex:1 1 280px;color:#C9CCD1}' +
      '#pq-consent a{color:#22D3EE;text-decoration:underline;text-underline-offset:2px}' +
      '#pq-consent .pq-btns{display:flex;gap:8px;margin-left:auto}' +
      '#pq-consent button{font-family:inherit;font-size:14px;font-weight:500;line-height:1;min-height:44px;border-radius:10px;padding:0 18px;cursor:pointer;border:1px solid rgba(255,255,255,.13)}' +
      '#pq-consent .pq-no{background:transparent;color:#F4F5F6}' +
      '#pq-consent .pq-no:hover{background:#141518}' +
      '#pq-consent .pq-yes{background:linear-gradient(135deg,#4F46E5,#06B6D4);border-color:rgba(255,255,255,.12);color:#fff}' +
      '#pq-consent .pq-yes:hover{background:linear-gradient(135deg,#4338CA,#0891B2)}' +
      '#pq-consent button:focus-visible{outline:2px solid #22D3EE;outline-offset:2px}' +
      /* lift the WhatsApp and back-to-top buttons above the banner while it shows */
      'html.pq-consent-open #wa-float{bottom:calc(var(--pq-consent-h,140px) + 28px)!important}' +
      'html.pq-consent-open #back-top{bottom:calc(var(--pq-consent-h,140px) + 28px)!important}' +
      'html.pq-consent-open.bt-on #wa-float{bottom:calc(var(--pq-consent-h,140px) + 88px)!important}';
    document.head.appendChild(css);

    var el = document.createElement('div');
    el.id = 'pq-consent';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Analytics choice');
    el.innerHTML =
      '<p>We use Google Analytics to count visits to this website, only if you agree. ' +
      'No ads, and nothing is tracked inside the app. <a href="/privacy.html#cookies">Privacy Policy</a></p>' +
      '<div class="pq-btns"><button type="button" class="pq-no">Decline</button>' +
      '<button type="button" class="pq-yes">Accept</button></div>';
    document.body.appendChild(el);
    var root = document.documentElement;
    function lift() { root.style.setProperty('--pq-consent-h', el.offsetHeight + 'px'); }
    lift();
    root.classList.add('pq-consent-open');
    window.addEventListener('resize', lift);
    function done() { el.remove(); root.classList.remove('pq-consent-open'); window.removeEventListener('resize', lift); }
    el.querySelector('.pq-no').onclick = function () { save('no'); done(); };
    el.querySelector('.pq-yes').onclick = function () { save('yes'); done(); loadGA(); };
  }

  window.projiqConsent = { reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} banner(); } };

  var v = read();
  if (v === 'yes') loadGA();
  else if (v !== 'no') {
    if (document.body) banner();
    else document.addEventListener('DOMContentLoaded', banner);
  }
})();
