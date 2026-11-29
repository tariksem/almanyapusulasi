"""Generate isolated preview, or transform an explicitly supplied deployment directory."""
from pathlib import Path
import re, shutil, subprocess, sys, hashlib, json
from html import escape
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
    # Explicit editorial corrections on the inherited translated body, not global catalogs.
    edits={
      'tr':{'Aylık brüt ücret 6.450 € üzerindeyse':'Aylık brüt ücret 2.000 € veya altındaysa ya da 6.450 € üzerindeyse','2026 için kullanılan %2,90 varsayılan değeriyle':'2026 için açıklanan ortalama %2,90 ek prim varsayımıyla','uygun çocukların 25 yaş şartı aranır':'ikinci ila beşinci çocuk için 25 yaşından küçük olma şartı aranır'},
      'en':{'Free Turkish Tool · 2026':'Free Tool · 2026','Germany net salary calculation 2026':'Germany Net Salary Calculator 2026','Net pay above €6,450 monthly gross':'Net pay at or below €2,000 or above €6,450 monthly gross','with the default value of 2.90% used for 2026':'using the announced average supplementary rate of 2.90% for 2026','Eligible children for additional child discounts must be 25 years of age.':'Additional reductions apply for the second to fifth eligible child under 25.','12.348 €':'€12,348','5.812,50 €':'€5,812.50','8.450 €':'€8,450','%14,6':'14.6%','What expenses can you control after salary?':'Which expenses should you review after payday?','Related Turkish tools and guides':'Related tools and guides','Add this free Turkish tool':'Embed this free tool','tax return</h3>':'Tax return</h3>','electricity cost</h3>':'Electricity costs</h3>','bank account</h3>':'Bank account</h3>'},
      'de':{'Kostenloses Türkisch-Tool · 2026':'Kostenloser Rechner · 2026','Nettogehaltsberechnung Deutschland 2026':'Brutto-Netto-Rechner Deutschland 2026','Über 6.450 € Monatsbrutto':'Bei höchstens 2.000 € oder über 6.450 € Monatsbrutto','Standardwert %2,90 für 2026':'bekanntgegebenen durchschnittlichen Zusatzbeitrag von 2,90 % für 2026','Grundsteuerfreier Jahresbetrag':'Jährlicher Grundfreibetrag','Monatliche Prämienobergrenze':'Monatliche Beitragsbemessungsgrenze','Allgemeiner gesetzlicher Krankenversicherungstarif':'Allgemeiner Beitragssatz der gesetzlichen Krankenversicherung','%14,6':'14,6 %','%0,6 Kinderlosigkeitszulage entfällt':'entfällt der Kinderlosenzuschlag von 0,6 Prozentpunkten','Für zusätzliche Kinderermäßigungen müssen berechtigte Kinder ein Alter von 25 haben.':'Für das zweite bis fünfte berücksichtigungsfähige Kind unter 25 Jahren gelten zusätzliche Abschläge.','Welche Ausgaben können Sie nach dem Gehalt kontrollieren?':'Welche Ausgaben sollten Sie nach dem Gehaltseingang prüfen?','Verwandte türkische Tools und Anleitungen':'Weitere Rechner und Ratgeber','Teile mein Ergebnis':'Ergebnis teilen','Kopieren Sie den Link zum Tool':'Link zum Rechner kopieren','Fügen Sie dieses kostenlose Türkisch-Tool Ihrer eigenen Website hinzu':'Diesen kostenlosen Rechner auf Ihrer Website einbinden','Es ist kein Ersatz für eine offizielle Lohn- oder Steuerberatung.':'Es ersetzt weder eine Lohnabrechnung noch eine Steuerberatung.'}
    }[lang]
    for old,new in edits.items(): html=html.replace(old,new)
    labels={'tr':('Almanya Net Maaş Hesaplama 2026 | Almanya Pusulası','2026 brüt maaş, vergi sınıfı ve sigortaya göre tahmini net maaş ve kira sonrası bakiye. Standart bordro kapsamı.'),
    'en':('Germany Net Salary Calculator 2026 | Almanya Pusulası','Estimate 2026 net pay from gross salary, tax class and insurance, including balance after rent. Standard payroll only.'),
    'de':('Brutto-Netto-Rechner Deutschland 2026 | Almanya Pusulası','Nettoentgelt 2026 nach Brutto, Steuerklasse und Versicherung schätzen, einschließlich Betrag nach Miete. Nur reguläre Abrechnung.')}[lang]
    html=re.sub(r'<title>.*?</title>',lambda _:f'<title>{escape(labels[0])}</title>',html,count=1)
    for attr,value in [('name="description"',labels[1]),('property="og:title"',labels[0]),('property="og:description"',labels[1]),('name="twitter:title"',labels[0]),('name="twitter:description"',labels[1])]:
        html=re.sub(r'(<meta '+attr+r' content=")[^"]*(")',lambda m:m[1]+escape(value,quote=True)+m[2],html,count=1)
    def schema(m):
        data=json.loads(m[1])
        if data.get('@type')=='WebApplication':
            data.update(name=labels[0].split(' | ')[0],description=labels[1],applicationCategory='FinanceApplication',operatingSystem='Web',dateModified='2026-11-29')
        return '<script type="application/ld+json">'+json.dumps(data,ensure_ascii=False,separators=(',',':'))+'</script>'
    html=re.sub(r'<script type="application/ld\+json">(.*?)</script>',schema,html,flags=re.S)
    html=html.replace('>BMAS 2026</a>', '>BMAS 2026</a> · <a href="https://www.bundesgesundheitsministerium.de/beitraege">BMG GKV</a> · <a href="https://www.bundesgesundheitsministerium.de/themen/pflege/online-ratgeber-pflege/die-pflegeversicherung/finanzierung">BMG Pflegeversicherung</a>')
    # Only candidate pages; no actual publish path or indexing change.
    dest=out/('' if lang=='tr' else lang)/slug/'index.html'
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(html)
    print(lang,dest.relative_to(out))
assets=out/asset_path.lstrip('/'); assets.mkdir(parents=True,exist_ok=True)
for f in ['release-ui.mjs','release-ui.css','net2026.mjs','pap2026.mjs','decimal.mjs']:
    shutil.copyfile(here/f,assets/f)
