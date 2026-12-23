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
      expect(publicPage(routes[page] + "/")).toBe(page);
    }
    expect(html).toContain('href="/report"');
    expect(publicPage("/play")).toBeUndefined();
    expect(html).toContain("16–17");
    expect(html).toContain("30–35");
    expect(html).toContain('href="/play"');
  });
  for (const lang of Object.keys(languages)) {
    it("renders the four guides in " + lang, () => {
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
        expect(html).toContain('aria-current="page"');
        expect(html).not.toContain("undefined");
        if (page === "faq") expect(html.match(/<summary>/g)).toHaveLength(4);
      }
    });
  }
});
