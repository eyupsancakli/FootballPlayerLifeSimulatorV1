import { it, expect } from "vitest";
import {
  canonical,
  pathsByNation,
  identityFor,
  demo,
  mediaOf,
} from "@fpls/simulator";
import { countries } from "./countries.ts";
import { unread, markMail } from "./mail.ts";
it("assigns names for supported nationalities without changing the displayed country", () => {
  const available = countries.filter(
    (c) => pathsByNation[canonical(c)] && identityFor(c, () => 0),
  );
  expect(available.length).toBeGreaterThan(10);
  for (const country of available) {
    const person = identityFor(country, () => 0.99999)!;
    expect(person.nation).toBe(country);
    expect(person.first.length).toBeGreaterThan(0);
    expect(person.last.length).toBeGreaterThan(0);
  }
  expect(identityFor("Türkiye", () => 0)?.first).toBe(
    identityFor("Turkey", () => 0)?.first,
  );
});
it("tracks the coach and each message independently without consuming simulation RNG", () => {
  const item = {
    channel: "Supporter",
    text: "Congratulations",
    day: demo.today,
  };
  const s = {
    ...demo,
    read: false,
    media: { ...mediaOf(demo), feed: [item, item] },
  };
  const next = markMail(s, 0, true);
  expect(unread(s)).toBe(3);
  expect(unread(next)).toBe(2);
  expect(next.read).toBe(false);
  expect(next.rng).toEqual(s.rng);
  const all = markMail(next, "all", true);
  expect(unread(all)).toBe(0);
  expect(unread(markMail(all, 1, false))).toBe(1);
});
