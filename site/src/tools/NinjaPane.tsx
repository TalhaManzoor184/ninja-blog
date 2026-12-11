import { useEffect, useRef, useState } from 'react';
import data from '../data/ninja-pane.json';
import { btn, primary } from './Tools';

// React 19 refuses to render javascript: URLs in href, so the bookmarklet URL is set on the DOM node after mount.
export function NinjaPaneInstall() {
  const link = useRef<HTMLAnchorElement>(null);
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (link.current) { link.current.setAttribute('href', data.bookmarklet); setReady(true); }
  }, []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(data.bookmarklet); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* clipboard blocked */ }
  };
  return (
    <section aria-label="Install Ninja Pane" className="my-2">
      <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-brand/50 p-6 text-center">
        <p className="text-sm text-muted">Drag this button to your bookmarks bar:</p>
        <a ref={link} draggable onClick={(e) => { e.preventDefault(); alert('Drag this button to your bookmarks bar, then click the bookmark on a Dynamics 365 page.'); }}
          className={primary + ' cursor-grab px-6 py-3 text-base shadow-lg'} title="Ninja Pane">Ninja Pane</a>
        <p className="text-xs text-muted">{ready ? 'Bookmarks bar hidden? Press Ctrl+Shift+B (Cmd+Shift+B on Mac).' : 'Loading…'}</p>
      </div>
      <details className="mt-4 rounded-lg border border-line p-3">
        <summary className="cursor-pointer font-medium">Can't drag? Add it by hand</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-6 text-sm">
          <li>Click <b>Copy bookmarklet code</b> below.</li>
          <li>Right-click your bookmarks bar and choose <b>Add page…</b> (Chrome, Edge) or <b>Add Bookmark…</b> (Firefox).</li>
          <li>Name it <b>Ninja Pane</b> and paste the code into the <b>URL</b> box. Save.</li>
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className={btn} onClick={copy}>{copied ? 'Copied' : 'Copy bookmarklet code'}</button>
          <a className={btn} href="https://github.com/TalhaManzoor184/ninja-blog/blob/main/bookmarklet/ninja-pane.js" rel="noopener">Read the source code</a>
        </div>
      </details>
      <p className="mt-3 text-sm text-muted">Ninja Pane runs inside your Dynamics 365 tab with your own sign-in. It sends nothing to PowerApps Ninja or anyone else.</p>
    </section>
  );
}
