import { useState } from 'react';
import { b64decode, b64decodeBytes } from './codecs';
export const btn = 'rounded-lg border border-line px-4 py-2 text-sm hover:border-brand';
export const primary = 'rounded-lg border border-brand bg-brand px-4 py-2 text-sm font-semibold text-onbrand';
const area = 'w-full rounded-lg border border-line bg-transparent p-3 font-mono text-sm';
export const Privacy = () => <p className="mt-3 text-sm text-muted">Your data is processed locally in your browser and is not uploaded to our servers.</p>;
export const Err = ({ msg }: { msg: string }) => <div role="alert">{msg && <p className="mt-3 rounded-lg bg-red-100 p-3 text-sm text-red-800">{msg}</p>}</div>;

export function TextTool({ inLabel, action, run }: { inLabel: string; action: string; run: (s: string) => string | Promise<string> }) {
  const [src, setSrc] = useState(''); const [out, setOut] = useState(''); const [err, setErr] = useState('');
  async function go() { setErr(''); setOut(''); try { setOut(await run(src)); } catch (e) { setErr((e as Error).message); } }
  return (
    <section aria-label="Tool" className="my-6">
      <div className="grid gap-3 md:grid-cols-2">
        <div><label htmlFor="in" className="mb-1 block text-sm text-muted">{inLabel}</label><textarea id="in" className={area + ' h-56'} value={src} onChange={(e) => setSrc(e.target.value)} spellCheck={false} /></div>
        <div><label htmlFor="out" className="mb-1 block text-sm text-muted">Result</label><textarea id="out" readOnly className={area + ' h-56'} value={out} /></div>
      </div>
      <div className="mt-3 flex gap-2">
        <button className={primary} onClick={go}>{action}</button>
        <button className={btn} disabled={!out} onClick={() => navigator.clipboard?.writeText(out)}>Copy</button>
        <button className={btn} onClick={() => { setSrc(''); setOut(''); setErr(''); }}>Clear</button>
      </div>
      <Err msg={err} /><Privacy />
    </section>
  );
}

const when = (n: unknown) => (typeof n === 'number' ? new Date(n * 1000).toISOString() : '');
export function JwtTool() {
  const [tok, setTok] = useState(''); const [out, setOut] = useState(''); const [err, setErr] = useState('');
  function go() {
    setErr(''); setOut('');
    try {
      const p = tok.trim().split('.');
      if (p.length !== 3) throw new Error('A JWT has three parts separated by dots.');
      const [h, b] = [p[0], p[1]].map((x) => JSON.parse(b64decode(x)));
      const t = ['exp', 'iat', 'nbf'].filter((k) => b[k] !== undefined).map((k) => `${k}: ${when(b[k])}`);
      setOut(`HEADER\n${JSON.stringify(h, null, 2)}\n\nPAYLOAD\n${JSON.stringify(b, null, 2)}${t.length ? '\n\nTIMES (UTC)\n' + t.join('\n') : ''}\n\nSIGNATURE (not verified)\n${p[2]}`);
    } catch (e) { setErr('Could not decode this token. ' + (e as Error).message); }
  }
  return (
    <section aria-label="Tool" className="my-6">
      <label htmlFor="in" className="mb-1 block text-sm text-muted">JWT</label>
      <textarea id="in" className={area + ' h-28'} value={tok} onChange={(e) => setTok(e.target.value)} spellCheck={false} />
      <div className="mt-3 flex gap-2"><button className={primary} onClick={go}>Decode JWT</button><button className={btn} onClick={() => { setTok(''); setOut(''); setErr(''); }}>Clear</button></div>
      <Err msg={err} /><pre className="mt-3 overflow-x-auto rounded-lg border border-line p-3 text-sm">{out}</pre>
      <p className="mt-2 text-sm text-muted">This tool decodes only. It does not verify the signature.</p><Privacy />
    </section>
  );
}

export function UuidTool() {
  const [n, setN] = useState(5); const [out, setOut] = useState('');
  const gen = () => setOut(Array.from({ length: Math.min(Math.max(n || 1, 1), 500) }, () => crypto.randomUUID()).join('\n'));
  return (
    <section aria-label="Tool" className="my-6">
      <div className="flex flex-wrap items-end gap-3">
        <div><label htmlFor="n" className="mb-1 block text-sm text-muted">How many (1 to 500)</label><input id="n" type="number" min={1} max={500} value={n} onChange={(e) => setN(+e.target.value)} className="w-28 rounded-lg border border-line bg-transparent px-3 py-2" /></div>
        <button className={primary} onClick={gen}>Generate UUIDs</button>
        <button className={btn} disabled={!out} onClick={() => navigator.clipboard?.writeText(out)}>Copy</button>
      </div>
      <label htmlFor="out" className="sr-only">Generated UUIDs</label>
      <textarea id="out" readOnly value={out} className={area + ' mt-3 h-56'} />
      <Privacy />
    </section>
  );
}

export function TimestampTool() {
  const [ts, setTs] = useState(''); const [date, setDate] = useState(''); const [a, setA] = useState(''); const [b, setB] = useState(''); const [err, setErr] = useState('');
  function toDate() {
    setErr(''); const v = Number(ts);
    if (!ts.trim() || Number.isNaN(v)) return setErr('Enter a number, for example 1700000000.');
    const ms = Math.abs(v) < 1e11 ? v * 1000 : v; const d = new Date(ms);
    setA(`UTC: ${d.toISOString()}\nLocal: ${d.toString()}\nDetected as: ${Math.abs(v) < 1e11 ? 'seconds' : 'milliseconds'}`);
  }
  function toTs() {
    setErr(''); const d = Date.parse(date);
    if (Number.isNaN(d)) return setErr('Enter a date such as 2026-01-31 12:00:00 UTC or 2026-01-31T12:00:00Z.');
    setB(`Seconds: ${Math.floor(d / 1000)}\nMilliseconds: ${d}`);
  }
  const box = 'w-full rounded-lg border border-line bg-transparent px-3 py-2';
  return (
    <section aria-label="Tool" className="my-6 grid gap-6 md:grid-cols-2">
      <div><label htmlFor="ts" className="mb-1 block text-sm text-muted">Unix timestamp (seconds or milliseconds)</label>
        <input id="ts" className={box} value={ts} onChange={(e) => setTs(e.target.value)} />
        <div className="mt-2 flex gap-2"><button className={primary} onClick={toDate}>Convert to date</button><button className={btn} onClick={() => setTs(String(Math.floor(Date.now() / 1000)))}>Now</button></div>
        <pre className="mt-2 whitespace-pre-wrap text-sm">{a}</pre></div>
      <div><label htmlFor="dt" className="mb-1 block text-sm text-muted">Date and time</label>
        <input id="dt" className={box} value={date} onChange={(e) => setDate(e.target.value)} placeholder="2026-01-31T12:00:00Z" />
        <div className="mt-2"><button className={primary} onClick={toTs}>Convert to timestamp</button></div>
        <pre className="mt-2 whitespace-pre-wrap text-sm">{b}</pre></div>
      <div className="md:col-span-2"><Err msg={err} /><Privacy /></div>
    </section>
  );
}

export function RegexTool() {
  const [pat, setPat] = useState(''); const [fl, setFl] = useState('g'); const [txt, setTxt] = useState('');
  let err = ''; let res: RegExpMatchArray[] = [];
  if (pat) try { res = [...txt.matchAll(new RegExp(pat, fl.includes('g') ? fl : fl + 'g'))].slice(0, 200); } catch (e) { err = (e as Error).message; }
  const box = 'rounded-lg border border-line bg-transparent px-3 py-2 font-mono text-sm';
  return (
    <section aria-label="Tool" className="my-6">
      <div className="flex gap-3">
        <div className="flex-1"><label htmlFor="p" className="mb-1 block text-sm text-muted">Pattern</label><input id="p" className={box + ' w-full'} value={pat} onChange={(e) => setPat(e.target.value)} spellCheck={false} /></div>
        <div><label htmlFor="f" className="mb-1 block text-sm text-muted">Flags</label><input id="f" className={box + ' w-24'} value={fl} onChange={(e) => setFl(e.target.value)} spellCheck={false} /></div>
      </div>
      <label htmlFor="t" className="mb-1 mt-3 block text-sm text-muted">Test string</label>
      <textarea id="t" className={area + ' h-40'} value={txt} onChange={(e) => setTxt(e.target.value)} spellCheck={false} />
      <Err msg={err} />
      <p className="mt-3 text-sm text-muted" aria-live="polite">{pat && !err ? `${res.length} match${res.length === 1 ? '' : 'es'}${res.length === 200 ? ' (showing first 200)' : ''}` : ''}</p>
      <ul className="mt-1 space-y-1 font-mono text-sm">{res.map((m, i) => <li key={i}>#{i + 1} at {m.index}: <code>{JSON.stringify(m[0])}</code>{m.length > 1 && <span className="text-muted"> groups: {JSON.stringify(m.slice(1))}</span>}</li>)}</ul>
      <Privacy />
    </section>
  );
}
export { b64decodeBytes };
