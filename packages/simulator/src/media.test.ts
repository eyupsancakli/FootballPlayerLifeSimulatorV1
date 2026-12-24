import { it, expect } from "vitest";
import {
  step,
  prepare,
  signCareer,
  decode,
  encode,
  mediaOf,
  clubFor,
  coverMatch,
  mediaQuestions,
  seasonOver,
  type Slot,
  type Origin,
  type Command,
} from "./index.ts";
const origin: Origin = {
  position: "ST",
  foot: "Right",
  base: "",
  childhood: "Street football",
  character: "Professional",
  height: 178,
  weight: 72,
  build: "Explosive",
};
const profile = (age: number, nation: string) => ({
  first: "Ada",
  last: "",
  nation,
  age,
  traits: ["Driven"],
  look: {
    skin: 1,
    hair: 1,
    body: 1,
    hairColor: 1,
    shirt: 0,
    shorts: 1,
    boot: 1,
    color: 2,
    accessory: 2,
  },
});
const fresh = (seed = 1, age = 19) =>
  signCareer(
    "Ada",
    "x",
    seed,
    profile(age, "Ireland"),
    origin,
    prepare(seed, age, "Ireland", origin).offers[0]!.id,
  );
const go = (s: Slot, c: Command) => step(s, c, s.revision);
const next: Command = { kind: "advance", speed: "Match to match" };
const play = (s: Slot) => go(go(s, next), { kind: "simulate" });
const answer = (s: Slot, yes = true, id = s.media!.pending!.id) =>
  go(s, { kind: "media", yes, id });
it("preserves old saves and offers a single replayable decision", () => {
  const old = decode(encode(fresh()));
  expect(old.media).toBeUndefined();
  const s = play(old);
  expect(s.media!.pending?.key).toBe("tactics");
  const out = answer(s);
  expect(out).toEqual(answer(decode(encode(s))));
  expect(out.rng).toEqual(s.rng);
  expect(out.career!.bio.trust).toBe(s.career!.bio.trust - 15);
  expect(answer(s, false).career!.bio.trust).toBe(s.career!.bio.trust + 6);
  expect(answer(out, true, 1)).toBe(out);
  const nextMatch = play(s);
  expect(answer(nextMatch, false, 1)).toBe(nextMatch);
  expect(play(play(out)).media!.feed[0]?.channel).toBe("Controversy");
  expect(encode(s)).toEqual(encode(decode(encode(s))));
});
it("respects the ten-match cooldown and the archive limit", () => {
  let s = fresh(1);
  s.media = {
    ...mediaOf(s),
    feed: Array.from({ length: 60 }, () => ({
      day: s.today,
      channel: "Club news",
      text: "Earlier coverage",
    })),
  };
  const seen = new Map<string, number>();
  for (let i = 0; i < 80 && !seasonOver(s); i++) {
    s = play(s);
    const p = s.media?.pending;
    if (p && p.id !== seen.get(p.key)) {
      expect(p.id - (seen.get(p.key) ?? -11)).toBeGreaterThan(10);
      seen.set(p.key, p.id);
      if (p.key === "bench")
        expect(["Bench", "Not selected"]).toContain(
          s.reports[0]?.detail?.sheet?.status,
        );
    }
  }
  expect(seasonOver(s)).toBe(true);
  expect(mediaOf(s).feed.length).toBe(60);
  expect(seen.size).toBeGreaterThan(6);
});
it("reports real loan interest, closes speculation and keeps the first press conference", () => {
  const s = go(fresh(), {
    kind: "market",
    action: "agent",
    agent: "Hungry young agent",
  });
  const a = go(s, {
    kind: "market",
    action: "ask",
    request: "Loan",
    goal: "Game time",
  });
  const id = a.market!.offers[0]!.id;
  expect(a.media!.feed[0]?.text).toContain(clubFor(id)!.name);
  const signed = go(a, { kind: "market", action: "agree", id });
  expect(signed.media!.feed[0]?.channel).toBe("Confirmed");
  expect(play(signed).media!.pending?.key).toBe("tactics");
});
it("excludes injured players from minutes disputes and signed players from speculation", () => {
  const s = play(play(play(fresh())));
  const r = s.reports[0]!;
  r.detail!.sheet!.status = "Injured";
  r.detail!.off = r.detail!.on;
  s.career!.future = s.career!.active;
  for (let seed = 0; seed < 128; seed++) {
    const m = coverMatch({
      ...s,
      seed,
      media: { ...s.media!, recent: [] },
    }).media!;
    expect(["transfer", "bench"]).not.toContain(m.pending?.key);
  }
});
it("pays cameo income exactly once and rejects malformed saves", () => {
  const s = play(fresh());
  const m = s.media!;
  m.pending!.key = "film";
  m.recent[0]!.key = "film";
  const out = answer(s);
  expect(out.balance - s.balance).toBe(Math.round(s.weeklyWage * 5 * 0.55));
  expect(answer(decode(encode(out)), true, 1).balance).toBe(out.balance);
  expect(() => encode({ ...s, media: { ...m, fans: 101 } })).toThrow();
  for (const key of ["__proto__", "bad"]) {
    expect(Object.hasOwn(mediaQuestions, key)).toBe(false);
    expect(() =>
      encode({ ...s, media: { ...m, pending: { ...m.pending!, key } } }),
    ).toThrow();
  }
});
