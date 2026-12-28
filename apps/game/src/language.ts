import {corrections75,reviewed48} from "./corrections75.ts"
import {profileText} from "./profileText.ts"
import { groundMail, groundWords } from "./ground.ts";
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
const order = Object.keys(languages);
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
  const correction=reviewed48(key,locale)??corrections75.get(key)?.[order.indexOf(locale)]
  if(correction)return correction
  const extra = (globalThis as any).fpsIdentity?.text?.[key]?.[
    order.indexOf(locale)
  ];
  if (typeof extra === "string") return extra;
  const overlay = (profileText.get(key)??interfaceText.get(key))?.[order.indexOf(locale)];
  if (overlay) return overlay;
  if (locale === "tr") return Object.hasOwn(turkish, key) ? turkish[key]! : key;
  return Object.hasOwn(messages, key)
    ? (messages[key]![columns.indexOf(locale)] ?? key)
    : key;
}
// A career screen can render hundreds of fixture dates in one pass.
const formats = new Map<string, Intl.DateTimeFormat>();
export function gameDay(day: number, full = false) {
  const key = locale + Number(full);
  let formatter = formats.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(localeTag(), {
      timeZone: "UTC",
      weekday: "short",
      day: "numeric",
      month: "short",
      year: full ? "numeric" : undefined,
    });
    formats.set(key, formatter);
  }
  return Number.isFinite(day) && Math.abs(day) <= 100000000
    ? formatter.format(day * 86400000)
    : "—";
}
const codes: Record<string, string> = {
  Russia:"RU", "Congo - Kinshasa":"CD","Congo – Kinshasa":"CD","Palestinian Territories":"PS","Ivory Coast":"CI","United States":"US",Japan:"JP",Nigeria:"NG",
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
          if (label && !Object.hasOwn(codes,label)) codes[label] = code;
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
  const stadium = groundMail(channel, text);
  if (stadium)
    return [groundWords(locale)[9], stadium.name, tx("Seats") + " " + stadium.cap.toLocaleString(localeTag())].join(" · ");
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
export function tableHeading75(key:string){
 const tr:Record<string,string>={P:"O",W:"G",D:"B",L:"M",GF:"AG",GA:"YG",GD:"AV",Pts:"P"}
 return locale==="tr"&&Object.hasOwn(tr,key)?tr[key]!:tx(key)
}
