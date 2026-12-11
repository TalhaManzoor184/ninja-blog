import { categories, site } from './site';
import { getTool } from './tools';
import { pages } from './pages';
import { href, matchRoute } from './routes';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ctx = 'https://schema.org';
const crumbs = (items: { name: string; path: string }[]) => ({ '@context': ctx, '@type': 'BreadcrumbList',
  itemListElement: items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.name, item: site.url + href(i.path) })) });
export function headFor(path: string): string {
  const m = matchRoute(path);
  let title = 'Page not found | ' + site.name, description = 'This page does not exist.', noindex = true;
  let schemas: object[] = [];
  if (m.kind === 'home') {
    title = `Power Apps Developer Tools: Free JSON, Base64 & JWT | ${site.name}`; noindex = false;
    description = 'Free Power Apps developer tools: JSON formatter for Power Automate, Power Fx checker, Base64 and JWT decoders, color picker and more. Private and in your browser.';
    schemas = [{ '@context': ctx, '@type': 'WebSite', name: site.name, url: site.url + '/' }, { '@context': ctx, '@type': 'Organization', name: site.name, url: site.url + '/' }];
  } else if (m.kind === 'category') {
    const c = categories[m.key]; title = c.title; description = c.description; noindex = false;
    schemas = [crumbs([{ name: 'Home', path: '/' }, { name: c.name, path: `/tools/${m.key}` }])];
  } else if (m.kind === 'tool') {
    const t = getTool(m.slug)!; title = t.title; description = t.metaDescription; noindex = false;
    schemas = [
      { '@context': ctx, '@type': 'SoftwareApplication', name: t.name, url: site.url + href('/' + t.slug), applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      { '@context': ctx, '@type': 'FAQPage', mainEntity: t.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      crumbs([{ name: 'Home', path: '/' }, { name: categories[t.category].name, path: `/tools/${t.category}` }, { name: t.name, path: '/' + t.slug }]),
    ];
  }
  if (m.kind === 'page') {
    const pg = pages[m.slug]; title = pg.title; description = pg.description; noindex = false;
    schemas = [{ '@context': ctx, '@type': m.slug === 'about' ? 'AboutPage' : m.slug === 'contact' ? 'ContactPage' : m.slug === 'blog' ? 'CollectionPage' : 'WebPage', name: pg.h1, url: site.url + href('/' + m.slug) },
      crumbs([{ name: 'Home', path: '/' }, { name: pg.name, path: '/' + m.slug }])];
  }
  const url = site.url + href(path);
  const h = [`<title>${esc(title)}</title>`, `<meta name="description" content="${esc(description)}">`];
  h.push('<meta name="theme-color" content="#742774">', '<link rel="icon" href="/favicon.svg" type="image/svg+xml">');
  if (noindex) h.push('<meta name="robots" content="noindex">');
  else h.push(`<link rel="canonical" href="${url}">`, `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${url}">`, `<meta property="og:site_name" content="${site.name}">`, '<meta property="og:type" content="website">', '<meta property="og:locale" content="en_US">', '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">', `<link rel="alternate" hreflang="en" href="${url}">`, `<link rel="alternate" hreflang="x-default" href="${url}">`,
    '<meta name="twitter:card" content="summary">', `<meta name="twitter:title" content="${esc(title)}">`, `<meta name="twitter:description" content="${esc(description)}">`);
  for (const s of schemas) h.push(`<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`);
  if (site.adsense) h.push(`<meta name="google-adsense-account" content="${site.adsense}">`,
    `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsense}" crossorigin="anonymous"></script>`);
  return h.join('\n');
}
