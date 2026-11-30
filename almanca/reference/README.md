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
`optionIds[]` must parallel options, be unique and stable; the renderer emits
data-option-id on controls. Always persist IDs in authored JSON (the reader
supplies positional IDs only for backwards compatibility). `legacyOptionIds[]`
is the frozen mapping from original v1 indices to stable IDs. Never reorder that
mapping when editing or moving options. The current options and optionIds may
move together. `errorTag` is an optional stable topic tag for the error notebook;
`feedbackOnCorrect` optionally shows an item's explanation on a correct answer.

## Compatibility
`schema.mjs` reads v1 without rewriting its file: infers lesson steps from IDs,
optional project, test and auxiliary steps; supplies original v1 20-minute
project/test defaults, rounds a 75% pass threshold upward (18 → 14), derives
an hour range, and reconstructs the five original V18 aliases and read-only
notice keys. V2 explicitly supplies this metadata. Schema version and local record version are independent. Package 4 uses
`AP-REF-<unitId>-v2` while retaining the original v1 record untouched. The
catalog reads v2 first, then v1 before migration. V16/V18/Daily German data
stay intact. Block navigation position remains UI-only.

### Assessment and local storage v2
- `answers[qid]`: current value, checked, correct. Choices use an option ID;
  pair/order answers use arrays of IDs; typed answers stay strings.
- `firstAttempts[qid]`: first valid objective lesson check (value, correct, at),
  never replaced. Coverage is shown; self-assessment is not scored.
  `legacyUnknown` flags earlier v1 activity where first results cannot be inferred.
- `testAttempts[]`: immutable submission snapshots including timestamp,
  correct/total, threshold, pass and answers. First submission determines
  the pass result permanently; later submissions are correction attempts.
  A complete submission marks the test complete irrespective of pass; the
  user's learning and progress are separate. `testEditing` masks feedback until
  submission. Corrected answers do not change the initial score.
- `reviewSessions[day]`: current mode, startedAt, submitted, first checks,
  dated attempts and archived unsent drafts. The unit completion date anchors
  local calendar days +1/+3/+7. A scheduled attempt starts with blank answers
  even after early practice. After a scheduled submission, later attempts are
  extra practice. Old v1 review metadata remains in `reviews`, readable as
  legacy results with first score unknown. Reviews score first checks, not
  corrections; error tags suggest review topics without moving question order.
- `checks`, `mistakes`, `completed`, `draft`, `last`, `completedAt` carry over.
  `migration` records source key, date and converted/unmapped indices. The
  original v1 JSON is never deleted or edited. A conflicting tab or invalid
  saved record triggers a warning instead of overwriting stored data.
- All data stays on the device; no server, account, analytics or notifications
  for assessment. Clearing browser storage or using another device does not
  synchronize or restore it. Real first attempts cannot be recovered from v1,
  which stored only latest checks; those historical results are not guessed.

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
via ACADEMY_SCREENSHOTS. Main route stays noindex until a separate publication/indexing decision.

## Package 5 — D.3.2 learning-first presentation

Structured lessons use the reusable D.3.2 renderer. The unit title and optional
short goal lead into a closed native “About this unit” disclosure (complete goal,
breadcrumb, counts, overall progress, local-device privacy note and grammar map).
The lesson route is a native disclosure below 1024 px and a bounded sticky
vertical navigation at larger widths. Previous/translated lesson names, IDs,
answers, progress semantics and the noindex pilot remain unchanged. Storage
failure/conflict, prior pilot records and unavailable historical first-attempt
scores remain visible outside the closed unit disclosure. The complete lesson
goal, open recall list, and optional block-link disclosure follow the first-win
card, **before** the first learning block/exercise. The first-win card is never
an assessment item. All disclosures are keyboard-operable and the current
step/completion label is exposed to assistive technology.

Optional schema-v2 presentation fields (not learning or scoring data):

- Unit `shortGoal`: short localized TR/EN/DE summary; the full `goal` remains intact.
- Lesson `firstWinIllustration`: `{"asset":"greeting"}` or
  `{"asset":"self-introduction","alt":{"tr":"…","en":"…","de":"…"}}`.
- Block `illustration`: the same optional object for the worked example.
  `asset` is a safe local basename in `almanca/reference/illustrations/`
  (no path, URL, HTML, or SVG injection). Missing `alt` marks an explicitly
  decorative image; a contextual image supplies localized alt text. No art is
  required. The 12 original teaching SVG illustrations in this directory were
  authored for this project, without stock imagery; the logo is not part of
  these illustrations. The normal site shell uses the unchanged canonical logo.

Adding a structured reference unit: author a JSON document with existing schema
v2 lesson/block data, add its catalog entry, and run build + verification. Reuse
an existing illustration asset or omit art; no unit-specific JS or CSS.
The independent test catalog provides a three-lesson, project-free fixture with
different IDs, 12 test questions and no illustrations. Blockless documents
continue rendering the previous template exactly. No prototype fixture or
test-only unit is included in the production catalog.

Chrome checks cover actual generated pages and the shared production shell,
not a detached HTML mock-up. Fresh entry into every authored lesson in all
three languages is tested at 375×560, 360×640, 375×667, 768×1024 and
1280×720: first-win top ≤600 px (≤450 px on desktop), at least half the
card visible, and the German phrase readable before scrolling. Keyboard
disclosures, recall order, SVG decoding, completion announcements and legacy
storage notices are also verified. The owner approved D.3.2 on 2026-11-30 and explicitly waived the real-learner
pilot as a release/continuation gate. Physical-phone usability feedback is
welcome later, but is not required to proceed. Chrome and automated regression
checks remain mandatory.


## Approved reference standard — D.3.2 / schema v2 (2026-11-30)

**Status: APPROVED, locked as the teaching and visual reference for A1–B2.**
Reference: A1-01 (`a1-u01.json`), Packages 1–5; approved production implementation
in PR #176 at tested code revision `af937b8878616e5645f90cd8074f17b7d86c63ba`.
The code and data define the standard, rather than any standalone prototype.
Apply this standard to each subsequent unit (A1-02 through B2-15); do not
repurpose the old A1-02 pilot as a completed reference unit. C1/C2 are outside
this rollout. New unit content is developed in its own reviewable PR, with the
catalog entry, generated TR/EN/DE pages and evidence; do not bulk replace or
merge unreviewed units. Any later change to the shared reference template or
assessment behavior requires an explicitly approved separate change.

### Authoring and acceptance checklist for every subsequent unit

- [ ] Follow the curriculum/audio mapping and the individual unit's CEFR topic,
  learning goal and appropriate workload; no arbitrary fixed lesson count or
  question count. Use schema v2 data, localized TR/EN/DE text and catalog only;
  no unit-specific renderer, runtime, CSS, grading or local-storage logic.
- [ ] For a fully authored lesson, use three to four small learning blocks (one
  idea, at most six new focus items, usually 8–15 minutes each), a usable German
  first-win sentence in the first two minutes, plain explanations with Turkish
  comparisons, contextual examples, appropriate vocabulary and a whole practical
  integration task. Keep vocabulary reference lists optional. Recall precedes
  practice; lesson-end self-assessment uses a concrete checklist. Scale the
  complexity to the CEFR level rather than duplicating A1 grammar or text.
- [ ] Contextual varied exercises and listening questions; same-topic plausible
  distractors, intact options, item-specific equivalent feedback in all three
  locales, stable question and option IDs, reviewed accepted variants, separate
  first-attempt scores/completion, test feedback only after submission, and
  calendar-based review 1/3/7 days. Preserve all existing local records/keys.
  Formal Sie except authentic informal dialogue; keep the AI-voice disclosure.
- [ ] Use the approved D.3.2 layout: compact title/goal, learning-first card,
  mobile/tablet native expandable route, bounded sticky desktop route, readable
  progress, accessible details and completion labels, 44px touch targets,
  canonical brand identity with softened learning surfaces. Artwork is optional;
  use only original/reusable local assets with appropriate alt text or conceal
  decorative art from assistive technology. No artwork generation quota.
- [ ] Reuse existing curriculum audio paths exactly; preserve MP3 bytes, names,
  locations, audio IDs and SHA-256 hashes. No edits to Daily German or C1/C2.
  New recordings, only when separately authorized, use new filenames.
- [ ] Run build, verify, browser-test, qa-v17, validate-academy-demo,
  validate-brand-lock and Site Quality Audit; preserve noindex and all existing
  unit routes. The Chrome fold test is a hard gate: at 375×560, 360×640,
  375×667, 768×1024 and 1280×720 in every lesson and language, first-win top
  <=600px (desktop <=450px), >=50% card visible, German phrase readable without
  scrolling. Provide screenshots and regression evidence. The accepted A1-01
  baseline measured a maximum of 334px on mobile and 355px on desktop with
  100% visibility; do not relax the gate to accommodate later units.
- [ ] Report content scope, mapping, instructional decisions, test results and
  unresolved risks in the unit PR. No real-learner pilot is required by the
  owner's 2026-11-30 approval; preserve automated checks and accessibility.

## Approved pronunciation assistance (30 November 2026)

This add-on is optional presentation data, not a new assessment or audio
version. Do not change the D.3.2 layout, scoring, question IDs, choices,
answers, audio files, hashes, storage records, or source texts.

- Add a unit-level `turkishReadings` object: exact German first-win, vocabulary
  (`lesson.vocab[].de`), and focus label (`lesson.blocks[].vocab[].de` /
  German shared string) → manually reviewed Turkish-readable approximation.
  For A1/A2, if present the map must cover the entire set; future A1/A2 units
  must provide it. Repeated labels use a single value. B1/B2 can include only
  difficult words; never produce phonetic guesses solely by substituting letters.
- A1 initially on; A2/B1/B2 initially off; a deliberate choice is shared across
  reference units on the device under `AP-REF-turkish-readings-v1`. The switch
  and Turkish hints appear only in the TR locale. Guide links are localized.
  No pronunciation hints in question controls, exams, review, project or
  assessment records. No changes to completion, first attempts, or review dates.
- `(ch₁)` means Ich-Laut [ç] (hard palate; **not Turkish ç**); `(ch₂)`
  means Ach-Laut [x] (soft palate; not h/k). Render tokens as accessible links
  to the appropriate guide section. Double vowel letters mark length, not
  syllables. Weak e/ı and r are approximations; proper-name pronunciations may
  vary. Keep IPA optional in the guide; no invented sound or fake isolated clip.
- Shared guide `/almanca/telaffuz/` (TR/EN/DE) includes original schematic
  diagrams, common sound patterns, vowel length/stress, verified links to
  existing whole recordings and primary-source references. Links to recordings
  must point only to actual transcripts containing the cited wording. Do not
  generate or change audio without separate approval.
- Validate complete/partial map policy, TR-only display, preference persistence,
  CH anchors, no test hints, old content hashes, no overflow, native disclosure,
  and the existing D.3.2 fold + progress/assessment QA. Reference guide: Goethe
  Institut's *Lauter bitte!* (Ich-/Ach-Laut), Duden pronunciation guide and
  optional regional variants; approximation is a training aid, not a
  substitute for the German audio or an exact phonetic transcription.
