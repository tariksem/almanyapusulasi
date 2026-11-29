# Tax-class guide primary-source review — 29 November 2026

Base: `6ab59db8b85ae75e4249e3a3fb789910e9bcf6a7` (`main`, after PR #154).

Scope: `/almanya-vergi-siniflari/` and its generated EN/DE editions. No URL, threshold JSON, legal notice, advertising, consent, affiliate or shared loader changes.

## Changes and evidence

| Topic | Previous copy | Reviewed copy | Primary official evidence |
|---|---|---|---|
| Tax class VI | Described only as the class for second and further concurrent employment | Also covers the statutory cases in § 39c, including specified ELStAM retrieval failures and missing applications/certificates; explains the temporary three-month rule and possible correction | https://www.gesetze-im-internet.de/estg/__38b.html ; https://www.gesetze-im-internet.de/estg/__39c.html |
| Factor method | General description of IV/IV with factor | Joint application under § 39f; class-VI wages from second and further employment are excluded from the factor calculation | https://www.gesetze-im-internet.de/estg/__39f.html |
| Mandatory assessment | General statement about III/V and IV/IV with factor | Separates concurrent-employer assessment under § 46(2) no. 2 from the conditions for jointly assessed spouses under § 46(2) no. 3a | https://www.gesetze-im-internet.de/estg/__46.html |
| 30 November | Presented as a general tax-class change deadline | Limited to the applications named in § 39(6), sentences 1 and 3, when the change should be considered in the current calendar year; distinguishes favourable changes, spouse-requested changes and immediately reportable adverse changes | https://www.gesetze-im-internet.de/estg/__39.html ; https://lsth.bundesfinanzministerium.de/lsth/2026/B-Anhaenge/Anhang-13a/inhalt.html |
| Application route | ELSTER or Finanzamt | Retained and tied to the official 2026 form/help flow | https://www.elster.de/eportal/helpGlobal?themaGlobal=help_elevermaessigung_2026 |

## Language review

- Turkish source copy was rewritten for the verified scope.
- English and German versions were aligned to the same legal conditions and timing rules.
- Existing machine-like EN/DE wording on this route was corrected where it affected meaning, grammar or the canonical brand name.
- The verification line is deliberately scoped; it does not certify unrelated tax topics or provide individual tax advice.

## Validation

Local release checks completed before publication:

- PASS — bulk translation generation (364 pages) and bulk i18n QA (182 routes × 2 languages);
- PASS — multilingual coverage (370/370), publishing registry (369 routes × 2 languages), brand lock and sitemap structure;
- PASS — generated TR/EN/DE assertions for § 39c, § 46(2) no. 3a and the qualified 30 November rule;
- NOT AVAILABLE LOCALLY — the Python site-structure runner is not installed in the execution environment; the same repository checks must pass in GitHub Actions;
- PENDING RELEASE — live HTTP, title and revised-copy checks follow the production deployment.
