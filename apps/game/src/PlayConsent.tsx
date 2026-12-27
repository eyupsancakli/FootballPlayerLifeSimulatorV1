import { useEffect, useState } from "react";
import { siteText as t } from "./siteCopy.ts";
const key = "fps.play.optin.1";
export function playId() {
  try {
    const item = JSON.parse(localStorage.getItem(key) || "null");
    if (item?.until > Date.now() && typeof item.id === "string")
      return item.id as string;
    if (item) localStorage.removeItem(key);
  } catch {}
  return "";
}
export function permitPlay(on: boolean) {
  try {
    if (!on) {localStorage.removeItem(key);sessionStorage.removeItem("fps.search.1")}
    else
      localStorage.setItem(
        key,
        JSON.stringify({
          id: crypto.randomUUID(),
          until: Date.now() + 90 * 86400000,
        }),
      );
    window.dispatchEvent(new Event("fps-play-change"));
  } catch {}
}
export function PlayConsent() {
  const [on, set] = useState(false);
  useEffect(() => {
    const sync = () => set(!!playId());
    sync();
    window.addEventListener("fps-play-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("fps-play-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return (
    <section style={{ textAlign: "start", paddingBlock: 12 }}>
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          minHeight: 44,
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={on}
          style={{ width: 22, height: 22, flexShrink: 0 }}
          onChange={(e) => permitPlay(e.target.checked)}
        />
        {t("playStats")}
      </label>
      <p style={{ fontSize: 14, lineHeight: 1.55, whiteSpace: "normal" }}>
        {t("playInfo")} {" "} {t("searchInfo")}
      </p>
    </section>
  );
}
