"""What a reviewer or crawler sees: fetches key pages and prints a short report (read-only)."""
import re
import sys

import requests

BASE = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "https://thepowerappsninja.com"
UA = {"User-Agent": "Mozilla/5.0 (compatible; Mediapartners-Google)"}


def get(path):
    try:
        r = requests.get(BASE + path, headers=UA, timeout=40, allow_redirects=True)
        return r
    except Exception as e:
        print(f"{path}: ERROR {e}")
        return None


def text(html):
    html = re.sub(r"<(script|style|noscript)\b.*?</\1>", " ", html, flags=re.S | re.I)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html)).strip()


for path in ["/", "/blog/", "/about/", "/contact/", "/privacy-policy/", "/robots.txt", "/sitemap.xml", "/wp-sitemap.xml",
             "/sitemap_index.xml", "/ads.txt", "/category/uncategorized/", "/2026/11/20/power-pages-server-logic-power-automate-cloud-flows/",
             "/2024/06/09/understanding-status-status-reason-in-power-apps/", "/feed/"]:
    r = get(path)
    if r is None:
        continue
    body = r.text
    t = text(body)
    title = re.search(r"<title>(.*?)</title>", body, re.S | re.I)
    links = re.findall(r'href="(https?://[^"]*thepowerappsninja\.com/20\d\d/[^"]+)"', body)
    print(f"\n=== {path} -> {r.status_code} {r.url if r.url.rstrip('/') != (BASE + path).rstrip('/') else ''}")
    print(f"title: {title.group(1).strip()[:120] if title else '-'} | words: {len(t.split())} | links to posts: {len(set(links))}")
    if path.endswith((".txt", ".xml")):
        print(body[:900])
    else:
        print(t[:600])
