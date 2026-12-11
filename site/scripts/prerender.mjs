import fs from 'node:fs';
import path from 'node:path';
import { render, routes, href, site } from '../dist-server/entry-server.js';
const tpl = fs.readFileSync('dist/index.html', 'utf8');
const page = (p) => { const { html, head } = render(p); return tpl.replace('<!--head-tags-->', head).replace('<!--app-html-->', html); };
for (const p of routes) {
  const file = p === '/' ? 'dist/index.html' : `dist${p}/index.html`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(p));
}
fs.writeFileSync('dist/404.html', page('/404-not-found'));
fs.writeFileSync('dist/tools-sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `<url><loc>${site.url}${href(r)}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /search\nDisallow: /api/\n\nSitemap: ${site.url}/tools-sitemap.xml\nSitemap: ${site.url}/sitemap.xml\n`);
if (site.adsense) fs.writeFileSync('dist/ads.txt', `google.com, ${site.adsense.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);
fs.rmSync('dist-server', { recursive: true, force: true });
console.log(`Prerendered ${routes.length} pages + 404, tools-sitemap.xml, robots.txt`);
