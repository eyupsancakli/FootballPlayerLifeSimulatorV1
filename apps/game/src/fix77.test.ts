import { expect, it } from "vitest";
import { broken48, lookup48 } from "./packs48.ts";
import { why77 } from "./why77.ts";
import { coveredObjectives, objectives } from "./targets.ts";
import { headline, headlineKeys } from "./newsCopy.ts";
import { buildNumber } from "./release.ts";

it("hides broken translations and keeps the hand-written ones", () => {
  expect(broken48("Boya onu onu onu")).toBe(true);
  expect(broken48("Hızlı hızlı koş, sonra dur")).toBe(false);
  expect(lookup48("de", "Hold one cat")).toBe("Halte eine Katze");
  expect(lookup48("de", "Paint it")).toBeUndefined();
});
it("explains a match with the player's own numbers", () => {
  const vague = "You created chances but the finish was missing.";
  const d = (on: number, off: number, attempts: number, chances: number, reason = vague) => ({ on, off, attempts, chances, reason });
  expect(why77(d(84, 90, 0, 1))).toContain("only 6 minutes");
  expect(why77(d(0, 90, 0, 4))).toContain("4 chances for your team-mates");
  expect(why77(d(0, 90, 1, 0, "You found space but missed your chances."))).toContain("one shot");
  expect(why77(d(0, 90, 3, 1), 1)).toBeUndefined();
  expect(why77(d(0, 90, 3, 1, "A knock cut your match short."))).toBeUndefined();
  expect(why77(d(90, 90, 0, 0, "Unused substitute. The manager kept you on the bench."))).toBeUndefined();
});
it("moves the target only for matches in the other position", () => {
  const own = objectives("ST", 38, 22);
  expect(coveredObjectives("ST", 38, 22, "AM", 0)).toEqual(own);
  const five = coveredObjectives("ST", 38, 22, "AM", 5);
  expect(five.goals).toBeLessThan(own.goals);
  expect(five.apps).toBe(own.apps);
  expect(coveredObjectives("ST", 38, 22, "AM", 38)).toEqual({ ...objectives("AM", 38, 22), apps: own.apps });
});
it("gives every release its own headline", () => {
  const all = headlineKeys.map(headline);
  expect(new Set(all).size).toBe(all.length);
  expect(headlineKeys[0]).toBe(buildNumber);
});
