import { it, expect, vi, afterEach } from "vitest";
import { browserAuth, activeSession } from "./authProvider.ts";
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it("rejects malformed or blank account identities", () => {
  expect(activeSession({ owner: "  ", expires: 1000 }, 1)).toBe(false);
  expect(
    activeSession({ owner: 17 as unknown as string, expires: 1000 }, 1),
  ).toBe(false);
});
it("recovers after a stalled Google script and a missing provider API on narrow screens", async () => {
  vi.useFakeTimers();
  const scripts: HTMLScriptElement[] = [];
  vi.stubGlobal("document", {
    createElement: () => ({ remove: vi.fn() }),
    head: { appendChild: (el: HTMLScriptElement) => scripts.push(el) },
  });
  vi.stubGlobal("window", {});
  const mount = () =>
    browserAuth.mount(
      {
        isConnected: true,
        clientWidth: 216,
        replaceChildren: vi.fn(),
      } as unknown as HTMLElement,
      "client",
      "nonce",
      "en",
      async () => {},
    );
  const stalled = expect(mount()).rejects.toThrow();
  await vi.advanceTimersByTimeAsync(12001);
  await stalled;
  const missing = expect(mount()).rejects.toThrow();
  scripts[1]!.onload!({} as Event);
  await missing;
  const renderButton = vi.fn();
  vi.stubGlobal("window", {
    google: { accounts: { id: { initialize: vi.fn(), renderButton } } },
  });
  const ready = mount();
  scripts[2]!.onload!({} as Event);
  (await ready)();
  expect(renderButton.mock.calls[0]![1].width).toBe(216);
});
