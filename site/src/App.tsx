import AdSlot from './components/AdSlot';
import Search from './components/Search';
import { categories, site } from './lib/site';
import { getTool, tools } from './lib/tools';
import { href, matchRoute } from './lib/routes';
import { ui } from './tools/registry';
import { PageView } from './Pages';
import ConsentBanner from './components/ConsentBanner';
import { needsConsent, setConsent } from './lib/consent';
import postsSnapshot from './data/posts.json';
const A = ({ to, children, className = 'text-brand' }: { to: string; children: React.ReactNode; className?: string }) => <a className={className} href={href(to)}>{children}</a>;
const h2 = 'mt-8 text-2xl font-semibold';
const FL = ({ to, children }: { to: string; children: React.ReactNode }) => <A to={to} className="text-muted hover:text-brand hover:underline">{children}</A>;
const Crumbs = ({ items }: { items: [string, string?][] }) => (
  <nav aria-label="Breadcrumb" className="text-sm text-muted">{items.map(([n, p], i) => <span key={n}>{i > 0 && ' / '}{p ? <A to={p} className="underline">{n}</A> : <span aria-current="page">{n}</span>}</span>)}</nav>
);
const Card = ({ slug }: { slug: string }) => { const t = getTool(slug)!; return (
  <li className="card"><A to={'/' + t.slug} className="text-brand after:absolute after:inset-0"><span className="font-semibold">{t.name}</span></A><p className="mt-1 text-sm text-muted">{t.metaDescription}</p></li>); };

const glyph: Record<string, string> = { 'dynamics-365': 'D', 'power-fx': 'fx', color: '◐', json: '{ }', encoding: '⇄', security: '#', 'web-development': '</>' };
const popular = ['dynamics-365-ninja-pane', 'power-fx-cheat-sheet', 'power-fx-formula-checker', 'json-formatter', 'base64-decoder', 'color-picker'];
const homeFaqs = [
  { q: 'How can I see Dynamics 365 schema names without a Chrome extension?', a: 'Use the Ninja Pane bookmarklet. Drag it to your bookmarks bar once, open a Dynamics 365 record and click the bookmark to see logical names, schema names, the record ID and choice values. Nothing is installed.' },
  { q: 'Are these developer tools really free?', a: 'Yes. Every tool on PowerApps Ninja is free to use and needs no sign-up.' },
  { q: 'Is my data uploaded anywhere?', a: 'No. The tools run in your browser, so pasted JSON, tokens and text stay on your device.' },
  { q: 'Can I use them for Power Apps and Power Automate work?', a: 'Yes. Format the JSON returned by a flow, decode a Base64 value from a connector, or test a pattern before you use it in your app.' },
  { q: 'Which tools are available?', a: 'Power Fx tools (cheat sheet, formula checker and SVG to Power Fx), color tools (color picker, HEX to RGB and RGB to HEX), JSON formatter, validator and minifier, Base64 and URL encoders and decoders, a hex converter, a JWT decoder, UUID and SHA-256 generators, a Unix timestamp converter and a regex tester. More are added over time.' },
];
const Logo = () => (
  <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#742774" /><rect y="24" width="64" height="16" fill="#fff" /><circle cx="24" cy="32" r="3.5" fill="#742774" /><circle cx="40" cy="32" r="3.5" fill="#742774" /></svg>
);
function Home() {
  return (<>
    <section className="hero rounded-3xl px-6 py-14 text-center text-white">
      <p className="text-sm font-semibold uppercase tracking-widest text-white/80">{site.name}</p>
      <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">Free Online Power Apps Developer Tools</h1>
      <p className="mx-auto my-4 max-w-2xl text-white/90">Format JSON for Power Automate, check Power Fx formulas, pick colors and decode tokens in seconds. Free tools that run privately in your browser.</p>
      <Search />
      <ul className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm"><li className="text-white/80">Popular:</li>{['json-formatter', 'power-fx-formula-checker', 'color-picker', 'base64-decoder', 'jwt-decoder'].map((s) => <li key={s}><a className="rounded-full bg-white/15 px-3 py-1 hover:bg-white/25" href={href('/' + s)}>{getTool(s)!.name}</a></li>)}</ul>
    </section>
    <section className="mt-12" aria-labelledby="pt"><h2 id="pt" className="mb-4 text-2xl font-semibold">Popular tools</h2>
      <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">{popular.map((s) => <Card key={s} slug={s} />)}</ul></section>
    <section id="tools" className="mt-12 scroll-mt-20" aria-labelledby="cats"><h2 id="cats" className="mb-1 text-2xl font-semibold">All tools by category</h2>
      <p className="mb-4 text-muted">Every tool is one click away.</p>
      <ul className="grid gap-4 md:grid-cols-2">{Object.entries(categories).map(([k, c]) => (
        <li key={k} className="card"><div className="flex items-center gap-3"><span className="badge" aria-hidden="true">{glyph[k]}</span><h3 className="text-lg font-semibold"><A to={`/tools/${k}`}>{c.name}</A></h3></div>
          <p className="mt-2 text-sm text-muted">{c.description}</p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">{tools.filter((t) => t.category === k).map((t) => <li key={t.slug}><A to={'/' + t.slug}>{t.name}</A></li>)}</ul></li>))}</ul></section>
    {site.blogUrl && (postsSnapshot as { id: number; title: string; url: string; date: string; excerpt: string }[]).length > 0 && (
      <section className="mt-12" aria-labelledby="guides">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="guides" className="text-2xl font-semibold">Latest guides</h2>
          <a href={href('/blog/')} className="text-sm text-brand hover:underline">All guides →</a>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {(postsSnapshot as { id: number; title: string; url: string; date: string; excerpt: string }[]).slice(0, 6).map((p) => (
            <li key={p.id} className="card">
              <h3 className="font-semibold"><a href={p.url} className="text-brand after:absolute after:inset-0">{p.title}</a></h3>
              {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{p.excerpt}</p>}
            </li>
          ))}
        </ul>
      </section>
    )}
    <section className="mt-12" aria-labelledby="how"><h2 id="how" className="mb-4 text-2xl font-semibold">How it works</h2>
      <ol className="grid gap-4 md:grid-cols-3">{[['Pick a tool', 'Search above or browse the categories.'], ['Paste your data', 'Type or paste it in. Nothing is uploaded.'], ['Copy the result', 'Use the copy button or download the output.']].map(([t, d], i) => <li key={t} className="panel flex gap-3"><span className="badge shrink-0" aria-hidden="true">{i + 1}</span><div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></div></li>)}</ol></section>
    <section className="mt-12" aria-labelledby="why"><h2 id="why" className="mb-4 text-2xl font-semibold">Why use {site.name}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {[['Private by design', 'Processing happens locally in your browser, so API responses, tokens and config files are never uploaded.'],
          ['Fast, focused pages', 'Each tool has its own lightweight page with examples and answers, and no account is needed.'],
          ['Built for makers', 'Handy for Power Apps, Power Automate and web projects where you constantly inspect JSON, encodings and tokens.']].map(([t, d]) => <div key={t} className="panel"><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></div>)}
      </div></section>
    <section className="mt-12" aria-labelledby="free">
      <h2 id="free" className="mb-3 text-2xl font-semibold">Free online tools for Power Apps makers and developers</h2>
      <p className="max-w-3xl text-muted">{site.name} brings together the small utilities you use every day: a <A to="/json-formatter">JSON formatter</A> and <A to="/json-validator">validator</A> for API and flow responses, <A to="/base64-encoder">Base64</A> and <A to="/url-encoder">URL encoders</A>, a <A to="/hex-converter">hex converter</A>, a <A to="/jwt-decoder">JWT decoder</A>, a <A to="/regex-tester">regex tester</A>, a <A to="/color-picker">color picker</A> with <A to="/hex-to-rgb">hex to RGB</A> conversion, and a <A to="/power-fx-cheat-sheet">Power Fx cheat sheet</A> with a <A to="/power-fx-formula-checker">formula checker</A> for canvas apps.</p></section>
    <section className="mt-12" aria-labelledby="faq"><h2 id="faq" className="mb-4 text-2xl font-semibold">Frequently asked questions</h2>
      {homeFaqs.map((f) => <details key={f.q} className="panel mt-2"><summary className="cursor-pointer font-medium">{f.q}</summary><p className="mt-2 text-muted">{f.a}</p></details>)}</section>
  </>);
}
function Category({ k }: { k: string }) {
  const c = categories[k];
  return (<div><Crumbs items={[['Home', '/'], [c.name]]} /><h1 className="mt-2 text-3xl font-bold">{c.name}</h1>
    {c.intro.map((p) => <p key={p} className="mt-3 max-w-3xl text-muted">{p}</p>)}
    <ul className="mt-6 grid gap-3 sm:grid-cols-2">{tools.filter((t) => t.category === k).map((t) => <Card key={t.slug} slug={t.slug} />)}</ul></div>);
}
function ToolPage({ slug }: { slug: string }) {
  const t = getTool(slug)!; const UI = ui[slug]; const related = t.relatedTools.map(getTool).filter(Boolean);
  return (<article>
    <Crumbs items={[['Home', '/'], [categories[t.category].name, `/tools/${t.category}`], [t.name]]} />
    <h1 className="mt-2 text-3xl font-bold">{t.name}</h1>
    <p className="mt-2 max-w-3xl text-muted">{t.introduction}</p>
    <p className="mt-2 text-sm text-muted">Also known as: {t.secondaryKeywords.join(', ')}.</p>
    {UI && <div className="panel mt-6"><UI /></div>}
    <AdSlot />
    <h2 className={h2}>Features</h2><ul className="mt-2 list-disc pl-6">{t.features.map((f) => <li key={f}>{f}</li>)}</ul>
    <h2 className={h2}>How to use the {t.name}</h2><ol className="mt-2 list-decimal pl-6">{t.howTo.map((s) => <li key={s}>{s}</li>)}</ol>
    {t.useCase && <><h2 className={h2}>{t.useCaseTitle}</h2>{t.useCase.map((x) => <p key={x} className="mt-3 max-w-3xl">{x}</p>)}</>}
    <h2 className={h2}>Example input and output</h2>
    {t.examples.map((e) => <div key={e.title} className="mt-2"><h3 className="font-semibold">{e.title}</h3><pre className="overflow-x-auto rounded-lg border border-line p-3 text-sm">{e.code}</pre></div>)}
    <h2 className={h2}>Frequently asked questions</h2>
    {t.faqs.map((f) => <details key={f.q} className="mt-2 rounded-lg border border-line p-3"><summary className="cursor-pointer font-medium">{f.q}</summary><p className="mt-2 text-muted">{f.a}</p></details>)}
    {t.whyUs && <><h2 className={h2}>Why use {site.name}?</h2><p className="mt-3 max-w-3xl">{t.whyUs}</p></>}
    {related.length > 0 && <><h2 className={h2}>Related tools</h2><ul className="mt-2 flex flex-wrap gap-3">{related.map((r) => <li key={r!.slug}><A to={'/' + r!.slug}>{r!.name}</A></li>)}</ul></>}
  </article>);
}
export default function App({ path }: { path: string }) {
  const m = matchRoute(path);
  return (<>
    <a href="#main" className="sr-only focus:not-sr-only focus:p-2">Skip to content</a>
    <ConsentBanner />
    <header className="sticky top-0 z-10 border-b border-line bg-bg/90 backdrop-blur"><nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-3">
      <a href="/" className="mr-2 flex items-center gap-2 text-lg font-bold"><Logo />{site.name}</a>
      {Object.entries(categories).map(([k, c]) => <A key={k} to={`/tools/${k}`} className="text-sm hover:text-brand">{c.name.replace(/ Tools$/, '')}</A>)}
      {site.blogUrl && <A to="/blog" className="ml-auto rounded-full bg-brand px-4 py-1 text-sm font-semibold text-onbrand">Blog</A>}
    </nav></header>
    <main id="main" className="mx-auto max-w-5xl px-4 py-8">
      {m.kind === 'home' && <Home />}
      {m.kind === 'category' && <Category k={m.key} />}
      {m.kind === 'tool' && <ToolPage slug={m.slug} />}
      {m.kind === 'page' && <PageView slug={m.slug} />}
      {m.kind === 'notfound' && <div className="py-16 text-center"><h1 className="text-3xl font-bold">Page not found</h1><p className="mt-2 text-muted">That page does not exist. <a className="text-brand" href="/">Browse all tools</a>.</p></div>}
    </main>
    <footer className="mt-16 border-t-4 border-brand bg-card">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-4">
        <div className="sm:col-span-2 md:col-span-1">
          <a href="/" className="flex items-center gap-2 text-lg font-bold"><Logo />{site.name}</a>
          <p className="mt-3 text-sm text-muted">Free, private tools for Power Apps makers and developers. Everything runs in your browser.</p>
        </div>
        <nav aria-label="Categories"><p className="font-semibold">Categories</p>
          <ul className="mt-3 space-y-2 text-sm">{Object.entries(categories).map(([k, c]) => <li key={k}><FL to={`/tools/${k}`}>{c.name}</FL></li>)}</ul></nav>
        <nav aria-label="Popular tools"><p className="font-semibold">Popular tools</p>
          <ul className="mt-3 space-y-2 text-sm">{popular.map((s) => <li key={s}><FL to={'/' + s}>{getTool(s)!.name}</FL></li>)}</ul></nav>
        <nav aria-label="Company"><p className="font-semibold">Company</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><FL to="/about">About</FL></li>
            {site.blogUrl && <li><FL to="/blog">Blog</FL></li>}
            <li><FL to="/contact">Contact</FL></li>
            <li><FL to="/privacy-policy">Privacy Policy</FL></li>
            <li><FL to="/terms">Terms &amp; Conditions</FL></li>
            <li><FL to="/cookie-policy">Cookie Policy</FL></li>
            {needsConsent && <li><button className="text-muted hover:text-brand hover:underline" onClick={() => setConsent(null)}>Cookie settings</button></li>}
          </ul></nav>
      </div>
      <div className="border-t border-line"><div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm text-muted">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <p>Power Apps and Power Automate are trademarks of Microsoft. This site is not affiliated with Microsoft.</p></div></div>
    </footer>
  </>);
}
