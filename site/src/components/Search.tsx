import { useEffect, useRef, useState } from 'react';
import { tools } from '../lib/tools';
import { href } from '../lib/routes';
export default function Search() {
  const [q, setQ] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  // Press "/" anywhere on the page to jump to the search box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const s = q.trim().toLowerCase();
  const hits = s ? tools.filter((t) => [t.name, t.primaryKeyword, ...t.secondaryKeywords].join(' ').toLowerCase().includes(s)).slice(0, 8) : [];
  return (
    <div className="mx-auto max-w-xl">
      <label htmlFor="q" className="sr-only">Search developer tools</label>
      <input ref={ref} id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools, e.g. json, base64, power fx... (press /)"
        onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) location.href = href('/' + hits[0].slug); }}
        className="w-full rounded-xl border-0 bg-white px-4 py-3 text-[#1d1220] shadow-lg" />
      {s && <ul className="mt-2 rounded-xl bg-white text-left text-[#1d1220] shadow-lg" aria-live="polite">
        {hits.length ? hits.map((h) => <li key={h.slug}><a className="block px-4 py-2 hover:bg-line/40" href={href('/' + h.slug)}>{h.name}</a></li>) : <li className="px-4 py-2 text-neutral-500">No tools found.</li>}
      </ul>}
    </div>
  );
}
