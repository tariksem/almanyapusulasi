# Data-driven academy reference units (schema v2)

The TR/EN/DE views share stable exercise, step and storage IDs. Existing legacy
pilot content still uses its original V18 renderer and grading. Reference
units do not need a new JavaScript module. All production unit registration
lives in `almanca/catalog.json`; do not add a unit to production without approval.

## Add an approved unit
1. Copy the v2 JSON structure into a new JSON file under this directory; provide
   a unique unit ID, translations, audio references and stable exercise IDs.
2. Set ordered `steps`, lesson minutes, `estimatedHours`, and the explicit
   test pass score. Keep the chosen IDs stable thereafter.
3. Add or update the unit's catalog row: `id`, `number`, `level`, `slug`,
   `title` (TR/EN/DE), `status: "available"`, and relative `json` path.
   A planned row has status "planned". A legacy row uses its existing
   `legacy` descriptor rather than a JSON path.
4. Run build and verify, including browser QA. Commit generated localized
   pages and `catalog-runtime.mjs`; the latter is derived, not hand edited.

The catalog stores level descriptors and planned unit counts. Ready-unit lesson
and recording counts come from data; unopened slots use catalog planning
estimates. Plan summaries combine them. Only available levels and units get
routes. No production route is generated from the test fixture catalog.

## Data schema
UTF-8, `schemaVersion: 2`. Localizable text has `tr/en/de` keys (shared German
examples may be strings). Required top-level fields: `id` (e.g. A1-01), `title`,
`goal`, `lessons[]`, `audio[]`, `grammarTopics[]`, `test[]`, `reviews[]`,
`steps[]`, `testPass` (minimum correct answers), `estimatedHours: {min,max}`.
`project` is optional. `aliases` maps old lowercase fragment names to step IDs;
`legacyStorageKeys` lists old read-only keys used for the preservation notice.

Each step has a stable lowercase `id`, `type` (lesson/project/test/review/errors)
and optional translated `title`. Each lesson step must match exactly one lesson
ID; a project step exists only when project data exists. Project and test
steps specify `minutes`. Test and error notebook are required, and review is
included only when review data exists. Required lesson/project/test steps
precede auxiliary review/errors; their number is derived from the list.
Lesson numbers count lessons, while project/test numbering uses all required steps.

Lesson fields: `id`, title, goal, minutes, example (audio ID if present),
pattern (rows), explanation, why, pitfalls, culture, pronunciation (words,
audio ID if present, note), vocab (DE/TR/EN, optional example; nouns have
singular and plural with articles), extra (parallel readings), checklist,
audio (IDs), exercises. The following fields are optional and render simple
accessible notes/sections when supplied; absence preserves the original layout:
- `firstWin`: localized text/shared German sentence for the first two minutes.
- `recall[]`: localized/shared short recall items.
- `blocks[]`: stable `id`, localized/shared `goal`, integer `minutes`,
  `vocab[]`, `example`, `rule`, `exerciseIds[]` belonging to that lesson.
  Full blocks partition the existing exercise list exactly once in its original
  order. The renderer places the original controls inside each block; there are
  no duplicate controls or IDs. Incomplete annotations retain the original layout.
- Optional block fields: localized `title`, `exampleMeaning`; `audioIds[]`
  partitions existing lesson audio; `extraIndices[]` references existing parallel
  readings (zero-based). Authored blocks with titles must preserve exercise order,
  total lesson minutes, no more than six focus items per block, and audio coverage.
- `firstWinMeaning`: translation of the first German phrase.
- `referenceGroups[]`: localized title and `words[]` referencing exact DE vocabulary
  strings; `referenceNote` explains optional lookup material. Lookup entries are
  removed from the main vocabulary notes, not deleted from the data.
- `integrationTask`: localized/shared end-of-lesson mini-task.

Audio records: stable id, translated title, absolute site src, seconds, sha256,
original flag, exact German transcript and TR/EN translations.
Project: title/prompt/model/criteria. Test: objective exercises.
Reviews: day (positive integer) and exercises.

Exercise: stable id, translated prompt/feedback, type, optional audio ID,
and answer (string, localized object or accepted strings). Choice, match,
dialogue and truefalse use options; pairs have prompts in pairs, options
and ordered answers; order has scrambled tokens and expected sentence.
Cloze/short/dictation/translate/error/form accept listed strings (case and
punctuation ignored, diacritics preserved). Role/free have model and criteria
and are self-assessed, not machine-graded.
Optional `optionIds[]` must parallel options, be unique and stable; the
renderer emits data-option-id on controls. Existing index-based answer storage
and scoring intentionally remain unchanged; migration is a separate package.

## Compatibility
`schema.mjs` reads v1 without rewriting its file: infers lesson steps from IDs,
optional project, test and auxiliary steps; supplies original v1 20-minute
project/test defaults, rounds a 75% pass threshold upward (18 → 14), derives
an hour range, and reconstructs the five original V18 aliases and read-only
notice keys. V2 explicitly supplies this metadata. Schema version does not
change the progress storage format: `AP-REF-<unitId>-v1` retains answers, checks,
draft, mistakes, completion date and scheduled reviews. V16/V18/Daily German
data stay intact. Block position follows the scroll/fragment and is not stored or required for completion. Scoring, redoing, local persistence and early-review behavior
are not changed. New reference units use the same runtime.

## Audio
Five original records are referenced, unchanged; original D01 and D02 are
shorter than 30s, as supplied. Five new synthetic single-narrator role readings
(class, reception, friends, phone/email, form) use new MP3 names under
almanca/media, 32.04s each, pitch-preserving tempo adjustment and mono MP3
encoding. Provider preview transcripts were checked against requested German
scripts; the final audio is not a human multi-speaker recording. Human
German-language listening and regional-pronunciation review is still recommended.
SHA-256 is recorded for each audio in JSON. No original MP3 is modified.

## Checks
Run `node almanca/tools/build.mjs`, `node almanca/tools/verify.mjs`,
`node almanca-akademisi-demo/qa-v17.mjs`,
`node scripts/validate-academy-demo.mjs`, `node scripts/validate-brand-lock.js`.
Playwright CI: `node almanca/tools/browser-test.mjs` (Chrome). Screenshots
via ACADEMY_SCREENSHOTS. Main route stays noindex, no deployment in this PR.
