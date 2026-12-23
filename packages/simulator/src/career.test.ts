import { expect, test } from "vitest";
import { createCareer, parseCareer } from "./index.ts";

test("a saved career loads unchanged", () => {
  const career = createCareer("  Sam Field ");
  expect(career.playerName).toBe("Sam Field");
  expect(parseCareer(JSON.stringify(career))).toEqual(career);
});

test("a player needs a name", () => {
  expect(() => createCareer("   ")).toThrow();
});

test.each([null, "", "not json", "null", "{}", '{"version":2,"playerName":"A"}', '{"version":1,"playerName":" "}'])(
  "an unreadable save is ignored: %s",
  (save) => expect(parseCareer(save)).toBeNull(),
);
