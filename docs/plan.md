# Tech recommendation and plan

Status: draft, 23 December 2026.

## Recommendation

Build one single-player TypeScript game with React. It runs in the browser on computers, tablets and phones, and Capacitor packages the same code as iOS and Android apps. The match simulator and the saved career live on the player's device, so the first version needs no server and has no running cost beyond web hosting.

This assumes three things about the game:

- You live the career of one footballer (soccer): training, transfers, contracts and decisions.
- Matches play out by themselves, based on skills and choices, and are shown as a short match story.
- The game is single player. Every other footballer and club is run by the computer, and time moves at your pace.

## Tech structure

```mermaid
flowchart TD
  B[Browser on computer, tablet or phone] --> C[Game client: React and TypeScript]
  M[iOS and Android app: Capacitor] --> C
  C <-->|choices in, match story out| S[Match simulator, on the device]
  C <-->|save and load| D[Saved career, on the device]
  S -->|results| D
```

Because everything runs on the device, a career can also be played without an internet connection in the mobile apps.

| Part | Choice | Why |
| --- | --- | --- |
| Language | TypeScript | One language for the screens and the simulator |
| Screens | React with Vite | The game is mostly screens, lists and choices, which suit a web app toolkit better than a game engine |
| Screen sizes | One layout that adapts | The same screens work on phone, tablet and computer, by touch or mouse |
| Mobile apps | [Capacitor](https://capacitorjs.com/docs/v8/guides/games) | Wraps the same web app for iOS and Android |
| Match simulator | A separate TypeScript package | Can be tested without the screens, and moved to a server later if needed |
| Saved career | On the device | Free and simple. A cloud copy could be added with [Supabase](https://supabase.com/pricing.md), which is free up to 50,000 monthly users |
| Code | One GitHub repository | The game and simulator change together |

Layout:

```
apps/game           React app, later also the iOS and Android projects
packages/simulator  match and career rules, with tests
docs                this plan and later design notes
```

An animated 2D match view can be added later with a game engine such as [Phaser](https://unpkg.com/phaser@4.2.1/README.md), without changing the simulator.

## Plan

1. **Set up the project.** Add the layout, this plan and a starter app that opens in a browser. Done when it opens from a link on a computer, a tablet and a phone.
2. **Design the gameplay and the look.** Decide the player's skills, the weekly routine, the big career choices, how matches are shown and the art style. Done when there is a one-page design and agreed sample screens.
3. **Build one playable season.** Create a player, train, make choices, watch simulated matches and finish a season, in the browser. Done when you want to play a second season.
4. **Finish the career and release.** Add full careers through to retirement, final art and sound, then the iOS and Android apps. Done when the game is live on the web and submitted to both stores.

The single season comes before full careers because the game depends on one season being fun to follow.

## Open decisions

- [ ] Should a career follow you between devices? The plan assumes not at first: a career started on a computer stays there. Moving it to a phone would need sign-in and a cloud copy, which can be added in step 4.

## Limits that affect the design

- Apple rejects apps that are only a [repackaged website](https://developer.apple.com/support/downloads/terms/app-review-guidelines/App-Review-Guidelines-English-UK.pdf), so the app needs an app-like feel, such as match-day notifications.
- Apple requires in-app purchase for unlocking features or game currency inside the iOS app.
- Real club names, badges and player names generally need licences, so the plan uses invented ones.
