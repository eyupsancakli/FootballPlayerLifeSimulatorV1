import { it, expect } from "vitest";
import {
  step,
  fresh,
  fixtureDay,
  encode,
  decode,
  migrate,
  demo,
  speeds,
  type Command,
  type Slot,
} from "./index.ts";
const start = fresh("Alex", "one", 123);
const go = (s: Slot, c: Command) => step(s, c, s.revision);
const next: Command = { kind: "advance", speed: "Season" };
const match: Command = { kind: "simulate" };
const day = go(start, next);

it("persists the random stream and a pending key moment", () => {
  const pending = go(day, { kind: "moment" });
  const play: Command = { kind: "play", pass: true };
  expect(go(pending, match)).toBe(pending);
  const result = go(pending, play);
  expect(go(decode(encode(pending)), play)).toEqual(result);
  expect(result.pending).toBeNull();
  expect(go(result, play)).toBe(result);
  expect(go(result, match)).toBe(result);
  expect(result.rng).not.toBe(start.rng);
});
it("rejects stale commands and duplicate training", () => {
  const train: Command = { kind: "train", recovery: false };
  const s = go(start, train);
  expect(go(s, train)).toBe(s);
  expect(step(s, next, start.revision)).toBe(s);
  expect(go(start, match)).toBe(start);
  expect(go(day, next)).toBe(day);
});
it("uses the same weekly boundaries and match outcomes at every speed", () => {
  const seasons = speeds.map((speed) => {
    let s = start;
    for (let i = 0; i < 500 && s.games < 30; i++) {
      s = go(s, { kind: "advance", speed });
      if (s.today === fixtureDay(s.year, s.games)) s = go(s, match);
    }
    expect(s.games).toBe(30);
    expect(s.weeks).toBe(Math.floor((s.today - start.today) / 7));
    return s.reports;
  });
  for (const results of seasons) expect(results).toEqual(seasons[0]);
});
it("keeps outcomes independent of save slots, but dependent on seed", () => {
  expect(go({ ...day, id: "two" }, match).reports).toEqual(
    go(day, match).reports,
  );
  expect(go(go(fresh("Alex", "one", 124), next), match).reports).not.toEqual(
    go(day, match).reports,
  );
});
it("preserves old season totals and rejects damaged or incompatible saves", () => {
  const old = JSON.parse(JSON.stringify(demo));
  for (const k of [
    "weekEnd",
    "revision",
    "seed",
    "rng",
    "history",
    "reports",
    "pending",
    "weeks",
    "engineVersion",
    "databaseVersion",
  ])
    delete old[k];
  const restored = decode(encode(migrate(old)));
  expect(restored.goals).toBe(8);
  expect(restored.games).toBe(12);
  expect(() => decode(encode(restored).replace("Eren", "Errn"))).toThrow();
  expect(() =>
    decode(encode(restored).replace('"schema":2', '"schema":3')),
  ).toThrow();
  expect(() => encode({ ...restored, energy: 101 })).toThrow();
});
it("replays 25 seasons with repeated save and resume", () => {
  let s = start,
    replay = start;
  for (let i = 0; i < 25; i++) {
    for (let j = 0; j < 30; j++) {
      s = go(go(s, next), match);
      replay = go(go(replay, next), match);
    }
    s = go(s, next);
    replay = decode(encode(go(replay, next)));
  }
  expect(s.history.length).toBe(25);
  expect(s.reports.length).toBe(750);
  expect(encode(s)).toEqual(encode(replay));
});
it("settles contract weeks once, including breaks and repeated reloads", () => {
  let s = { ...start, weeklyWage: 13000, weeklyCost: 3000 };
  for (let i = 0; i < 30; i++) {
    const before = go(s, next);
    expect(before.balance).toBe(before.weeks * 10000);
    expect(go(before, next)).toBe(before);
    s = decode(encode(go(before, match)));
  }
  const following = go(s, next);
  expect(following.balance).toBe(following.weeks * 10000);
});
