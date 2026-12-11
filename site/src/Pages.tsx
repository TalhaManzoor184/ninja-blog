import { useState } from 'react';
import { pages } from './lib/pages';
import { categories, site } from './lib/site';
import { btn, primary } from './tools/Tools';
import { needsConsent, setConsent } from './lib/consent';
import BlogSection from './components/BlogSection';

const ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT as string) || '/api/contact.php';
const h2 = 'mt-8 text-2xl font-semibold', p = 'mt-3 text-muted', lnk = 'text-brand underline';
const field = 'w-full rounded-lg border border-line bg-transparent px-3 py-2';

function About() {
  const a = site.author;
  return (<>
    <p className={p}>Hi, I am {a.name ? `${a.name}, ` : ''}the founder of {site.name}. I have worked with the Microsoft Power Platform for more than five years, building canvas apps, Power Automate flows and Dynamics 365 solutions for business teams. I am Microsoft certified{a.certifications ? `: ${a.certifications}` : ''}.</p>
    <h2 className={h2}>Why I built {site.name}</h2>
    <p className={p}>On real projects I kept meeting the same small jobs: formatting a JSON response from an HTTP action, decoding a Base64 value in a flow, checking an access token, or finding a missing bracket in a long Power Fx formula. The tools I found were slow, full of ads, or sent my data to a server. So I built my own, tested them on real project data, and made them free.</p>
    <h2 className={h2}>What you will find here</h2>
    <p className={p}>Free developer tools for Power Apps, Power Automate and web development, plus a blog with guides written from hands-on project work.</p>
    <ul className="mt-3 list-disc pl-6 text-muted">{Object.entries(categories).map(([k, c]) => <li key={k}><a className={lnk} href={`/tools/${k}/`}>{c.name}</a>: {c.description}</li>)}</ul>
    <h2 className={h2}>How the tools are built and checked</h2>
    <p className={p}>Every tool runs in your browser, so what you paste is not uploaded to our servers. Each tool page explains how to use the tool, shows an example and lists its limits. For example, the Power Fx checker looks at structure and function usage but does not replace Power Apps Studio, and the JWT decoder reads a token but does not verify its signature.</p>
    <h2 className={h2}>Accuracy and corrections</h2>
    <p className={p}>The platform changes often. I update pages when something changes, and I correct mistakes as soon as I know about them. If you find an error, please tell me on the <a className={lnk} href="/contact/">contact page</a>.</p>
    <h2 className={h2}>Independence and advertising</h2>
    <p className={p}>{site.name} is an independent site. It is not owned by, sponsored by or affiliated with Microsoft. Power Apps, Power Automate and Dynamics 365 are trademarks of Microsoft Corporation. The site may show Google ads to cover running costs. Ads do not change how the tools work or what the guides recommend.</p>
    <h2 className={h2}>Get in touch</h2>
    <p className={p}>Questions, ideas for new tools or feedback? Use the <a className={lnk} href="/contact/">contact page</a>. You can also read the <a className={lnk} href="/privacy-policy/">privacy policy</a> to see how data is handled.</p>
  </>);
}

function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  const [err, setErr] = useState('');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) || '').trim();
    if (get('message').length < 10) { setState('error'); setErr('Please write a message of at least 10 characters.'); return; }
    setState('sending'); setErr('');
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: get('name'), email: get('email'), subject: get('subject'), message: get('message'), website: get('website'), page: location.href }) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset(); setState('ok');
    } catch { setState('error'); setErr(`Sorry, your message could not be sent. Please try again in a few minutes.`); }
  }
  return (
    <form onSubmit={submit} className="panel mt-6 space-y-4">
      <div aria-hidden="true" className="absolute left-[-9999px]"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div><label htmlFor="cn" className="mb-1 block text-sm text-muted">Your name</label><input id="cn" name="name" required maxLength={100} autoComplete="name" className={field} /></div>
      <div><label htmlFor="ce" className="mb-1 block text-sm text-muted">Email address</label><input id="ce" name="email" type="email" required maxLength={200} autoComplete="email" className={field} /></div>
      <div><label htmlFor="cs" className="mb-1 block text-sm text-muted">Subject</label>
        <select id="cs" name="subject" className={field} defaultValue="Feedback">{['Feedback', 'Bug report', 'Tool request', 'Business or advertising', 'Other'].map((o) => <option key={o} className="text-black">{o}</option>)}</select></div>
      <div><label htmlFor="cm" className="mb-1 block text-sm text-muted">Message</label><textarea id="cm" name="message" required minLength={10} maxLength={2000} rows={6} className={field} /></div>
      <div className="flex items-center gap-3">
        <button type="submit" className={primary} disabled={state === 'sending'}>{state === 'sending' ? 'Sending...' : 'Send message'}</button>
        <button type="reset" className={btn} onClick={() => { setState('idle'); setErr(''); }}>Clear</button>
      </div>
      <div role="status" aria-live="polite">
        {state === 'ok' && <p className="rounded-lg bg-green-100 p-3 text-sm text-green-800">Thank you. Your message has been sent.</p>}
        {state === 'error' && <p className="rounded-lg bg-red-100 p-3 text-sm text-red-800">{err}</p>}
      </div>
      <p className="text-sm text-muted">We only use your details to reply to your message. See the <a className={lnk} href="/privacy-policy/">privacy policy</a>.</p>
    </form>
  );
}
const Contact = () => (<>
  <p className={p}>Use this form for questions about a tool, to report a bug or an error in a guide, to suggest a new tool, or for business and advertising enquiries. Please include the page address and, for a tool problem, the name of your browser so we can reproduce it. If your message needs a reply, we will answer by email.</p>
  <ContactForm />
</>);

const Privacy = () => (<>
  <p className="mt-2 text-sm text-muted">Last updated: 18 November 2026</p>
  <p className={p}>This policy explains what information {site.name} handles when you use this website.</p>
  <h2 className={h2}>Your tool input stays in your browser</h2>
  <p className={p}>The tools on this site, such as the JSON formatter, Base64 encoder and JWT decoder, run in your browser. Text, files and tokens you enter into a tool are processed on your device and are not uploaded to our servers.</p>
  <h2 className={h2}>Information you send us</h2>
  <p className={p}>If you use the contact form, we receive your name, email address, subject and message. We use them only to read and answer your message and to keep reasonable records. The form is processed through Microsoft Power Automate, which delivers it to us. Please do not include passwords, tokens or other sensitive data in your message.</p>
  <h2 className={h2}>Server logs</h2>
  <p className={p}>Our web hosting provider may keep standard server logs, such as IP address, browser type and pages requested, for security and troubleshooting.</p>
  <h2 className={h2}>Cookies</h2>
  <p className={p}>The site does not set cookies of its own. Google AdSense shows ads on every page and may set cookies; where the law requires it, for example in the European Economic Area, the UK and Switzerland, Google first shows a consent message and uses your choice. Google Analytics sets cookies only after you accept our analytics banner. See the <a className={lnk} href="/cookie-policy/">Cookie Policy</a>.</p>
  <h2 className={h2}>Advertising and analytics</h2>
  <p className={p}>We use Google Analytics to understand how the site is used, such as which pages are visited and your approximate location, device and browser type. It runs only after you accept the analytics banner, and you can also use the <a className={lnk} href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer">Google Analytics opt-out add-on</a>. We may also show ads from Google AdSense, and Google and its partners may use cookies or similar technologies to show and measure ads. You can manage ad personalization in <a className={lnk} href="https://adssettings.google.com" rel="noopener noreferrer">Google Ad Settings</a>.</p>
  <h2 className={h2}>Google AdSense and third-party advertising</h2>
  <p className={p}>We may use Google AdSense to show ads. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and other sites on the Internet.</p>
  <p className={p}>You can opt out of personalized advertising in <a className={lnk} href="https://adssettings.google.com" rel="noopener noreferrer">Google Ad Settings</a> or at <a className={lnk} href="https://www.aboutads.info" rel="noopener noreferrer">www.aboutads.info</a>. Visitors in regions that require consent see Google's consent message and can change their choice later with the Privacy and cookie settings link that Google shows on the page.</p>
  <h2 className={h2}>Links to other websites</h2>
  <p className={p}>Our pages and blog posts may link to other websites, including Microsoft documentation. We do not control their content or privacy practices, so please read their policies.</p>
  <h2 className={h2}>How long we keep data</h2>
  <p className={p}>We keep contact messages only as long as needed to respond and for reasonable record keeping. Tool input is never stored by us because it stays in your browser.</p>
  <h2 className={h2}>Your choices</h2>
  <p className={p}>You can ask us to delete a message you sent through the <a className={lnk} href="/contact/">contact form</a>. You can also block or clear cookies in your browser settings.</p>
  <h2 className={h2}>Children</h2>
  <p className={p}>This site is not directed at children under 13, and we do not knowingly collect their personal information.</p>
  <h2 className={h2}>Changes to this policy</h2>
  <p className={p}>We may update this policy as the site changes. The date at the top shows when it was last revised.</p>
</>);

const Terms = () => (<>
  <p className="mt-2 text-sm text-muted">Last updated: 4 October 2026</p>
  <p className={p}>By using {site.name} you agree to these terms. If you do not agree, please do not use the site.</p>
  <h2 className={h2}>Using the site</h2>
  <p className={p}>The tools are free to use for lawful purposes. Please do not misuse the site, for example by sending spam through the contact form, trying to break or overload it, or copying it at scale with automated tools.</p>
  <h2 className={h2}>No guarantee of accuracy</h2>
  <p className={p}>The tools, examples and explanations are provided as is. We work to keep them correct, but results, including those of the Power Fx formula checker, may be incomplete or wrong. Check the output before you use it in production and keep backups of important data.</p>
  <h2 className={h2}>Your input</h2>
  <p className={p}>Text you enter into a tool stays in your browser. You are responsible for what you enter and for having the right to use it. You may use the output of the tools in your own projects, including commercial ones.</p>
  <h2 className={h2}>Intellectual property and trademarks</h2>
  <p className={p}>The design, text and code of this site belong to {site.name} or its licensors. Power Apps, Power Automate and Microsoft are trademarks of Microsoft Corporation. This site is independent and is not affiliated with or endorsed by Microsoft.</p>
  <h2 className={h2}>Third-party services and links</h2>
  <p className={p}>The site may show ads or link to services run by others, such as Google and Microsoft. We do not control those services and are not responsible for their content or practices.</p>
  <h2 className={h2}>Disclaimer</h2>
  <p className={p}>The information on {site.name}, including the tools, examples and blog posts, is provided for general information and education. It is not professional, legal or security advice. Test formulas, flows and code in a non-production environment before you use them in production.</p>
  <p className={p}>We do not promise that the content is complete, current or free of errors, and you use it at your own risk. Microsoft products change often, and some features described here may behave differently in your tenant or region.</p>
  <p className={p}>The site may show advertisements, including Google AdSense ads. We do not endorse advertised products or services. Links to other websites are provided for convenience, and we are not responsible for their content.</p>
  <h2 className={h2}>Limitation of liability</h2>
  <p className={p}>To the extent the law allows, {site.name} is not liable for any loss or damage arising from your use of the site or from relying on the output of its tools.</p>
  <h2 className={h2}>Changes and contact</h2>
  <p className={p}>We may update these terms as the site changes. Questions? Use the <a className={lnk} href="/contact/">contact page</a>.</p>
</>);

const Cookies = () => (<>
  <p className="mt-2 text-sm text-muted">Last updated: 18 November 2026</p>
  <p className={p}>Cookies are small files that a website or a third-party service stores in your browser. This page explains how {site.name} uses them.</p>
  <h2 className={h2}>Cookies set by this site</h2>
  <p className={p}>{site.name} does not set cookies of its own. We remember your analytics choice in your browser local storage (an item called pn_consent), which is not sent to our servers.</p>
  <h2 className={h2}>Cookies from advertising and analytics</h2>
  <p className={p}>Google AdSense shows ads on this site and may use cookies to show and measure them. In the European Economic Area, the UK and Switzerland, Google shows a consent message first, certified under the IAB Transparency and Consent Framework, and ads respect your choice there. Google Analytics uses cookies (for example _ga) to measure how the site is used, and is loaded only after you choose Accept in our analytics banner.</p>
  <h2 className={h2}>Changing your choice</h2>
  <p className={p}>To change your ad consent, use the Privacy and cookie settings link that Google shows on the page. {needsConsent ? 'To change your analytics choice, use the button below or the Cookie settings link in the footer. ' : ''}You can also delete cookies in your browser settings. To control ad personalization, visit <a className={lnk} href="https://adssettings.google.com" rel="noopener noreferrer">Google Ad Settings</a>. You can read how Google uses information from sites that use its services at <a className={lnk} href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer">policies.google.com/technologies/partner-sites</a>.</p>
  {needsConsent && <button className={btn + ' mt-3'} onClick={() => setConsent(null)}>Change analytics settings</button>}
</>);

const Blog = () => (<>
  <p className={p}>Guides and tutorials for Power Apps, Power Automate and Power Fx. Search the list below and open a post to read it on our blog.</p>
  <p className="mt-2"><a className={lnk} href={site.blogUrl + '/'}>Visit the blog</a></p>
  <BlogSection />
</>);

export function PageView({ slug }: { slug: string }) {
  const pg = pages[slug];
  return (
    <article className={`mx-auto ${slug === 'blog' ? 'max-w-5xl' : 'max-w-3xl'}`}>
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><a className="underline" href="/">Home</a> / <span aria-current="page">{pg.name}</span></nav>
      <h1 className="mt-2 text-3xl font-bold">{pg.h1}</h1>
      {slug === 'about' && <About />}
      {slug === 'contact' && <Contact />}
      {slug === 'privacy-policy' && <Privacy />}
      {slug === 'blog' && <Blog />}
      {slug === 'terms' && <Terms />}
      {slug === 'cookie-policy' && <Cookies />}
    </article>
  );
}
