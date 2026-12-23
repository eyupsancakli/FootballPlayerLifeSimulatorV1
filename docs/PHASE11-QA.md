# Phase 11 financial balance and retirement QA

23 December 2026 · TEST · V 0.15

Two testers ran scripted careers through the local simulator. Each player reached voluntary retirement and the archive was checked after reloading. The final runs covered 76 seasons, 2,907 fixtures, 10,315 state changes and 218 save round trips. Opening cash plus all statement changes matched cash on hand. Net worth matched cash plus current asset values. No progression blockers remained in these five runs.

## Five careers

| Mode and seed | Profile and age | Lifestyle | Starting wage | Fixtures | Lowest cash below zero | Final net worth |
|---|---|---|---:|---:|---:|---:|
| Academy 3 | Nigeria LW 16–39 | Modest | €130 | 847 | None | €11,457,129.94 |
| Breakthrough 1 | Ireland ST 19–38 | Star life | €1,700 | 754 | −€270,604.75 | −€140,701.95 |
| Prime time 89 | Turkey RW 24–38 | Modest | €17,200 | 633 | −€12,620.72 | €3,994,545.96 |
| Late bloomer 2802 | Ireland ST 28–37 | Star life | €400 | 405 | −€70,254.61 | €126,828.42 |
| Last dance 36 | England GK 33–39 | Comfortable | €30,700 | 268 | −€59,054.76 | €912,946.30 |

The two youth careers covered 1,601 fixtures, 44 repeatable annual settlements and 72 save round trips. The three adult careers covered 1,306 fixtures and 146 save round trips. Across them the testers exercised all ten shop items, business closures, voluntary and forced sales, expert fees and all six new financial situations.

## Controlled comparison

First-season cash after 42 weekly payments and 2% interest. Each row held the career and agent constant across all three lifestyles. These players made no discretionary purchases.

| Weekly wage and representation | Modest | Comfortable | Star life |
|---|---:|---:|---:|
| €130, no agent | €1,990.77 | €1,225.22 | €245.04 |
| €1,700, no agent | €26,036.01 | €16,022.16 | €3,204.43 |
| €30,700, Super agent | €413,758.14 | €254,620.40 | €50,923.91 |

The full careers used different transfers, experts, purchases and decisions. Their final balances cannot isolate the effect of lifestyle. The baseline wage model is proportional. Even a low wage can remain positive without optional costs. At €130 per week none of the plans can sustain a recurring €150 dietitian on wages alone. The Academy player's later earnings and investments made that career the wealthiest. One Star life player finished in debt while another recovered. Repeat across additional seeds before adjusting rates.

## Findings and checks

- The final €80 language teacher payment was posted to personal decisions when the contract ended. The ledger now records actual charges before removal. Both testers verified €3,360 in expert fees and €0 in personal spending across 42 weeks.
- The end of one season and the following summer can share a calendar month. The monthly view combines both parts. Seasonal statements retain their individual allocations.
- The previous transfer test expected all summer take-home pay to accumulate. It now checks spending and the net signing bonus separately.
- A €34,000 borrowing limit permitted the exact boundary and blocked an extra cent. Blocked decisions offered a free alternative. A forced sale returned €25,514.92 on €30,017.55 of updated asset value. A voluntary sale returned 95%.
- Local desktop interaction and a 360-pixel browser preview verified buying a €30,000 family car with €37,537.50 cash. The purchase left €7,537.50 cash and unchanged net worth. Sale proceeds were €28,500.

## Build choices

Existing balances carry forward with no backdated charges. Comfortable is the starting plan. Spending applies after commission and game tax, including summer pay. The game weights lifestyle effects by weeks on each plan. Brand-new holdings earn partial first-year returns. The 5% voluntary sale cost and one-time purchase benefits limit repeated trading for bonuses. Year-end debt forces one sale at 85% if possible. A player can retire with negative net worth. Insolvency does not erase the save or force retirement. Asset returns and salaries are fictional gameplay settings.
