import { build } from "vite";
import { readFile, rm } from "node:fs/promises";
import { closedBuild } from "./closed.mjs";
// Main stays closed even if an indexing flag was configured accidentally.
if (
  process.env.CF_PAGES_BRANCH === "main" ||
  (process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH !== "test")
) {
  if (process.env.SITE_OUTPUT && process.env.SITE_OUTPUT !== "dist")
    throw Error("Closed builds require dist");
  await closedBuild();
} else {
  // Check the bytes that will actually ship, including the last player.
  const output = process.env.SITE_OUTPUT || "dist";
  const world = JSON.parse(await readFile(output + "/world_start.json", "utf8"));
  const players = world.players.split("\n");
  const clubs = new Set(world.clubs.map(([id]) => id));
  if (
    clubs.size !== 736 ||
    players.length !== 18400 ||
    players.some((row) => {
      const fields = row.split("|");
      return fields.length !== 7 || !clubs.has(Number(fields[5])) ||
        !/^[0-9a-z]{24}$/.test(fields[6]);
    })
  ) throw Error("Incomplete career database. Check the world export before deployment.");
  const temp = ".fps-static";
  try {
    await build({
      configFile: false,
      publicDir: false,
      ssr: { noExternal: ["@fpls/simulator"] },
      build: {
        ssr: "prerender.tsx",
        outDir: temp,
        rolldownOptions: { output: { entryFileNames: "render.mjs" } },
      },
    });
    await import("./" + temp + "/render.mjs");
    const { preflight } = await import("./preflight.mjs");
    preflight(output, process.env.CF_PAGES_BRANCH === "test");
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
