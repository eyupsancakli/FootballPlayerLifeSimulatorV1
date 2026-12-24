import { it, expect, afterEach } from "vitest";
import {
  currentLanguage,
  setLanguage,
  tx,
  gameDay,
  countryName,
  storyText,
  languages,
} from "./language.ts";
import { columns, messages } from "./messages.ts";
import { turkish } from "./turkish.ts";
afterEach(() => setLanguage("en"));
it("defaults to English for empty or unknown preferences", () => {
  for (const id of ["", "xx", "constructor"]) {
    setLanguage(id);
    expect(currentLanguage()).toBe("en");
    expect(tx("Inbox")).toBe("Inbox");
  }
});
it("keeps all seven translation catalogues in sync", () => {
  expect(Object.keys(languages)).toHaveLength(8);
  expect(Object.keys(turkish).sort()).toEqual(Object.keys(messages).sort());
  for (const key of Object.keys(turkish)) {
    const row = messages[key];
    expect(row, key).toHaveLength(columns.length);
    expect(
      row?.every((value) => value.trim().length > 0),
      key,
    ).toBe(true);
  }
});
it("switches dates, regions and labels without changing names", () => {
  for (const id of Object.keys(languages)) {
    setLanguage(id);
    expect(gameDay(20700, true)).toBeTruthy();
    expect(tx("FPS27")).toBe("FPS27");
    expect(storyText("What a performance from Sami!", "Supporter")).toContain(
      "Sami",
    );
    if (id !== "en")
      expect(tx("Start new career")).not.toBe("Start new career");
  }
  setLanguage("es");
  expect(countryName("Ireland")).toBe("Irlanda");
  setLanguage("ar");
  expect(tx("Language")).toBe("اللغة");
  setLanguage("tr");
  expect(tx("Language")).toBe("Dil");
});

it("provides each world and career label in all eight languages", async () => {
  const { interfaceText } = await import("./interfaceText.ts");
  for (const [key, row] of interfaceText) {
    expect(row, key).toHaveLength(8);
    expect(
      row.every((v) => v.trim().length > 0),
      key,
    ).toBe(true);
  }
  for (const [i, id] of Object.keys(languages).entries()) {
    setLanguage(id);
    for (const key of [
      "Matches",
      "Closing balance",
      "Finished",
      "Golden Boot",
      "Retry",
    ]) {
      expect(tx(key)).toBe(interfaceText.get(key)![i]);
    }
  }
});

it("keeps eight complete translations and preserves interpolation fields in the game catalogue", async () => {
  const text = (await import("../public/engineText33.json")).default;
  const slots = (s: string) => s.match(/\{\w+\}/g)?.sort() ?? [];
  for (const [key, row] of Object.entries(text)) {
    expect(row, key).toHaveLength(Object.keys(languages).length);
    expect(row[0], key).toBe(key);
    for (const value of row) {
      expect(value.trim().length, key).toBeGreaterThan(0);
      expect(slots(value), key).toEqual(slots(key));
    }
  }
});
it("switches date formats safely across languages and season boundaries", () => {
  for (const id of [...Object.keys(languages), "en"]) {
    setLanguage(id);
    for (const full of [true, false]) {
      const label = gameDay(20819, full);
      expect(label).toBe(gameDay(20819, full));
      expect(label).not.toBe(gameDay(20820, full));
      expect(label).not.toBe(gameDay(20819, !full));
    }
  }
  expect(gameDay(NaN)).toBe("—");
});
