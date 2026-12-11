import { useState } from 'react';
import { FUNCS, EXTRA } from './powerfx-data';
import { btn, primary, Privacy } from './Tools';

/* ---------- Cheat sheet ---------- */
export function PowerFxReference() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [copied, setCopied] = useState('');
  const cats = ['All', ...new Set(FUNCS.map((f) => f.cat))];
  const s = q.trim().toLowerCase();
  const list = FUNCS.filter((f) => (cat === 'All' || f.cat === cat) && (!s || (f.name + ' ' + f.desc).toLowerCase().includes(s)));
  function copy(name: string, text: string) {
    navigator.clipboard?.writeText(text);
    setCopied(name);
    setTimeout(() => setCopied(''), 1200);
  }
  return (
    <section aria-label="Power Fx function reference" className="my-2">
      <label htmlFor="fxq" className="sr-only">Search Power Fx functions</label>
      <input id="fxq" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search functions, e.g. filter, date, collection..."
        className="w-full rounded-xl border border-line bg-transparent px-4 py-3" />
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {cats.map((c) => <button key={c} aria-pressed={cat === c} className={cat === c ? primary : btn} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <p className="mt-3 text-sm text-muted" aria-live="polite">{list.length} function{list.length === 1 ? '' : 's'}</p>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {list.map((f) => (
          <li key={f.name} id={f.name.toLowerCase()} className="card">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">{f.name}</h3>
              <span className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">{f.cat}</span>
            </div>
            <code className="mt-1 block break-words text-sm text-brand">{f.name}({f.args})</code>
            <p className="mt-2 text-sm text-muted">{f.desc}</p>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-line p-2 text-sm">{f.example}</pre>
            <button className={btn + ' mt-2'} onClick={() => copy(f.name, f.example)}>{copied === f.name ? 'Copied' : 'Copy example'}</button>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="mt-4 text-muted">No functions match. Try a shorter search.</p>}
    </section>
  );
}

/* ---------- Formula checker ---------- */
type Issue = { sev: 'error' | 'warning'; line: number; col: number; msg: string };
const byName = new Map(FUNCS.map((f) => [f.name, f]));
const known = new Set([...FUNCS.map((f) => f.name), ...EXTRA]);
const lowerMap = new Map([...known].map((n) => [n.toLowerCase(), n]));
function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function suggest(n: string) {
  let best = '', bd = 3;
  if (n.length < 3) return '';
  for (const k of known) { const d = lev(n.toLowerCase(), k.toLowerCase()); if (d < bd) { bd = d; best = k; } }
  return best;
}
type Frame = { ch: string; i: number; fn?: string; commas: number; content: boolean };
export function checkFormula(src: string): Issue[] {
  const out: Issue[] = [];
  const pos = (i: number) => { const b = src.slice(0, i).split('\n'); return { line: b.length, col: b[b.length - 1].length + 1 }; };
  const add = (sev: Issue['sev'], i: number, msg: string) => out.push({ sev, ...pos(i), msg });
  const st: Frame[] = [];
  const mark = () => { if (st.length) st[st.length - 1].content = true; };
  const pair: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (/\s/.test(c)) continue;
    if (c === '/' && src[i + 1] === '/') { const e = src.indexOf('\n', i); if (e < 0) break; i = e; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); if (e < 0) { add('error', i, 'This comment is never closed.'); break; } i = e + 1; continue; }
    if (c === '"' || c === "'") {
      let j = i + 1;
      for (; j < src.length; j++) { if (src[j] === c) { if (src[j + 1] === c) { j++; continue; } break; } }
      if (j >= src.length) { add('error', i, c === '"' ? 'This text string is missing its closing quote.' : 'This quoted name is missing its closing apostrophe.'); break; }
      mark(); i = j; continue;
    }
    if (/[“”‘’]/.test(c)) { add('error', i, 'Curly quote found (often copied from Word or email). Use a straight quote instead.'); mark(); continue; }
    if (c === '=' && src[i + 1] === '=') { add('error', i, 'Power Fx compares with a single =, not ==.'); mark(); i++; continue; }
    if (c === '!' && src[i + 1] === '=') { add('error', i, 'Power Fx uses <> for "not equal", not !=.'); mark(); i++; continue; }
    if ('([{'.includes(c)) {
      mark();
      let fn: string | undefined;
      if (c === '(') {
        const m = src.slice(0, i).match(/(^|[^.\w])([A-Za-z_]\w*)\s*$/);
        if (m) fn = m[2];
      }
      if (fn && !known.has(fn)) {
        const lc = lowerMap.get(fn.toLowerCase());
        if (lc) add('error', i, `Function names are case-sensitive. Use ${lc} instead of ${fn}.`);
        else { const sg = suggest(fn); add('warning', i, `"${fn}" is not a standard Power Fx function${sg ? `. Did you mean ${sg}?` : '.'} It could be a connector action, a flow or your own function.`); }
      }
      st.push({ ch: c, i, fn, commas: 0, content: false });
      continue;
    }
    if (')]}'.includes(c)) {
      const t = st.pop();
      if (!t) { add('error', i, `Unexpected ${c} with no matching opening bracket.`); continue; }
      if (t.ch !== pair[c]) add('error', i, `Found ${c} but the bracket opened on line ${pos(t.i).line} was ${t.ch}.`);
      if (t.commas > 0 && !t.content) add('error', i, 'A value is missing after the last comma.');
      const n = t.content || t.commas > 0 ? t.commas + 1 : 0;
      const d = t.fn ? byName.get(t.fn) : undefined;
      if (d && t.ch === '(' && (n < d.min || (d.max >= 0 && n > d.max)))
        add('error', t.i, `${d.name} takes ${d.min === d.max ? d.min : d.max < 0 ? `at least ${d.min}` : `${d.min} to ${d.max}`} argument(s) but this call has ${n}.`);
      mark(); continue;
    }
    if (c === ',') {
      const t = st[st.length - 1];
      if (!t) { add('warning', i, 'Comma outside any function. Chain separate formulas with ; instead.'); continue; }
      if (!t.content) add('error', i, 'A value is missing before this comma.');
      t.commas++; t.content = false; continue;
    }
    mark();
  }
  for (const t of st) add('error', t.i, `The ${t.ch} opened here is never closed.`);
  return out.sort((a, b) => a.line - b.line || a.col - b.col);
}

const EXAMPLE = 'if(Score == 50, “Pass”, Notify("Fail")';
export function PowerFxChecker() {
  const [src, setSrc] = useState('');
  const [res, setRes] = useState<Issue[] | null>(null);
  function run() { setRes(src.trim() ? checkFormula(src) : [{ sev: 'warning', line: 1, col: 1, msg: 'Paste a formula first.' }]); }
  return (
    <section aria-label="Power Fx formula checker" className="my-2">
      <label htmlFor="fx" className="mb-1 block text-sm text-muted">Power Fx formula</label>
      <textarea id="fx" value={src} onChange={(e) => setSrc(e.target.value)} spellCheck={false} placeholder='If(IsBlank(txtName.Text), Notify("Name is required"), SubmitForm(frmTask))'
        className="h-52 w-full rounded-lg border border-line bg-transparent p-3 font-mono text-sm" />
      <div className="mt-3 flex flex-wrap gap-2">
        <button className={primary} onClick={run}>Check formula</button>
        <button className={btn} onClick={() => { setSrc(EXAMPLE); setRes(null); }}>Load broken example</button>
        <button className={btn} onClick={() => { setSrc(''); setRes(null); }}>Clear</button>
      </div>
      <div role="status" aria-live="polite">
        {res && res.length === 0 && <p className="mt-3 rounded-lg bg-green-100 p-3 text-sm text-green-800">No structural problems found.</p>}
        {res && res.length > 0 && (
          <ul className="mt-3 space-y-2">
            {res.map((r, i) => (
              <li key={i} className={`rounded-lg p-3 text-sm ${r.sev === 'error' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-900'}`}>
                <strong>{r.sev === 'error' ? 'Error' : 'Warning'}</strong> · line {r.line}, column {r.col}: {r.msg}
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-3 text-sm text-muted">This checker looks at brackets, quotes, operators, function names and argument counts. It cannot see your controls, column names, data types or delegation limits, so Power Apps Studio remains the final check.</p>
      <Privacy />
    </section>
  );
}
