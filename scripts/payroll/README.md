# Draft: BMF PAP 2026 wage-tax reference prototype
Status: **NOT READY FOR PRODUCTION**. No page, calculator, JSON data or legal text changed.
Source: https://www.bmf-steuerrechner.de/interface/pseudocodes.xhtml
Official PAP 2026 XML: https://www.bmf-steuerrechner.de/javax.faces.resource/daten/xmls/Lohnsteuer2026.xml.xhtml
Source revision in XML: 2025-10-23 12:40, SHA256 pinned in pap_prototype.py.
BMF publication of 12 November 2025: https://www.bundesfinanzministerium.de/Content/DE/Downloads/Steuern/Steuerarten/Lohnsteuer/Programmablaufplan/2025-11-12-PAP-2026.html

Run offline from this directory:
```sh
curl -fL 'https://www.bmf-steuerrechner.de/javax.faces.resource/daten/xmls/Lohnsteuer2026.xml.xhtml' -o pap2026.xml
python pap_prototype.py
```
Run compare_bmf.py with lxml installed for synthetic comparisons against the public BMF calculation form. No user salary or personal data is sent; no commercial production calls to BMF. Results are in cents. Wage tax, solidarity surcharge and calculated church tax are compared. Inputs include classes I–VI, children, additional health insurance contribution, Saxony and church state. This is a research prototype with a pinned trusted XML interpreter, not a browser-ready implementation. No claim of equivalence for arbitrary inputs or full payroll.
Next gates: validate decimal semantics and factor IV; separately implement and verify statutory social insurance, pension/health contribution ceilings, rounding and eligibility (special cases excluded until supported); port to local JavaScript; add UI translations and input validation; repeat official scenario comparisons and browser tests. BMF does not calculate individual net salary. Do not deploy before acceptance.
