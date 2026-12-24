import { expect, it } from "vitest";
import { keyboardHeight, viewportTop } from "./mobile.ts";
it("reserves keyboard space only during editing and ignores zoom and browser chrome", () => {
  expect(keyboardHeight(true, 844, 479.6, 1)).toBe(480);
  expect(keyboardHeight(true, 390, 185, 1)).toBe(185);
  expect(keyboardHeight(false, 844, 480, 1)).toBe(0);
  expect(keyboardHeight(true, 844, 750, 1)).toBe(0);
  expect(keyboardHeight(true, 844, 422, 2)).toBe(0);
});

it("anchors dialogs to the visible area and ignores negative overscroll", () => {
  expect(viewportTop(78.8)).toBe(79);
  expect(viewportTop(-21)).toBe(0);
  expect(viewportTop(NaN)).toBe(0);
});
