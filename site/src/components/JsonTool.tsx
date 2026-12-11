
import { useState } from 'react';
type Mode = 'format' | 'minify' | 'validate';
const EXAMPLE = '{"name":"PowerApps Ninja","tools":["json","xml"],"free":true}';
function explain(e: Error, src: string) {
  const m = e.message;
  let line = 0, col = 0;
  const lc = m.match(/line (\d+) column (\d+)/i);
  if (lc) { line = +lc[1]; col = +lc[2]; }
  else { const p = m.match(/position (\d+)/i); if (p) { const b = src.slice(0, +p[1]).split('\n'); line = b.length; col = b[b.length - 1].length + 1; } }
  return `Invalid JSON${line ? ` at line ${line}, column ${col}` : ''}: ${m}`;
}
export default function JsonTool({ mode }: { mode: Mode }) {
  const [src, setSrc] = useState('');
  const [out, setOut] = useState('');
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  function run(m: Mode) {
    setOut(''); setOk(''); setErr('');
    if (!src.trim()) return setErr('Paste some JSON first.');
    try {
      const v = JSON.parse(src);
      if (m === 'validate') setOk('Valid JSON.');
      else setOut(JSON.stringify(v, null, m === 'minify' ? 0 : 2));
    } catch (e) { setErr(explain(e as Error, src)); }
  }
  async function onFile(f?: File) { if (f) setSrc(await f.text()); }
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out], { type: 'application/json' }));
    a.download = 'result.json'; a.click(); URL.revokeObjectURL(a.href);
  }
  const btn = 'rounded-lg border border-line px-4 py-2 text-sm hover:border-brand';
  const primary = 'rounded-lg border border-brand bg-brand px-4 py-2 text-sm font-semibold text-onbrand';
  const modes: [Mode, string][] = [['format', 'Format JSON'], ['minify', 'Minify'], ['validate', 'Validate']];
  return (
    <section aria-label="Tool" className="my-6">
      <div className="mb-3 flex flex-wrap gap-2">
        {modes.map(([m, label]) => <button key={m} className={m === mode ? primary : btn} onClick={() => run(m)}>{label}</button>)}
        <button className={btn} onClick={() => setSrc(EXAMPLE)}>Example</button>
        <label className={btn + ' cursor-pointer'}>Open file<input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} /></label>
        <button className={btn} onClick={() => { setSrc(''); setOut(''); setErr(''); setOk(''); }}>Clear</button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label htmlFor="in" className="mb-1 block text-sm text-muted">Input ({src.length.toLocaleString()} characters)</label>
          <textarea id="in" value={src} onChange={(e) => setSrc(e.target.value)} spellCheck={false} placeholder='{"paste":"your JSON here"}'
            className="h-80 w-full rounded-lg border border-line bg-transparent p-3 font-mono text-sm" />
        </div>
        <div>
          <label htmlFor="out" className="mb-1 block text-sm text-muted">Output</label>
          <textarea id="out" readOnly value={out} className="h-80 w-full rounded-lg border border-line bg-transparent p-3 font-mono text-sm" />
          <div className="mt-2 flex gap-2">
            <button className={btn} disabled={!out} onClick={() => navigator.clipboard?.writeText(out)}>Copy</button>
            <button className={btn} disabled={!out} onClick={download}>Download</button>
          </div>
        </div>
      </div>
      <div role="alert" aria-live="polite">
        {err && <p className="mt-3 rounded-lg bg-red-100 p-3 text-sm text-red-800">{err}</p>}
        {ok && <p className="mt-3 rounded-lg bg-green-100 p-3 text-sm text-green-800">{ok}</p>}
      </div>
      <p className="mt-3 text-sm text-muted">Your data is processed locally in your browser and is not uploaded to our servers.</p>
    </section>
  );
}
