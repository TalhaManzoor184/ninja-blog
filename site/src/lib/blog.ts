export type Post = { id: number; title: string; url: string; date: string; excerpt: string };
const decode = (s: string) => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };
function map(p: any): Post {
  return { id: p.id, title: decode(p.title?.rendered || ''), url: p.link, date: p.date,
    excerpt: decode((p.excerpt?.rendered || '').replace(/<[^>]*>/g, '')).trim().slice(0, 140) };
}
// Browser-side refresh so new posts appear without rebuilding. Fails quietly if the REST API blocks cross-site requests.
export async function fetchPosts(base: string): Promise<Post[]> {
  const out: Post[] = []; let total = 1;
  for (let page = 1; page <= total && page <= 5; page++) {
    const r = await fetch(`${base}/wp-json/wp/v2/posts?per_page=100&page=${page}&_fields=id,date,link,title,excerpt`);
    if (!r.ok) break;
    total = +(r.headers.get('X-WP-TotalPages') || 1);
    (await r.json()).forEach((p: any) => out.push(map(p)));
  }
  return out;
}
