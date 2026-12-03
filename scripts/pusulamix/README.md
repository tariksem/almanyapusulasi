# PusulaMix — development foundation (not a publisher)

Approved architecture ADR-001: central D1, immutable TR/DE revisions, separate editorial jobs, static-first output. This branch is an isolated implementation foundation. It adds no site navigation, live route, remote D1 binding, production account configuration, deployment workflow, automation or publish endpoint. It must not be merged/deployed without further approval and release gates.

## Run locally

From the repository root, Node.js 24 and Python 3 (standard libraries):
```sh
node --test scripts/pusulamix/test-foundation.mjs
python3 scripts/pusulamix/test_locale.py
python3 scripts/test-normalize-hreflang.py
python3 scripts/test-validate-release-quality.py
```

- `migrations/` contains the candidate editorial schema, release guards, and two fixture-only presentation tables (23 total). All three migrations pass SQLite and local Cloudflare Miniflare/workerd D1 tests. Remote D1 and Wrangler deployment remain unverified.
- `repository.mjs`: injected D1 binding interface; prepared queries, conditional lease/ack/fencing, exhaustion, batched fixture snapshot, structural eligibility diagnostic. Caller-supplied role/time must be authenticated and clock-controlled by a future private service. No endpoint or credential included. `inspectStructuralEligibility` is never publication authorization.
- `local-test-binding.mjs`: local Node SQLite emulator, **not Cloudflare D1**.
- `routes.mjs` / `preview.mjs`: TR root and DE /de/; builds only sealed fixture rows to a new OS temporary directory, noindex/nofollow and local relative links, no external scripts/images/sources. Simplified static technical HTML, not the final V3.1 UI; see the separate private V3.1 bridge below. No public HTML output. The 16 format registry defines the contract; not all 16 format renderers implemented.
- `test-foundation.mjs`: explicitly synthetic unit records, no editorial drafts. The earlier 21-story V3.1 fixture used locally was not committed to this public repository.
- `scripts/magazine_locale_policy.py` and scoped change to `scripts/normalize-hreflang.py`: a magazine URL may be indexed only as verified TR/DE pair with exact group identity in a final public route manifest. All existing one-/three-language behavior remains. A fixture manifest and HTML noindex are rejected. No public manifest or sitemap is added by this branch. The current discovery/RSS/sitemap allowlist and full bundle integration still require a future explicit release design.

## Private V3.1 interface bridge — local QA only

The approved, trusted standalone V3.1 HTML remains the input template (externally held, **not committed**). The new bridge imports only explicit prototype fixtures into ephemeral local D1. Editorial titles, teasers, localized blocks, category/series labels, questions, option IDs/text and answer keys are read back from the relational tables in one consistent D1 batch. Fixture presentation tables preserve layout order, color/style configuration, cover refs, reading time, visual mode, hint and option order. Fixture UI metadata is revision-bound and frozen before seal; no duplicate article or question text in presentation metadata. The bridge validates locale pairs, revision identity, ordering, taxonomy, activity types, answers, option description and offline media refs. It replaces only the JSON data island; all original UI/runtime/CSS/media bytes outside the data island are preserved. JSON escapes angle brackets. The original HTML is trusted private input, not a sanitizer or arbitrary template upload service. No live API/entity endpoint is exposed.

Pinned local test runtime (Node 24, Python 3; no Wrangler login, remote binding, secrets, or cloud account):
```sh
qa="$(mktemp -d)"
npm install --prefix "$qa" --no-audit --no-fund --save-exact miniflare@4.20260730.0
NODE_PATH="$qa/node_modules" node --test scripts/pusulamix/test-d1-v31.mjs
# Only with the private trusted V3.1 standalone source file:
NODE_PATH="$qa/node_modules" node scripts/pusulamix/build-v31-local.mjs /path/to/private-v31.html
```

Local test uses Miniflare 4.20260730.0/workerd 1.20260730.1, a throwaway local binding on loopback with persistence disabled, and only synthetic test rows. The private full fixture run confirmed 21 stories / 42 locales / 16 questions / 49 options / 13 answers, 6 categories / 48 subcategories / 6 series, 28 pending-rights media usages, 21 test jobs and zero eligible releases; full JSON deep equality and exact non-data HTML parity. The output is written to a new OS temporary directory, never the tracked tree. This offline prototype deliberately retains the original hash navigation and localStorage and contains example quiz answers client-side; it is **not** a production application or publishable content. Static production templates, canonical public links, production SEO/SSG asset pipeline, all 16 renderers and verified editorial inputs are still open. No real D1 database or Cloudflare service has been created.

## Mandatory pre-merge gates

1. Recheck main SHA, full existing CI, protected TR/EN/DE routes, Academy audio/range, root and legacy redirects, release and rollback. Existing main-page axe contrast finding is separately open.
2. Local Miniflare/workerd D1 migration and binding checks now pass. Still test official Wrangler local migration workflow, authenticated role facade, quota/plan and account permissions before any remote staging. No paid plan change.
3. Prove real content evidence, media rights and K0–K11 quality/publish gates. No synthetic research or QA. Ensure absence of stale/unverified/fixture content and private drafts. D1 stores sensitive editorial state; public repo only source code and genuinely approved public output.
4. Implement a private staging build + separate final public release snapshot and sitemap. Existing Cloudflare deploy uses tracked file copy then removes scripts; the existing Pages workflow uploads the checkout root. Therefore, before any merge, explicitly restrict artifacts to public allowlists, add leakage checks and keep database/draft/fixture/test artifacts out. Noindex is not a privacy control. Workflows intentionally untouched here.
5. The public parent brand, existing /haberler/, /almanyada-yasam/, translations and Academy are not retired or redirected. New PusulaMix paths remain proposed. No changes to existing deployment/automation or live site; no direct main commit.
