# Phase 14 • Retirement and career legacy

23 December 2026 · TEST · V 0.18

## Try the summer review

Set the next career seed to 1 and speed to Season. Start at age 35 with Ireland and leave the striker profile at its defaults. Pick Ask the coach, I step up and Regular first. Sign for Limerick Herons. Open Legacy for advice. Advance, simulate and skip to each result until the calendar finishes. Select Review. Create a save checkpoint before trying different choices.

The local interface walkthrough reached the summer of 2027 with 19 club appearances, 17 goals and 7 assists. Retire now and confirm to see the TV star ending. Check Timeline and Finances. Under Story, Make a comeback returns the player to pre-season in 2027. Closing the window instead makes that archive permanent. Retirements saved before this update remain permanent.

## Scripted local career checks

Each career followed the same deliberate path. At 34 the player accepted coaching duties, at 36 announced a farewell season and at 37 retired. Each took the one-time return for the following pre-season and retired again at 38. All saves reloaded, retained their club and national history and refused a second comeback. All reached the Coach ending after the shared coaching path. The unit tests cover all five endings.

| Start | Seed | Profile | Club fixtures | Appearances | Reloads | Football | Life |
|---|---:|---|---:|---:|---:|---:|---:|
| Academy | 3 | Nigeria LW | 228 | 212 | 46 | 65 | 59 |
| Breakthrough | 1 | Ireland ST | 415 | 370 | 60 | 96 | 68 |
| Prime time | 89 | Turkey RW | 624 | 452 | 79 | 98 | 69 |
| Late bloomer | 2802 | Ireland ST | 220 | 191 | 35 | 92 | 59 |
| Last dance | 36 | England GK | 258 | 152 | 35 | 81 | 60 |

76 automated tests passed. Separate save migration, isolation, conflict, checkpoint, corruption recovery and import checks also passed. No blocking issue remained in these runs.

## Rules and limits

- Summer decisions begin at age 30. The club contract must cover next season to continue. Retirement cancels any future agreement. A player-coach takes a 40% cut when changing role, works every third club fixture and gains half a badge point per active week. Renewing the same role avoids a second cut. The role is unavailable while starting a loan.
- The farewell year closes negotiations. Home sellouts appear in match coverage. The last appearance and final team fixture are tracked separately.
- A comeback begins next pre-season on a one-year agreement with the employing club, without a signing bonus. Financial projections keep spending and asset income flat and do not advance the save.
- The Starting age spreadsheet supplies the multipliers. Football combines weighted starts and ability (55 points), peak ability (20), honours (15) and international caps (10). Life retains the 30/20/20/30 family, friends, partner and life balance split.
- The career retrospective is an interactive story with links to saved match reports. The five post-career outcomes are narrative endings.
