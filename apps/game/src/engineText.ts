import { currentLanguage, tx } from "./language.ts";
export function tr(k: string) {
  return (
    (globalThis as any).fpsIdentity?.text?.[k]?.[
      ["en", "es", "fr", "de", "ar", "it", "pt", "tr"].indexOf(
        currentLanguage(),
      )
    ] ?? tx(k)
  );
}
