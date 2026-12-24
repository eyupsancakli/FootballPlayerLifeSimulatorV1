# First XI 0.20 · Test release candidate

## Try a transfer between devices

1. On test.footballplayersimulator.com open Account & cloud saves from the menu, Save centre or All sections. Cloudflare Access is separate from the in-game account.
2. Create test account. Save the one-time private key in a password manager before dismissing it. The key is the only login credential. There is no email reset. Sessions expire after 24 hours.
3. Continue a career. Open Account & cloud saves and check the player name and date under On this device. Choose Save here. Only this snapshot goes to the cloud. Continue to play locally and upload again when you want to switch devices.
4. Sign in with the same key on a second device. Load a copy. Compare player, match reports and finances. Advance a week and replace the same cloud slot. The previous version remains available.
5. On the first device, try replacing the stale version without refreshing the open panel. Expect a conflict. Refresh and load the newer copy. Signing out leaves local saves in the browser. Use a private device.

## Changes and local checks

- Goals and assists scale with role, age and fixture count. A 19-year-old striker with 18 league fixtures targets 15 appearances, 8 goals and 3 assists. Keepers have appearance targets only. Monthly awards require at least 120 minutes and two appearances with a higher rating threshold.
- Checkpoints and previous saves reuse serialized snapshots. Cloud transfers use gzip. Save format remains v2. Each account has three slots with one rollback copy per slot.
- 77 tests passed. Type checks, migration, corruption recovery, isolation, conflicting tabs, checkpoint and import passed. English and Turkish career creation, reports and retirement walkthroughs passed.
- Run node tests/cloud.mjs on Node 24 for the SQLite-backed API checks. These cover cross-session login, isolation, stale revisions, recovery, logout, request limits on size and cross-origin rejection. Local UI checks used the actual handler with a SQLite adapter and simulated IndexedDB.
- Five fixed-seed careers each retired at 37, returned once and retired again at 38. Reload checks include each season end and retirement. Results reflect those paths only.

| Start | Seed | Club fixtures | Reloads | Compressed bytes |
|---|---:|---:|---:|---:|
| Academy | 3 | 228 | 46 | 57976 |
| Breakthrough | 1 | 415 | 60 | 96935 |
| Prime time | 89 | 624 | 79 | 134125 |
| Late bloomer | 2802 | 220 | 35 | 54384 |
| Last dance | 36 | 258 | 35 | 56948 |

## Before public release

The Pages Function accepts the two test hosts only. CAREERS_TEST is bound to the preview environment. The database creates tables on first use. No production database, account migration or public release is included. Check the hosted sign-in and backup round trip on two devices. Before enabling production, isolate production storage and credentials, define retention and account recovery policy, test restore from a database backup, review abuse limits, and check mobile browser support for compression. Account sign-in uses a random key. Treat the key as a password. Do not send it to support.
