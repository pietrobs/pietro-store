"""Gera sitemap.xml a partir de apps/apps.json. Rode depois de publicar ou atualizar um app.

Uso: python -I tools/sitemap.py
"""
import json
from pathlib import Path
from urllib.parse import quote
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / "apps" / "apps.json").read_text(encoding="utf-8"))
site = data["store"].get("siteUrl", "https://pietrobs.github.io/pietro-store/")
apps = [a for a in data["apps"] if not a.get("hidden")]
latest = max((a.get("updated", "") for a in apps), default="")

urls = [(site, latest)]
for cat in sorted({a["category"] for a in apps if a.get("category")}):
    urls.append((f"{site}?cat={quote(cat)}", max(a.get("updated", "") for a in apps if a.get("category") == cat)))
for a in apps:
    urls.append((f"{site}app.html?id={quote(a['id'])}", a.get("updated", "")))

lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for loc, mod in urls:
    lines.append(f"  <url><loc>{escape(loc)}</loc>" + (f"<lastmod>{mod}</lastmod>" if mod else "") + "</url>")
lines.append("</urlset>")
(ROOT / "sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
print(f"sitemap.xml: {len(urls)} URLs")
