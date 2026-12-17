# One-off builder for the Turkish-only Schengen dossier pages. They reuse the stamped Turkish chrome of
# tr/appointment-alert/ (apply-chrome.js and build-tr.js do not touch TR-only pages; rerun this after a
# chrome change). Usage: python3 tools/make-dossier-pages.py
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / "tr/appointment-alert/index.html").read_text(encoding="utf-8").replace("\r\n", "\n")
head_chrome = re.search(r"<!-- chrome:head -->.*?<!-- /chrome:head -->", src, re.S).group(0)
head_chrome = re.sub(r'<link rel="alternate"[^>]*>\n', "", head_chrome)
mast = re.search(r"<!-- chrome:masthead -->.*?<!-- /chrome:masthead -->", src, re.S).group(0)
foot = re.search(r"<!-- chrome:footer -->.*?<!-- /chrome:footer -->", src, re.S).group(0)
consent = re.search(r"<script>\(function\(\)\{try\{var z=.*?</script>", src, re.S).group(0)
CSS = (ROOT / "tools/dossier.css").read_text(encoding="utf-8")

def page(path, title, desc, body, index):
    robots = "" if index else '<meta name="robots" content="noindex,nofollow">\n'
    html = f"""<!DOCTYPE html>
<html lang="tr" data-page-lang="tr" dir="ltr"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · travelnow.info</title>
<meta name="description" content="{desc}">
{robots}<link rel="canonical" href="https://travelnow.info{path}">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://travelnow.info{path}">
<meta property="og:locale" content="tr_TR">
<meta property="og:image" content="https://travelnow.info/assets/og.png">
{consent}
<script src="/assets/analytics.js"></script>
{head_chrome}
<style>{CSS}</style>
</head>
<body>
{mast}
{body}
{foot}
</body></html>
"""
    out = ROOT / path.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("wrote", out.relative_to(ROOT))

page("/tr/schengen-dosyasi/olustur/", "Schengen başvuru dosyası oluşturucu",
     "Niyet mektubu, seyahat planı, belge listesi ve dosya kapağını tek PDF olarak hazırla.",
     (ROOT / "tools/dossier-body.html").read_text(encoding="utf-8"), index=False)
sales = ROOT / "tools/dossier-sales.html"
if sales.exists():
    page("/tr/schengen-dosyasi/", "Schengen başvuru dosyası: niyet mektubu ve seyahat planı hazır",
         "Schengen vizesi için niyet mektubu, gün gün seyahat planı, belge listesi ve dosya kapağını 5 dakikada hazırla. Tek seferlik 149 ₺ ya da travelnow Plus ile.",
         sales.read_text(encoding="utf-8"), index=False)  # flip to True when the Shopier link is live
