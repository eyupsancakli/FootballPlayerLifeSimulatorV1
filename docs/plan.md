# Tech recommendation and plan

Status: draft, 23 December 2026.

## Recommendation

Build one TypeScript app with React, run it in the browser, and package the same code as iOS and Android apps with Capacitor. Supabase handles sign-in, saves careers and runs the match simulator, so there is no separate game server to pay for or maintain.

This assumes three things about the game:

- You live the career of one footballer (soccer): training, transfers, contracts and decisions.
- Matches play out by themselves, based on skills and choices, and are shown as a short match story.
- Online means your career is saved to your account and you share leagues with other people.

## Tech structure

```mermaid
flowchart TD
  B[Browser] --> C[Game client: React and TypeScript]
  M[iOS and Android app: Capacitor] --> C
  C <-->|choices in, match story out| S[Match simulator on Supabase]
  C <-->|sign-in and profile| D[Accounts and careers: Supabase]
  S -->|results| D
```

Matches are simulated on the server, so a player cannot cheat by changing results on their own device.

| Part | Choice | Why |
| --- | --- | --- |
| Language | TypeScript | One language for the app, the simulator and the shared rules |
| Screens | React with Vite | The game is mostly screens, lists and choices, which suit a web app toolkit better than a game engine |
| Mobile app | [Capacitor](https://capacitorjs.com/docs/v8/guides/games) | Wraps the same web app for iOS and Android |
| Match simulator | TypeScript on Supabase Edge Functions | Can run [on a schedule](https://supabase.com/docs/guides/functions/schedule-functions.md). Each run gets [2 seconds of processor time](https://supabase.com/docs/guides/functions/limits.md), so matches are simulated in small batches |
| Accounts and data | [Supabase](https://supabase.com/pricing.md) | Free up to 500 MB, 50,000 monthly users and 500,000 function calls, then from $25 a month. Free projects pause after a week without use |
| Code | One GitHub repository | The app, simulator and shared rules change together |

Planned layout:

```
apps/game           React app, plus the iOS and Android projects
packages/simulator  match and career rules, with tests
supabase            database, sign-in rules, scheduled matches
docs                this plan and later design notes
```

An animated 2D match view can be added later with a game engine such as [Phaser](https://unpkg.com/phaser@4.2.1/README.md), without changing the simulator.

## Plan

1. **Agree the structure and set up GitHub.** Confirm the choices above, then add the layout, this plan and an empty app that opens in a browser. Done when it opens from a link.
2. **Design the gameplay and the look.** Decide the player's skills, the weekly routine, the big career choices, how matches are shown and the art style. Done when there is a one-page design and agreed sample screens.
3. **Build one playable season.** Create a player, train, make choices, watch simulated matches and finish a season, in the browser. Done when you want to play a second season.
4. **Go online and release.** Add accounts, shared leagues, final art and sound, then the iOS and Android apps. Done when the game is live on the web and submitted to both stores.

The single season comes before the online part because the game depends on careers and matches being fun to follow.

## Open decisions

- [ ] What does online mean? The plan assumes shared leagues with other people. The lighter option is a solo career with online saves and rankings.
- [ ] When are matches played? The plan assumes a fixed schedule for shared leagues, such as one match day each evening. A solo career could move at your own pace.

## Limits that affect the design

- Apple rejects apps that are only a [repackaged website](https://developer.apple.com/support/downloads/terms/app-review-guidelines/App-Review-Guidelines-English-UK.pdf), so the app needs an app-like feel, such as match-day notifications.
- Apple requires in-app purchase for unlocking features or game currency inside the iOS app.
- Real club names, badges and player names generally need licences, so the plan uses invented ones.
