import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
const out = process.argv[2] || "apps/game/dist";
const file = (name) => readFileSync(out + "/" + name, "utf8");
const manifest = JSON.parse(file("fps.webmanifest"));
for (const key of ["scope", "start_url", "id"])
  assert.equal(manifest[key], "/play");
assert.equal(manifest.display, "standalone");
assert.match(
  file("play.html"),
  /rel="manifest" href="\/fps.webmanifest" crossorigin="use-credentials"/,
);
assert.match(file("play.html"), /apple-touch-icon.*fps-180.png/);
for (const page of ["admin-reports", "report", "index"])
  assert(!file(page + ".html").includes("fps.webmanifest"));
for (const size of [180, 192, 512]) {
  const png = readFileSync(out + "/fps-" + size + ".png");
  assert.equal(png.toString("hex", 0, 8), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), size);
  assert.equal(png.readUInt32BE(20), size);
  if (size !== 180)
    assert(
      manifest.icons.some(
        (i) =>
          i.src === "/fps-" + size + ".png" && i.sizes === size + "x" + size,
      ),
    );
}
const origin = "https://test.footballplayersimulator.com";
let handle,
  offline = false;
const gated = new Response("login", { status: 401 });
runInNewContext(file("fps-worker.js"), {
  URL,
  Response,
  self: {
    location: { origin },
    addEventListener(type, fn) {
      assert.equal(type, "fetch");
      handle = fn;
    },
  },
  fetch: async () => {
    if (offline) throw TypeError();
    return gated;
  },
});
function send(url, method = "GET", mode = "navigate") {
  let result;
  handle({
    request: { url: new URL(url, origin).href, method, mode },
    respondWith(r) {
      result = r;
    },
  });
  return result;
}
assert.equal(await send("/play"), gated);
offline = true;
for (const path of [
  "/",
  "/admin-reports",
  "/report",
  "/api/career?op=load",
  "https://example.org/play",
  "/players",
])
  assert.equal(send(path), undefined);
assert.equal(send("/play", "POST"), undefined);
assert.equal(send("/play", "GET", "cors"), undefined);
const response = await send("/play");
assert.equal(response.status, 503);
assert.equal(response.headers.get("cache-control"), "no-store");
assert.match(await response.text(), /href="\/play"/);
console.log(
  "PASS launch metadata, icons, restricted scope, auth response passthrough, offline retry",
);
