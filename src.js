// Projiq: remember where this visit came from (utm_source / utm_campaign, or the site that linked here)
// for this browser session only, and pass it to the "Get started" links so the new workspace records its source.
// No cookies, no personal data: just the campaign name and the referring site's host name.
(function () {
  try {
    var KEY = 'projiq_src', s = null;
    try { s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
    var q = new URLSearchParams(location.search);
    var clean = function (v) { return String(v || '').replace(/[^\w.\-]/g, '').slice(0, 60); };
    if (!s || q.get('utm_source')) {
      var ref = '';
      try { var h = new URL(document.referrer).hostname; if (h && !/(^|\.)projiq\.app$/.test(h)) ref = h; } catch (e) {}
      s = { src: clean(q.get('utm_source')), cmp: clean(q.get('utm_campaign')), ref: clean(ref), lp: clean(location.pathname.replace(/\//g, '.')) };
      if (!s.src && !s.ref) s.src = 'direct';
      try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    }
    var tag = function (a) {
      try {
        var u = new URL(a.href);
        if (u.hostname !== 'app.projiq.app' || !/^\/(register-org|login)/.test(u.pathname)) return;
        ['src', 'cmp', 'ref', 'lp'].forEach(function (k) { if (s[k]) u.searchParams.set(k, s[k]); });
        a.href = u.toString();
      } catch (e) {}
    };
    // tag links on click too, so links added later by scripts are covered
    document.addEventListener('click', function (ev) { var a = ev.target && ev.target.closest && ev.target.closest('a[href]'); if (a) tag(a); }, true);
    var all = function () { document.querySelectorAll('a[href*="app.projiq.app/register-org"], a[href*="app.projiq.app/login"]').forEach(tag); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  } catch (e) {}
})();
