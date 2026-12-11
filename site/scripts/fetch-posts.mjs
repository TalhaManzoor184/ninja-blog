// Downloads your WordPress posts at build time so they are part of the prerendered Blog page (good for SEO).
import fs from 'node:fs';
const env = { ...process.env };
for (const f of ['.env', '.env.production']) {
  try {
    for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
      const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (m && !(m[1] in process.env)) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  } catch { /* file missing */ }
}
const base = (env.VITE_BLOG_URL || '').replace(/\/$/, '');
if (!base) { console.log('VITE_BLOG_URL is not set: skipping blog fetch.'); process.exit(0); }
const ent = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—' };
const decode = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&([a-z]+);/gi, (m, n) => ent[n] ?? m);
const strip = (h) => h.replace(/<[^>]*>/g, '');
const map = (p) => ({ id: p.id, title: decode(p.title?.rendered || ''), url: p.link, date: p.date, excerpt: decode(strip(p.excerpt?.rendered || '')).trim().slice(0, 140) });
try {
  const posts = []; let total = 1;
  for (let page = 1; page <= total && page <= 5; page++) {
    const r = await fetch(`${base}/wp-json/wp/v2/posts?per_page=100&page=${page}&_fields=id,date,link,title,excerpt`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    total = +(r.headers.get('x-wp-totalpages') || 1);
    for (const p of await r.json()) posts.push(map(p));
  }
  fs.writeFileSync('src/data/posts.json', JSON.stringify(posts, null, 1));
  console.log(`Saved ${posts.length} blog posts.`);
} catch (e) { console.warn('Could not fetch blog posts, keeping existing data:', e.message); }
