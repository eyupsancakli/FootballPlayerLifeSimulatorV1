import { expect, it } from "vitest";
import { objectives } from "./targets.ts";
it("scales objectives to age, position and scheduled matches", () => {
  expect(objectives("ST", 18, 19)).toEqual({ apps: 15, goals: 8, assists: 3 });
  expect(objectives("GK", 18, 35)).toEqual({ apps: 12, goals: 0, assists: 0 });
  expect(objectives("CB", 18, 26).goals).toBe(0);
  expect(objectives("LW", 10, 16).apps).toBeLessThan(
    objectives("LW", 10, 22).apps,
  );
  expect(objectives("RW", 38, 24).assists).toBeGreaterThan(
    objectives("RW", 18, 24).assists,
  );
});
