import { useEffect, useRef, useState } from 'react';
import { btn, Privacy } from './Tools';
import { RGB, clamp, parseHex, toHex, rgbToHsv, hsvToRgb, rgbToHsl, rgbToCmyk, rgbToOklch, mix, contrast, rotate } from './colors';

const white: RGB = { r: 255, g: 255, b: 255 }, black: RGB = { r: 0, g: 0, b: 0 }, gray: RGB = { r: 128, g: 128, b: 128 };
const R = Math.round;
const level = (r: number) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large text' : 'Fail');
const ink = (c: RGB) => (contrast(c, black) >= contrast(c, white) ? '#000' : '#fff');
const field = 'w-full rounded-xl border border-line bg-transparent px-3 py-2 font-mono text-sm';

function CopyRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <div className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${accent ? 'border-brand' : 'border-line'}`}>
      <span className={`w-20 shrink-0 text-xs font-semibold uppercase tracking-wide ${accent ? 'text-brand' : 'text-muted'}`}>{label}</span>
      <code className="min-w-0 flex-1 break-all text-sm">{value}</code>
      <button className={btn} onClick={() => { navigator.clipboard?.writeText(value); setOk(true); setTimeout(() => setOk(false), 1000); }}>{ok ? 'Copied' : 'Copy'}</button>
    </div>
  );
}
function Strip({ colors, onPick }: { colors: RGB[]; onPick: (c: RGB) => void }) {
  return (
    <div className="flex gap-2">
      {colors.map((c, i) => { const hx = toHex(c); return (
        <button key={i} onClick={() => onPick(c)} aria-label={`Use ${hx}`} title={hx}
          className="h-16 min-w-0 flex-1 rounded-xl border border-line font-mono text-[11px] transition hover:-translate-y-0.5 hover:shadow-lg"
          style={{ background: hx, color: ink(c) }}>{hx.slice(1)}</button>); })}
    </div>
  );
}

export function ColorPicker() {
  const [hsv, setHsv] = useState(() => rgbToHsv(parseHex('#742774')!));
  const [edit, setEdit] = useState<string | null>(null);
  const [eye, setEye] = useState(false);
  const [tab, setTab] = useState('Shades');
  const [hist, setHist] = useState<string[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
  const hex = toHex(rgb);
  useEffect(() => setEye('EyeDropper' in window), []);
  // Remember the colors you settled on (kept in memory only, not stored on your device).
  useEffect(() => { const t = setTimeout(() => setHist((h) => [hex, ...h.filter((x) => x !== hex)].slice(0, 8)), 800); return () => clearTimeout(t); }, [hex]);
  const setFromRgb = (c: RGB) => { const n = rgbToHsv(c); setHsv((p) => ({ h: n.s === 0 || n.v === 0 ? p.h : n.h, s: n.s, v: n.v })); };
  function move(e: React.PointerEvent) {
    const r = box.current!.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setHsv((p) => ({ ...p, s: x * 100, v: (1 - y) * 100 }));
  }
  function key(e: React.KeyboardEvent) {
    const st = e.shiftKey ? 10 : 1;
    const d: Record<string, [number, number]> = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] };
    if (!d[e.key]) return;
    e.preventDefault();
    setHsv((p) => ({ ...p, s: Math.min(100, Math.max(0, p.s + d[e.key][0])), v: Math.min(100, Math.max(0, p.v + d[e.key][1])) }));
  }
  async function pickScreen() { try { const r = await new (window as any).EyeDropper().open(); const p = parseHex(r.sRGBHex); if (p) setFromRgb(p); } catch { /* cancelled */ } }
  const random = () => setHsv({ h: Math.random() * 360, s: 35 + Math.random() * 65, v: 45 + Math.random() * 55 });

  const hsl = rgbToHsl(rgb), cm = rgbToCmyk(rgb), ok = rgbToOklch(rgb);
  const rows: [string, string][] = [
    ['HEX', hex], ['RGB', `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`], ['Power Fx', `RGBA(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`],
    ['HSL', `hsl(${R(hsl.h)}, ${R(hsl.s)}%, ${R(hsl.l)}%)`], ['HSV', `hsv(${R(hsv.h)}, ${R(hsv.s)}%, ${R(hsv.v)}%)`],
    ['CMYK', `cmyk(${R(cm.c)}%, ${R(cm.m)}%, ${R(cm.y)}%, ${R(cm.k)}%)`], ['OKLCH', `oklch(${ok.l.toFixed(1)}% ${ok.c.toFixed(3)} ${ok.h.toFixed(1)})`],
  ];
  const steps = [1, 2, 3, 4, 5, 6];
  const tabs = ['Shades', 'Tints', 'Tones', 'Harmonies'];
  const tabBtn = (t: string) => `rounded-full px-4 py-1.5 text-sm ${tab === t ? 'bg-brand font-semibold text-onbrand' : 'border border-line hover:border-brand'}`;
  return (
    <section aria-label="Color picker" className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div ref={box} role="slider" tabIndex={0} aria-label="Saturation and brightness" aria-valuenow={R(hsv.s)}
            aria-valuetext={`Saturation ${R(hsv.s)}%, brightness ${R(hsv.v)}%. Use arrow keys.`}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => { if (e.buttons) move(e); }} onKeyDown={key}
            className="relative h-64 w-full cursor-crosshair touch-none rounded-2xl shadow-inner ring-1 ring-line"
            style={{ background: `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hsv.h},100%,50%))` }}>
            <span className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-lg"
              style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%`, background: hex }} />
          </div>
          <label htmlFor="hue" className="sr-only">Hue</label>
          <input id="hue" type="range" min={0} max={360} value={R(hsv.h)} onChange={(e) => setHsv((p) => ({ ...p, h: +e.target.value }))} className="hue w-full" />
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[10rem] flex-1">
              <label htmlFor="hexin" className="mb-1 block text-sm text-muted">HEX code</label>
              <input id="hexin" className={field} value={edit ?? hex} spellCheck={false} onBlur={() => setEdit(null)}
                onChange={(e) => { setEdit(e.target.value); const p = parseHex(e.target.value); if (p) setFromRgb(p); }} />
            </div>
            <button className={btn} onClick={random}>Random</button>
            {eye && <button className={btn} onClick={pickScreen}>Pick from screen</button>}
          </div>
          {hist.length > 1 && (
            <div><p className="text-xs uppercase tracking-wide text-muted">Recent colors</p>
              <div className="mt-2 flex flex-wrap gap-2">{hist.map((h) => <button key={h} aria-label={`Use ${h}`} title={h} onClick={() => setFromRgb(parseHex(h)!)} className="h-8 w-8 rounded-full border border-line transition hover:scale-110" style={{ background: h }} />)}</div></div>
          )}
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-line">
            <div className="p-6" style={{ background: hex, color: ink(rgb) }}>
              <p className="text-xs uppercase tracking-widest opacity-80">Selected color</p>
              <p className="mt-1 text-4xl font-extrabold tracking-wide">{hex}</p>
              <p className="mt-1 text-sm opacity-90">{rows[1][1]}</p>
            </div>
            <div className="grid grid-cols-2 divide-x divide-line text-sm">
              {([['White text', white], ['Black text', black]] as [string, RGB][]).map(([l, c]) => { const ratio = contrast(rgb, c); return (
                <div key={l} className="p-3">
                  <div className="rounded-lg px-3 py-2 font-semibold" style={{ background: hex, color: toHex(c) }}>Aa Sample text</div>
                  <p className="mt-2">{l}: <strong>{ratio.toFixed(1)}:1</strong>{' '}
                    <span className={`rounded-full px-2 py-0.5 text-xs ${ratio >= 4.5 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{level(ratio)}</span></p>
                </div>); })}
            </div>
          </div>
          <div className="space-y-2">{rows.map(([l, v]) => <CopyRow key={l} label={l} value={v} accent={l === 'Power Fx'} />)}</div>
        </div>
      </div>

      <div>
        <div role="tablist" aria-label="Palettes" className="flex flex-wrap gap-2">
          {tabs.map((t) => <button key={t} role="tab" id={'tab-' + t} aria-selected={tab === t} aria-controls="palette" className={tabBtn(t)} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        <div id="palette" role="tabpanel" aria-labelledby={'tab-' + tab} className="mt-4 space-y-4">
          {tab === 'Shades' && <><p className="text-sm text-muted">Darker versions, mixed with black. Good for pressed buttons and borders.</p><Strip colors={steps.map((i) => mix(rgb, black, i / 7))} onPick={setFromRgb} /></>}
          {tab === 'Tints' && <><p className="text-sm text-muted">Lighter versions, mixed with white. Good for hover states and backgrounds.</p><Strip colors={steps.map((i) => mix(rgb, white, i / 7))} onPick={setFromRgb} /></>}
          {tab === 'Tones' && <><p className="text-sm text-muted">Softer versions, mixed with gray. Good for disabled and muted text.</p><Strip colors={steps.map((i) => mix(rgb, gray, i / 7))} onPick={setFromRgb} /></>}
          {tab === 'Harmonies' && <>
            {([['Complementary', [rgb, rotate(rgb, 180)]], ['Analogous', [rotate(rgb, -30), rgb, rotate(rgb, 30)]], ['Triadic', [rgb, rotate(rgb, 120), rotate(rgb, 240)]], ['Tetradic', [rgb, rotate(rgb, 90), rotate(rgb, 180), rotate(rgb, 270)]]] as [string, RGB[]][]).map(([l, cs]) => (
              <div key={l}><h3 className="mb-2 text-sm font-semibold">{l}</h3><Strip colors={cs} onPick={setFromRgb} /></div>))}</>}
        </div>
      </div>
      <Privacy />
    </section>
  );
}

export function ColorConvert({ lead }: { lead: 'hex' | 'rgb' }) {
  const [c, setC] = useState<RGB>({ r: 116, g: 39, b: 116 });
  const [edit, setEdit] = useState<string | null>(null);
  const hex = toHex(c);
  const hexField = (
    <div key="hex"><label htmlFor="hx" className="mb-1 block text-sm text-muted">HEX</label>
      <input id="hx" className={field} value={edit ?? hex} spellCheck={false} onBlur={() => setEdit(null)}
        onChange={(e) => { setEdit(e.target.value); const p = parseHex(e.target.value); if (p) setC(p); }} /></div>
  );
  const rgbFields = (
    <div key="rgb" className="grid grid-cols-3 gap-3">
      {(['r', 'g', 'b'] as const).map((k) => (
        <div key={k}><label htmlFor={'c' + k} className="mb-1 block text-sm text-muted">{k.toUpperCase()} (0-255)</label>
          <input id={'c' + k} type="number" min={0} max={255} className={field} value={c[k]} onChange={(e) => { setEdit(null); setC({ ...c, [k]: clamp(+e.target.value) }); }} /></div>
      ))}
    </div>
  );
  return (
    <section aria-label="Color converter" className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">{lead === 'hex' ? [hexField, rgbFields] : [rgbFields, hexField]}
        <p className="text-sm text-muted">Tip: three-digit HEX codes such as #0F8 work too.</p></div>
      <div className="space-y-3">
        <div className="rounded-2xl border border-line p-6 text-center" style={{ background: hex, color: ink(c) }} role="img" aria-label={`Preview of ${hex}`}>
          <p className="text-3xl font-extrabold tracking-wide">{hex}</p>
          <p className="mt-1 text-sm opacity-90">rgb({c.r}, {c.g}, {c.b})</p>
        </div>
        <CopyRow label="HEX" value={hex} /><CopyRow label="RGB" value={`rgb(${c.r}, ${c.g}, ${c.b})`} /><CopyRow label="Power Fx" value={`RGBA(${c.r}, ${c.g}, ${c.b}, 1)`} accent />
        <Privacy />
      </div>
    </section>
  );
}
