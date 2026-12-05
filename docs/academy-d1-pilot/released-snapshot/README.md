# Published content snapshot / isolated D1 bootstrap — 5 Dec 2026

The source snapshot is pinned to merged main `f46bf724aa9a8c852710af99bc3f9f269b152dcd` (PR #191). This folder is part of the isolated pilot, not production site runtime. **Seven release-ready units on main** (36 lessons, 473 exercises, 40 existing audio references) and all 54 catalog slots were imported and exact reconstructed in persisted local D1. All 2,077 baseline rows matched; no changes to source, audio, public site, learners, publication records or schedules. Seven existing, one held A1-05, 46 planned. A1-07 candidate passed both Site Quality Audit and Academy V18 Pilot QA (75 new lesson × locale × viewport fold measurements, 100% first-win visibility). Deploy verification is separate from normalized content proof. `local-report.json` and `published-manifest.json` are durable evidence; source files are read at their pinned blob SHA, not copied/duplicated in GitHub. `002` and `003` only are applied to a newly seeded full catalog: `004` is the old pilot-only partial-catalog slot reservation, not needed when all 54 slots are present.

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
