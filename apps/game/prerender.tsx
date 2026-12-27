import { installAssets } from "./install.mjs";
import { guides } from "./src/Guides.tsx";
import { isArticle } from "./src/sitePaths.ts";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { Site } from "./src/Site.tsx";
import {
  pages,
  routes,
  locales,
  localized,
  pageTitle,
  type Guide,
} from "./src/sitePaths.ts";
import { setLanguage, localeTag } from "./src/language.ts";
import { siteText as t } from "./src/siteCopy.ts";
const out = process.env.SITE_OUTPUT || "dist";
const live =
  process.env.FPS_SITE_RELEASE === "public" ||
  !process.env.CF_PAGES &&
  process.env.CF_PAGES_BRANCH === "local-rehearsal" &&
  process.env.FPS_PUBLIC_INDEXING === "enabled";
const origin = live
  ? "https://footballplayersimulator.com"
  : "https://test.footballplayersimulator.com";
const verification = live ? process.env.GOOGLE_SITE_VERIFICATION : "";
if (verification && !/^[a-zA-Z0-9_-]{10,256}$/.test(verification))
  throw Error("Set GOOGLE_SITE_VERIFICATION to the content value only");
const shell = readFileSync(out + "/index.html", "utf8");
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const image = origin + "/fps27-share.jpg";
if (!existsSync(out + "/fps27-share.jpg")) throw Error("Missing social image");
const descriptions = {
  guides: "guideIndex",
  news: "urlRelease",
  policy: "seoPrivacy",
  terms: "termsPlay",
  features: "seoFeatures",
  how: "setup",
  about: "aboutText",
  contact: "writeUs",
} as const;
const urls: string[] = [];
for (const lang of locales) {
  setLanguage(lang);
  if (lang !== "en") mkdirSync(out + "/" + lang, { recursive: true });
  for (const page of [undefined, ...pages] as (Guide | undefined)[]) {
    const path = page ? routes[page] : "/";
    const local = localized(path, lang);
    const url = origin + local;
    urls.push(url);
    const title = pageTitle(page);
    const description =
      page && isArticle(page)
        ? t(guides[page][0])
        : page === "faq"
          ? [t("q1"), t("q2"), t("q3"), t("q4")].join(" ")
          : page
            ? t(descriptions[page])
            : t("intro");
    const alternates = [...locales, "x-default"]
      .map(
        (code) =>
          '<link rel="alternate" hreflang="' +
          code +
          '" href="' +
          origin +
          localized(path, code === "x-default" ? "en" : (code as typeof lang)) +
          '" />',
      )
      .join("\n");
    const og = {
      "og:type": page && isArticle(page) ? "article" : "website",
      "og:title": title,
      "og:description": description,
      "og:site_name": "FPS27",
      "og:url": url,
      "og:locale":
        localeTag().replace("-", "_") === "ar"
          ? "ar_SA"
          : localeTag().replace("-", "_"),
      "og:image": image,
      "og:image:type": "image/jpeg",
      "og:image:width": "1200",
      "og:image:height": "630",
      "og:image:alt": "FPS27 · Football Player Simulator 27",
    };
    const meta = {
      description: description,
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": image,
      "twitter:image:alt": og["og:image:alt"],
    };
    const schema = {
      "@context": "https://schema.org",
      ...(page && isArticle(page)
        ? {
            headline: t(page),
            author: { "@type": "Organization", name: "FPS27 team" },
            mainEntityOfPage: url,
          }
        : {}),
      "@type":
        page && isArticle(page)
          ? "Article"
          : page === "guides" || page === "news"
            ? "CollectionPage"
            : page
              ? page === "contact"
                ? "ContactPage"
                : page === "about"
                  ? "AboutPage"
                  : "WebPage"
              : "VideoGame",
      name: page ? title : "FPS27 – Football Player Simulator 27",
      url,
      description,
      inLanguage: lang,
      image,
      ...(!page
        ? {
            genre: "Sports simulation",
            gamePlatform: "Web browser",
            applicationCategory: "GameApplication",
            operatingSystem: "Web browser",
            isAccessibleForFree: true,
            playMode: "https://schema.org/SinglePlayer",
          }
        : {
            isPartOf: {
              "@type": "WebSite",
              url: origin + localized("/", lang),
              name: "FPS27",
            },
          }),
    };
    const crumbs = page && isArticle(page) ? {
      "@context":"https://schema.org", "@type":"BreadcrumbList",
      itemListElement:[["FPS27",localized("/",lang)],[t("guides"),localized(routes.guides,lang)],[t(page),local]]
        .map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,item:origin+path}))
    } : null;
    const tags = [
      ...(crumbs ? ['<script type="application/ld+json">'+JSON.stringify(crumbs).replaceAll("<","\\u003c")+"</script>"] : []),
      ...(verification && local === "/"
        ? [
            '<meta name="google-site-verification" content="' +
              escape(verification) +
              '" />',
          ]
        : []),
      "<title>" + escape(title) + "</title>",
      '<link rel="canonical" href="' + url + '" />',
      alternates,
      ...Object.entries(og).map(
        ([k, v]) => '<meta property="' + k + '" content="' + escape(v) + '" />',
      ),
      ...Object.entries(meta).map(
        ([k, v]) => '<meta name="' + k + '" content="' + escape(v) + '" />',
      ),
      '<script type="application/ld+json">' +
        JSON.stringify(schema).replaceAll("<", "\\u003c") +
        "</script>",
    ].join("\n");
    const body = renderToStaticMarkup(<Site page={page} />);
    let html = shell
      .replace(
        '<html lang="en">',
        '<html lang="' +
          lang +
          '" dir="' +
          (lang === "ar" ? "rtl" : "ltr") +
          '">',
      )
      .replace(/<title>.*?<\/title>/, () => tags)
      .replace(
        '<div id="root"></div>',
        () => '<div id="root">' + body + "</div>",
      );
    const folder = local.slice(0, local.lastIndexOf("/") + 1);
    mkdirSync(out + folder, { recursive: true });
    const depth = folder.split("/").filter(Boolean).length;
    if (depth)
      html = html.replace(/(src|href)="\.\//g, '$1="' + "../".repeat(depth));
    if (live)
      html = html.replace(
        "noindex, nofollow",
        "index, follow, max-image-preview:large",
      );
    if (!html.includes("<h1") || !html.includes('rel="canonical"'))
      throw Error(local);
    writeFileSync(
      out + local + (local.endsWith("/") ? "index" : "") + ".html",
      html,
    );
  }
}
{
 mkdirSync(out+"/admin",{recursive:true})
 writeFileSync(out+"/admin/index.html",shell.replaceAll('"./','"/').replace(/<title>.*?<\/title>/,"<title>Admin dashboard | FPS 27</title>"))
 writeFileSync(out+"/admin/stats.html",shell.replaceAll('"./','"/').replace(/<title>.*?<\/title>/,"<title>Player statistics | FPS 27</title>"))
}
for (const [route, title] of Object.entries({
  play: "Play FPS27 | Football Player Simulator 27",
  report: "Report &amp; feedback | FPS27",
  "admin-reports": "Report dashboard | FPS27",
})) {
  writeFileSync(
    out + "/" + route + ".html",
    (route === "play" && !live ? shell.replace("</head>",installAssets(out)+"</head>") : shell).replace(/<title>.*?<\/title>/, "<title>" + title + "</title>"),
  );
}
writeFileSync(
  out + "/404.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | FPS27</title><body style="background:#091216;color:white;font:18px Arial;text-align:center;padding:12vh 1rem"><h1>FPS27</h1><p>Page not found</p><a style="color:#c0fa39" href="/">Return home</a></body></html>',
);
writeFileSync(
  out + "/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((url) => "<url><loc>" + url + "</loc></url>").join("\n") +
    "\n</urlset>\n",
);
writeFileSync(
  out + "/robots.txt",
  "User-agent: *\nAllow: /\nDisallow: /api/\n" +
    (live
      ? "Sitemap: " + origin + "/sitemap.xml\n"
      : "# Test pages use noindex. No sitemap submission.\n"),
);
const guard = "  X-Robots-Tag: noindex, nofollow\n";
const headers = readFileSync(out + "/_headers", "utf8");
writeFileSync(
  out + "/_headers",
  headers +
    "\n" +
    (live
      ? ["/play", "/report", "/admin-reports","/admin","/admin/*"]
          .map((path) => path + "\n" + guard)
          .join("\n")
      : "/*\n" + guard),
);
