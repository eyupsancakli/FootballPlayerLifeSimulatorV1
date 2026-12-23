import { it, expect } from "vitest";
import { fixtureDay, type Report } from "@fpls/simulator";
import { matchSeason, seasonLabel, selectedReports } from "./results.ts";
import { gameDay, setLanguage } from "./language.ts";
it("keeps January and August of a football season together across languages", () => {
  const january = Date.UTC(2027, 0, 9) / 86400000;
  for (const lang of ["tr", "en"]) {
    setLanguage(lang);
    expect(gameDay(january, true)).toContain("2027");
    expect(seasonLabel(matchSeason(january))).toBe("2026/27");
    expect(matchSeason(fixtureDay(2027, 0))).toBe(2027);
  }
});
it("includes unused substitutes in fixture results and separates competitions", () => {
  const rows = [
    { day: fixtureDay(2027, 0), rating: 0 },
    { day: fixtureDay(2026, 1), rating: 0, fixture: { cup: true } },
    { day: fixtureDay(2026, 0), rating: 7 },
  ] as Report[];
  expect(selectedReports(rows, 2026, "Cup")).toEqual([rows[1]]);
  expect(selectedReports(rows, 0, "League")).toEqual([rows[0], rows[2]]);
  expect(selectedReports(rows, 2027, "Cup")).toHaveLength(0);
});
