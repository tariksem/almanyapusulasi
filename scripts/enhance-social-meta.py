from pathlib import Path
import html
import json
from PIL import Image
import re

ROOT = Path('.')
BASE = 'https://almanyapusulasi.de'
SOCIAL_IMAGE = BASE + '/assets/brand/social-preview.png'
NEWS_PHOTOS = json.loads((ROOT / 'data/news-photos.json').read_text(encoding='utf-8'))['items']

TITLE_RE = re.compile(r'<title>(.*?)</title>', re.I | re.S)
DESC_RE = re.compile(r'<meta\s+name=["\']description["\']\s+content=["\'](.*?)["\']\s*/?>', re.I | re.S)
CANON_RE = re.compile(r'<link\s+rel=["\']canonical["\']\s+href=["\'](.*?)["\']\s*/?>', re.I | re.S)
HEAD_END_RE = re.compile(r'</head>', re.I)

def esc(value):
    return html.escape(value, quote=True)

def page_url(path, text):
    m = CANON_RE.search(text)
    if m:
        return html.unescape(m.group(1).strip())
    rel = path.parent.as_posix()
    if rel == '.':
        return BASE + '/'
    return BASE + '/' + rel.strip('/') + '/'

def meta_re(attr, key):
    return re.compile(r'<meta\s+[^>]*' + re.escape(attr) + r'=["\']' + re.escape(key) + r'["\'][^>]*>', re.I)

def upsert(text, attr, key, value, replace=False):
    tag = f'<meta {attr}="{key}" content="{esc(value)}">'
    pattern = meta_re(attr, key)
    if pattern.search(text):
        if replace:
            return pattern.sub(tag, text, count=1), True
        return text, False
    return HEAD_END_RE.sub(tag + '</head>', text, count=1), True

def enhance(path):
    text = path.read_text(encoding='utf-8')
    if not HEAD_END_RE.search(text):
        return False
    title_m = TITLE_RE.search(text)
    if not title_m:
        return False
    title = html.unescape(re.sub(r'\s+', ' ', title_m.group(1))).strip()
    desc_m = DESC_RE.search(text)
    desc = html.unescape(re.sub(r'\s+', ' ', desc_m.group(1))).strip() if desc_m else title
    url = page_url(path, text)

    # Article photographs are editorial assets, not generic brand previews.
    # Resolve the canonical locale and verified image manifest before enriching.
    image, width, height, mime = SOCIAL_IMAGE, '1200', '630', 'image/png'
    alt = 'Almanya Pusulası — Türkçe Almanya rehberleri ve ücretsiz karar araçları'
    news_match = re.fullmatch(re.escape(BASE) + r'/(?:(en|de)/)?haberler/([a-z0-9-]+)/', url)
    if news_match and news_match.group(2) in NEWS_PHOTOS:
        lang = news_match.group(1) or 'tr'
        photo = NEWS_PHOTOS[news_match.group(2)]
        image = BASE + photo['image']
        alt = photo['alt'] if lang == 'tr' else photo['altI18n'][lang]
        with Image.open(ROOT / photo['image'].lstrip('/')) as im:
            width, height = map(str, im.size)
            mime = Image.MIME[im.format]
    else:
        lang = 'en' if url.startswith(BASE + '/en/') else 'de' if url.startswith(BASE + '/de/') else 'tr'
        alt = {'tr': alt, 'en': 'Almanya Pusulası — Guides to Germany and free decision tools', 'de': 'Almanya Pusulası — Ratgeber für Deutschland und kostenlose Entscheidungshilfen'}[lang]
    changed = False
    article_types = {'Article', 'NewsArticle', 'BlogPosting', 'TechArticle'}
    def has_article(obj):
        if isinstance(obj, list):
            return any(has_article(n) for n in obj)
        if not isinstance(obj, dict):
            return False
        types = obj.get('@type', [])
        if isinstance(types, str):
            types = [types]
        return bool(article_types.intersection(types)) or has_article(obj.get('@graph', []))
    is_article = False
    for block in re.findall(r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', text, re.I | re.S):
        try:
            is_article |= has_article(json.loads(block))
        except (ValueError, TypeError):
            continue
    if is_article:
        text, did = upsert(text, 'property', 'og:type', 'article', replace=True)
        changed |= did
    preserve_values = [
        ('property', 'og:type', 'website'),
        ('property', 'og:site_name', 'Almanya Pusulası'),
        ('property', 'og:locale', {'tr': 'tr_TR', 'en': 'en_GB', 'de': 'de_DE'}[lang]),
        ('property', 'og:title', title),
        ('property', 'og:description', desc),
        ('property', 'og:url', url),
        ('name', 'twitter:title', title),
        ('name', 'twitter:description', desc),
    ]
    for attr, key, value in preserve_values:
        text, did = upsert(text, attr, key, value, replace=False)
        changed = changed or did

    # Non-news pages retain uniform V4.1 previews; news uses its licensed image.
    normalized_values = [
        ('property', 'og:image', image),
        ('property', 'og:image:secure_url', image),
        ('property', 'og:image:width', width),
        ('property', 'og:image:height', height),
        ('property', 'og:image:type', mime),
        ('property', 'og:image:alt', alt),
        ('name', 'twitter:card', 'summary_large_image'),
        ('name', 'twitter:image', image),
    ]
    if news_match and news_match.group(2) in NEWS_PHOTOS:
        normalized_values.extend([
            ('property', 'og:type', 'article'),
            ('property', 'og:locale', {'tr': 'tr_TR', 'en': 'en_GB', 'de': 'de_DE'}[lang]),
            ('name', 'twitter:image:alt', alt),
        ])
    for attr, key, value in normalized_values:
        text, did = upsert(text, attr, key, value, replace=True)
        changed = changed or did

    if changed:
        path.write_text(text, encoding='utf-8')
    return changed

changed = 0
for path in ROOT.rglob('*.html'):
    parts = set(path.parts)
    if '.git' in parts or 'node_modules' in parts:
        continue
    try:
        changed += int(enhance(path))
    except UnicodeDecodeError:
        pass
print(f'Social metadata enhanced on {changed} HTML files')
