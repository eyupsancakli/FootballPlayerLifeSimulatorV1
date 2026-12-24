import {
  mkdir,
  readFile,
  writeFile,
  rename,
  rm,
  mkdtemp,
} from "node:fs/promises";
import { join } from "node:path";

// Only swap the known Vite output in this workspace. Never clean a caller-supplied path.
export async function closedBuild() {
  const page = await readFile(
    new URL("./coming-soon.html", import.meta.url),
    "utf8",
  );
  if (!page.includes("noindex") || /<script|<iframe|<form/i.test(page))
    throw Error("Invalid closed page");
  const tmp = await mkdtemp(".fps-closed-");
  const target = join(tmp, "closed");
  await mkdir(target);
  for (const name of ["index.html", "404.html"])
    await writeFile(join(target, name), page);
  await writeFile(join(target, "robots.txt"), "User-agent: *\nDisallow: /\n");
  await writeFile(
    join(target, "_headers"),
    "/*\n  Cache-Control: no-store\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'\n",
  );
  await rename("dist", join(tmp, "game"));
  await rename(target, "dist");
  await rm(tmp, { recursive: true });
}
