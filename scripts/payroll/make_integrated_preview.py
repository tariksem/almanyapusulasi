"""Generate isolated preview, or transform an explicitly supplied deployment directory."""
from pathlib import Path
import re, shutil, subprocess, sys, hashlib
base=Path(__file__).resolve().parents[2]
here=Path(__file__).resolve().parent
subprocess.run([sys.executable,'make_preview.py'],cwd=here,check=True)
out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here/'integrated-preview'
release=len(sys.argv)>1
if release and out == base: raise SystemExit('Refusing to overwrite tracked source pages')
asset_version=hashlib.sha256(b''.join((here/f).read_bytes() for f in ['release-ui.mjs','release-ui.css','net2026.mjs','pap2026.mjs','decimal.mjs'])).hexdigest()[:16]
asset_path=f'/assets/js/payroll-{asset_version}'
slug='brutto-netto-hesaplayici-2026'
copy={
'tr':('Yayın öncesi taslak — 2026 BMF ücret vergisi yöntemi.','Aylık brüt ücret, vergi sınıfı ve sigorta bilgileriyle tahmini net ücreti hesaplayın.','Aylık toplam kira (€), isteğe bağlı','Kira sonrası bakiye','Sonuçlar tahmindir; resmî bordro değildir. Tek düzenli iş, tam ay ve genel yasal sigorta için kullanın. Özel durumlar kapsam dışıdır.'),
'en':('Pre-release draft — 2026 BMF wage tax method.','Estimate monthly net pay using gross pay, tax class and insurance details.','Monthly total rent (€), optional','Balance after rent','Estimates only, not an official payslip. Use for one regular job, a full month and general statutory insurance. Special cases are excluded.'),
'de':('Entwurf vor Veröffentlichung — BMF-Lohnsteuerverfahren 2026.','Schätzen Sie das monatliche Nettoentgelt anhand von Bruttoentgelt, Steuerklasse und Versicherungsdaten.','Monatliche Warmmiete (€), optional','Betrag nach Miete','Nur Schätzwerte, keine amtliche Lohnabrechnung. Für eine reguläre Beschäftigung, einen vollen Monat und die allgemeine gesetzliche Versicherung. Sonderfälle sind ausgeschlossen.')
}
for lang,t in copy.items():
    src=(out if release else base)/('' if lang=='tr' else lang)/slug/'index.html'
    html=src.read_text()
    preview=(here/f'preview-{lang}.html').read_text()
    form=re.search(r'<form id="payroll">.*?</form>',preview,re.S).group()
    form=form.replace('class="fields"','class="formgrid"').replace('</div><label class="scope">',f'<label class="field"><strong>{t[2]}</strong><input id="rent" type="number" min="0" step="0.01" value="1200"></label></div><label class="scope">',1)
    scope={'tr':'Genel yasal sigorta, tam ay ve standart bordro koşullarına sahibim. Net maaş için tek düzenli iş gerekir.','en':'General statutory insurance, full month and standard payroll conditions apply. Net pay requires one regular job.','de':'Allgemeine gesetzliche Versicherung, voller Monat und reguläre Abrechnung. Für die Nettoberechnung nur eine reguläre Beschäftigung.'}[lang]
    form=re.sub(r'(<label class="scope"><input id="scope" type="checkbox">).*?</label>',lambda m:m[1]+' '+scope+'</label>',form,count=1)
    form=form.replace('<input id="gross" type="number" value="4000"', '<input id="gross" type="number" value="4000"')

    form=form.replace('class="field"><strong>', 'class="field"><strong>',1)
    html,n=re.subn(r'<div class="formgrid">.*?</div></section>',lambda _:form+'</section>',html,count=1,flags=re.S)
    assert n==1,src
    html,n=re.subn(r'<div class="info-box"><strong>.*?</div></div><div class="v42-calculator-shell">',lambda _:'<div class="info-box"><strong>'+t[0]+'</strong> '+t[4]+' <a href="https://www.bmf-steuerrechner.de/bl/bl2026/eingabeformbl2026.xhtml">BMF 2026</a>.</div></div><div class="v42-calculator-shell">',html,count=1,flags=re.S)
    assert n==1,src
    html=html.replace('id="out"','id="result" data-ap-share-observed="1"')
    # Preserve explicit sharing and clipboard controls; no analytics payloads.
    html=html.replace('class="share-row"','class="payroll-share-row"').replace('onclick="shareResult()"','id="shareResult" data-ap-share-observed="1" disabled').replace('onclick="copyToolLink()"','id="copyToolLink"')
    html,n=re.subn(r'<script(?:\s[^>]*)?>(?:(?!</script>).)*?function calc\(\)(?:(?!</script>).)*?</script>',lambda _:f'<script type="module" src="{asset_path}/release-ui.mjs"></script>',html,count=1,flags=re.S)
    assert n==1 and 'function calc()' not in html,src
    html=html.replace('</head>',f'<link rel="stylesheet" href="{asset_path}/release-ui.css"></head>',1)
    intro={'tr':'2026 BMF ücret vergisi yöntemi','en':'2026 BMF wage tax method','de':'BMF-Lohnsteuerverfahren 2026'}[lang]
    verified={'tr':'Son doğrulama: 29.11.2026 — ücret vergisi ve test edilen net maaş senaryoları.','en':'Last verification: 29 November 2026 — wage tax and tested net pay scenarios.','de':'Zuletzt geprüft: 29.11.2026 — Lohnsteuer und getestete Nettoentgelt-Szenarien.'}[lang]
    html=html.replace(t[0],intro if release else t[0])
    html=re.sub(r'(<div class="v42-calculator-intro">.*?</h1>)<p>.*?</p>',lambda m:m[1]+'<p>'+t[1]+'</p>',html,count=1,flags=re.S)
    scope_note={'tr':'Net hesaplama: I–V vergi sınıfları; VI yalnız ücret vergisi. Minijob, Midijob, özel sigorta, birden çok iş, emekli/öğrenci özel statüleri, ikramiye ve kişisel muafiyetler kapsam dışıdır. Aylık brüt ücret 6.450 € üzerindeyse net hesaplama bu sürümde desteklenmez. Gerçek bordro farklı olabilir.','en':'Net pay: tax classes I–V; VI wage tax only. Minijobs, midijobs, private insurance, multiple jobs, special pensioner/student status, bonuses and individual allowances are excluded. Net pay above €6,450 monthly gross is not supported in this version. Actual payroll may differ.','de':'Netto: Steuerklassen I–V; VI nur Lohnsteuer. Minijobs, Midijobs, private Versicherung, Mehrfachbeschäftigung, Sonderstatus bei Studium/Rente, Einmalzahlungen und individuelle Freibeträge sind ausgeschlossen. Über 6.450 € Monatsbrutto wird in dieser Version kein Netto berechnet. Die Abrechnung kann abweichen.'}[lang]
    html=html.replace('<div class="v42-calc-extras">',f'<div class="v42-calc-extras"><p class="note">{scope_note}</p>',1)
    # Scope remains visible in embed mode, above the calculator.
    html=html.replace(t[4],t[4]+' '+scope_note+' <a href="https://www.bmas.de/DE/Service/Gesetze-und-Gesetzesvorhaben/sozialversicherungs-rechengroessenverordnung-2026.html">BMAS 2026</a>',1)
    interpretation={'tr':'Sonuçta ücret vergisi ve ayrı sosyal sigorta kesintilerini, kapsam uygunsa tahmini net maaşı ve kira girildiğinde kalan bakiyeyi görürsünüz.','en':'The result shows wage tax and separate social insurance deductions, estimated net pay if eligible, and the balance after rent if entered.','de':'Das Ergebnis zeigt Lohnsteuer und einzelne Sozialabgaben, bei passendem Geltungsbereich das geschätzte Netto sowie gegebenenfalls den Betrag nach Miete.'}[lang]
    html=re.sub(r'(<div class="v42-calc-extras">.*?</h2>)<p>.*?</p>',lambda m:m[1]+'<p>'+interpretation+'</p>',html,count=1,flags=re.S)

    html=html.replace('<div class="v42-calc-extras">',f'<div class="v42-calc-extras"><p class="note">{verified}</p>',1)
    # Only candidate pages; no actual publish path or indexing change.
    dest=out/('' if lang=='tr' else lang)/slug/'index.html'
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(html)
    print(lang,dest.relative_to(out))
assets=out/asset_path.lstrip('/'); assets.mkdir(parents=True,exist_ok=True)
for f in ['release-ui.mjs','release-ui.css','net2026.mjs','pap2026.mjs','decimal.mjs']:
    shutil.copyfile(here/f,assets/f)
