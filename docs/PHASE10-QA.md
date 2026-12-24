# Phase 10 gameplay QA • 23 December 2026

Two testers drove the local simulator with scripted decisions. Each player reached voluntary retirement and reloaded as a read-only archive. Counts reflect the latest runs of the two test scripts, including a repeat of the youth runs after the final expert adjustments. The tests exercise simulator commands and save encoding. A separate local interface check covered the first personal question, journal and hiring. A 360px browser preview covered all four tabs.

| Career | Seed | Profile | Ages | Seasons | Fixtures | Apps | Life answers | Save round trips |
|---|---:|---|---|---:|---:|---:|---:|---:|
| Academy | 0 | Brazil LW | 16–39 | 24 | 961 | 693 | 336 | 72 |
| Breakthrough | 1 | Ireland ST | 19–38 | 20 | 763 | 696 | 278 | 60 |
| Prime time | 2401 | Turkey RW | 24–37 | 14 | 534 | 478 | 196 | 56 |
| Late bloomer | 2802 | Ireland ST | 28–39 | 12 | 452 | 360 | 167 | 50 |
| Last dance | 3303 | England GK | 33–38 | 6 | 282 | 153 | 84 | 26 |
| Total | | | | 76 | 2,992 | 2,380 | 1,061 | 264 |

The youth runs covered a deferred international move, a loan and return, custom schedules, interactive moments, marriage and two children. Adult runs covered three weekly presets, all expert types, different injury plans and a player-coach contract. Seeds alone do not reproduce the totals without the same choices.

## Findings

| Issue and reproduction | Resolution |
|---|---|
| All five modes could pass age 45 with no player-controlled ending. | Added optional retirement after a completed season from age 30. All five saves reloaded and rejected further play. |
| Ireland ST, seed 1, start at 19 and request a paid move in the final year. The fee survived expiry. | New searches use Free transfer in the final year. Retest passed. |
| England GK, seed 0, age 18, Oxford Ravens, 14 starts over two seasons. A match on the final day bypassed the Breakthrough review. | Run the review after the final match as well as after calendar advancement. Retest passed. |
| Ireland GK, seed 12, age 24. Ten team games triggered the Prime time penalty with only four appearances. | Count appearances and require minutes played. Retest passed. |
| England GK, seed 3303, renew a player-coach contract with Family first. Coaching stopped at 21. | Preserve the role on renewal. Retest reached 100. |
| A private physio improved a veteran's legs below 20 without refreshing overall. | Recompute overall and peak after the change. Retest passed. |
| Several transfers could make the latest move count as the first club departure. | Career review now counts each season at the original club, including returns. |

## Balance and limits

A pre-update stress run produced 41 goals in 48 appearances at age 47 despite exhausted legs. Training gains now taper with leg wear from 30 and expert growth scales with age. The final retirement runs ended by 39. Scoring beyond 40 still needs wider balance testing. Retirement permanently archives that save. There is no comeback or playable second career in this build. Save a checkpoint before confirming.

The simulator applies personal time and expert costs during active weeks. Three weeks are prepaid. Expert skill effects accrue weekly over a 42-week model. Education earns 0.25 coaching per allocated point per week. The provisional football score combines peak rating, appearances and fame. The life score uses the design document's relationship and balance weights.

## Short UI replay

Set seed 1 and Match to match. Start at 19 with Ireland, default ST and Limerick Herons. Pick Family first and save the week. Choose Looking for something serious. Simulate two fixtures and advance to 12 September. Open Personal life and answer the family question. Hire a local dietitian and check the journal and prepaid weeks.
