// Embeds each blog post's YouTube Short once it has been uploaded. Posts without a YouTube id get nothing.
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

// 2. rebuild each post's block: YouTube embed when there is an id, nothing otherwise
for (const v of list) {
  const rel = path.join('blog', v.post, 'index.html');
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) continue; // post still in _scheduled/, not live yet
  const before = fs.readFileSync(file, 'utf8');
  let html = before
    .replace(new RegExp(START + '[\\s\\S]*?' + END + '\\n', 'g'), '')
    .replace(/<script type="application\/ld\+json" data-projiq-video>[\s\S]*?<\/script>\n/g, '');

  if (v.youtube && ID.test(v.youtube)) {
    const yt = v.youtube;
    const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [, v.title])[1].replace(/<[^>]+>/g, '').trim();
    const block = `${START}
<figure style="margin:8px 0 36px;background:rgba(10,22,40,.75);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:18px 18px 14px">
<div style="max-width:320px;margin:0 auto;aspect-ratio:9/16;border-radius:12px;overflow:hidden;background:#000"><iframe src="https://www.youtube.com/embed/${yt}?rel=0" title="${esc(v.title)}" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen style="width:100%;height:100%;border:0;display:block"></iframe></div>
<figcaption style="font-size:13px;color:rgba(255,255,255,.5);margin-top:12px;text-align:center">Prefer video? The key ideas in ${v.seconds} seconds. <a href="https://www.youtube.com/shorts/${yt}" target="_blank" rel="noopener">Watch on YouTube</a> · <a href="${CHANNEL}?sub_confirmation=1" target="_blank" rel="noopener">Subscribe</a></figcaption>
</figure>
${END}
`;
    const ld = { '@context': 'https://schema.org', '@type': 'VideoObject', name: v.title, description: `A ${v.seconds}-second video summary of the Projiq guide: ${h1}.`, thumbnailUrl: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`, uploadDate: v.added, duration: 'PT' + v.seconds + 'S', embedUrl: 'https://www.youtube.com/embed/' + yt, url: 'https://www.youtube.com/shorts/' + yt };
    const art = html.indexOf('class="art-body"');
    const h2 = html.indexOf('<h2', art);
    if (art < 0 || h2 < 0) { console.log('SKIP (no article h2):', v.post); continue; }
    html = html.slice(0, h2) + block + html.slice(h2);
    html = html.replace('</head>', '<script type="application/ld+json" data-projiq-video>' + JSON.stringify(ld) + '</script>\n</head>');
  }

  if (html !== before) { fs.writeFileSync(file, html); changed.push(rel); console.log('updated', v.post); }
}

// 3. publish
if (process.argv.includes('--commit') && changed.length) {
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, stdio: 'inherit' });
  git('add', path.join('scripts', 'blog-videos.json'), ...changed);
  git('commit', '-m', 'Embed YouTube Shorts in ' + changed.length + ' blog post(s)\n\nUpdated by the n8n blog video sync after new uploads.');
  git('push');
  console.log('pushed', changed.length);
} else if (!changed.length) console.log('no changes');
