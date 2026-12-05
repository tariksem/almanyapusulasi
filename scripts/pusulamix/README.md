# PusulaMix — development foundation (not a publisher)

Approved architecture ADR-001: central D1, immutable TR/DE revisions, separate editorial jobs, static-first output. This branch is an isolated implementation foundation. It adds no site navigation, live route, remote D1 binding, production account configuration, deployment workflow, automation or publish endpoint. It must not be merged/deployed without further approval and release gates.

## Run locally

From the repository root, Node.js 24 and Python 3 (standard libraries):
```sh
node --test scripts/pusulamix/test-foundation.mjs scripts/pusulamix/test-static-v31.mjs
python3 scripts/pusulamix/test_locale.py
python3 scripts/test-normalize-hreflang.py
python3 scripts/test-validate-release-quality.py
```

- `migrations/` contains the candidate editorial schema, release guards, and two fixture-only presentation tables plus four simulation ledger/review tables (27 total). All four migrations pass SQLite and local Cloudflare Miniflare/workerd D1 tests. Remote D1 and Wrangler deployment remain unverified.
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

## Static-first V3.1 route preview and artifact audit (stage 5E)

The new private build reads the sealed fixture snapshot, uses the trusted V3.1 design CSS/font licence and referenced concept images from the existing offline design, and emits **real HTML files**, hashed shared assets, native TR/DE route links and optional progressive client JS. The source template/fixtures/art/fonts are not committed. All article text, headlines, categories, series and quiz questions exist in HTML without JS. Search, bookmarks, category filters/sort, quiz progression, hints and language continuity use local browser state only. The locale switch is a normal anchor to the corresponding document, not a hash router. The 16 format contracts retain their policy status: the static preview uses common article/play shells for brief/explain/feature/list/event/social/quiz/personality; the eight remaining formats are explicitly held. These are fixture shell modes, not 8 production-complete editorial implementations. The optional search/saved utility paths are separate proposed noindex routes, not public canonical entries. Design adaptations are limited to native route navigation and progressive enhancement.

Example private build (use the pinned ephemeral Miniflare command above):
```sh
NODE_PATH="$qa/node_modules" node scripts/pusulamix/build-static-v31-local.mjs \
  /path/to/private-v31.html /path/to/private-edition-slots.json /path/to/current-legacy-inventory.json
# Serve only the returned private artifact locally for QA, never publicly:
python3 -m http.server 8765 --bind 127.0.0.1 --directory /tmp/returned-private-artifact
```

The slots file has **only** curated story IDs: hero, sides, digest, game, breakStory, event, discover. Existing approved example placements were retained in the private full test. Inventory must be reconciled with the current main SHA before each build. Fixture builder emits only /pusulamix/ + /de/pusulamix/ static routes and shared /pusulamix/assets/ files in a new OS temporary directory; audit/manifest stays outside the artifact. No canonical/hreflang signals to the live site on these private pages; all emit noindex/nofollow and explicit fixture metadata, isolated local CSP, and no outbound fetch. Private noindex is not a privacy control; never deploy this artifact.

`artifact-guard.mjs` requires exactly listed paths and SHA-256 digests, no symlinks, unlisted dirs/files, private extensions, unsupported language/path, data islands or unverified locale pairs in the public structural check. The separate public mode requires a **trusted independently authorized** release allowlist (release ID, repo SHA, public visibility, non-fixture, indexability, TR/DE exact reciprocal canonical/hreflang), rejects the fixture package even with relabelled metadata, and initially disallows public utility routes and SVG. The test synthetic public pair proves structural checks only; it is **not** release authorization, asset rights/evidence validation, a secret scanner or an actual public builder. Stage 5E had no signing/ledger integration; stage 5F adds only the separate simulation below. No workflow changes. A future release must verify the independently approved immutable manifest and copy only audited public assets into isolated outputs; checkout-root upload is unsafe.

The local full run: 72 pages (68 content/navigation + 4 utility), 23 deduplicated local assets, 2,750 HTML references checked; 805 existing route/redirect entries (zero collisions); 56 technical checks (including 11 static/artifact checks), 48 responsive Chromium screens, 9 no-JS route/read checks and 7 interaction scenarios. Under tested screens: no horizontal overflow, broken images, JS/console errors or external HTTP requests. Proof remains private and outside Git. Existing workflow/Academy/main/production not changed.

## Signed release-candidate simulation — stage 5F, local only

This is a distinct proof-of-contract, **not an authorization or deployment service**. Four new tables preserve sealed review declarations, an immutable simulation manifest, append-only events and a generation-checked active simulation pointer. Existing production publication control remains disabled. There is no live release state, cloud binding, key storage, upload API or workflow. Test-only non-fixture-shaped rows and ephemeral Ed25519 keys never leave the local database.

- `release-projection.mjs`: only the latest sealed low-risk TR/DE pair, a digest of revision plus source/rights declarations, current policy and all 10 independent PASS stamps. Initial candidates: brief, explain, feature, list, scored quiz; 11 other modes not eligible. The 8 earlier fixture shells are still fixture-only. Exact HTTPS host allowlist and page, 6-hour source window for brief/explain, 180-day maximum for feature/list/quiz; one declared primary or two independent secondary source groups per claim. Media requires a cleared, time-limited rights record, web/advertising use, declared territory/holder/license/provenance/person consent, bilingual caption/alt/attribution, one cover, and exact asset digest. These are conservative **simulation contract defaults**, not evidence that the publisher/rights holder actually approved anything.
- Allowlisted projection omits private claim facts, source/rights/QA evidence IDs, raw review declarations and jobs. Deterministic minimal HTML escapes every article/quiz text field and enumerates exact paired native canonical/hreflang candidate routes. RSS candidates are a list, not a feed; no fabricated publication time or live sitemap. This is intentionally not the full V3.1 production layout or a real content-quality verifier.
- Distinct injected editor/authorizer/CI/operator/watchdog Ed25519 public keys. Signatures bind action, simulation scope, ledger manifest digest (including private evidence stamps), release ID, generation, timestamp and exact action evidence; validity at most 30 minutes. K0–K9 editor + independent simulation authorization, K10 signed declared artifact/protected TR/EN/DE/Academy/legacy checks, simulated deployment, K11 independent signed exact route/http 200/body SHA-256 observations. Only then may the simulation pointer advance. Local HTTP test actually reads exact generated files, but no real CI or public URL was verified.
- Per-event exact artifact audit, current revision/evidence verification and atomic D1 transition checks. QA changes, latest revision changes, stale generations, bad signatures, invalid state order, extra/mismatched bytes and expiry fail closed. HOLD terminal; rollback only to the immediately preceding verified simulation whose revision/QA/rights and bytes still pass, with fresh independent authorization + probe signature. No prior verified target means no rollback; real emergency withdrawal/disable and outage recovery design remain open. Direct D1 writers are not an authentication boundary; source validity and trust configuration must be supplied by a future private service. Full TOCTOU protection of mutable reference data/files requires production versioned snapshots and protected storage.
- Every simulated HTML file is marked simulation-only and noindex/nofollow; separate `simulated-public-release` audit purpose cannot pass the public guard even if relabelled. The simulated artifact is public-shaped only structurally; it must never leave the test environment.
- Run `NODE_PATH="$qa/node_modules" node --test scripts/pusulamix/test-release-simulation.mjs` with the pinned Miniflare dependency above. 20 new actual local D1 scenarios; combined 56 Node + 10 scoped locale + 4 normalizer + 6 release-quality = 76 passing technical tests. No browser redesign in this stage. No production attestation, key material, real content, generated artifact, main change, remote migration or deploy.

## Mandatory pre-merge gates

1. Recheck main SHA, full existing CI, protected TR/EN/DE routes, Academy audio/range, root and legacy redirects, release and rollback. Existing main-page axe contrast finding is separately open.
2. Local Miniflare/workerd D1 migration and binding checks now pass. Still test official Wrangler local migration workflow, authenticated role facade, quota/plan and account permissions before any remote staging. No paid plan change.
3. Prove real content evidence, media rights and K0–K11 quality/publish gates. No synthetic research or QA. Ensure absence of stale/unverified/fixture content and private drafts. D1 stores sensitive editorial state; public repo only source code and genuinely approved public output.
4. Implement a private staging build + separate final public release snapshot and sitemap. Existing Cloudflare deploy uses tracked file copy then removes scripts; the existing Pages workflow uploads the checkout root. Therefore, before any merge, explicitly restrict artifacts to public allowlists, add leakage checks and keep database/draft/fixture/test artifacts out. Noindex is not a privacy control. Workflows intentionally untouched here.
5. The public parent brand, existing /haberler/, /almanyada-yasam/, translations and Academy are not retired or redirected. New PusulaMix paths remain proposed. No changes to existing deployment/automation or live site; no direct main commit.
