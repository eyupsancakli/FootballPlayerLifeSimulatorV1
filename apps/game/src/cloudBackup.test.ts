import { it, expect, vi, afterEach } from "vitest";
import { fresh, encode } from "@fpls/simulator";
import { upload, readBackup, checkReplacement } from "./cloudBackup.ts";
import { NewerSave } from "./careerRuntime.ts";
const s = fresh("Ana", "a", 33);
const packed = (data = encode(s)) =>
  new Response(
    new Blob([data]).stream().pipeThrough(new CompressionStream("gzip")),
  );
afterEach(() => vi.unstubAllGlobals());
it("verifies the next revision after a lost response without submitting twice", async () => {
  let bytes: Blob;
  const fetch = vi
    .fn()
    .mockImplementationOnce((_, options) => {
      bytes = options.body;
      throw new TypeError("disconnected");
    })
    .mockImplementationOnce(() => new Response(bytes));
  vi.stubGlobal("fetch", fetch);
  expect((await upload(s, "owner", 2, 4, "test", () => {})).rev).toBe(5);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch.mock.calls[1]![0]).toContain("op=load&slot=2&rev=5");
});
it("never marks mismatched stored bytes verified", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ rev: 2 }))
      .mockResolvedValueOnce(packed("another save")),
  );
  await expect(upload(s, "owner", 1, 1, "test", () => {})).rejects.toBe(409);
});
it("offers the previous revision when current data is damaged", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(packed("bad"))
    .mockResolvedValueOnce(packed());
  vi.stubGlobal("fetch", fetch);
  const result = await readBackup("owner", 1, 3, false, true);
  expect(result.fallback).toBe(true);
  expect(result.copy.id).toBe(s.id);
  expect(fetch.mock.calls[1]![0]).toContain("op=previous&slot=1&rev=3");
});
it("never rolls back a future schema", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      packed(JSON.stringify({ format: "firstxi", schema: 99 })),
    );
  vi.stubGlobal("fetch", fetch);
  await expect(readBackup("owner", 1, 3, false, true)).rejects.toBeInstanceOf(
    NewerSave,
  );
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("does not fetch an old revision after a conflict", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(new Response("", { status: 409 }));
  vi.stubGlobal("fetch", fetch);
  await expect(readBackup("owner", 1, 3, false, true)).rejects.toBe(409);
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("checks only the current revision before replacing a used slot", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(packed())
    .mockResolvedValueOnce(packed("corrupt"));
  vi.stubGlobal("fetch", fetch);
  await checkReplacement("owner", 1, 0);
  expect(fetch).not.toHaveBeenCalled();
  await checkReplacement("owner", 1, 1);
  await expect(checkReplacement("owner", 1, 2)).rejects.toBe(422);
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch.mock.calls.every(([url]) => url.includes("op=load"))).toBe(true);
});
it("blocks replacement of saves from newer builds", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      packed(JSON.stringify({ format: "firstxi", schema: 99 })),
    );
  vi.stubGlobal("fetch", fetch);
  await expect(checkReplacement("owner", 1, 3)).rejects.toBeInstanceOf(
    NewerSave,
  );
  expect(fetch).toHaveBeenCalledTimes(1);
});
