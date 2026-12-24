import { decode } from "../packages/simulator/src/codec.ts";

// Match the browser's uncompressed limit, even when gzip size metadata is absent.
// Use the actual game decoder so a rejected upload never rotates the last good copy.
export async function validateBackup(data) {
  const magic = new Uint8Array(data);
  if (
    magic.length < 20 ||
    magic[0] !== 31 ||
    magic[1] !== 139 ||
    magic[2] !== 8
  )
    return 400;
  const reader = new Response(data).body
    .pipeThrough(new DecompressionStream("gzip"))
    .getReader();
  try {
    let size = 0;
    const text = new TextDecoder("utf-8", { fatal: true });
    const chunks = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8000000) return 413;
      chunks.push(text.decode(value, { stream: true }));
    }
    chunks.push(text.decode());
    decode(chunks.join(""));
    return 0;
  } catch {
    return 422;
  } finally {
    await reader.cancel().catch(() => {});
  }
}
