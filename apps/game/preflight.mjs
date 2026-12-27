import {audit} from "./seo-check.mjs";
// Validate the packaged game without contacting a live host or accessing saves.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
export function preflight(output, test) {
  const read = (name) => readFileSync(join(output, name), "utf8");
  audit(read,process.env.FPS_SITE_RELEASE==="public" || (!process.env.CF_PAGES && process.env.CF_PAGES_BRANCH==="local-rehearsal" && process.env.FPS_PUBLIC_INDEXING==="enabled"));
  const { clubs } = JSON.parse(read("clubs33.json"));
  const world = JSON.parse(read("world_start.json"));
  const identities = new Map(clubs.map((c) => [c.id, c]));
  assert.equal(identities.size, 736);
  const counts = new Map();
  for (const row of world.players.split("\n")) {
    const id = Number(row.split("|")[5]);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  for (const [id, , country, division] of world.clubs) {
    const c = identities.get(id);
    assert(
      c?.name &&
        c.safe_name &&
        c.country === country &&
        c.division === division,
      "Club identity mismatch " + id,
    );
    assert.equal(counts.get(id), 25, "Incomplete starting squad " + id);
  }
  const [questions, culture] = JSON.parse(read("stories31.json"));
  assert.equal(questions.length, 2011);
  assert(culture.nations && Array.isArray(culture.moving_holidays));
  questions.forEach((q, i) => {
    assert(
      q.id === i + 1 &&
        q.text &&
        q.sender &&
        typeof q.when === "string" &&
        Array.isArray(q.variants) &&
        q.answers.length === 2 &&
        q.answers.every((a) => a.text && a.effects) &&
        [0, 1].includes(q.default),
      "Broken story " + (i + 1),
    );
  });
  assert(Object.keys(JSON.parse(read("engineText33.json"))).length);
  for (const name of ["identity33.js", "engine32.js", "world32.js"])
    assert(read(name).trim().length > 0, name);
  const assets = readdirSync(join(output, "assets"));
  assert(
    assets.some((name) => /^App-.*\.js$/.test(name)),
    "Missing game chunk",
  );
  for (const page of ["play", "report", "admin-reports"]) {
    const html = read(page + ".html");
    assert(html.includes('name="robots" content="noindex'), page);
    const files = [
      ...html.matchAll(/(?:src|href)="(?:\.\/|\/)assets\/([^"]+)"/g),
    ].map((m) => m[1]);
    assert(
      files.some((n) => n.endsWith(".js")) &&
        files.some((n) => n.endsWith(".css")),
      page,
    );
    for (const name of files)
      assert(assets.includes(name) && read("assets/" + name).length, name);
  }
  if (test) {
    assert(read("_headers").includes("/*\n  X-Robots-Tag: noindex"));
    assert(!read("robots.txt").includes("Sitemap: "));
    assert(
      read("sitemap.xml").includes("https://test.footballplayersimulator.com/"),
    );
  }
  console.log(
    "PASS club identities, starting squads, stories and runtime assets",
  );
}
