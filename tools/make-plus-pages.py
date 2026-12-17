# Builds /plus/ and /tr/plus/: the travelnow Plus page (plans, buy link, license activation).
# Reuses the stamped chrome of appointment-alert/ (EN) and tr/appointment-alert/ (TR); rerun after a chrome
# change. The page body is rendered by assets/plus-page.js. Usage: python3 tools/make-plus-pages.py
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
STAMP = "20261217c"

def chrome(src_path):
    src = (ROOT / src_path).read_text(encoding="utf-8").replace("\r\n", "\n")
    head = re.search(r"<!-- chrome:head -->.*?<!-- /chrome:head -->", src, re.S).group(0)
    head = re.sub(r'<link rel="alternate"[^>]*>\n', "", head)
    mast = re.search(r"<!-- chrome:masthead -->.*?<!-- /chrome:masthead -->", src, re.S).group(0)
    foot = re.search(r"<!-- chrome:footer -->.*?<!-- /chrome:footer -->", src, re.S).group(0)
    consent = re.search(r"<script>\(function\(\)\{try\{var z=.*?</script>", src, re.S).group(0)
    return head, mast, foot, consent

def page(path, lang, src_path, title, desc):
    head, mast, foot, consent = chrome(src_path)
    other = "/plus/" if lang == "tr" else "/tr/plus/"
    html = f"""<!DOCTYPE html>
<html lang="{lang}" data-page-lang="{lang}" dir="ltr"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · travelnow.info</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="https://travelnow.info{path}">
<link rel="alternate" hreflang="{'en' if lang == 'tr' else 'tr'}" href="https://travelnow.info{other}">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://travelnow.info{path}">
<meta property="og:image" content="https://travelnow.info/assets/og.png">
{consent}
<script src="/assets/analytics.js"></script>
{head}
</head>
<body>
{mast}
<main class="wrap" id="main"><div id="plus-root"></div></main>
<script src="/assets/plus-page.js?v={STAMP}" defer></script>
{foot}
</body></html>
"""
    out = ROOT / path.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("wrote", out.relative_to(ROOT))

page("/plus/", "en", "appointment-alert/index.html", "travelnow Plus",
     "Schengen application file, rule change alerts and a saved Schengen 90/180 log. 7 days free.")
page("/tr/plus/", "tr", "tr/appointment-alert/index.html", "travelnow Plus",
     "Schengen başvuru dosyası, kural değişikliği bildirimleri ve kayıtlı Schengen 90/180 takibi. 7 gün ücretsiz.")
