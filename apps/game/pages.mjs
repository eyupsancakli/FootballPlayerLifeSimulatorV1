import { build } from "vite";
import { rm } from "node:fs/promises";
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
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
