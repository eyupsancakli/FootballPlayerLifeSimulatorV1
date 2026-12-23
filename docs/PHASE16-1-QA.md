# First XI 0.20.1 · Phase 16.1 test release

## Acceptance walkthrough

- Continue a career. Under World choose Academy and Nigeria. Open Lagos Academy and a player. Repeat for Senegal. Academy teams now appear in search and are labelled Academy. The combined directory contains 746 teams and 18,650 squad members.
- Simulate a fixture. Open Inbox → Football, then select the dated Match report. It should open that game directly. Filters now explain when there are no updates.
- Open All results. Check the season and select League or Cup. Unused substitutes appear in fixture results, while Career stats counts appearances. Switch to Türkçe and open Tüm sonuçlar. January and August of the same football season share a heading such as 2026/27. The previous calendar grouping depended on the final four characters of a localised date.
- When no club fixtures remain before the season closes, the dashboard and Inbox should refer to the end of the calendar. No upcoming opponent should appear. An archived player should see the retirement message.
- Open Account & cloud saves from the menu, search, or Save centre. Upload to an empty slot. The game reads the uploaded revision back, decompresses it, validates the career and compares its contents with the snapshot. Look for Verified. Verify backup also checks an existing revision without loading another local career. This check is temporary and can be repeated after reopening the panel.
- In a second browser, use the same test account and verify the backup before selecting Load a copy. Check the player, date, reports and balance. Progress and replace that slot. Try an update from the first browser while its panel still shows the old version. Expect a conflict. Refresh and load the previous copy. Export a file before switching devices if verification fails. Uploads remain manual.

## Local verification

Type checks and 79 tests passed. Local app walkthroughs covered Turkish and English setup, the two result languages, an empty cup filter, Nigeria academy squads, Inbox to report, cloud readback, replacement, independent load and retirement. The UI walkthroughs passed in sequence after timing failures under simultaneous load. The save migration and recovery suite passed.

Run npm test and npm run typecheck from the repository root. With Node 24.2 or newer run node tests/cloud.mjs and node tests/career-audit.mjs. These use an in-memory SQLite adapter for the Pages handler and generate no hosted accounts. The checks cover two sessions, separate accounts, conflicting revisions, previous copy, invalid uploads, session logout and oversized saves.

The first-season audit exercised all ten player positions in each of five career modes, alternating calendar speeds. All 50 seasons finished. Of 1,336 fixtures, 92 were cup games, 583 used a manual decision and 218 involved no player appearance. Club goals matched shots and player goal and assist events matched credited totals. The checks also compared league points, fixture dates and appearance totals.

Five separate long runs covered retirement at 37, a single comeback and retirement at 38. Each final compressed save was uploaded locally and recovered through a second session. The complete encoded file and retirement summary matched.

| Start | Club fixtures | Save reloads | Restored |
|---|---:|---:|---|
| Academy | 228 | 46 | Yes |
| Breakthrough | 415 | 60 | Yes |
| Prime time | 624 | 79 | Yes |
| Late bloomer | 220 | 35 | Yes |
| Last dance | 258 | 35 | Yes |

## Release decision

Test only. No changes to production, account credentials, simulator rules or save schema. Before a public launch, complete a hosted phone and desktop round trip behind Access, a database restore drill, production storage isolation and a review of account recovery, retention and service limits. This audit used generated careers and does not establish balance for every possible seed.
