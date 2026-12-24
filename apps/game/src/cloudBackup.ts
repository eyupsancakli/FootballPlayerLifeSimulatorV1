import { encode, type Slot } from "@fpls/simulator";
import { maxBackupBytes, NewerSave, restoreSave } from "./careerRuntime.ts";
import { request, temporaryFailure } from "./request.ts";

async function unpack(r: Response) {
  if (!r.body) throw 422;
  const reader = r.body
    .pipeThrough(new DecompressionStream("gzip"))
    .getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const parts: string[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBackupBytes) throw 422;
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
    return restoreSave(parts.join(""));
  } catch (error) {
    if (
      error instanceof NewerSave ||
      (error instanceof Error &&
        ["TimeoutError", "AbortError"].includes(error.name))
    )
      throw error;
    throw 422;
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export async function readBackup(
  owner: string,
  slot: number,
  rev: number,
  previous: boolean,
  hasPrior: boolean,
) {
  const read = async (old: boolean) =>
    unpack(await request(old ? "previous" : "load", owner, slot, rev));
  try {
    return { copy: await read(previous), fallback: false };
  } catch (error) {
    if (error !== 422 || previous || !hasPrior) throw error;
    // Never replace a local career or roll back a newer schema on failure.
    return { copy: await read(true), fallback: true };
  }
}

// Only manual replacements need preflight. Automatic backups already
// begin with a verified revision and use conditional writes thereafter.
export async function checkReplacement(
  owner: string,
  slot: number,
  rev: number,
) {
  if (rev > 0) await readBackup(owner, slot, rev, false, false);
}

export async function upload(
  s: Slot,
  owner: string,
  slot: number,
  rev: number,
  label: string,
  onUpload: () => void,
) {
  const raw = new Blob([encode(s)]);
  if (raw.size > maxBackupBytes) throw 413;
  const data = await new Response(
    raw.stream().pipeThrough(new CompressionStream("gzip")),
  ).blob();
  if (data.size > 950000) throw 413;
  let stamp: number | undefined;
  try {
    const result = await (
      await request("save", owner, slot, rev, data, label)
    ).json();
    if (result.rev !== rev + 1) throw 409;
    stamp = result.stamp;
  } catch (error) {
    // A dropped acknowledgement can hide a committed write. Only read it back.
    if (!temporaryFailure(error) && !(error instanceof SyntaxError))
      throw error;
  }
  onUpload();
  const returned = await request("load", owner, slot, rev + 1);
  // The server validated the envelope. Compare the stored gzip bytes directly
  // instead of decompressing and parsing a second multi-season world.
  const expected = new Uint8Array(await data.arrayBuffer());
  const actual = new Uint8Array(await returned.arrayBuffer());
  if (
    expected.length !== actual.length ||
    expected.some((x, i) => actual[i] !== x)
  )
    throw 409;
  return { rev: rev + 1, stamp };
}
