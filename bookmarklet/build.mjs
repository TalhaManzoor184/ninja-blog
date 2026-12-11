// Minifies ninja-pane.js into a javascript: bookmarklet.  node bookmarklet/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { minify } from 'terser';
const dir = path.dirname(new URL(import.meta.url).pathname);
const src = fs.readFileSync(path.join(dir, 'ninja-pane.js'), 'utf8');
const { code } = await minify(src, { compress: { passes: 2 }, mangle: true, format: { comments: false, ascii_only: true } });
const url = 'javascript:' + encodeURIComponent(code).replace(/%20/g, ' ');
fs.mkdirSync(path.join(dir, 'dist'), { recursive: true });
fs.writeFileSync(path.join(dir, 'dist', 'ninja-pane.min.js'), code + '\n');
fs.writeFileSync(path.join(dir, 'dist', 'ninja-pane.bookmarklet.txt'), url + '\n');
fs.writeFileSync(path.join(dir, '..', 'site', 'src', 'data', 'ninja-pane.json'), JSON.stringify({ bookmarklet: url, size: url.length }) + '\n');
console.log(`minified ${code.length} chars, bookmarklet ${url.length} chars`);
