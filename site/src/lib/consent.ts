import { useEffect, useState } from 'react';
import { site } from './site';
export type Consent = 'unknown' | 'unset' | 'granted' | 'denied';
const KEY = 'pn_consent';
// Ads load on every page from <head>; their consent is shown by Google's own message (AdSense Privacy & messaging).
// This banner only controls Google Analytics.
export const needsConsent = !!site.ga;
let loaded = false;
function read(): Consent {
  try { const v = localStorage.getItem(KEY); return v === 'granted' || v === 'denied' ? v : 'unset'; } catch { return 'unset'; }
}
export function setConsent(v: 'granted' | 'denied' | null) {
  try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch { /* storage blocked */ }
  if (v === 'denied' && loaded) { location.reload(); return; } // stop scripts that are already running
  window.dispatchEvent(new Event('pn-consent'));
}
// Analytics is only added to the page after the visitor accepts.
export function loadServices() {
  if (loaded) return;
  loaded = true;
  if (site.ga) {
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${site.ga}`;
    document.head.appendChild(s);
    const w = window as any;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('js', new Date()); w.gtag('config', site.ga);
  }
}
export function useConsent(): Consent {
  const [c, setC] = useState<Consent>('unknown');
  useEffect(() => {
    const sync = () => setC(read());
    sync();
    window.addEventListener('pn-consent', sync);
    return () => window.removeEventListener('pn-consent', sync);
  }, []);
  return c;
}
