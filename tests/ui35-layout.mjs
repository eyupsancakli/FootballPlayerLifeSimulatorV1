// Run on a folder of rendered HTML snapshots with qa.css and optional local assets.
// Supply Playwright and its Chromium binary in the test environment.
import { chromium } from "playwright";
import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = resolve(process.argv[2] || "screens");
const files = (await readdir(root)).filter((f) => f.endsWith(".html"));
assert(files.length, "No snapshots");
const browser = await chromium.launch();
try {
  for (const [width, height] of [
    [1920, 855],
    [1280, 720],
    [390, 844],
    [320, 568],
    [768, 1024],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    for (const theme of ["dark", "light"])
      for (const file of files) {
        await page.goto(pathToFileURL(resolve(root, file)).href);
        await page.evaluate((t) => {
          document.documentElement.dataset.theme = t;
        }, theme);
        const failures = await page.evaluate(async () => {
          for (const d of document.querySelectorAll("dialog[open]")) {
            d.close();
            d.showModal();
          }
          await document.fonts.ready;
          const errors = [];
          if (!document.styleSheets.length) errors.push("CSS missing");
          if (document.documentElement.scrollWidth > innerWidth + 1)
            errors.push("horizontal overflow");
          const controls = document.querySelectorAll(
            "button,input:not([type=checkbox]),select,textarea",
          );
          for (const e of controls) {
            const b = e.getBoundingClientRect();
            if (!e.offsetWidth) continue;
            if (b.right > innerWidth + 1 || b.left < -1)
              errors.push("outside " + e.className);
            if (
              innerWidth === 390 &&
              (e.offsetWidth < 44 || e.offsetHeight < 44)
            )
              errors.push("small " + e.className);
          }
          const bar = document.querySelector(".watch31 .tabs31");
          if (bar && bar.getBoundingClientRect().bottom > innerHeight)
            errors.push("match controls below fold");
          return errors;
        });
        assert.deepEqual(
          failures,
          [],
          theme + " " + file + " at " + width + " " + failures.join(", "),
        );
      }
    await page.close();
  }
} finally {
  await browser.close();
}
