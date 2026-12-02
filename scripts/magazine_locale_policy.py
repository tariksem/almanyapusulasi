"""Candidate narrowly scoped SEO extension; not installed in the repo.
Manifest must contain only eligible final, indexed magazine paths. No fixtures.
"""
import json,re
from pathlib import Path
from urllib.parse import urlsplit
SITE='https://almanyapusulasi.de'
NAMESPACE=re.compile(r'^/(?:(?:de|en|tr)/)?pusulamix(?:/|$)')
PATTERNS={
 'tr':re.compile(r'^/pusulamix/(?:(yazi|kategori|seri)/([a-z0-9]+(?:-[a-z0-9]+)*)/)?$'),
 'de':re.compile(r'^/de/pusulamix/(?:(artikel|rubrik|serie)/([a-z0-9]+(?:-[a-z0-9]+)*)/)?$')
}
KINDS={'yazi':'story','artikel':'story','kategori':'category','rubrik':'category','seri':'series','serie':'series',None:'home'}
def group_key(locale,path):
    m=PATTERNS.get(locale)
    m=m.fullmatch(path) if m else None
    if not m:raise ValueError('invalid PusulaMix route: '+path)
    return KINDS[m[1]]+':'+(m[2] or 'home')
def is_magazine(url):return bool(NAMESPACE.match(urlsplit(url).path))
def load_groups(root,urls):
    """Return magazine-only locale groups, leaving normalizer's legacy behavior unchanged."""
    magazine={url for url in urls if is_magazine(url)}
    manifest=Path(root)/'pusulamix-public-routes.json'
    if not manifest.exists():
        if magazine:raise ValueError('PusulaMix sitemap requires verified public route manifest')
        return {}
    rows=json.loads(manifest.read_text())
    if not isinstance(rows,list):raise ValueError('bad PusulaMix manifest')
    groups={};used=set()
    for row in rows:
        loc=row.get('locale');path=row.get('path')
        if not isinstance(path,str) or row.get('fixture') is not False or row.get('indexable') is not True:
            raise ValueError('fixture/unindexed route in public manifest')
        key=group_key(loc,path)
        if row.get('group')!=key:raise ValueError('story group mismatch')
        url=SITE+path
        if url in used:raise ValueError('duplicate route')
        used.add(url)
        group=groups.setdefault('magazine:'+key,{})
        if loc in group:raise ValueError('duplicate locale')
        group[loc]=url
    if used!=magazine:raise ValueError('manifest and indexed PusulaMix routes differ')
    for key,group in groups.items():
        if set(group)!={'tr','de'}:raise ValueError('incomplete TR/DE pair: '+key)
    return groups

def reject_noindex(html):
    """Fail closed if a nominal public manifest points to noindex HTML."""
    from html.parser import HTMLParser
    class Robots(HTMLParser):
        def handle_starttag(self,tag,attributes):
            attrs=dict(attributes)
            if tag.lower()!='meta':return
            name=(attrs.get('name') or '').lower()
            content=(attrs.get('content') or '').lower()
            if name in ('robots','googlebot','bingbot') and re.search(r'(?:^|[\s,;])(?:noindex|none)(?:$|[\s,;])',content):
                raise ValueError('PusulaMix index manifest contains noindex HTML')
    Robots().feed(html)
