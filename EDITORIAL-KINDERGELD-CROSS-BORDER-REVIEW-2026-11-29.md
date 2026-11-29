# Kindergeld Turkey and cross-border review — 29 November 2026

Base: `e07ae630bbac18db42e9ab5c72eec7b9766b21ec` (`main`, after PR #155).

Scope: `/kindergeld/` and `/kindergeld-turkiyedeki-cocuk-2026/` with their generated English and German editions. The review covers the 2026 standard amount only where it is contrasted with the Turkey-specific rates, the residence-in-Turkey entitlement condition, application evidence and comparable foreign family benefits. It is not a blanket verification of every Kindergeld rule.

## Primary official evidence

| Topic | Verified statement | Source |
|---|---|---|
| Turkey-specific entitlement | A child resident in Turkey can be considered under the special rates only when the applicant is an employee within the meaning of the German-Turkish Social Security Agreement | Bundesagentur für Arbeit, KG 52-tu, January 2026, sections 2–4: https://www.arbeitsagentur.de/datei/kg52-t-merkblattkindergeld_ba014339.pdf |
| Employee status | The notice covers employment in Germany subject to unemployment insurance and lists income-related Elterngeld or parental leave, Arbeitslosengeld (not Bürgergeld), sickness benefit, maternity benefit and comparable payments after employment | KG 52-tu, section 2 |
| Special monthly rates | First child €5.11; second €12.78; third and fourth €30.68 each; every subsequent child €35.79; order by age and only children with actual entitlement count | KG 52-tu, section 4 |
| Application and evidence | KG 1, Anlage Kind, Anlage Ausland (KG 51), employer certificate (KG 54), family-status certificate (KG 53), residence-title and relevant benefit evidence | KG 52-tu, sections 7–8; BA cross-border application guidance: https://www.arbeitsagentur.de/familie-und-kinder/kindergeld-ausland |
| Comparable foreign benefits | Comparable child benefits granted abroad are addressed by § 65 EStG; the page does not determine the result for an individual file | https://www.gesetze-im-internet.de/estg/__65.html |
| Current official discovery | KG 52-tu remains listed in the Federal Employment Agency's official leaflet/form directory | https://www.arbeitsagentur.de/familie-und-kinder/downloads-kindergeld-kinderzuschlag |

## Editorial changes

- Replaced the broad “social-insurance connection may be relevant” wording with the exact residence-in-Turkey employee condition from KG 52-tu.
- Kept the special rates, now explicitly tied to that condition instead of presenting them as automatic for every child in Turkey.
- Added the named KG 53 and KG 54 evidence and the written cross-border application rule.
- Limited the verification date to the Turkey-specific condition and rates; the main guide retains its separate date for other sections.
- Aligned the Turkish, English and German editions without changing URLs, official threshold data, legal pages, advertising, consent or affiliate text.

## Validation

- PASS — priority-guide generation and 38-guide QA in both languages;
- PASS — family translation parity, including all four Turkey-specific rates;
- PASS — multilingual coverage (370/370), publishing registry (369 routes × 2 languages), bulk i18n QA, brand lock and sitemap structure;
- PASS — exact TR/EN/DE assertions for the agreement employee condition, Bürgergeld exclusion, KG 53/KG 54 evidence and scoped verification date;
- PENDING RELEASE — GitHub Actions and live status, titles and revised legal wording must be checked after deployment.
