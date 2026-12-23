import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { pages, routes, Site } from "./src/Site.tsx";
import { siteText as t } from "./src/siteCopy.ts";
const out = process.env.SITE_OUTPUT || "dist";
const shell = readFileSync(out + "/index.html", "utf8");
const descriptions = {
  "/": t("intro"),
  "/privacy-policy":
    "Learn how FPS27 handles browser saves, Google sign-in, cloud backups and player reports, and how to request access or deletion.",
  "/terms-of-service":
    "Read the FPS27 test terms for personal play, account safety, simulated rewards and game updates.",
  "/contact":
    "Contact the FPS27 team for help with a career, a Google account or a privacy request.",
  "/play":
    "Start a new FPS27 career or continue on this device. Play as a guest or use Google for cloud backups.",
  "/about":
    "Learn why we built FPS27 around the footballer’s experience, from academy choices to retirement.",
  "/faq":
    "Get help with FPS27 guest saves, Google account transfers, cloud backups, switching devices and team selection.",
  "/features":
    "Explore five career paths, player training, transfers, international football and awards. Replay a sample match.",
  "/how-to-play":
    "Learn how to create a footballer, compare offers, sign your first contract and simulate a match in FPS27.",
};
for (const key of [undefined, ...pages, "play"]) {
  const route = key === "play" ? "/play" : key ? routes[key] : "/";
  const title =
    key === "play"
      ? "Play FPS27 | Football Player Simulator 27"
      : key
        ? t(key) + " | FPS27"
        : "FPS27 – Free Football Player Career Simulator";
  const body = key === "play" ? "" : renderToStaticMarkup(<Site page={key} />);
  const html = shell
    .replace(
      /<title>.*?<\/title>/,
      "<title>" +
        title +
        '</title>\n<meta name="description" content="' +
        descriptions[route] +
        '" />',
    )
    .replace(
      '<div id="root"></div>',
      () => '<div id="root">' + body + "</div>",
    );
  if (!html.includes(descriptions[route]) || (body && !html.includes("<h1")))
    throw Error(route);
  writeFileSync(out + (route === "/" ? "/index" : route) + ".html", html);
}
for (const route of ["report", "admin-reports"]) {
  const title =
    route === "report" ? "Report &amp; feedback" : "Report dashboard";
  writeFileSync(
    out + "/" + route + ".html",
    shell.replace(
      /<title>.*?<\/title>/,
      "<title>" + title + " | FPS27</title>",
    ),
  );
}
