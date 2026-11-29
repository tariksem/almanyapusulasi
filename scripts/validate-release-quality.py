"""Read-only QA of the final sitemap HTML and local navigation targets."""
import argparse
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

from importlib import import_module
sitemap = import_module('normalize-hreflang')
SITE = sitemap.SITE
LOCALES = {'tr': 'tr_TR', 'en': 'en_GB', 'de': 'de_DE'}

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.links = []
        self.ids = set()
        self.main = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta':
            self.meta.setdefault(a.get('property') or a.get('name'), []).append(a.get('content'))
        if tag == 'main':
            self.main += 1
        if a.get('id'):
            self.ids.add(a['id'])
        if tag == 'a' and a.get('href'):
            self.links.append(a['href'])

def audit(root):
    pages, errors, counts = {}, [], Counter()
    for url in sorted(sitemap.sitemap_urls(root)):
        path = root / urlsplit(url).path.strip('/') / 'index.html'
        if not path.is_file():
            errors.append(f'{url}: missing HTML')
            continue
        page = Page()
        page.feed(path.read_text(encoding='utf-8'))
        pages[url] = page
        lang, _ = sitemap.locale_route(url)
        og = page.meta.get('og:image:alt')
        tw = page.meta.get('twitter:image:alt')
        if not og or len(og) != 1 or not (og[0] or '').strip() or tw != og:
            errors.append(f'{url}: missing, duplicate or mismatched social image alt')
        if page.meta.get('og:locale') != [LOCALES[lang]]:
            errors.append(f'{url}: unexpected og:locale')
        if page.main != 1:
            errors.append(f'{url}: expected one main, found {page.main}')
    for url, page in pages.items():
        for href in page.links:
            target = urlsplit(urljoin(url, href))
            if target.netloc != urlsplit(SITE).netloc or target.scheme not in ('http', 'https'):
                continue
            counts['internal links'] += 1
            path = root / unquote(target.path).strip('/')
            if not (path.is_file() or (path / 'index.html').is_file()):
                errors.append(f'{url}: unresolved local target {target.path}')
            canonical = SITE + target.path
            if target.fragment and canonical in pages:
                counts['static fragments'] += 1
                if unquote(target.fragment) not in pages[canonical].ids:
                    errors.append(f'{url}: unresolved static fragment {canonical}#{target.fragment}')
    print(f'Checked {len(pages)} sitemap pages, {counts["internal links"]} internal link occurrences, '
          f'{counts["static fragments"]} static fragment occurrences. Findings: {len(errors)}')
    return errors

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root', type=Path)
    args = parser.parse_args()
    findings = audit(args.root)
    for item in sorted(set(findings)):
        print(item)
    raise SystemExit(bool(findings))
