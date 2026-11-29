# Payroll integration gate — 2026-11-29 (Europe/Berlin)

Draft PR #139 only. No deployment, no modification of canonical HTML or JSON data.
Independent reference: AOK public calculator, https://www.aok.de/fk/nordwest/tools/rechner/gehaltsrechner/.
Chrome/Playwright on Actions: original run 46280544174 (16:49–16:50 CET), 9/10 exact, one cent difference in PV at 6200 EUR gross.
GKV-Spitzenverband, 31 March 2025, section 3.3:
https://www.gkv-spitzenverband.de/media/dokumente/pflegeversicherung/grundprinzipien/2025-03-31_GH_Beitragssatzdifferenzierung_sPV.pdf
BVV §2 https://www.gesetze-im-internet.de/beitrvv/__2.html
Both one-step and two-step PV rounding are accepted in the GKV guidance. Adopted two-step (base, separately rounded surcharge/discount); employer payroll can still differ by a cent.
Second reference run 46280709482, 10/10 exact, all eight compared metrics. At 6200 EUR, PV 139.51 instead of 139.50; net 3664.03 instead of 3664.04.
Local tests: 20/20. Previous official BMF tax-only cases: 11/11.
Production-shaped preview: generate localized sources, then build isolated candidate pages with the existing site template. Draft only, not wired into deployment. Includes tax class, factor, child allowance, church, care, Saxony, optional rent and tax-only mode. The previous calculator's auto-calculation and result-sharing/clipboard controls are not yet ported; restore and test before actual release. Do not include financial amounts in analytics events. Existing source sends gross, estimated net and rent share on calculation; assess privacy implications separately without publishing legal-text changes.
Unverified: embed behavior, full source copy editorial audit, localized runtime interactions, CSP and final release build, voluntary/private insurance, non-regular employment, special payroll cases. Do not merge or deploy until candidate/release verification and editorial review are complete.

Candidate browser run 46280756999: successful in TR, EN and DE; verified on mobile viewport, net, rent deficit, class VI rejection, wage-only and no horizontal overflow.
