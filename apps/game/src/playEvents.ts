import {searchStep} from "./Consent.tsx";
import { useEffect } from "react";
import { playId } from "./PlayConsent.tsx";
import { countries } from "./countries.ts";
import type { Slot } from "@fpls/simulator";
type Kind = "setup" | "create" | "cancel" | "sim" | "match" | "open" | "active";
export function playEvent(
  guest: boolean,
  kind: Kind,
  slot?: Slot,
  seconds = 0,
) {
  try {
    const id = playId();
    if (!id) return;
    if(kind==="create")searchStep("start");
    const choices =
      kind === "create" && slot?.career && slot.profile
        ? {
            mode: slot.career.bio.mode,
            position: slot.career.bio.position,
            nation: countries.indexOf(slot.profile.nation),
          }
        : {};
    void fetch("/api/career?op=playEvent", {
      method: "POST",
      // The protected test site needs its Cloudflare Access cookie.
      credentials: location.hostname.startsWith("test.")
        ? "same-origin"
        : "omit",
      referrerPolicy: "origin",
      redirect: "error",
      keepalive: true,
      headers: { "X-First-XI": "1", "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        consent: true,
        kind,
        guest,
        mobile: window.innerWidth <= 740,
        seconds,
        ...choices,
      }),
    }).catch(() => {});
  } catch {}
}
export function usePlaySession(guest: boolean) {
  useEffect(() => {
    let current = "",
      last = Date.now(),
      input = last,
      visible = document.visibilityState !== "hidden";
    function update() {
      const id = playId(),
        now = Date.now();
      if (id && current === id && visible) {
        const seconds = Math.min(
          60,
          Math.floor((Math.min(now, input + 90000) - last) / 1000),
        );
        if (seconds > 0) playEvent(guest, "active", undefined, seconds);
      }
      last = now;
      if (current !== id && visible) {
        current = id;
        if (id) playEvent(guest, "open");
      }
      if (!id) current = "";
    }
    function visibility() {
      update();
      visible = document.visibilityState !== "hidden";
      if (visible) {
        input = Date.now();
        update();
      }
    }
    function interact() {
      const now = Date.now();
      if (now - input > 90000) update();
      input = now;
    }
    const start = setTimeout(update, 0),
      timer = setInterval(update, 60000);
    document.addEventListener("visibilitychange", visibility);
    for (const name of ["pointerdown", "keydown", "scroll"])
      window.addEventListener(name, interact, true);
    for (const name of ["fps-play-change", "pagehide"])
      window.addEventListener(name, update);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
      for (const name of ["pointerdown", "keydown", "scroll"])
        window.removeEventListener(name, interact, true);
      for (const name of ["fps-play-change", "pagehide"])
        window.removeEventListener(name, update);
      if (current) update();
    };
  }, [guest]);
}
