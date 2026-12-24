import { interfaceText } from "./interfaceText.ts";
import { turkish } from "./turkish.ts";
import { columns, messages } from "./messages.ts";
export const languages = {
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  ar: "العربية",
  it: "Italiano",
  pt: "Português",
  tr: "Türkçe",
};
type Language = keyof typeof languages;
const tags = {
  en: "en-GB",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  ar: "ar",
  it: "it-IT",
  pt: "pt-PT",
  tr: "tr-TR",
};
export function supported(value: string): Language {
  return Object.hasOwn(languages, value) ? (value as Language) : "en";
}
let locale: Language = "en";
try {
  locale = supported(localStorage.getItem("xi.language") ?? "en");
} catch {}
export const currentLanguage = () => locale;
export const localeTag = () => tags[locale];
const listeners = new Set<() => void>();
export function subscribeLanguage(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function apply() {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }
}
apply();
export function setLanguage(value: string) {
  locale = supported(value);
  try {
    localStorage.setItem("xi.language", locale);
  } catch {}
  apply();
  listeners.forEach((fn) => fn());
}
export function tx(key: string): string {
  if (locale === "en") return key;
  const extra = (globalThis as any).fpsIdentity?.text?.[key]?.[
    Object.keys(languages).indexOf(locale)
  ];
  if (typeof extra === "string") return extra;
  const overlay =
    interfaceText.get(key)?.[
      ["en", "es", "fr", "de", "ar", "it", "pt", "tr"].indexOf(locale)
    ];
  if (overlay) return overlay;
  if (locale === "tr") return Object.hasOwn(turkish, key) ? turkish[key]! : key;
  return Object.hasOwn(messages, key)
    ? (messages[key]![columns.indexOf(locale)] ?? key)
    : key;
}
export function gameDay(day: number, full = false) {
  return new Date(day * 86400000).toLocaleDateString(localeTag(), {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: full ? "numeric" : undefined,
  });
}
const codes: Record<string, string> = {
  Turkey: "TR",
  Türkiye: "TR",
  "Republic of Ireland": "IE",
  USA: "US",
};
let display: Intl.DisplayNames | undefined;
let last = "";
export function countryCode(name: string) {
  if (typeof Intl.DisplayNames === "undefined") return "";
  if (!display || last !== locale) {
    if (!display) {
      const english = new Intl.DisplayNames("en", {
        type: "region",
        fallback: "none",
      });
      for (let a = 65; a <= 90; a++)
        for (let b = 65; b <= 90; b++) {
          const code = String.fromCharCode(a, b),
            label = english.of(code);
          if (label) codes[label] = code;
        }
    }
    display = new Intl.DisplayNames(localeTag(), { type: "region" });
    last = locale;
  }
  return Object.hasOwn(codes, name) ? codes[name] : "";
}
export function countryName(name: string) {
  if (locale === "en" || typeof Intl.DisplayNames === "undefined") return name;
  return countryCode(name) ? (display!.of(codes[name]!) ?? name) : tx(name);
}
export function storyText(text: string, channel: string) {
  if (locale === "en") return text;
  if (channel === "Match report")
    return text.replace(
      / · (\d+) goals? · (\d+) assists? · /,
      (_, goals, assists) =>
        " · " +
        tx("Goals") +
        " " +
        goals +
        " · " +
        tx("Assists") +
        " " +
        assists +
        " · ",
    );
  if (channel === "Supporter") {
    for (const template of [
      "What a performance from {name}!",
      "That’s the standard we want from {name}.",
      "We need more from {name} next time.",
      "Hope we see {name} back on the pitch soon.",
    ]) {
      const [before, after] = template.split("{name}") as [string, string];
      if (text.startsWith(before) && text.endsWith(after))
        return tx(template).replace("{name}", () =>
          text.slice(before.length, -after.length),
        );
    }
  }
  return tx(text);
}
