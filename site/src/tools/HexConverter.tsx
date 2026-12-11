import { useState } from 'react';
import { btn, Err, Privacy } from './Tools';

type Base = 16 | 10 | 2 | 8;
const BASES: { b: Base; label: string; id: string; ok: RegExp }[] = [
  { b: 16, label: 'Hexadecimal', id: 'hx16', ok: /^[0-9a-f]+$/i },
  { b: 10, label: 'Decimal', id: 'hx10', ok: /^[0-9]+$/ },
  { b: 2, label: 'Binary', id: 'hx2', ok: /^[01]+$/ },
  { b: 8, label: 'Octal', id: 'hx8', ok: /^[0-7]+$/ },
];
const PREFIX: Record<number, RegExp> = { 16: /^0x/i, 2: /^0b/i, 8: /^0o/i, 10: /^/ };

// Parses with BigInt so long values (64-bit IDs, error codes) stay exact.
export function parseBase(raw: string, b: Base): bigint {
  let s = raw.trim().replace(/[\s_]/g, '');
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  s = s.replace(PREFIX[b], '');
  const def = BASES.find((x) => x.b === b)!;
  if (!s || !def.ok.test(s)) throw new Error(`That is not a valid ${def.label.toLowerCase()} number.`);
  let n = 0n;
  const big = BigInt(b);
  for (const ch of s.toLowerCase()) n = n * big + BigInt(parseInt(ch, 16));
  return neg ? -n : n;
}
export const formatBase = (n: bigint, b: Base) => (b === 16 ? n.toString(16).toUpperCase() : n.toString(b));

const enc = new TextEncoder();
export const textToHex = (t: string) => [...enc.encode(t)].map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join(' ');
export function hexToText(h: string) {
  const s = h.replace(/0x/gi, '').replace(/[^0-9a-f]/gi, '');
  if (s.length % 2) throw new Error('Hex bytes need an even number of digits.');
  const bytes = Uint8Array.from(s.match(/../g) || [], (p) => parseInt(p, 16));
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

const field = 'w-full rounded-lg border border-line bg-transparent px-3 py-2 font-mono text-sm';
function Copy({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return <button className={btn} disabled={!text} onClick={() => { navigator.clipboard?.writeText(text); setOk(true); setTimeout(() => setOk(false), 1000); }}>{ok ? 'Copied' : 'Copy'}</button>;
}

export function HexConverter() {
  const [vals, setVals] = useState<Record<number, string>>({ 16: 'FF', 10: '255', 2: '11111111', 8: '377' });
  const [err, setErr] = useState('');
  const [text, setText] = useState('Ninja');
  const [bytes, setBytes] = useState(textToHex('Ninja'));
  const [tErr, setTErr] = useState('');

  function onNum(b: Base, v: string) {
    if (!v.trim()) { setVals({ 16: '', 10: '', 2: '', 8: '' }); setErr(''); return; }
    try {
      const n = parseBase(v, b);
      setVals({ 16: formatBase(n, 16), 10: formatBase(n, 10), 2: formatBase(n, 2), 8: formatBase(n, 8), [b]: v });
      setErr('');
    } catch (e) { setVals((p) => ({ ...p, [b]: v })); setErr((e as Error).message); }
  }
  function onText(v: string) { setText(v); setBytes(textToHex(v)); setTErr(''); }
  function onBytes(v: string) {
    setBytes(v);
    try { setText(hexToText(v)); setTErr(''); } catch (e) { setTErr((e as Error).message.includes('even') ? (e as Error).message : 'These bytes are not valid UTF-8 text.'); }
  }

  return (
    <section aria-label="Hex converter" className="my-2 space-y-8">
      <div>
        <h3 className="font-semibold">Number converter</h3>
        <p className="mt-1 text-sm text-muted">Type in any box. Prefixes like 0x, 0b and 0o are accepted.</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {BASES.map(({ b, label, id }) => (
            <div key={b}>
              <label htmlFor={id} className="mb-1 block text-sm text-muted">{label} (base {b})</label>
              <div className="flex gap-2">
                <input id={id} className={field} value={vals[b]} spellCheck={false} autoComplete="off" inputMode={b === 16 ? 'text' : 'numeric'} onChange={(e) => onNum(b, e.target.value)} />
                <Copy text={vals[b]} />
              </div>
            </div>
          ))}
        </div>
        <Err msg={err} />
      </div>
      <div>
        <h3 className="font-semibold">Text and hex bytes (UTF-8)</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between"><label htmlFor="hxt" className="text-sm text-muted">Text</label><Copy text={text} /></div>
            <textarea id="hxt" className={field + ' h-28'} value={text} spellCheck={false} onChange={(e) => onText(e.target.value)} />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between"><label htmlFor="hxb" className="text-sm text-muted">Hex bytes</label><Copy text={bytes} /></div>
            <textarea id="hxb" className={field + ' h-28'} value={bytes} spellCheck={false} onChange={(e) => onBytes(e.target.value)} />
          </div>
        </div>
        <Err msg={tErr} />
      </div>
      <Privacy />
    </section>
  );
}
