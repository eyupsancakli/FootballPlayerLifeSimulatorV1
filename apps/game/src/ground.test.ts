import { groundWords, validColour } from "./groundLabels.ts";
import { expect, it, vi } from "vitest";
import { level, expansion, groundMail } from "./ground.ts";
it("assigns both sides of each seating threshold", () => {
  expect(
    [
      4999, 5000, 9999, 10000, 19999, 20000, 24999, 25000, 34999, 35000, 44999,
      45000, 55999, 56000,
    ].map(level),
  ).toEqual([1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8]);
  expect([24900, 45700, 51400].map(level)).toEqual([4, 7, 7]);
});
it("announces new tiers only and reads historical capacity", () => {
  expect(expansion(18000, 21200)).toBe(true);
  expect(expansion(27000, 31900)).toBe(false);
  expect(expansion(48000, 56600)).toBe(true);
  expect(
    groundMail("Stadium", "Silver Bridge Arena · 45700 seats · #9"),
  ).toEqual({ id: 9, cap: 45700, name: "Silver Bridge Arena" });
  expect(groundMail("Football world", "Old message")).toBeUndefined();
});
it("provides localised stadium text and neutral fallback", () => {
  for (const lang of ["en", "es", "fr", "de", "ar", "it", "pt", "tr"] as const)
    expect(groundWords(lang).filter(Boolean)).toHaveLength(24);
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  expect(validColour("#abc")).toBe("#888888");
  expect(warn).toHaveBeenCalledOnce();
  warn.mockRestore();
});
