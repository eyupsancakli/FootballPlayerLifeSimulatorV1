import { turkish } from "./turkish.ts";
let locale = "en";
try {
  locale = localStorage.getItem("xi.language") === "tr" ? "tr" : "en";
} catch {}
export function setLanguage(v: string) {
  locale = v;
}
export function tx(key: string) {
  return locale === "tr" && Object.hasOwn(turkish, key) ? turkish[key]! : key;
}
export function gameDay(day: number, full = false) {
  return new Date(day * 86400000).toLocaleDateString(
    locale === "tr" ? "tr-TR" : "en-GB",
    {
      timeZone: "UTC",
      weekday: "short",
      day: "numeric",
      month: "short",
      year: full ? "numeric" : undefined,
    },
  );
}
