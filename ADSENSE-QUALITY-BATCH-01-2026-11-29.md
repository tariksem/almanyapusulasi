# AdSense quality recovery — Batch 01, 29 November 2026

Scope: generated sitemap inventory, not Google's assessment or human review.
Local generation (translated guides, calculators, priority guides, bulk i18n, discovery) gave 1,116 unique URLs; all 1,116 had HTML in that build. 364 carried the catalog-generated marker, 880 had an article element, 201 had fewer than 150 whitespace-delimited words inside the first article, 438 were under the news path. Short text is a triage signal only; tools, contact and navigation are not judged by word count. News may be rendered from structured catalog data, so pre-final-build counts must not be treated as final editorial classifications. No bulk A/B/C labels assigned.

## First repair: Minijob (TR/EN/DE)
- Existing vague multiple-job paragraph replaced with separate main-job/no-main-job cases and clearly hypothetical arithmetic examples. Source: https://www.minijob-zentrale.de/DE/die-minijobs/mehrere-jobs
- Existing 603 EUR monthly and 7,236 EUR annual limits checked against https://www.minijob-zentrale.de/DE/die-minijobs/minijob-mit-verdienstgrenze and minimum wage against https://www.minijob-zentrale.de/DE/die-minijobs/arbeitsrechte-im-minijob/mindestlohn/mindestlohn_node.html . Only recorded partial verification scope, not full page revalidation.
- Fixed malformed DE/EN split sentences, wrong "downtime" translation, headings, and verification scope. No source JSON changed. Existing URL and catalog-generated label retained; human editorial review still pending. No noindex, removal, affiliate or legal edits.
- Tests: bulk i18n 182 routes × 2 languages passed; 31 calculator regressions passed; brand lock passed; audit after home/news generation passed. These are structural checks, not independent Google or language certification.

## Antigravity handoff — optional parallel work
Work from current main, in a separate branch. Audit other priority routes (Blue Card settlement, Kindergeld, healthcare, tax) and their EN/DE equivalents. Do not edit minijob-2026 or the shared catalog loader while this batch is active. Report route, exact source claim, official primary source, old/new wording, and verification status; never mass-date, noindex, delete, modify JSON/URLs/legal/affiliate without owner approval. Submit separate PRs and do not request AdSense review. Do not claim language review solely because structural validators pass.
