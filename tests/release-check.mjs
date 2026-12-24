// Local artifact checks only. Run after building the game, from the repository root:
// node tests/release-check.mjs apps/game/dist test  (or use rehearsal for a main-style build)
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
const [, , directory, mode] = process.argv;
assert(directory && ["test", "rehearsal"].includes(mode));
const live = mode === "rehearsal";
const origin = live
  ? "https://footballplayersimulator.com"
  : "https://test.footballplayersimulator.com";
const file = (path) => readFileSync(join(directory, path), "utf8");
const urls = [...file("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (match) => match[1],
);
const languages = ["en", "es", "fr", "de", "ar", "it", "pt", "tr"];
assert.equal(new Set(urls).size, urls.length);
const counts = new Map(languages.map((code) => [code, 0]));
for (const url of urls) {
  const { pathname, origin: host } = new URL(url);
  assert.equal(host, origin);
  assert(!/^\/(play|report|admin-reports|api)(\/|$)/.test(pathname));
  const page = file(
    pathname + (pathname.endsWith("/") ? "index" : "") + ".html",
  );
  const lang = pathname.split("/")[1];
  const code = counts.has(lang) ? lang : "en";
  counts.set(code, counts.get(code) + 1);
  assert(
    page.includes(
      '<html lang="' +
        code +
        '" dir="' +
        (code === "ar" ? "rtl" : "ltr") +
        '">',
    ),
    url,
  );
  assert(page.includes('<link rel="canonical" href="' + url + '"'), url);
  assert.equal(page.includes('name="robots" content="noindex'), !live, url);
  for (const tag of [...languages, "x-default"])
    assert(page.includes('hreflang="' + tag + '"'), url);
}
for (const count of counts.values())
  assert(count >= 17 && count === counts.get("en"));
assert.equal(file("robots.txt").includes("Sitemap: "), live);
for (const route of ["play", "report", "admin-reports", "404"]) {
  assert(file(route + ".html").includes('name="robots" content="noindex'));
}
const headers = file("_headers");
if (!live) assert(headers.includes("/*\n  X-Robots-Tag: noindex"));
else
  for (const route of ["play", "report", "admin-reports"])
    assert(headers.includes("/" + route + "\n  X-Robots-Tag: noindex"));
for (const name of [
  "firstxi/eren.webp",
  "firstxi/tunnel.webp",
  "fps27.svg",
  "fps27-share.jpg",
])
  assert(readFileSync(join(directory, name)).length);
const assets = readdirSync(join(directory, "assets")).filter((n) =>
  /\.(js|css)$/.test(n),
);
assert(
  assets.some((n) => /^App-.*\.js$/.test(n)),
  "Game must remain lazy loaded",
);
const total = assets.reduce(
  (n, name) =>
    n + gzipSync(readFileSync(join(directory, "assets", name))).length,
  0,
);
assert(total < 380000, "Review mobile JS and CSS bundle growth");
console.log({ mode, pages: urls.length, compressedJsAndCssBytes: total });
