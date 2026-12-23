import { afterEach, expect, it, vi } from "vitest";
import { demo } from "@fpls/simulator";
import { backupGuest } from "./Account.tsx";
afterEach(() => {
  vi.unstubAllGlobals();
});
it("never replaces a full cloud slot during guest transfer", async () => {
  const fetch = vi.fn(async () =>
    Response.json({
      owner: "A",
      slots: [{ slot: 1 }, { slot: 2 }, { slot: 3 }],
    }),
  );
  vi.stubGlobal("fetch", fetch);
  expect(await backupGuest(demo, "A")).toBe(false);
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("stops a guest backup if the account changed", async () => {
  const fetch = vi.fn(async () => Response.json({ owner: "B", slots: [] }));
  vi.stubGlobal("fetch", fetch);
  await expect(backupGuest(demo, "A")).rejects.toThrow();
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("uses create-only uploads and checks the downloaded snapshot", async () => {
  let bytes: BodyInit | undefined;
  const ops: string[] = [];
  vi.stubGlobal("fetch", async (path: string, options: RequestInit) => {
    const q = new URL(path, "https://test.footballplayersimulator.com")
      .searchParams;
    const op = q.get("op")!;
    ops.push(op);
    if (op === "list")
      return Response.json({ owner: "A", slots: [{ slot: 1 }, { slot: 3 }] });
    expect(q.get("slot")).toBe("2");
    if (op === "save") {
      expect(q.get("rev")).toBe("0");
      bytes = options.body!;
      return Response.json({ rev: 1 });
    }
    expect(q.get("rev")).toBe("1");
    return new Response(bytes);
  });
  expect(await backupGuest(demo, "A")).toBe(true);
  expect(ops).toEqual(["list", "save", "load"]);
});
