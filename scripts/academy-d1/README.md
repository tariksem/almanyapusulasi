# PusulaAkademi D1 cutover: pinned release export

This is a non-production preparation branch. Do not merge this as a declaration
that D1 is live. It does not activate automation or change any routes, assets,
student storage keys, Worker configuration or deployment workflows.

The bootstrap lock identifies the 13 already released Schema v2 units (12 A1
and A2-01), their canonical SHA-256 digests and the full 54-slot catalog. The
lock was computed from the independently pinned published commit. This is
existing-release evidence, not approval of any new content. The normalized
schema and import/reconstruction routines are from the existing D1 pilot.

Run from repository root:

    python3 scripts/academy-d1/test_release.py

After the existing D1 is independently identified and populated with the
validated snapshot, an operator may use a dedicated scoped D1 read credential
in a trusted environment. Do not print or commit credentials.

    python3 scripts/academy-d1/release.py --database-name VERIFIED_NAME --database-id VERIFIED_UUID --output /tmp/academy-release-verified

Requires CLOUDFLARE_ACCOUNT_ID and ACADEMY_D1_READ_TOKEN from the environment.
For local verification only, replace the database arguments with
`--sqlite /path/to/validated/snapshot.sqlite`. Output is always a new directory.
No write to D1, no network publishing and no private draft export takes place.
Any unpinned version, catalog/content mismatch, missing rows or incorrect
identity fails closed. All pinned documents are reconstructed before creating
the output directory. Content and catalogs compare semantically; JSON whitespace
and object-key ordering are not promised to be byte-identical.

## Remaining production gates

1. Obtain verified D1 access and explicit database identity, check existing
   rows, back up any populated database, then safely populate/verify the exact
   published snapshot. Do not run a fresh schema import against occupied data.
2. Run the remote exporter, compare all 13 full documents and the catalog
   to current production content, then generate static output in an isolated
   checkout. Run build, verify, browser QA, full production checks and compare
   student storage IDs, routes, locales and audio assets.
3. Only after these pass, connect the actual Cloudflare deployment pipeline
   to the verified D1 release. Retain the last working deploy as rollback
   and prohibit unapproved/partial database content from reaching students.
4. Implement approved future release transition from database drafts to a
   pinned release. This bootstrap exporter does not approve or publish new
   units; the pilot's draft ingestion and mandatory QA remain separate.
5. Confirm live results before calling the migration complete. Leave the
   academy automation paused until separately authorized.
