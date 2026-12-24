// Local artifact checks only. Run after building the game, from the repository root:
// node tests/release-check.mjs apps/game/dist test  (or use closed for main, rehearsal for the offline candidate)
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
const [, , directory, mode] = process.argv;
assert(directory && ["test", "rehearsal", "closed"].includes(mode));
const live = mode === "rehearsal";
const origin = live
  ? "https://footballplayersimulator.com"
  : "https://test.footballplayersimulator.com";
const file = (path) => readFileSync(join(directory, path), "utf8");
if (mode === "closed") {
  assert.deepEqual(
    readdirSync(directory).sort(),
    ["404.html", "_headers", "index.html", "robots.txt"].sort(),
  );
  for (const page of ["index.html", "404.html"]) {
    assert.match(file(page), /Coming soon/i);
    assert.match(file(page), /noindex/);
    assert.doesNotMatch(file(page), /<script|<iframe|<form|href=|src=|\/play/i);
  }
  assert.match(file("_headers"), /X-Robots-Tag: noindex/);
  assert.match(file("robots.txt"), /Disallow: \//);
  console.log(
    "PASS closed build contains only Coming Soon, 404, headers and robots",
  );
  process.exit(0);
}
const { preflight } = await import("../apps/game/preflight.mjs");
preflight(directory, !live);
const urls = [...file("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (match) => match[1],
);
const languages = ["en", "es", "fr", "de", "ar", "it", "pt", "tr"];
assert.equal(new Set(urls).size, urls.length);
const sitemap = new Set(urls);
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
  const alternatives = [
    ...page.matchAll(
      /<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g,
    ),
  ];
  assert.equal(alternatives.length, languages.length + 1, url);
  const local = code === "en" ? pathname : pathname.slice(code.length + 1);
  for (const tag of [...languages, "x-default"]) {
    const target =
      origin + (tag === "en" || tag === "x-default" ? "" : "/" + tag) + local;
    assert(sitemap.has(target), target);
    assert(
      alternatives.some(([, lang, href]) => lang === tag && href === target),
      url + " " + tag,
    );
  }
  assert.equal((page.match(/rel="canonical"/g) || []).length, 1, url);
  if (!live || pathname !== "/")
    assert(!page.includes('name="google-site-verification"'), url);
  if (live && pathname === "/" && process.env.GOOGLE_SITE_VERIFICATION)
    assert(
      page.includes(
        'name="google-site-verification" content="' +
          process.env.GOOGLE_SITE_VERIFICATION +
          '"',
      ),
    );
  if (live)
    assert(!page.includes("https://test.footballplayersimulator.com/"), url);
}
for (const count of counts.values())
  assert(count >= 17 && count === counts.get("en"));
assert.equal(file("robots.txt").includes("Sitemap: "), live);
for (const route of ["play", "report", "admin-reports", "404"]) {
  assert(file(route + ".html").includes('name="robots" content="noindex'));
}
const headers = file("_headers");
for (const path of ["admin/index.html","admin/stats.html"]) assert.match(file(path),/noindex, nofollow/);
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
const boardAssets = assets.filter(name=>/^Board-/.test(name))
assert(boardAssets.reduce((n,name)=>n+gzipSync(readFileSync(join(directory,"assets",name))).length,0)<8500,"Player board exceeds its budget")
const adminAssets=assets.filter(name=>/^AdminHub-/.test(name))
const adminBytes=adminAssets.reduce((n,name)=>n+gzipSync(readFileSync(join(directory,"assets",name))).length,0)
assert(adminBytes<8000,"Lazy admin dashboard exceeds its budget")
assert(!file("play.html").includes("AdminHub-"),"Admin must load on demand")
const stadiumAssets = assets.filter(name => /^StadiumView-/.test(name))
const stadiumBytes = stadiumAssets.reduce((sum,name) => sum + gzipSync(readFileSync(join(directory,"assets",name))).length,0)
assert(stadiumBytes > 0 && stadiumBytes < 5000 && !file("play.html").includes("StadiumView-"), "Stadium must load separately and remain under 5 KB")
for(let i=1;i<=8;i++) for(const ext of ["webp","png"]) assert(readFileSync(join(directory,"grounds",i+"."+ext)).length)
const core = assets.filter(name=>!stadiumAssets.includes(name)&&!boardAssets.includes(name)&&!adminAssets.includes(name)).reduce(
  (n, name) =>
    n + gzipSync(readFileSync(join(directory, "assets", name))).length,
  0,
);
assert(core < 380000, "Review mobile JS and CSS bundle growth");
const entryBytes = [
  ...file("play.html").matchAll(/(?:src|href)="\.?\/assets\/([^"/]+\.js)"/g),
].reduce(
  (bytes, [, name]) =>
    bytes + gzipSync(readFileSync(join(directory, "assets", name))).length,
  0,
);
assert(
  entryBytes > 0 && entryBytes < 180000,
  "Review initial JavaScript download",
);
console.log({
  mode,
  core, stadiumBytes,
  entryBytes,
  pages: urls.length,
  compressedJsAndCssBytes: adminBytes+core+stadiumBytes+boardAssets.reduce((n,name)=>n+gzipSync(readFileSync(join(directory,"assets",name))).length,0),
});
