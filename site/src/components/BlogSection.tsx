import { useEffect, useMemo, useState } from 'react';
import { site } from '../lib/site';
import { btn } from '../tools/Tools';
import { fetchPosts, type Post } from '../lib/blog';
import snapshot from '../data/posts.json';

const STEP = 24;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const safe = (u: string) => (/^https?:\/\//i.test(u) ? u : '');
const fmt = (iso: string) => { const [y, m, d] = iso.slice(0, 10).split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };

// Posts saved at build time (so they are in the prerendered HTML) are refreshed in the browser.
export default function BlogSection() {
  const base = site.blogUrl;
  const [posts, setPosts] = useState<Post[]>(snapshot as Post[]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(STEP);
  useEffect(() => {
    if (!base) return;
    fetchPosts(base).then((p) => { if (p.length) setPosts(p); }).catch(() => { /* keep snapshot */ }).finally(() => setLoading(false));
  }, [base]);
  const s = q.trim().toLowerCase();
  const list = useMemo(() => posts.filter((p) => safe(p.url) && (!s || (p.title + ' ' + p.excerpt).toLowerCase().includes(s))), [posts, s]);
  if (!base) return null;
  const visible = s ? list : list.slice(0, shown);
  return (
    <section className="mt-6" aria-label="Blog posts">
      {posts.length > 0 && (<>
        <label htmlFor="bq" className="sr-only">Search blog posts</label>
        <input id="bq" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search blog posts..." className="mt-4 w-full max-w-md rounded-xl border border-line bg-transparent px-4 py-2" />
        <p className="mt-2 text-sm text-muted" aria-live="polite">{s ? `${list.length} of ${posts.length} posts` : `${posts.length} posts`}</p>
      </>)}
      {posts.length === 0 && <p className="mt-4 text-muted" aria-live="polite">{loading ? 'Loading posts...' : 'The post list could not be loaded right now.'} <a className="text-brand underline" href={base + '/'}>Open the blog</a>.</p>}
      {posts.length > 0 && list.length === 0 && <p className="mt-4 text-muted">No posts match your search.</p>}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {visible.map((p) => (
          <li key={p.id} className="card">
            <h3 className="font-semibold"><a href={p.url} className="text-brand after:absolute after:inset-0">{p.title}</a></h3>
            <time className="mt-1 block text-xs text-muted" dateTime={p.date}>{fmt(p.date)}</time>
            {p.excerpt && <p className="mt-2 line-clamp-3 text-sm text-muted">{p.excerpt}</p>}
          </li>
        ))}
      </ul>
      {!s && list.length > shown && <button className={btn + ' mt-4'} onClick={() => setShown(shown + STEP)}>Show more ({list.length - shown} left)</button>}
      {!s && list.length > shown && (
        <nav aria-label="All guides" className="mt-10">
          <h2 className="text-xl font-semibold">All guides</h2>
          <ul className="mt-3 columns-1 gap-8 text-sm sm:columns-2">
            {list.slice(shown).map((p) => <li key={p.id} className="mb-2 break-inside-avoid"><a href={p.url} className="text-brand hover:underline">{p.title}</a></li>)}
          </ul>
        </nav>
      )}
    </section>
  );
}
