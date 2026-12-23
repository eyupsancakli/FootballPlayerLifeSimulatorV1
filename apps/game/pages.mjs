import { build } from "vite";
import { rm } from "node:fs/promises";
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
