// Checks every scheduled post in _scheduled/ before it is committed.
//   node scripts/check-scheduled.js [slug ...]
// Exits 1 if any post fails. Checks: post.json fields, dates in the page match the publish date,
// required SEO blocks, no copied video block, word count, and that internal blog links point to
// posts that are live or scheduled earlier (never to a later post, which would 404 on publish day).
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const Q = path.join(ROOT, '_scheduled');
const CATS = ['Engineering', 'Agile', 'Scrum', 'Productivity', 'Project Management', 'Product Management', 'Remote Work'];
const only = process.argv.slice(2);

const all = fs.readdirSync(Q).filter((d) => fs.existsSync(path.join(Q, d, 'post.json')))
  .map((d) => ({ dir: d, ...JSON.parse(fs.readFileSync(path.join(Q, d, 'post.json'), 'utf8')) }));
const live = new Set(fs.readdirSync(path.join(ROOT, 'blog')).filter((d) => fs.existsSync(path.join(ROOT, 'blog', d, 'index.html'))));
const longDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

let bad = 0;
for (const p of all.filter((x) => !only.length || only.includes(x.slug)).sort((a, b) => a.date.localeCompare(b.date))) {
  const errs = [];
  const f = path.join(Q, p.dir, 'index.html');
  const h = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  if (!h) errs.push('index.html missing');
  if (p.dir !== p.slug) errs.push('folder name differs from slug');
  for (const k of ['slug', 'date', 'category', 'title', 'excerpt', 'minutes', 'icon']) if (!p[k]) errs.push('post.json missing ' + k);
  if (!CATS.includes(p.category)) errs.push('unknown category ' + p.category);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) errs.push('bad date');
  if (String(p.excerpt).length > 160) errs.push('excerpt over 160 chars');
  const must = [
    [`<link rel="canonical" href="https://projiq.app/blog/${p.slug}/">`, 'canonical'],
    [`<meta property="og:url" content="https://projiq.app/blog/${p.slug}/">`, 'og:url'],
    [`<meta property="article:published_time" content="${p.date}">`, 'published_time = date'],
    [`"datePublished":"${p.date}"`, 'JSON-LD datePublished = date'],
    [`<time datetime="${p.date}">${longDate(p.date)}</time>`, 'visible <time> = date'],
    ['"@type":"FAQPage"', 'FAQPage JSON-LD'], ['"@type":"BreadcrumbList"', 'BreadcrumbList JSON-LD'],
    ['class="art-body"', 'art-body'], ['class="art-cta"', 'CTA box'], ['https://app.projiq.app/register-org', 'register link'],
    ['id="sources"', 'sources section'], ['class="toc-list"', 'table of contents'], ['</html>', 'closing </html>'],
  ];
  for (const [s, name] of must) if (!h.includes(s)) errs.push('missing ' + name);
  if (h.includes('data-projiq-video') || h.includes('projiq-video -->')) errs.push('contains a copied video block');
  if (/burndown/i.test(h.replace(/href="\/blog\/burndown-chart-guide\/"/g, '')) && !/burndown/i.test(p.title)) errs.push('mentions burndown (leftover from the shell?)');
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) errs.push('needs exactly one <h1>');
  if ((h.match(/<details class="faq-entry">/g) || []).length < 5) errs.push('fewer than 5 FAQ entries');
  const main = (h.match(/<main class="art-wrap">([\s\S]*?)<\/main>/) || [, ''])[1];
  const words = main.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  if (words < 1800) errs.push('only ' + words + ' words');
  for (const m of h.matchAll(/href="(?:https:\/\/projiq\.app)?\/blog\/([a-z0-9-]+)\/"/g)) {
    const t = m[1];
    if (['agile', 'scrum', 'engineering', 'productivity', 'project-management', p.slug].includes(t)) continue;
    const s = all.find((x) => x.slug === t);
    if (!live.has(t) && !(s && s.date < p.date)) errs.push('links to /blog/' + t + '/ which is not live by ' + p.date);
  }
  const dup = [...new Set(errs)];
  console.log((dup.length ? 'FAIL ' : 'ok   ') + p.date + ' ' + p.slug + ' (' + words + ' words)' + (dup.length ? '\n     - ' + dup.join('\n     - ') : ''));
  if (dup.length) bad++;
}
process.exit(bad ? 1 : 0);
