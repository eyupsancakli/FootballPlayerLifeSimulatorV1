import { currentLanguage, languages } from "./language.ts";
import { siteText as t } from "./siteCopy.ts";
export const routes = {
  how: "/how-to-play",
  features: "/features",
  about: "/about",
  faq: "/faq",
  policy: "/privacy-policy",
  terms: "/terms-of-service",
  contact: "/contact",
} as const;
export type Guide = keyof typeof routes;
export const pages = Object.keys(routes) as Guide[];
export type Locale = keyof typeof languages;
export const locales = Object.keys(languages) as Locale[];
export function localized(path: string, lang = currentLanguage()) {
  return lang === "en" ? path : "/" + lang + path;
}
export function parsePublic(path: string) {
  const prefix = path.split("/")[1];
  const lang = locales.find((code) => code !== "en" && code === prefix) ?? "en";
  const rest = (lang === "en" ? path : path.slice(3)).replace(/\/$/, "");
  if (rest === "" || rest === "/index.html") return { lang, page: undefined };
  const page = pages.find((k) => routes[k] === rest);
  if (page) return { lang, page };
}
export function publicPage(path: string) {
  return parsePublic(path)?.page;
}
export function pageTitle(page?: Guide) {
  return page ? t(page) + " | FPS27" : "FPS27 – " + t("seoTitle");
}
