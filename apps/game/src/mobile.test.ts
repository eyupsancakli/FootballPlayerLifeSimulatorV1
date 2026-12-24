import { expect, it } from "vitest";
import { keyboardHeight } from "./mobile.ts";
it("reserves keyboard space only during editing and ignores zoom and browser chrome", () => {
  expect(keyboardHeight(true, 844, 479.6, 1)).toBe(480);
  expect(keyboardHeight(true, 390, 185, 1)).toBe(185);
  expect(keyboardHeight(false, 844, 480, 1)).toBe(0);
  expect(keyboardHeight(true, 844, 750, 1)).toBe(0);
  expect(keyboardHeight(true, 844, 422, 2)).toBe(0);
});
