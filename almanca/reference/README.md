# A1-01 reference unit (schema v1)
The Turkish route is the reference; localized EN/DE views share stable IDs and
state. Only A1-01 uses this renderer. A1-02 and V15/V17 source files are unchanged.

## Data schema
`a1-u01.json` is UTF-8, schemaVersion 1. Localizable values have `tr/en/de`
keys (German example strings are language-neutral). Top-level `id`, `title`,
`goal`, `grammarTopics`; `lessons[]` with unique `id`, title, goal, minutes,
example (audio ID), pattern (rows), explanation, why, pitfalls, culture,
pronunciation (words, audio ID, note), vocab (DE/TR/EN, optional example;
nouns list singular and plural with articles), extra (parallel readings),
checklist (3 localized criteria), audio (IDs), exercises.
`audio[]` holds stable id, localized title, absolute site src, seconds,
sha256, original flag, exact German transcript and TR/EN translations.
`project` contains prompt/model/criteria; `test[]` 18 objective items;
`reviews[]` day and 5 exercises each.

An exercise has stable id, localized prompt/feedback, type, optional audio ID,
and answer (string, localized object, or accepted strings). Choices (choice,
match, dialogue, truefalse) have options; pairs have prompts in pairs, options
and ordered answers; order has scrambled tokens and expected sentence;
cloze/short/dictation/translate/error/form accept listed strings (case and
punctuation ignored, diacritics preserved). Role/free have model and criteria
and are self-assessed, not machine-graded. Every item is separately rendered.
No microphone, recording or network-based grading is used.

`render.mjs` produces HTML; `runtime.mjs` handles interactive feedback and
progress; `reference.css` is scoped. Future units must be approved separately;
use another JSON file, unique IDs, and register it in build.mjs. Local state
`AP-REF-A1-01-v1` stores answers/checks, project draft, mistake history,
completed step IDs, completion date and review dates/results. Old V16/V18
keys and Daily German data are not overwritten (except navigation/language
preferences shared by the Academy). New completion requires all six lessons,
project and 14/18 test; three review dates are relative to completion.
Early review is recorded but not counted as the scheduled review.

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
