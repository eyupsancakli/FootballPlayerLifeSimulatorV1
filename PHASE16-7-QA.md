# FPS27 16.7 | Environment operations

## Current deployment

Only push to test. Leave main at the Coming Soon release 07399af. Keep the existing test access gate. Never copy player records or sessions between environments.

| Pages scope | Allowed database binding | Identity |
|---|---|---|
| Preview on test.footballplayersimulator.com or test.footballplayersimulator.pages.dev | CAREERS_TEST → firstxi-careers-test | Existing test client and FPS_REVIEWER_HASH |
| Production, closed | CAREERS_PRODUCTION → fps27-careers-production | Reserve GOOGLE_CLIENT_ID_PRODUCTION and FPS_REVIEWER_HASH_PRODUCTION |

Verify the actual D1 IDs against the dashboard before deploying. The first test API connection labels an unmarked database as test. A conflicting stage or both bindings fail closed. Keep production empty. Before any future production rehearsal, verify the empty production database independently, provision fps_environment with singleton 1 and stage production using a reviewed migration, configure a distinct Google web client restricted to the approved live origin and set a separate reviewer secret. Check client and server IDs match. Never put secrets in Git.

Production currently has no release path through settings alone. A later authorised launch requires a reviewed change to the closed static build and API release flag, the production access variable, a separate indexing decision and end-to-end testing. Keep FPS_PRODUCTION_ACCESS unset. Do not merge this branch into main for an infrastructure test.

## Test smoke check

1. Visit /play on test. Use a disposable guest career, play one match, reload and verify the result.
2. With the authorised Google reviewer account open /admin-reports and expand Infrastructure & usage. Refresh capacity. Expect TEST, normal, uploads and reports on. Check guest access in a private window.
3. Save two revisions in an unused cloud slot. Check the current and previous versions using disposable data. Keep any existing careers intact.
4. Check D1 size and monthly account totals in Cloudflare. Enter the five values in Monthly cost estimate for an illustrative Workers Standard estimate. Verify current rates and actual billing separately. At 70% review growth. At 90% consider pausing uploads and investigate before increasing access.

## Incident controls

In Pages Preview only, set FPS_TEST_MODE to read-only to pause Google sign-in, cloud uploads, imports, report writes and traffic events. Existing authenticated reads continue. Housekeeping and logout can still write. Use maintenance to pause cloud requests except logout. Local play remains available. FPS_TEST_UPLOADS=off or FPS_TEST_REPORTS=off pauses the corresponding feature independently. FPS_TEST_PLAN=paid only changes the capacity reference. No switch alters billing. Redeploy test for changes to apply. Restore normal mode and remove temporary overrides, redeploy and repeat smoke checks. Reserved production controls use FPS_PRODUCTION_ instead of FPS_TEST_.

## Rehearsal and recovery

- Run node tests/isolation.mjs with the project's Node version. It snapshots synthetic SQLite data, reopens the copy and verifies both generations. Run node tests/cloud.mjs for account isolation.
- In separate disposable checkouts build with CF_PAGES=1 and CF_PAGES_BRANCH=test or main respectively. Run node tests/release-check.mjs apps/game/dist test or closed. Closed output must include only the holding page, 404, headers and robots. Keep any local indexing rehearsals offline.
- For a broken test build verify the latest head, revert the offending commit on test with a new commit and check Cloudflare deployment status. The previous test baseline was f80a56a. Do not force push. For a future live incident restore the successful Coming Soon production deployment in Pages and verify the domain. Application rollback does not restore data.
- Prefer previous-slot recovery for one player. For database-wide corruption identify the affected database by ID, pause writes, preserve an access-controlled export and record the recovery bookmark and UTC time. Verify the available D1 Time Travel window. Obtain explicit restore approval after assessing later writes at risk. Restore only the affected database. Verify the stage marker, schema, account isolation and two known career revisions before reopening. Never rehearse against real player data. A local snapshot test does not verify a hosted restore.
