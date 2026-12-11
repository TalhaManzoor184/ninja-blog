# Ninja Pane bookmarklet

Dynamics 365 / Dataverse helper that works without a browser extension.
Install page: https://thepowerappsninja.com/dynamics-365-ninja-pane/

- `ninja-pane.js` — readable source (edit this)
- `node bookmarklet/build.mjs` — minifies it to `dist/ninja-pane.bookmarklet.txt` and `site/src/data/ninja-pane.json` (used by the install page). Needs `npm i terser` once.
- `python bookmarklet/test/test_bookmarklet.py` — runs every button on a mock Dynamics 365 form (Playwright).

Rebuild the site (build-site workflow) after changing the source.
