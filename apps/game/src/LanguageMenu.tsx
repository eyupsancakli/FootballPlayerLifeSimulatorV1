import { localized, parsePublic, routes, type Locale } from "./sitePaths.ts";
import { useSyncExternalStore } from "react";
import {
  currentLanguage,
  languages,
  subscribeLanguage,
  setLanguage,
  tx,
} from "./language.ts";
export function useLanguage() {
  return useSyncExternalStore(
    subscribeLanguage,
    currentLanguage,
    currentLanguage,
  );
}
export function LanguageMenu({ settings = false }: { settings?: boolean }) {
  const value = useLanguage();
  const label = tx("Language");
  return (
    <label className={settings ? "line" : "languageSwitch"}>
      {settings ? (
        label
      ) : (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="12" cy="12" r="10" />
          <ellipse cx="12" cy="12" rx="4" ry="10" />
          <path d="M2 12h20" />
        </svg>
      )}
      <select
        className={settings ? "language" : "languagePicker"}
        aria-label={label}
        value={value}
        onChange={(e) => {
          const lang = e.currentTarget.value as Locale;
          const route = parsePublic(location.pathname);
          if (!settings && route && location.protocol.startsWith("http")) {
            const dest = localized(route.page ? routes[route.page] : "/", lang);
            location.assign(dest + location.search + location.hash);
          } else setLanguage(lang);
        }}
      >
        {Object.entries(languages).map(([code, name]) => (
          <option
            key={code}
            value={code}
            lang={code}
            dir={code === "ar" ? "rtl" : "ltr"}
          >
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
