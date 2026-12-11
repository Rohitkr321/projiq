// Embeds each blog post's YouTube videos (long-form guide and/or Short) once uploaded. Posts without a YouTube id get nothing.
//   node scripts/blog-videos.js                         -> rebuild every post's video block from blog-videos.json
//   node scripts/blog-videos.js --ids a=ID1,b=ID2       -> record new YouTube ids (video slug=id), then rebuild
//   node scripts/blog-videos.js --ids ... --commit      -> also git commit + push if any post changed
// Run by the n8n workflow "Projiq: blog video sync" after the evening upload. Safe to run repeatedly.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const LIST = path.join(__dirname, 'blog-videos.json');
const START = '<!-- projiq-video -->', END = '<!-- /projiq-video -->';
const CHANNEL = 'https://www.youtube.com/@ProjiQApp';
const ID = /^[\w-]{6,20}$/;

const list = JSON.parse(fs.readFileSync(LIST, 'utf8'));
const arg = (k) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] || '' : null; };
const today = new Date().toISOString().slice(0, 10);

// 1. record YouTube ids passed in from the Posts sheet
const ids = arg('--ids');
let listChanged = false;
if (ids) {
  for (const pair of ids.split(',')) {
    const [video, id] = pair.split('=');
    const v = list.find((x) => x.video === video);
    if (!v || !ID.test(id || '') || v.youtube === id) continue;
    v.youtube = id; v.added = today; listChanged = true;
    console.log('new youtube id', video, id);
  }
  if (listChanged) fs.writeFileSync(LIST, '[\n' + list.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n]\n');
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const changed = [];

// 2. rebuild each post's block once: long-form guide (16:9) first, then the Short; nothing without an id.
//    Entries with "format":"long" are full YouTube videos; optional "chapters":[[seconds,"name"],...] become
//    Google "key moments" (Clip markup).
const iso = (s) => 'PT' + (s >= 60 ? Math.floor(s / 60) + 'M' : '') + (s % 60) + 'S';
const allow = 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
const posts = [...new Set(list.map((v) => v.post))];
for (const post of posts) {
  const rel = path.join('blog', post, 'index.html');
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) continue; // post still in _scheduled/, not live yet
  const before = fs.readFileSync(file, 'utf8');
  let html = before
    .replace(new RegExp(START + '[\\s\\S]*?' + END + '\\r?\\n', 'g'), '')
    .replace(/<script type="application\/ld\+json" data-projiq-video>[\s\S]*?<\/script>\r?\n/g, '');
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, post])[1].replace(/<[^>]+>/g, '').trim();
  const vids = list.filter((v) => v.post === post && v.youtube && ID.test(v.youtube))
    .sort((a, b) => (b.format === 'long') - (a.format === 'long'));
  const blocks = [], lds = [];
  for (const v of vids) {
    const yt = v.youtube, long = v.format === 'long';
    const mins = Math.round(v.seconds / 60);
    const frame = long
      ? `<div style="width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000">`
      : `<div style="max-width:320px;margin:0 auto;aspect-ratio:9/16;border-radius:12px;overflow:hidden;background:#000">`;
    const watch = long ? `https://www.youtube.com/watch?v=${yt}` : `https://www.youtube.com/shorts/${yt}`;
    const cap = long ? `Watch the full ${mins}-minute video guide.` : `Prefer video? The key ideas in ${v.seconds} seconds.`;
    blocks.push(`<figure style="margin:8px 0 36px;background:rgba(10,22,40,.75);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:18px 18px 14px">
${frame}<iframe src="https://www.youtube.com/embed/${yt}?rel=0" title="${esc(v.title)}" loading="lazy" allow="${allow}" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen style="width:100%;height:100%;border:0;display:block"></iframe></div>
<figcaption style="font-size:13px;color:rgba(255,255,255,.5);margin-top:12px;text-align:center">${cap} <a href="${watch}" target="_blank" rel="noopener">Watch on YouTube</a> · <a href="${CHANNEL}?sub_confirmation=1" target="_blank" rel="noopener">Subscribe</a></figcaption>
</figure>`);
    const ld = { '@context': 'https://schema.org', '@type': 'VideoObject', name: v.title,
      description: long ? (v.description || `A ${mins}-minute video guide from Projiq: ${h1}.`) : `A ${v.seconds}-second video summary of the Projiq guide: ${h1}.`,
      thumbnailUrl: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, uploadDate: v.added, duration: iso(v.seconds),
      embedUrl: 'https://www.youtube.com/embed/' + yt, url: watch };
    if (long && Array.isArray(v.chapters) && v.chapters.length) {
      ld.hasPart = v.chapters.map(([s, name], i) => ({ '@type': 'Clip', name, startOffset: s,
        endOffset: i + 1 < v.chapters.length ? v.chapters[i + 1][0] : v.seconds, url: `${watch}&t=${s}` }));
    }
    lds.push(ld);
  }
  if (blocks.length) {
    const art = html.indexOf('class="art-body"');
    const h2 = html.indexOf('<h2', art);
    if (art < 0 || h2 < 0) { console.log('SKIP (no article h2):', post); continue; }
    html = html.slice(0, h2) + `${START}\n${blocks.join('\n')}\n${END}\n` + html.slice(h2);
    html = html.replace('</head>', lds.map((ld) => '<script type="application/ld+json" data-projiq-video>' + JSON.stringify(ld) + '</script>\n').join('') + '</head>');
  }
  if (html !== before) { fs.writeFileSync(file, html); changed.push(rel); console.log('updated', post); }
}

// 3. publish
if (process.argv.includes('--commit') && changed.length) {
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, stdio: 'inherit' });
  git('add', path.join('scripts', 'blog-videos.json'), ...changed);
  git('commit', '-m', 'Embed YouTube videos in ' + changed.length + ' blog post(s)\n\nUpdated by the n8n blog video sync after new uploads.');
  git('push');
  console.log('pushed', changed.length);
} else if (!changed.length) console.log('no changes');
