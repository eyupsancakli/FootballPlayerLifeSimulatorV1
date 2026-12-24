# Phase 12 • Media, reputation and relationships

23 December 2026 · TEST · V 0.16

Two testers ran scripted careers through the local simulator, each to voluntary retirement. The table covers the final runs after fixes. Each retired save was reloaded and checked for read-only behaviour.

| Start and seed | Profile and age | Fixtures | Appearances | Answers | Reloads |
|---|---|---:|---:|---:|---:|
| Academy 3 | Nigeria LW 16–39 | 848 | 639 | 371 | 56 |
| Breakthrough 1 | Ireland ST 19–38 | 778 | 546 | 341 | 48 |
| Prime time 89 | Turkey RW 24–38 | 630 | 489 | 288 | 105 |
| Late bloomer 2802 | Ireland ST 28–37 | 388 | 305 | 177 | 68 |
| Last dance 36 | England GK 33–39 | 260 | 180 | 119 | 53 |
| **Total** | | **2,904** | **2,159** | **1,296** | **330** |

156 questions expired unanswered. The runs tested supportive, confrontational and mixed decisions, paid cameos, stale replies, pending questions on reload, personal life decisions and a ten-fixture cooldown. No outstanding progression blocker, duplicate payment or cooldown violation surfaced. The youth tester also compared a 41-fixture run skipping questions against Phase 11. Match reports, random state and €36,561.04 closing cash agreed across Day and Season speeds.

## Bugs fixed and retested

- Injured players received questions about demanding playing time. Reproduced on Irish ST seed 26, fixture 15 and England GK seed 2, fixture 11. Only unused bench and unselected players now qualify.
- Confirmed moves could trigger fresh transfer speculation. England GK seed 1, fixture 5 now excludes the question. Agreeing a move also clears an open invitation for approaches.
- Pre-match loan or transfer news could displace the first tactics question. The first fixture now always triggers it.
- Even seeds could never trigger the dressing-room intervention risk. An independent seeded draw gave 517 incidents in 5,000 even samples and 489 in 5,000 odd samples. The incident increases injury risk, without guaranteeing an injury.

## Try it

Start a signed career. Use Match to match speed and simulate one fixture. Return to the hub and open Media. Criticise the tactics and review Relationships. Simulate two more fixtures at the same club and check Newsroom for the follow-up. Social shows simulated supporter reactions. Reload before answering a later question to confirm it persists. Let the following fixture pass to check expiry.

The local React walkthrough used Ireland ST, age 19, seed 1 and Limerick Herons. All 66 simulator tests and separate save migration, conflict, recovery and import checks passed. These runs sample five trajectories and do not exhaust all contract, injury and media combinations.
