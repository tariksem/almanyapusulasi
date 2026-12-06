# Published content snapshot / isolated D1 bootstrap — 6 Dec 2026

Source snapshot pinned to merged main 81e45e108a98be42c7bb390916332177ae232aed (PR #198). A1 is complete: 12 units, 61 lessons, 781 questions, 65 audio references (60 original). Together with A2-01: 13 available units, 66 lessons, 841 exercises, 70 audio references. Full 54-slot catalog and 3,281 normalized baseline rows imported and exact-reconstructed in persisted local D1. All six missing A1 units passed required Site Quality Audit and Academy V18 Pilot QA (75 new lesson × locale × viewport fold measurements per unit, 100% first-win visibility). A1-05 supersedes the older held draft #187, and is now existing; 41 planned slots remain. No automatic author jobs, production learner data, remote D1 writes or schedules. `002` and `003` are applied to an empty isolated full-catalog seed; `004` remains old partial-pilot-only. `published-manifest.json`, `local-report.json`, and `a1-release-report.json` retain durable evidence.

## Rebuild and verify

Use a new local directory and the repo at the immutable commit in `published-manifest.json`. Obtain `curriculum.md` from the exact PR #167 curriculum blob (`0d3fcaf435a6a51bccf2418a3cd18ff0522ac339`). From the pilot directory:

```sh
python3 released-snapshot/prepare.py --source /path/to/checkout --curriculum /path/to/curriculum.md --manifest released-snapshot/published-manifest.json --dest /tmp/academy-current-new
(cd d1-local-test && npm ci && node snapshot-verify.mjs /tmp/academy-current-new)
```

All rows and reconstructed documents were compared independently and persisted through workerd restart. The seed contains public educational content only and is for an **empty isolated test D1**. It is not a migration of a populated database. To update the snapshot after a release, independently obtain the main commit SHA and catalog/available JSON blob SHAs, write a new manifest, and repeat these commands. Do not mark draft units available in a released snapshot.

## Remote access diagnosis and controlled bootstrap

A one-time, branch-only GitHub Actions run against existing Cloudflare CI credentials returned HTTP 401/error 10000 (run `47552295827`, job `145774510952`). Cloudflare dashboard requested authentication. No existing remote tables could be inspected or changed, and there is no remote D1 evidence. Existing Worker deployment succeeded separately. Do not broaden or replace the existing production token automatically. Use an authorized account D1 credential and explicitly identify the existing `pusulaakademi-test` database; no database creation or Worker binding is attempted.

`remote.py` starts with read-only discovery by exact database name, not a guessed UUID. `--verify --snapshot PATH` compares all normalized rows and plan counts. `--apply-empty-test --database-id UUID --snapshot PATH` is an explicit bootstrap path for an empty database only, requiring a local successful D1 report and immediately repeated identity/empty preflight. It uses the official Wrangler remote file import and exact remote readback. The remote adapter is **not remotely tested** due to 401. If the existing DB contains any schema objects, stop; inspect and design a non-destructive migration instead. No unapproved schedule, broad access, public SQL endpoint, or live Worker binding is introduced.

Three-unit series evidence (`three-unit-series-report.json`): A1-06, A2-01 and A1-07 authored documents, 562 new normalized rows, seven checks, replay idempotency, exact persisted readback, no synthetic production publication. A1-07 authored source in `d1-local-test/pipeline/author-a1-u07.py` reproduces the content byte-for-byte; the five original audio references and actual MP3 bytes match the source manifest.

`test_remote.py` checked exact target selection, empty preflight, exact row readback, modified-row rejection, missing/ambiguous targets against local SQLite simulation; it is not remote Cloudflare evidence.
