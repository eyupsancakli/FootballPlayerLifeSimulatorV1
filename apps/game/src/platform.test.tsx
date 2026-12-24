import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { encode, decode, demo } from "@fpls/simulator";
import { activeSession } from "./authProvider.ts";
import {
  transition,
  portableSave,
  restoreSave,
  NewerSave,
} from "./careerRuntime.ts";
import { SaveStatus } from "./SaveControls.tsx";
it("replays the same command after transferring a career without browser APIs", () => {
  const file = portableSave(demo);
  const next = (s: typeof demo) =>
    transition(s, { kind: "advance", speed: "Match to match" }, s.revision);
  expect(decode(file)).toEqual(restoreSave(encode(demo)));
  expect(next(restoreSave(file))).toEqual(next(demo));
  expect(transition(demo, { kind: "simulate" }, demo.revision + 1)).toBe(demo);
});
it("distinguishes future saves from damaged files", () => {
  const data = JSON.parse(portableSave(demo));
  for (const patch of [{ schema: 3 }, { portable: 2 }])
    expect(() => restoreSave(JSON.stringify({ ...data, ...patch }))).toThrow(
      NewerSave,
    );
  data.state.playerName = "Changed";
  expect(() => restoreSave(JSON.stringify(data))).toThrow();
  expect(() => restoreSave("{")).toThrow();
});
it("requires a current account session", () => {
  expect(activeSession({ owner: "A", expires: 2 }, 1)).toBe(true);
  for (const owner of ["guest", "", undefined])
    expect(activeSession({ owner, expires: 2 }, 1)).toBe(false);
  expect(activeSession({ owner: "A", expires: 2 }, 2)).toBe(false);
  expect(activeSession({ owner: "A", expires: Infinity }, 1)).toBe(false);
});
it("distinguishes device persistence and network availability", () => {
  const view = (saved: boolean) =>
    renderToStaticMarkup(<SaveStatus saved={saved} offline busy={false} />);
  expect(view(true)).toContain("Offline");
  expect(view(true)).toContain("Autosaved on this device");
  expect(view(false)).toContain("Unsaved");
});
