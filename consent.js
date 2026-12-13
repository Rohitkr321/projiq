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
      'background:#0B1425;color:#E2EAF8;border:1px solid #1E3355;border-radius:14px;padding:16px 18px;' +
      'box-shadow:0 12px 40px rgba(0,0,0,.35);font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;' +
      'display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px}' +
      '#pq-consent p{margin:0;flex:1 1 280px}' +
      '#pq-consent a{color:#7DD3FC;text-decoration:underline;text-underline-offset:2px}' +
      '#pq-consent .pq-btns{display:flex;gap:8px;margin-left:auto}' +
      '#pq-consent button{font:600 13.5px/1 inherit;font-family:inherit;border-radius:9px;padding:10px 16px;cursor:pointer;border:1px solid #2A4268}' +
      '#pq-consent .pq-no{background:transparent;color:#E2EAF8}' +
      '#pq-consent .pq-yes{background:#2563EB;border-color:#2563EB;color:#fff}' +
      '#pq-consent button:focus-visible{outline:2px solid #7DD3FC;outline-offset:2px}';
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
    el.querySelector('.pq-no').onclick = function () { save('no'); el.remove(); };
    el.querySelector('.pq-yes').onclick = function () { save('yes'); el.remove(); loadGA(); };
  }

  window.projiqConsent = { reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} banner(); } };

  var v = read();
  if (v === 'yes') loadGA();
  else if (v !== 'no') {
    if (document.body) banner();
    else document.addEventListener('DOMContentLoaded', banner);
  }
})();
