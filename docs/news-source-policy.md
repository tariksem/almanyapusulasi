# News source verification

No publisher-domain allowlist is used. A new or changed article must have evidence in the individual editorial record (`data/news-editorial.json`, `items[slug].sourceReview`). Editors must open and verify the actual publication, its date, authorship/publisher, reliability and each material claim. A passing schema check alone does not establish truth or publisher reliability. Do not invent evidence or replace an article URL with an unrelated approved source.

Required fields:
- `sourceUrl`: exact story source URL, HTTPS, specific publication.
- `publisher`: same as the story's sourceName when present; `publisherUrl`: real publisher identity/about/imprint URL. For syndicated primary releases, use the actual issuer's identity rather than the distribution platform; note the relationship.
- `kind`: official (government/competent institution), primary (original research, organization statement, direct evidence) or reporting (verified journalism).
- `method`: original-publication for official/primary, firsthand-report or corroborated-report for reporting. Corroboration requires a separately verified independent publisher URL.
- `verifiedOn`: actual review date (ISO date, not before sourceDate or after editorial verifiedOn).
- `risk`: standard or legal-financial; use legal-financial for any material legal or financial claims, irrespective of category.
- `notes`: claim-specific evidence and limits, including distinctions between proposal, approval, promulgation, and entry into force.
- `supportingSources`: array of objects with url, publisher, kind, verifiedOn, supports. Every URL must appear among the visible story additionalSources. Cite competent official evidence for legislative status and primary evidence for legal/financial claims. Other material official claims and the money category also require primary evidence.

Example: a consumer organization's original policy proposal may be primary evidence for what it proposes, not evidence that the proposal is law. A local newsroom's directly verified original report can support an ordinary local event, without having to be registered in a domain list.

The migration file contains only SHA-256 fingerprints of previously validated records, not domain permissions or an article archive. Do not append fingerprints or use them for new or changed sources; provide a fresh review when the source URL, source date or legal status changes. Existing source reviews should be updated if evidence changes. All existing three-language, image licensing, editorial, and build checks remain in force.
