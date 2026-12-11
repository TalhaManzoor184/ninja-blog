import { useEffect } from 'react';
import { site } from '../lib/site';
// Renders when an AdSense ID and ad unit ID are set. Ad consent is handled by Google's consent message.
// A fixed min-height avoids layout shift. Without VITE_ADSENSE_SLOT, rely on Auto ads from AdSense.
export default function AdSlot({ slot }: { slot?: string }) {
  const id = slot || site.adSlot;
  const show = !!site.adsense && !!id;
  useEffect(() => { if (show) try { ((window as any).adsbygoogle ||= []).push({}); } catch { /* ad blocked */ } }, [show]);
  if (!show) return null;
  return <div className="my-8 min-h-[100px] text-center" aria-label="Advertisement"><ins className="adsbygoogle block" data-ad-client={site.adsense} data-ad-slot={id} data-ad-format="auto" data-full-width-responsive="true" /></div>;
}
