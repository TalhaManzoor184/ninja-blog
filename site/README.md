# PowerApps Ninja (React + Vite, static output for cPanel)
Every page is prerendered to real HTML at build time (good for SEO). The output is plain static files, so no Node server is needed on cPanel.

## Build
    npm install
    echo "VITE_SITE_URL=https://your-domain.com" > .env.production
    npm run build          # creates dist/
    npm run dev            # local development

## Deploy on cPanel
1. Zip the **contents** of `dist/` (include the hidden `.htaccess`).
2. In cPanel File Manager, open `public_html`, upload the zip and extract it there.
3. Submit `https://your-domain.com/sitemap.xml` in Google Search Console.

## Add a tool
1. Create `content/tools/<slug>.json` (copy an existing one, write unique content).
2. Add `<slug>` to `src/tools/registry.tsx` with its UI component.
3. Rebuild. The page, sitemap entry, category listing and search update automatically.

## AdSense
Set `VITE_ADSENSE_CLIENT_ID` in `.env.production` before building.

## Contact form (Power Automate)
The form posts to `/api/contact.php` (a small PHP script that runs on cPanel). The PHP file forwards the message to your Power Automate HTTP trigger, so the flow URL (which contains a secret key) never appears in the website JavaScript.
- The flow URL lives in `api/config.php`. Direct web access to that file is blocked by `api/.htaccess`. Do not commit it to a public repository.
- In the flow trigger, choose "Use sample payload to generate schema" and paste:
  `{"name":"Jane","email":"jane@example.com","subject":"Feedback","message":"Hello there","page":"https://example.com/contact/","submittedAt":"2026-10-01T10:00:00Z"}`
- The script includes a hidden honeypot field, field validation, a same-origin check and a 5-per-hour limit per visitor.
- `npm run dev` does not run PHP, so the form only works on a PHP host (or via `VITE_CONTACT_ENDPOINT`).

## AdSense checklist
Google Analytics 4 (G-JWNQFGFT26) is set in `src/lib/site.ts` and loads only after a visitor accepts cookies; override it with `VITE_GA_MEASUREMENT_ID`.

Already in the project: About, Contact, Privacy Policy, Terms of Use and Cookie Policy pages; a consent banner (ads and analytics scripts load only after Accept); `ads.txt` (generated at build time from `VITE_ADSENSE_CLIENT_ID`); the `google-adsense-account` meta tag; sitemap and robots.txt; HTTPS redirect.

You still need to:
1. Use your own domain with HTTPS (AdSense does not approve free subdomains) and let Google index the site (submit `sitemap.xml` in Search Console).
2. Create the AdSense account, add the site, then set `VITE_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX` in `.env.production` and rebuild. Upload everything in `dist/`, including `ads.txt`.
3. Either enable Auto ads in AdSense, or create an ad unit and set `VITE_ADSENSE_SLOT` to its ID.
4. If you expect visitors from the EEA, UK or Switzerland, use Google's certified consent message (AdSense > Privacy & messaging). The built-in banner is a simple opt-in and is not a Google-certified CMP.
5. Add more original, useful content (guides and articles) before applying. Sites made only of tools are often rejected as low value content.
6. Never click your own ads.

## WordPress blog page (/blog/)
Set `VITE_BLOG_URL` (for example `https://your-blog.com`) in `.env.production`. A **Blog** link then appears in the header and footer and opens the `/blog/` page. Without it, the link and page are not created.
- At build time `scripts/fetch-posts.mjs` downloads your posts (title, link, date, excerpt) from `/wp-json/wp/v2/posts` into `src/data/posts.json`, so they are part of the prerendered Blog page HTML.
- In the browser the page also refreshes the list from the same endpoint, so new posts show up without a rebuild. If your WordPress security plugin blocks cross-site REST requests, this refresh is skipped and posts update on the next build.
- The Blog page shows 12 posts at a time with a "Show more" button and a search box. Each card (title, date, excerpt) opens the post on your blog in a new tab.
- Self-hosted WordPress and WordPress.com business plans expose `/wp-json`. Run `npm run posts` to test the download on its own.
- If WordPress runs on your main domain, deploy this site on a subdomain (for example tools.your-domain.com) so it does not overwrite WordPress, and set `VITE_SITE_URL` to that subdomain.

## Before you publish
Set `VITE_AUTHOR_NAME` and `VITE_AUTHOR_CERTS` in `.env.production` so the About page shows your name and Microsoft certifications. If they are empty, the About page leaves them out.
