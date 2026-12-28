import { afterEach, expect, it, vi } from "vitest";
import { request, temporaryFailure } from "./request.ts";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it.each(["load", "previous", "list"])(
  "retries %s once without changing the owner or revision",
  async (op) => {
    vi.useFakeTimers();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(new Response("ok"));
    vi.stubGlobal("fetch", fetch);
    const result = request(op, "account", 2, 4);
    await vi.runAllTimersAsync();
    expect(await (await result).text()).toBe("ok");
    expect(fetch).toHaveBeenCalledTimes(2);
    for (const [url, init] of fetch.mock.calls) {
      expect(url).toBe("/api/career?op=" + op + "&slot=2&rev=4");
      expect(init.headers["X-Player"]).toBe("account");
    }
  },
);
it.each(["save", "google", "logout", "import", "session"])(
  "never replays %s after a lost response",
  async (op) => {
    const fetch = vi.fn().mockRejectedValue(new TypeError("disconnected"));
    vi.stubGlobal("fetch", fetch);
    await expect(request(op)).rejects.toThrow("disconnected");
    expect(fetch).toHaveBeenCalledTimes(1);
  },
);
it.each([401, 403, 409, 413, 422, 429])(
  "respects HTTP %i without retry",
  async (status) => {
    const fetch = vi.fn().mockResolvedValue(new Response("", { status }));
    vi.stubGlobal("fetch", fetch);
    await expect(request("load")).rejects.toBe(status);
    expect(temporaryFailure(status)).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
  },
);
it("bounds retries on a persistent outage", async () => {
  vi.useFakeTimers();
  const fetch = vi.fn().mockRejectedValue(new TypeError("unavailable"));
  vi.stubGlobal("fetch", fetch);
  const result = expect(request("list")).rejects.toThrow("unavailable");
  await vi.runAllTimersAsync();
  await result;
  expect(fetch).toHaveBeenCalledTimes(2);
});
it("honours a maintenance pause without a second request", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue(
      new Response("", { status: 503, headers: { "Retry-After": "120" } }),
    );
  vi.stubGlobal("fetch", fetch);
  await expect(request("list")).rejects.toThrow("Cloud temporarily paused");
  expect(fetch).toHaveBeenCalledTimes(1);
});
it.each([200, 405])(
  "retries a rejected session once with second status %i",
  async (status) => {
    vi.useFakeTimers();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 405 }))
      .mockResolvedValue(new Response("", { status }));
    vi.stubGlobal("fetch", fetch);
    const result =
      status === 200
        ? expect(request("session")).resolves.toHaveProperty("ok", true)
        : expect(request("session")).rejects.toBe(405);
    await vi.runAllTimersAsync();
    await result;
    expect(fetch).toHaveBeenCalledTimes(2);
  },
);
it.each(["google", "save", "logout", "import"])(
  "never retries a rejected %s operation",
  async (op) => {
    const fetch = vi.fn().mockResolvedValue(new Response("", { status: 405 }));
    vi.stubGlobal("fetch", fetch);
    await expect(request(op)).rejects.toBe(405);
    expect(fetch).toHaveBeenCalledTimes(1);
  },
);
