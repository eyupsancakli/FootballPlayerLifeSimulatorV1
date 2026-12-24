# Phase 15 · Interface and mobile experience · V 0.19

Test branch only. The simulator, saved career format and match calculations are unchanged.

## Try it

1. Continue a career or create a player and sign an offer. Open All sections and find Awards, Legacy and Medical. Use Inbox to open a pending decision. Its count reflects outstanding actions.
2. Open World → My club. Inspect the season panel and open a squad member. Select Compare with your player. Pin a player, return to View full squad and open another player. The pin lasts while World stays open.
3. In Settings choose Match to match. Press Next, then Simulate match. Press Next highlight during playback, review the result and return to the hub.
4. Open Career stats. Change season, competition and metric. Select a bar to reopen a report or expand Match history. The chart covers up to ten matching appearances. Season totals below the filters cover all competitions.
5. On a phone, check the navigation and settings in portrait. Enable High contrast and Match sounds. Select Türkçe, close with Tamam, and open İstatistikler. Reload and verify the preferences. Language, contrast and sounds are local to the browser. Audio is off by default.

## Local verification

- TypeScript checks for game and simulator. 76 simulator tests across 14 files passed.
- Save migration, isolation, conflicting saves, recovery and import passed. A shared preview showed an unreadable entry warning. The six-match career loaded successfully and a fresh isolated database round trip produced no warning. The older entry was left untouched.
- Automated UI checks covered creation through a first match in English and Turkish, comparing two squad members, opening a report from a chart, inbox, international records, Awards via All sections and retirement review.
- Checked layout width in a 360 CSS pixel browser frame. The dashboard and Turkish stats view showed no page-level horizontal overflow. Physical phones and audible playback still need manual checks.
- Turkish covers the core interface. Generated reports, narrative text, country names and some advanced labels remain in English.
