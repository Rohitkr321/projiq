// Publishes scheduled blog posts whose date has arrived (IST).
//
//   node scripts/publish-scheduled.js            -> publish due posts locally (no git)
//   node scripts/publish-scheduled.js --commit   -> also git commit + push if anything was published
//   node scripts/publish-scheduled.js --list     -> show the queue, publish nothing
//   node scripts/publish-scheduled.js --date 2027-01-05  -> pretend today is that date (testing)
//
// A scheduled post is a folder _scheduled/<slug>/ holding:
//   index.html  the finished post page (dated for its publish day)
//   post.json   { "slug", "date": "YYYY-MM-DD", "category", "title", "excerpt", "minutes", "icon" }
// Folders starting with "_" are not served by GitHub Pages (Jekyll skips them), so drafts stay off the site.
// Publishing moves the folder to blog/<slug>/, adds a card to blog/index.html and the category page,
// updates the article counts, adds the URL to sitemap.xml and marks the post done in blog/content-calendar.md.
// Run by the n8n workflow "Projiq: blog auto-publish" on the server every morning.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const QUEUE = path.join(ROOT, '_scheduled');
const arg = (k) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] || '' : null; };
const today = arg('--date') || new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

const CATS = {
  'Engineering':        { page: 'engineering',        c: '20,184,166', fg: '#2DD4BF', c2: '139,92,246' },
  'Agile':              { page: 'agile',              c: '139,92,246', fg: '#A78BFA', c2: '20,184,166' },
  'Scrum':              { page: 'scrum',              c: '132,204,22', fg: '#A3E635', c2: '20,184,166' },
  'Productivity':       { page: 'productivity',       c: '99,102,241', fg: '#818CF8', c2: '20,184,166' },
  'Project Management': { page: 'project-management', c: '59,130,246', fg: '#60A5FA', c2: '20,184,166' },
  'Product Management': { page: null,                 c: '245,158,11', fg: '#FBBF24', c2: '59,130,246' },
  'Remote Work':        { page: null,                 c: '6,182,212',  fg: '#22D3EE', c2: '59,130,246' },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nice = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const write = (rel, s) => fs.writeFileSync(path.join(ROOT, rel), s);

const queue = (fs.existsSync(QUEUE) ? fs.readdirSync(QUEUE) : [])
  .filter((d) => fs.existsSync(path.join(QUEUE, d, 'post.json')))
  .map((d) => ({ dir: d, ...JSON.parse(fs.readFileSync(path.join(QUEUE, d, 'post.json'), 'utf8')) }))
  .sort((a, b) => a.date.localeCompare(b.date));

if (process.argv.includes('--list')) {
  for (const p of queue) console.log(p.date, p.date <= today ? 'DUE ' : '    ', p.category.padEnd(18), p.slug);
  console.log(queue.length, 'scheduled,', queue.filter((p) => p.date <= today).length, 'due on', today);
  process.exit(0);
}

const card = (p) => {
  const k = CATS[p.category];
  if (!k) throw new Error('unknown category ' + p.category + ' in ' + p.slug);
  return `<a href="/blog/${p.slug}/" class="post-card" data-cat="${esc(p.category)}"><div class="card-top" style="background:linear-gradient(135deg,rgba(${k.c},.18),rgba(${k.c2},.12))"><div class="card-icon" style="background:rgba(${k.c},.14);border:1px solid rgba(${k.c},.28)">${p.icon}</div></div><div class="card-body"><span class="card-cat" style="background:rgba(${k.c},.11);color:${k.fg}">${esc(p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p><div class="card-foot"><div class="card-meta"><span>${nice(p.date)}</span><span>${p.minutes} min</span></div><span class="card-read">Read &rarr;</span></div></div></a>\n`;
};

const insertAfter = (html, marker, text, file) => {
  const i = html.indexOf(marker);
  if (i < 0) throw new Error('marker not found in ' + file + ': ' + marker);
  return html.slice(0, i + marker.length) + '\n' + text + html.slice(i + marker.length).replace(/^\n/, '');
};

const published = [];
for (const p of queue.filter((x) => x.date <= today)) {
  const dest = path.join(ROOT, 'blog', p.slug);
  if (fs.existsSync(dest)) { console.log('skip (already exists):', p.slug); continue; }
  const html = fs.readFileSync(path.join(QUEUE, p.dir, 'index.html'), 'utf8');
  if (!html.includes('</html>')) throw new Error('incomplete page: ' + p.slug);

  // 1. blog index: card at the top of the grid + counts
  let idx = read('blog/index.html');
  if (!idx.includes(`href="/blog/${p.slug}/" class="post-card"`)) {
    idx = insertAfter(idx, '<div class="post-grid" id="post-grid">', card(p), 'blog/index.html');
    idx = idx.replace(/(All Articles <span class="pill-count">)(\d+)/, (m, a, n) => a + (+n + 1));
    const label = CATS[p.category].page
      ? new RegExp(`(href="/blog/${CATS[p.category].page}/" class="cat-pill">[^<]*<span class="pill-count">)(\\d+)`)
      : new RegExp(`(filterCat\\('${p.category}',this\\)">[^<]*<span class="pill-count">)(\\d+)`);
    idx = idx.replace(label, (m, a, n) => a + (+n + 1));
    write('blog/index.html', idx);
  }

  // 2. category page
  const page = CATS[p.category].page;
  if (page) {
    const rel = `blog/${page}/index.html`;
    let cat = read(rel);
    if (!cat.includes(`href="/blog/${p.slug}/"`)) {
      // Category pages use <div class="post-grid" id="cat-grid"> (older pages: no id)
      const gridTag = (cat.match(/<div class="post-grid"(?: id="cat-grid")?>/) || ['<div class="post-grid" id="cat-grid">'])[0];
      cat = insertAfter(cat, gridTag, card(p), rel);
      const n = (cat.match(/class="post-card"/g) || []).length;
      cat = cat.replace(/(<div class="cat-count"(?: id="cat-count")?>)\d+ articles?(<\/div>)/, `$1${n} ${n === 1 ? 'article' : 'articles'}$2`);
      write(rel, cat);
    }
  }

  // 3. sitemap
  let sm = read('sitemap.xml');
  if (!sm.includes(`/blog/${p.slug}/</loc>`)) {
    sm = sm.replace('</urlset>', `  <url>\n    <loc>https://projiq.app/blog/${p.slug}/</loc>\n    <lastmod>${p.date}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n</urlset>`);
    write('sitemap.xml', sm);
  }

  // 4. content calendar: scheduled -> done
  const calRel = 'blog/content-calendar.md';
  write(calRel, read(calRel).split('\n').map((l) => (l.includes(`/blog/${p.slug}/`) ? l.replace(/\| *scheduled *\|/, '| done |') : l)).join('\n'));

  // 5. move the page into place
  fs.mkdirSync(dest, { recursive: true });
  for (const f of fs.readdirSync(path.join(QUEUE, p.dir))) {
    if (f === 'post.json') continue;
    fs.copyFileSync(path.join(QUEUE, p.dir, f), path.join(dest, f));
  }
  fs.rmSync(path.join(QUEUE, p.dir), { recursive: true, force: true });
  published.push(p);
  console.log('published', p.date, p.slug);
}

if (!published.length) { console.log('nothing due on', today, '(' + queue.length + ' scheduled)'); process.exit(0); }

if (process.argv.includes('--commit')) {
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, stdio: 'inherit' });
  git('add', '-A', '_scheduled', 'blog', 'sitemap.xml');
  const titles = published.map((p) => '"' + p.title + '"').join(', ');
  git('commit', '-m', 'New Blog Added ' + titles + '\n\nPublished on schedule by the n8n blog auto-publish workflow.');
  git('push');
  console.log('pushed', published.length);
}
