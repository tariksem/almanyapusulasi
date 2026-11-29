"""Add a main landmark to legacy section-based templates, preserving markup."""
from pathlib import Path
import re
import sys
root = Path(sys.argv[1] if len(sys.argv)>1 else '.')
routes = '''almanyada-doktor-hekim-kariyeri almanyada-elektroniker-ausbildung almanyada-irkcilik almanyada-lojistik-depo-kariyeri almanyada-ogretmen-schulbegleitung-kariyeri almanyada-satis-office-kariyeri araclar emeklilik finans goc-kariyer is-gelir kredi lkw-fahrer-turk-ehliyeti-almanya meslek-almanya-yolu-karar-araci mobilite-arac saglik-sigortasi sigorta telefon-internet turkiye-seyahati vatandaslik vergi yerlesim'''.split()
count=0
for lang in ('','en','de'):
    for route in routes:
        p=root/lang/route/'index.html'
        if not p.exists(): continue
        s=p.read_text(encoding='utf-8')
        if re.search(r'<main\b',s,re.I): continue
        h=list(re.finditer(r'</header\s*>',s,re.I))
        f=list(re.finditer(r'<footer\b',s,re.I))
        if len(h)!=1 or len(f)!=1 or h[0].end()>=f[0].start():
            raise ValueError(f'Unexpected template: {p}')
        a,b=h[0].end(),f[0].start()
        p.write_text(s[:a]+'\n<main>\n'+s[a:b]+'\n</main>\n'+s[b:],encoding='utf-8')
        count+=1
print(f'Added main landmarks: {count}')
