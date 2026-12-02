# PusulaMix — development foundation (not a publisher)

Approved architecture ADR-001: central D1, immutable TR/DE revisions, separate editorial jobs, static-first output. This branch is an isolated implementation foundation. It adds no site navigation, live route, D1 binding, production account configuration, deployment workflow, automation or publish endpoint. It must not be merged/deployed without further approval and release gates.

## Run locally

From the repository root, Node.js 24 and Python 3 (standard libraries):
```sh
node --test scripts/pusulamix/test-foundation.mjs
python3 scripts/pusulamix/test_locale.py
python3 scripts/test-normalize-hreflang.py
python3 scripts/test-validate-release-quality.py
```

- `migrations/` contains the candidate 21-table D1-oriented schema and additive release guards. SQLite integrity tests pass. Real D1 migration/Miniflare/Wrangler is not yet verified.
- `repository.mjs`: injected D1 binding interface; prepared queries, conditional lease/ack/fencing, exhaustion, batched fixture snapshot, structural eligibility diagnostic. Caller-supplied role/time must be authenticated and clock-controlled by a future private service. No endpoint or credential included. `inspectStructuralEligibility` is never publication authorization.
- `local-test-binding.mjs`: local Node SQLite emulator, **not Cloudflare D1**.
- `routes.mjs` / `preview.mjs`: TR root and DE /de/; builds only sealed fixture rows to a new OS temporary directory, noindex/nofollow and local relative links, no external scripts/images/sources. Simplified technical HTML, not the final V3.1 UI; previous interaction prototype remains the visual/interaction reference. No public HTML output. The 16 format registry defines the contract; not all 16 format renderers implemented.
- `test-foundation.mjs`: explicitly synthetic unit records, no editorial drafts. The earlier 21-story V3.1 fixture used locally was not committed to this public repository.
- `scripts/magazine_locale_policy.py` and scoped change to `scripts/normalize-hreflang.py`: a magazine URL may be indexed only as verified TR/DE pair with exact group identity in a final public route manifest. All existing one-/three-language behavior remains. A fixture manifest and HTML noindex are rejected. No public manifest or sitemap is added by this branch. The current discovery/RSS/sitemap allowlist and full bundle integration still require a future explicit release design.

## Mandatory pre-merge gates

1. Recheck main SHA, full existing CI, protected TR/EN/DE routes, Academy audio/range, root and legacy redirects, release and rollback. Existing main-page axe contrast finding is separately open.
2. Test the real local D1 runtime with explicit local flags and isolated storage; test actual authorized role claims, quota/plan and account permissions before any remote staging. No paid plan change.
3. Prove real content evidence, media rights and K0–K11 quality/publish gates. No synthetic research or QA. Ensure absence of stale/unverified/fixture content and private drafts. D1 stores sensitive editorial state; public repo only source code and genuinely approved public output.
4. Implement a private staging build + separate final public release snapshot and sitemap. Existing Cloudflare deploy uses tracked file copy then removes scripts; the existing Pages workflow uploads the checkout root. Therefore, before any merge, explicitly restrict artifacts to public allowlists, add leakage checks and keep database/draft/fixture/test artifacts out. Noindex is not a privacy control. Workflows intentionally untouched here.
5. The public parent brand, existing /haberler/, /almanyada-yasam/, translations and Academy are not retired or redirected. New PusulaMix paths remain proposed. No changes to existing deployment/automation or live site; no direct main commit.
