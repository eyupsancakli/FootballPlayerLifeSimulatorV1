# FPS 27 • 3.3 test review

## How to try the update

Use the test domain with a fresh career or a duplicate save. Keep the original backup. Production stays closed.

1. Choose Ireland and check Derri City in the league. Search for Arsenol and compare its full badge with the small table badge. Look at a player’s shirt. The player’s country flag and club colours can differ.
2. Open Squad, sort by value, follow a player, compare skills, open another club and use Back. Refresh on a profile. Check the URL, selected player and history. Compare the club’s Money totals with its itemised costs. Check the stadium colours.
3. Watch a match, pause, reopen, skip and compare the score, scorers, colours and ratings with the report. Try a match against a club in similar colours.
4. Save, reload and verify wages, contract, previous results, Inbox and followed players. Repeat with a copy of a pre-update career. Confirm one migration message and no second message after reloading.
5. Advance through May and summer. Compare winners, prizes and promoted teams with the previous season. Existing seasons without the new match history transition to shared continental results on the next new draw.
6. On a phone, check the top and bottom controls, tab wrapping, horizontal overflow, player tables and match controls. Test portrait, landscape and reopening after backgrounding.
7. For reviewers only, use Club identities on test. Preview a temporary change, save, reload, restore the previous edit or reset to the supplied data. Changes apply across the test environment.

## Evidence and limits

The simulation below runs the standalone world engine. The playable career supplies its own domestic calendar and results for five shared continental competitions. The two runs serve different purposes. Club IDs 1–736 and the initial 18,400 player records are preserved. Legacy labels remain in the simulator catalogue for migration. The old public demo labels were updated.

Run `node tests/identity33.mjs` to check both name modes, SVG generation, 13,954 league pairings per mode and reviewer access. Run `node tests/world32.mjs 1 30` with seeds 1 through 5 to reproduce [all season metrics](world33-balance.csv), including every top division’s average level. Age and squad counts use post-summer rosters. The wage ratio uses total wages divided by total income. The top scorer column averages the 20 first divisions.

Across 150 seasons, average retirement age was 34.34 and the average Golden Boot total was 25.48. Player counts ranged from 18,429 to 19,973. The highest summer transfer ranged from €140m to €270m. Squad sizes reached 30. Review the wage ratio across generations before changing economic parameters. No economic coefficients were adjusted in this pass.

Physical mobile testing, a real user save and a complete eight-language review remain open.

## Continuous trends lasting at least ten annual changes

| Seed | Metric | Years | Start | End |
|---|---|---|---:|---:|
|1|age|2032–2042|25.051|23.470|
|1|retireAge|2031–2043|33.317|35.140|
|1|paid|2029–2040|891.000|1595.000|
|1|ratio|2029–2042|0.586|0.421|
|2|age|2032–2042|25.031|23.486|
|2|retireAge|2030–2043|33.331|35.065|
|2|ratio|2027–2043|0.591|0.418|
|3|players|2032–2042|19909.000|18499.000|
|3|age|2045–2055|23.607|23.951|
|3|age|2029–2042|25.060|23.504|
|3|paid|2030–2041|893.000|1615.000|
|3|ratio|2027–2046|0.591|0.408|
|4|age|2032–2042|25.002|23.477|
|4|retireAge|2031–2043|33.315|35.314|
|4|ratio|2029–2043|0.585|0.417|
|5|age|2032–2042|25.037|23.458|
|5|retired|2027–2037|156.000|588.000|
|5|ratio|2029–2043|0.587|0.409|

## Ten seasons in Belgium’s first division

Seed 1. Standings list points in brackets. Transfer figures cover the whole world.

### 2026/27

19,523 players. Robbe Jacobs won the Golden Boot with 19 goals. The largest transfer was Oliver Barlow from Arsenol to Chelsey for €260m.

Club Bruge (78), Unjon Brussels (60), Mechelin (57), Anderleht (55), Standart Liege (55), Genkk (52), Gentt (52), OH Leuvan (49), Beverenn (43), Charlerwa (43), Sint-Truden (42), Zulte Waragem (39), Westerlow (38), Kortryk (38), La Louviere Loups (37), Cerkle Bruge (36), Antwerpp (33), Lomell (31).

### 2027/28

19,958 players. Wout Maes won the Golden Boot with 29 goals. The largest transfer was Pablo Pineda from Atletiko Modrid to Bayer Leverkussen for €170m.

Unjon Brussels (77), Gentt (71), Club Bruge (65), Westerlow (62), Anderleht (60), Charlerwa (54), Standart Liege (53), Genkk (52), Sint-Truden (46), La Louviere Loups (42), OH Leuvan (37), Kortryk (35), Beverenn (35), Mechelin (35), Zulte Waragem (33), Hasseltt (30), Beershot (26), Jong Genkk (23).

### 2028/29

19,973 players. Gabriele Amato won the Golden Boot with 22 goals. The largest transfer was Oliver Barlow from Chelsey to Manchester Citti for €150m.

Genkk (75), Club Bruge (71), Unjon Brussels (64), Gentt (61), Zulte Waragem (54), Charlerwa (52), Cerkle Bruge (52), Sint-Truden (51), Anderleht (51), Standart Liege (48), Antwerpp (45), Mechelin (39), La Louviere Loups (38), Kortryk (34), OH Leuvan (34), Westerlow (33), Beverenn (32), Dendar (20).

### 2029/30

19,842 players. Óscar Manzano won the Golden Boot with 32 goals. The largest transfer was Javier Cifuentes from Atletiko Modrid to Barcelone for €180m.

Club Bruge (77), Anderleht (71), Unjon Brussels (62), Genkk (58), OH Leuvan (58), Standart Liege (54), Sint-Truden (50), La Louviere Loups (48), Zulte Waragem (47), Mechelin (47), Gentt (43), Beershot (42), Kortryk (41), Charlerwa (37), Antwerpp (37), Cerkle Bruge (31), Lierrse (30), Lomell (23).

### 2030/31

19,766 players. Matías Peralta won the Golden Boot with 23 goals. The largest transfer was Pablo Pineda from Barcelone to Vilareal for €270m.

Unjon Brussels (75), Genkk (65), Club Bruge (64), Anderleht (54), Gentt (52), Zulte Waragem (51), Standart Liege (50), Antwerpp (49), Sint-Truden (48), Westerlow (42), Kortryk (41), OH Leuvan (41), Beverenn (41), Charlerwa (39), La Louviere Loups (38), Beershot (32), Mechelin (31), RFC Liego (30).

### 2031/32

19,773 players. Matías Peralta won the Golden Boot with 27 goals. The largest transfer was Ousmane Sy from Barcelone to Manchester Citti for €160m.

Club Bruge (76), Unjon Brussels (69), Genkk (62), Anderleht (59), La Louviere Loups (53), Zulte Waragem (52), Standart Liege (52), OH Leuvan (49), Westerlow (47), Charlerwa (46), Beverenn (44), Cerkle Bruge (44), Gentt (44), Sint-Truden (42), Antwerpp (34), Kortryk (31), Lierrse (24), Hasseltt (6).

### 2032/33

19,694 players. Matías Peralta won the Golden Boot with 36 goals. The largest transfer was Petar Lončar from Monacco to Nottinghem Forrest for €180m.

Unjon Brussels (78), Club Bruge (72), Genkk (71), Anderleht (68), Charlerwa (56), Antwerpp (56), Sint-Truden (54), Standart Liege (52), Westerlow (45), Mechelin (44), Gentt (44), La Louviere Loups (39), Cerkle Bruge (34), Zulte Waragem (33), Beverenn (31), Beershot (30), RFC Liego (28), OH Leuvan (20).

### 2033/34

19,488 players. Louis Jacobs won the Golden Boot with 25 goals. The largest transfer was Chase Gentry from Barcelone to AS Romma for €200m.

Anderleht (68), Unjon Brussels (66), Genkk (65), Club Bruge (60), Charlerwa (60), Gentt (59), Antwerpp (52), Kortryk (50), Standart Liege (48), Sint-Truden (46), Cerkle Bruge (43), Zulte Waragem (42), Mechelin (38), Westerlow (37), Beverenn (36), La Louviere Loups (34), Lomell (32), Serang (9).

### 2034/35

19,259 players. Pieter Baeten won the Golden Boot with 30 goals. The largest transfer was Tom Eastwood from Manchester Citti to Chelsey for €180m.

Anderleht (73), Unjon Brussels (68), Kortryk (66), Genkk (65), Club Bruge (58), Sint-Truden (54), Westerlow (49), Zulte Waragem (47), Antwerpp (47), Standart Liege (42), Mechelin (42), Charlerwa (41), Beershot (37), Beverenn (35), Gentt (34), Cerkle Bruge (30), OH Leuvan (28), RFC Liego (28).

### 2035/36

19,024 players. Óscar Manzano won the Golden Boot with 31 goals. The largest transfer was Daniel Taiwo from Monacco to Manchester Citti for €200m.

Genkk (75), Unjon Brussels (72), Antwerpp (68), Anderleht (62), Club Bruge (59), Westerlow (53), Gentt (52), Sint-Truden (52), Standart Liege (48), Mechelin (44), Charlerwa (43), La Louviere Loups (38), Beverenn (38), Kortryk (36), Zulte Waragem (34), Lomell (33), Beershot (28), Virtonn (16).

