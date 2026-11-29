"""Generate production-shaped candidates only; never overwrite tracked pages."""
from pathlib import Path
import re, shutil, subprocess, sys
base=Path(__file__).resolve().parents[2]
here=Path(__file__).resolve().parent
subprocess.run([sys.executable,'make_preview.py'],cwd=here,check=True)
out=here/'integrated-preview'
slug='brutto-netto-hesaplayici-2026'
copy={
'tr':('Yayın öncesi taslak — 2026 BMF ücret vergisi yöntemi.','Aylık brüt ücret, vergi sınıfı ve sigorta bilgileriyle tahmini net ücreti hesaplayın.','Aylık toplam kira (€), isteğe bağlı','Kira sonrası bakiye','Sonuçlar tahmindir; resmî bordro değildir. Tek düzenli iş, tam ay ve genel yasal sigorta için kullanın. Özel durumlar kapsam dışıdır.'),
'en':('Pre-release draft — 2026 BMF wage tax method.','Estimate monthly net pay using gross pay, tax class and insurance details.','Monthly total rent (€), optional','Balance after rent','Estimates only, not an official payslip. Use for one regular job, a full month and general statutory insurance. Special cases are excluded.'),
'de':('Entwurf vor Veröffentlichung — BMF-Lohnsteuerverfahren 2026.','Schätzen Sie das monatliche Nettoentgelt anhand von Bruttoentgelt, Steuerklasse und Versicherungsdaten.','Monatliche Warmmiete (€), optional','Betrag nach Miete','Nur Schätzwerte, keine amtliche Lohnabrechnung. Für eine reguläre Beschäftigung, einen vollen Monat und die allgemeine gesetzliche Versicherung. Sonderfälle sind ausgeschlossen.')
}
for lang,t in copy.items():
    src=base/('' if lang=='tr' else lang)/slug/'index.html'
    html=src.read_text()
    preview=(here/f'preview-{lang}.html').read_text()
    form=re.search(r'<form id="payroll">.*?</form>',preview,re.S).group()
    form=form.replace('class="fields"','class="formgrid"').replace('</div><label class="scope">',f'<label class="field"><strong>{t[2]}</strong><input id="rent" type="number" min="0" step="0.01" value="1200"></label></div><label class="scope">',1)
    form=form.replace('<button type="submit"', '<button type="submit"')
    html,n=re.subn(r'<div class="formgrid">.*?</div></section>',lambda _:form+'</section>',html,count=1,flags=re.S)
    assert n==1,src
    html,n=re.subn(r'<div class="info-box"><strong>.*?</div></div><div class="v42-calculator-shell">',lambda _:'<div class="info-box"><strong>'+t[0]+'</strong> '+t[4]+' <a href="https://www.bmf-steuerrechner.de/bl/bl2026/eingabeformbl2026.xhtml">BMF 2026</a>.</div></div><div class="v42-calculator-shell">',html,count=1,flags=re.S)
    assert n==1,src
    html=html.replace('id="out"','id="result"')
    # The old result-sharing code carries obsolete values and sends financial fields;
    # candidate intentionally disables sharing until the new flow is tested.
    html,n=re.subn(r'<div class="share-row">.*?</div><div class="share-status".*?</div>','',html,count=1,flags=re.S)
    assert n==1,src
    html,n=re.subn(r'<script(?:\s[^>]*)?>[^<]*?let lastNet=.*?</script>','<script type="module" src="/payroll-candidate/preview.mjs"></script>',html,count=1,flags=re.S)
    if n!=1:
        html,n=re.subn(r'<script(?:\s[^>]*)?>(?:(?!</script>).)*?function calc\(\)(?:(?!</script>).)*?</script>','<script type="module" src="/payroll-candidate/preview.mjs"></script>',html,count=1,flags=re.S)
    assert n==1 and 'function calc()' not in html,src
    # Only candidate pages; no actual publish path or indexing change.
    dest=out/('' if lang=='tr' else lang)/slug/'index.html'
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(html)
    print(lang,dest.relative_to(out))
assets=out/'payroll-candidate'; assets.mkdir(exist_ok=True)
for f in ['preview.mjs','net2026.mjs','pap2026.mjs','decimal.mjs']:
    shutil.copyfile(here/f,assets/f)
# Extend the existing tested renderer with the optional rent field.
p=assets/'preview.mjs'
s=p.read_text()
s=s.replace("const dl=document.createElement('dl');", """if('netCents' in r && $('rent').value!==''){
 const rent=n('rent',100);
 if(!Number.isSafeInteger(rent)||rent<0)throw RangeError('rent');
 r.afterRentCents=r.netCents-rent;
 labels.afterRentCents={tr:'Kira sonrası bakiye',en:'Balance after rent',de:'Betrag nach Miete'}[locale];
 }
 const dl=document.createElement('dl');""")
p.write_text(s)
