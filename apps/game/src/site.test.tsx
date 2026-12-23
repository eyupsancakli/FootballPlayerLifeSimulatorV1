import { parsePublic, localized, locales, isArticle } from "./sitePaths.ts";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Site, publicPage, routes, pages } from "./Site.tsx";
import { languages, setLanguage } from "./language.ts";
import { siteText } from "./siteCopy.ts";
afterEach(() => setLanguage("en"));
describe("Public FPS27 pages", () => {
  it("exposes guide links and useful content without login or JavaScript", () => {
    const html = renderToStaticMarkup(<Site />);
    for (const page of pages) {
      expect(html).toContain('href="' + routes[page] + '"');
      expect(publicPage(routes[page].replace(/\/?$/, "/"))).toBe(page);
    }
    expect(html).toContain('href="/report"');
    expect(publicPage("/play")).toBeUndefined();
    expect(html).toContain("16–17");
    expect(html).toContain("30–35");
    expect(html).toContain('href="/play"');
  });
  for (const lang of Object.keys(languages)) {
    it("renders the guides and public support pages in " + lang, () => {
      setLanguage(lang);
      const form = renderToStaticMarkup(<Site support="report" />);
      expect(form).toContain(siteText("bug"));
      expect(form).toContain('name="description"');
      expect(form).not.toContain("checked=");
      for (const page of pages) {
        const html = renderToStaticMarkup(<Site page={page} />);
        expect(html).toContain(
          "<h1>" + siteText(page).replaceAll("&", "&amp;") + "</h1>",
        );
        if (isArticle(page)) {
          expect(html).toContain('class="guideStep"');
          expect(html).toContain(localized(routes.guides));
        } else expect(html).toContain('aria-current="page"');
        expect(html).not.toContain("undefined");
        if (["contact", "policy", "terms"].includes(page)) {
          expect(html).toContain("mailto:play@footballplayersimulator.com");
          expect(html).not.toContain("@gmail.com");
          if (page === "contact") {
            expect(html).toContain('value="rights"');
            expect(html).not.toContain('type="file"');
            expect(html).toContain('method="post"');
          } else expect(html).toContain("2026-12-23");
        }
        if (page === "faq") expect(html.match(/<summary>/g)).toHaveLength(4);
      }
    });
  }
});

it("keeps all public pages and Home links in their own language", () => {
  for (const lang of locales) {
    setLanguage(lang);
    const home = localized("/");
    expect(parsePublic(home)?.lang).toBe(lang);
    const html = renderToStaticMarkup(<Site />);
    expect(html).toContain('class="homeMark" href="' + home + '"');
    for (const page of pages) {
      const url = localized(routes[page]);
      expect(parsePublic(url)).toEqual({ lang, page });
      expect(html).toContain('href="' + url + '"');
    }
  }
  for (const privateURL of [
    "/play",
    "/report",
    "/admin-reports",
    "/de/play",
    "/api/career",
    "/tr/missing",
  ])
    expect(parsePublic(privateURL)).toBeUndefined();
});

it("renders every guide and release without requiring a session", () => {
  const index = renderToStaticMarkup(<Site page="guides" />);
  expect(index.match(/<strong>/g)?.length).toBeGreaterThanOrEqual(7);
  expect(index).toContain('type="search"');
  for (const page of pages.filter(isArticle)) {
    const article = renderToStaticMarkup(<Site page={page} />);
    expect(article.match(/class="guideStep"/g)!.length).toBeGreaterThanOrEqual(
      3,
    );
    expect(article.includes('type="range"')).toBe(
      ["skillsGuide", "awardsGuide"].includes(page),
    );
  }
  const updates = renderToStaticMarkup(<Site page="news" />);
  for (const version of ["0.24", "0.25", "0.26", "0.27", "0.28", "0.29"])
    expect(updates).toContain("FPS27 / " + version);
});
