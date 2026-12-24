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
          const card = document.querySelector("#hero3");
          if (card) {
            const css = (e) => getComputedStyle(e);
            const rgb = (c) => c.match(/[\d.]+/g).map(Number);
            const lum = (c) =>
              rgb(c)
                .slice(0, 3)
                .reduce((sum, n, i) => {
                  const v = n / 255;
                  return (
                    sum +
                    [0.2126, 0.7152, 0.0722][i] *
                      (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
                  );
                }, 0);
            const surface = lum(css(card).backgroundColor);
            if (
              surface > 0.5 !==
              (document.documentElement.dataset.theme === "light")
            )
              errors.push("unexpected player card background");
            for (const e of document.querySelectorAll(
              "#hero3 .metrics b,#hero3 .metrics small,#hero3 .identity41 button,#hero3 .identity41 div,#hero3 .passport35 small,#hero3 .passport35 b,#hero3 .passport35 b span,.vBar nav button,.vBar .go31 b,.vFixture h3",
            )) {
              if (!e.offsetWidth) continue;
              let parent = e;
              while (
                parent.parentElement &&
                rgb(css(parent).backgroundColor)[3] === 0
              )
                parent = parent.parentElement;
              const a = lum(css(parent).backgroundColor),
                b = lum(css(e).color);
              if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) < 4.5)
                errors.push("low contrast " + e.textContent);
            }
          }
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
