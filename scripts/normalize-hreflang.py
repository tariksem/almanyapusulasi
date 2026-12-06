"""Normalize only existing canonical, indexable three-language sitemap groups."""
import argparse
from collections import defaultdict, Counter
from html.parser import HTMLParser
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit
from magazine_locale_policy import is_magazine, load_groups, reject_noindex

SITE = 'https://almanyapusulasi.de'
LINK = re.compile(r'<link\b[^>]*>', re.I)
HEAD = re.compile(r'(<head\b[^>]*>)(.*?)(</head\s*>)', re.I | re.S)

class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.attrs = {}
    def handle_starttag(self, tag, attrs):
        if tag == 'link':
            self.attrs = dict(attrs)

def attrs(tag):
    p = Tags()
    p.feed(tag)
    return p.attrs

def has_rel(a, rel):
    return rel in (a.get('rel') or '').lower().split()

def sitemap_urls(root):
    index = ET.parse(root / 'sitemap-index.xml').getroot()
    urls = set()
    for loc in index.findall('.//{*}loc'):
        p = urlsplit(loc.text)
        if p.scheme != 'https' or p.netloc != urlsplit(SITE).netloc or not re.fullmatch(r'/sitemap-[a-z-]+\.xml', p.path):
            raise ValueError(f'invalid sitemap child: {loc.text}')
        for entry in ET.parse(root / p.path[1:]).getroot().findall('.//{*}url/{*}loc'):
            url = urlsplit(entry.text)
            if url.scheme != 'https' or url.netloc != urlsplit(SITE).netloc or not url.path.endswith('/') or url.query or url.fragment:
                raise ValueError(f'unexpected canonical URL: {entry.text}')
            urls.add(entry.text)
    return urls

def locale_route(url):
    p = urlsplit(url).path
    m = re.match(r'^/(en|de)(/.*)$', p)
    return (m[1], m[2]) if m else ('tr', p)

def normalize(head, expected, url):
    tags = list(LINK.finditer(head))
    canonical = [attrs(m.group()).get('href') for m in tags if has_rel(attrs(m.group()), 'canonical')]
    if canonical != [url]:
        raise ValueError(f'{url}: canonical mismatch {canonical}')
    alternates = [m for m in tags if has_rel(attrs(m.group()), 'alternate') and attrs(m.group()).get('hreflang')]
    found = [(attrs(m.group()).get('hreflang'), attrs(m.group()).get('href')) for m in alternates]
    if sorted(found) == sorted(expected.items()):
        return head
    # Preserve RSS, canonical, every unrelated tag and all body content.
    if not expected:
        # The existing English guide index is intentionally retained after
        # the two magazine hubs move into PusulaMix. Remove only its exact
        # former alternate group, never unexpected tags on other routes.
        former_life = {
            'tr': SITE + '/almanyada-yasam/',
            'en': SITE + '/en/almanyada-yasam/',
            'de': SITE + '/de/almanyada-yasam/',
            'x-default': SITE + '/almanyada-yasam/',
        }
        if url != former_life['en'] or sorted(found) != sorted(former_life.items()):
            raise ValueError(f'{url}: single-language page has unexpected hreflang: {found}')
    for m in reversed(alternates):
        head = head[:m.start()] + head[m.end():]
    tags = ''.join(f'<link rel="alternate" hreflang="{lang}" href="{target}">\n' for lang, target in expected.items())
    return head + '\n' + tags

def run(root, apply=False):
    groups = defaultdict(dict)
    urls = sitemap_urls(root)
    groups.update(load_groups(root, urls))
    for url in urls:
        if is_magazine(url):
            continue
        lang, route = locale_route(url)
        groups[route][lang] = url
    changes = []
    counts = Counter()
    for route, group in sorted(groups.items()):
        if route.startswith('magazine:'):
            if set(group) != {'tr', 'de'}:
                raise ValueError(f'Unexpected PusulaMix locale group: {route}')
            expected = {lang: group[lang] for lang in ('tr', 'de')}
            expected['x-default'] = group['tr']
        elif len(group) not in (1, 3):
            raise ValueError(f'Unexpected incomplete locale group: {route}')
        elif len(group) == 3:
            expected = {lang: group[lang] for lang in ('tr', 'en', 'de')}
            expected['x-default'] = group['tr']
        else:
            expected = {}
        counts[len(group)] += 1
        for lang, url in group.items():
            file = root / urlsplit(url).path.strip('/') / 'index.html'
            original = file.read_text(encoding='utf-8')
            if route.startswith('magazine:'):
                reject_noindex(original)
            match = HEAD.search(original)
            if not match:
                raise ValueError(f'{url}: missing head')
            actual_lang = re.search(r'<html\b[^>]*\blang=["\']([^"\']+)', original, re.I)
            if not actual_lang or actual_lang[1].split('-')[0].lower() != lang:
                raise ValueError(f'{url}: html lang mismatch')
            transformed = normalize(match[2], expected, url)
            if transformed != match[2]:
                changes.append((file, original[:match.start(2)] + transformed + original[match.end(2):]))
    if apply:
        for file, text in changes:
            file.write_text(text, encoding='utf-8')
    print(f'Hreflang: {counts[3]} complete TR/EN/DE groups, {counts[2]} PusulaMix TR/DE groups, {counts[1]} single-language routes; {len(changes)} pages require normalization')
    if not apply and changes:
        raise SystemExit(1)
    return len(changes)

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('root', type=Path)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    run(args.root, args.apply)
