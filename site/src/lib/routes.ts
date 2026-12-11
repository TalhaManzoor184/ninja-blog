import { categories } from './site';
import { getTool, tools } from './tools';
import { pages } from './pages';
export type Match = { kind: 'home' } | { kind: 'category'; key: string } | { kind: 'tool'; slug: string } | { kind: 'page'; slug: string } | { kind: 'notfound' };
export const norm = (p: string) => p.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
// Apache serves directories with a trailing slash, so every URL uses one.
export const href = (p: string) => (norm(p) === '/' ? '/' : norm(p) + '/');
export function matchRoute(p: string): Match {
  const n = norm(p);
  if (n === '/') return { kind: 'home' };
  const c = n.match(/^\/tools\/([^/]+)$/);
  if (c && categories[c[1]]) return { kind: 'category', key: c[1] };
  const s = n.slice(1);
  if (pages[s]) return { kind: 'page', slug: s };
  if (getTool(s)) return { kind: 'tool', slug: s };
  return { kind: 'notfound' };
}
export const routes = ['/', ...Object.keys(categories).map((k) => `/tools/${k}`), ...tools.map((t) => `/${t.slug}`), ...Object.keys(pages).map((k) => `/${k}`)];
