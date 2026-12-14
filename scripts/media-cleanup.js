// Removes videos from media/ once every post that uses them is published, to keep the site and server small.
//   node scripts/media-cleanup.js --files projiq-a.mp4,projiq-b.mp4            -> dry run: say what would go
//   node scripts/media-cleanup.js --files projiq-a.mp4,projiq-b.mp4 --commit   -> git rm + commit + push
// Run by the n8n workflow "Projiq: media cleanup", which only passes files whose Posts rows are all posted.
// Extra safety here: a video listed in blog-videos.json is kept until its YouTube id is recorded,
// so the blog never loses a video before the YouTube embed replaces it.
// Git history still holds old files; that does not grow once they are gone.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const MEDIA = path.join(ROOT, 'media');
const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'blog-videos.json'), 'utf8'));
const arg = (k) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] || '' : null; };
const commit = process.argv.includes('--commit');
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim();

const asked = String(arg('--files') || '').split(',').map((f) => f.trim()).filter(Boolean);
const gone = [];
for (const f of asked) {
  if (!/^projiq-[\w-]+\.mp4$/.test(f)) { console.log('skip (bad name)', f); continue; }
  if (!fs.existsSync(path.join(MEDIA, f))) continue;
  const slug = f.slice('projiq-'.length, -'.mp4'.length);
  const waiting = list.find((v) => v.video === slug && !v.youtube);
  if (waiting) { console.log('skip (blog still waiting for its YouTube id)', f); continue; }
  gone.push(f);
}
if (!gone.length) { console.log('nothing to remove'); process.exit(0); }
for (const f of gone) console.log((commit ? 'removed ' : 'would remove ') + f);
if (!commit) process.exit(0);

git('rm', '-q', ...gone.map((f) => 'media/' + f));
git('commit', '-q', '-m', 'Media cleanup: remove published videos\n\n' + gone.join('\n'));
git('push', '-q');
console.log('pushed');
