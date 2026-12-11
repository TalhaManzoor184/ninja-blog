import { useMemo, useState } from 'react';
import { btn, Err, Privacy } from './Tools';
import { b64encode } from './codecs';

const EXAMPLE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">\n  <!-- star -->\n  <path fill="#742774" d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"/>\n</svg>';
const COLOR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])/g;
const area = 'w-full rounded-lg border border-line bg-transparent p-3 font-mono text-sm';
const input = 'rounded-lg border border-line bg-transparent px-3 py-1.5 text-sm';

export type Cleaned = { svg: string; notes: string[]; w: number; h: number; error?: string };

// Validates the SVG and tidies it (optional minify, removes scripts, adds a missing xmlns).
export function clean(src: string, minify: boolean, strip: boolean): Cleaned {
  const notes: string[] = [];
  let s = src.trim();
  if (strip) {
    const before = s;
    s = s.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/\s(?:xlink:)?href\s*=\s*("|')\s*javascript:[^"']*\1/gi, '');
    if (s !== before) notes.push('Removed scripts or event handlers from the SVG.');
  }
  if (minify) s = s.replace(/<\?xml[\s\S]*?\?>/g, '').replace(/<!DOCTYPE[\s\S]*?>/gi, '').replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
  if (!/<svg[^>]*\sxmlns\s*=/i.test(s)) { s = s.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"'); notes.push('Added the missing xmlns attribute, which Power Apps needs to draw the image.'); }
  const fail = (error: string): Cleaned => ({ svg: '', notes, w: 100, h: 100, error });
  const doc = new DOMParser().parseFromString(s, 'image/svg+xml');
  const err = doc.querySelector('parsererror');
  if (err) { const t = err.textContent || ''; const m = t.match(/error on line \d+ at column \d+:[^\n]*/i); return fail('This is not valid SVG. ' + (m ? m[0] : t.replace(/\s+/g, ' ').slice(0, 160))); }
  const root = doc.documentElement;
  if (root.nodeName.toLowerCase() !== 'svg') return fail('The outer element must be <svg>.');
  let w = parseFloat(root.getAttribute('width') || ''), h = parseFloat(root.getAttribute('height') || '');
  if (!(w > 0 && h > 0)) { const vb = (root.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number); if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) { w = vb[2]; h = vb[3]; } }
  return { svg: s, notes, w: Math.round(w) || 100, h: Math.round(h) || 100 };
}

// Builds the Power Fx text for an Image control's Image property.
export function build(svg: string, mode: 'encode' | 'base64', quotes: 'single' | 'double', dyn: Record<string, string>) {
  let s = svg;
  if (quotes === 'single') s = s.replace(/="([^"']*)"/g, "='$1'");
  if (mode === 'base64') return `"data:image/svg+xml;base64,${b64encode(s)}"`;
  const exprs: string[] = [];
  for (const [color, expr] of Object.entries(dyn)) {
    if (!expr.trim()) continue;
    s = s.replace(new RegExp(color + '(?![0-9a-zA-Z])', 'gi'), `\u0001${exprs.push(expr.trim()) - 1}\u0002`);
  }
  s = s.replace(/"/g, '""');
  const lit = '"' + s.replace(/\u0001(\d+)\u0002/g, (_, i) => `" & ${exprs[+i]} & "`) + '"';
  return `"data:image/svg+xml;utf8," & EncodeUrl(${lit})`;
}

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return <button className={btn} disabled={!text} onClick={() => { navigator.clipboard?.writeText(text); setOk(true); setTimeout(() => setOk(false), 1000); }}>{ok ? 'Copied' : 'Copy'}</button>;
}

export function SvgToFx() {
  const [src, setSrc] = useState('');
  const [mode, setMode] = useState<'encode' | 'base64'>('encode');
  const [quotes, setQuotes] = useState<'single' | 'double'>('single');
  const [minify, setMinify] = useState(true);
  const [strip, setStrip] = useState(true);
  const [name, setName] = useState('imgIcon');
  const [wOv, setWOv] = useState('');
  const [hOv, setHOv] = useState('');
  const [dyn, setDyn] = useState<Record<string, string>>({});
  const [upErr, setUpErr] = useState('');

  const res = useMemo(() => (src.trim() ? clean(src, minify, strip) : null), [src, minify, strip]);
  const ok = !!res && !res.error;
  const colors = useMemo(() => (ok ? [...new Set((res!.svg.match(COLOR) || []).map((c) => c.toLowerCase()))].slice(0, 10) : []), [res, ok]);
  const formula = ok ? build(res!.svg, mode, quotes, mode === 'encode' ? dyn : {}) : '';
  const w = Number(wOv) > 0 ? Number(wOv) : res?.w ?? 100, h = Number(hOv) > 0 ? Number(hOv) : res?.h ?? 100;
  const id = name.replace(/[^A-Za-z0-9_]/g, '') || 'imgIcon';
  const yaml = formula ? `${id} As image:\n    Height: =${h}\n    Width: =${w}\n    X: =0\n    Y: =0\n    Image: |-\n        =${formula}\n` : '';
  const preview = ok ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(res!.svg) : '';

  async function onFile(f?: File) {
    setUpErr('');
    if (!f) return;
    if (f.size > 500_000) return setUpErr('This file is larger than 500 KB. Power Apps formulas have a length limit, so choose a smaller SVG.');
    setSrc(await f.text());
  }
  const radio = 'mr-2';
  return (
    <section aria-label="SVG to Power Fx converter" className="my-2">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="svg" className="mb-1 block text-sm text-muted">Paste your SVG</label>
          <textarea id="svg" value={src} onChange={(e) => setSrc(e.target.value)} spellCheck={false} className={area + ' h-64'} placeholder='<svg xmlns="http://www.w3.org/2000/svg" ...>' />
          <div className="mt-2 flex flex-wrap gap-2">
            <label className={btn + ' cursor-pointer'}>Upload .svg<input type="file" accept=".svg,image/svg+xml" className="sr-only" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} /></label>
            <button className={btn} onClick={() => { setSrc(EXAMPLE); setUpErr(''); }}>Load example</button>
            <button className={btn} onClick={() => { setSrc(''); setDyn({}); setUpErr(''); }}>Clear</button>
          </div>
          <Err msg={upErr} />
        </div>
        <div className="space-y-3 text-sm">
          <fieldset><legend className="mb-1 text-muted">Output type</legend>
            <label className="mr-4"><input type="radio" className={radio} checked={mode === 'encode'} onChange={() => setMode('encode')} />EncodeUrl (recommended)</label>
            <label><input type="radio" className={radio} checked={mode === 'base64'} onChange={() => setMode('base64')} />Base64</label></fieldset>
          <fieldset><legend className="mb-1 text-muted">Quotes inside the SVG</legend>
            <label className="mr-4"><input type="radio" className={radio} checked={quotes === 'single'} onChange={() => setQuotes('single')} />Use single quotes</label>
            <label><input type="radio" className={radio} checked={quotes === 'double'} onChange={() => setQuotes('double')} />Escape double quotes ("")</label></fieldset>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <label><input type="checkbox" className={radio} checked={minify} onChange={(e) => setMinify(e.target.checked)} />Minify SVG</label>
            <label><input type="checkbox" className={radio} checked={strip} onChange={(e) => setStrip(e.target.checked)} />Remove scripts and event handlers</label>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div><label htmlFor="nm" className="mb-1 block text-muted">Control name</label><input id="nm" className={input + ' w-36'} value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div><label htmlFor="ww" className="mb-1 block text-muted">Width</label><input id="ww" inputMode="numeric" className={input + ' w-20'} value={wOv} placeholder={String(res?.w ?? 100)} onChange={(e) => setWOv(e.target.value)} /></div>
            <div><label htmlFor="hh" className="mb-1 block text-muted">Height</label><input id="hh" inputMode="numeric" className={input + ' w-20'} value={hOv} placeholder={String(res?.h ?? 100)} onChange={(e) => setHOv(e.target.value)} /></div>
          </div>
        </div>
      </div>

      {res?.error && <Err msg={res.error} />}
      {ok && res!.notes.length > 0 && <ul className="mt-3 list-disc pl-6 text-sm text-muted">{res!.notes.map((n) => <li key={n}>{n}</li>)}</ul>}

      {ok && mode === 'encode' && colors.length > 0 && (
        <div className="panel mt-4">
          <h3 className="font-semibold">Dynamic colors (optional)</h3>
          <p className="mt-1 text-sm text-muted">Replace a color with a Power Fx expression that returns hex text, such as a variable that holds "#742774". Leave a box empty to keep the color.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {colors.map((c) => (
              <div key={c} className="flex items-center gap-2">
                <span className="h-6 w-6 shrink-0 rounded border border-line" style={{ background: c }} aria-hidden="true" />
                <code className="w-20 shrink-0 text-sm">{c}</code>
                <label className="sr-only" htmlFor={'d' + c}>Power Fx expression for {c}</label>
                <input id={'d' + c} className={input + ' min-w-0 flex-1'} placeholder="e.g. varPrimary" value={dyn[c] || ''} onChange={(e) => setDyn({ ...dyn, [c]: e.target.value })} />
              </div>
            ))}
          </div>
        </div>
      )}

      {ok && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <div className="mb-1 flex items-center justify-between"><label htmlFor="fx" className="text-sm text-muted">Power Fx formula for the Image property</label><CopyBtn text={formula} /></div>
            <textarea id="fx" readOnly value={formula} className={area + ' h-40'} />
            <p className="mt-1 text-sm text-muted" aria-live="polite">{formula.length.toLocaleString()} characters</p>
            {formula.length > 8000 && <p className="mt-1 rounded-lg bg-amber-100 p-2 text-sm text-amber-900">This formula is longer than about 8,000 characters, which is more than Power Apps allows in one formula. Simplify the SVG (fewer paths) or upload it as an image resource instead.</p>}
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between"><label htmlFor="ym" className="text-sm text-muted">YAML for an Image control</label><CopyBtn text={yaml} /></div>
            <textarea id="ym" readOnly value={yaml} className={area + ' h-40'} />
            <p className="mt-1 text-sm text-muted">In Power Apps Studio, right-click the screen and choose Paste code. If your Studio version rejects it, paste the formula into an Image control instead.</p>
          </div>
          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold">Preview</h3>
            <div className="mt-2 inline-block rounded-lg border border-line bg-white p-3"><img src={preview} alt="Preview of your SVG" className="h-32 w-32 object-contain" /></div>
          </div>
        </div>
      )}
      <Privacy />
    </section>
  );
}
