# Batch 02 — locale reciprocity
29 November 2026. Starting commit 8b31f8a. No editorial, JSON, legal, URL or indexing changes.
Generated 1,116 sitemap URLs after news V4 application. All canonical URLs were self-referential; no duplicate titles, exact duplicate article text (>100 chars), or robots noindex detected in this inventory. 146 first article blocks under 150 whitespace-delimited words (triage only, not a quality judgement).
370 complete same-path TR/EN/DE groups, 6 singleton routes. 229 displayed no head hreflang at all; 307 had missing or inconsistent reciprocal sets overall. Existing localized pages remain intact. Normalization at build time sets reciprocal TR/EN/DE and Turkish x-default on listed canonical pages only; singleton routes untouched; unexpected canonicals or language sets stop the build.
Official reference: https://developers.google.com/search/docs/specialty/international/localized-versions
Local run: 307 pages normalized, second run 0 (idempotent), 4 unit tests, sitemap validation and bulk locale structural QA. Actual production deployment still requires verification. No assertion that this resolves AdSense rejection.
