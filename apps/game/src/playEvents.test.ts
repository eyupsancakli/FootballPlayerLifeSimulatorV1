import { afterEach, it, expect, vi } from "vitest";
import { permitPlay, playId } from "./PlayConsent.tsx";
import { playEvent } from "./playEvents.ts";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it("requires separate gameplay consent and stops after withdrawal or expiry", () => {
  const map = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    setItem: (k: string, v: string) => map.set(k, v),
    getItem: (k: string) => map.get(k),
    removeItem: (k: string) => map.delete(k),
  });
  vi.stubGlobal("window", { dispatchEvent: vi.fn(), innerWidth: 390 });
  vi.stubGlobal("location", { hostname: "test.footballplayersimulator.com" });
  const send = vi.fn().mockResolvedValue({});
  vi.stubGlobal("fetch", send);
  vi.useFakeTimers();
  localStorage.setItem(
    "fps.analytics.v1",
    JSON.stringify({ value: "yes", until: Date.now() + 10000 }),
  );
  playEvent(true, "open");
  expect(send).not.toHaveBeenCalled();
  permitPlay(true);
  const id = playId();
  expect(id).toBeTruthy();
  playEvent(true, "open");
  expect(JSON.parse(send.mock.calls[0]![1].body)).toEqual({
    id,
    consent: true,
    kind: "open",
    guest: true,
    mobile: true,
    seconds: 0,
  });
  permitPlay(false);
  expect(playId()).toBe("");
  playEvent(false, "match");
  permitPlay(true);
  expect(playId()).not.toBe(id);
  vi.setSystemTime(Date.now() + 91 * 86400000);
  playEvent(false, "open");
  expect(send).toHaveBeenCalledTimes(1);
});
