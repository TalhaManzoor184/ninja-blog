import { useEffect } from 'react';
import { loadServices, needsConsent, setConsent, useConsent } from '../lib/consent';
import { btn, primary } from '../tools/Tools';
export default function ConsentBanner() {
  const c = useConsent();
  useEffect(() => { if (c === 'granted') loadServices(); }, [c]);
  if (!needsConsent || c !== 'unset') return null;
  return (
    <div role="region" aria-label="Cookie consent" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg p-4 shadow-lg">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3">
        <p className="min-w-0 flex-1 text-sm">We would like to use Google Analytics cookies to measure traffic. Analytics is not loaded unless you accept. See the <a className="text-brand underline" href="/cookie-policy/">Cookie Policy</a>.</p>
        <button className={btn} onClick={() => setConsent('denied')}>Reject</button>
        <button className={primary} onClick={() => setConsent('granted')}>Accept</button>
      </div>
    </div>
  );
}
