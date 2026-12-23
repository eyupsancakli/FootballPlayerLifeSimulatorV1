import { useEffect, useState } from "react";
import { setLanguage } from "./language.ts";
function get(key: string) {
  try {
    return localStorage.getItem("xi." + key) ?? "";
  } catch {
    return "";
  }
}
function store(key: string, value: string) {
  try {
    localStorage.setItem("xi." + key, value);
  } catch {}
}
let audio: AudioContext | undefined;
export function cue(event: "goal" | "start" | "finish" | "notice") {
  if (get("audio") !== "yes" || typeof AudioContext === "undefined") return;
  try {
    const ctx = (audio ??= new AudioContext());
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const notes =
      event === "goal"
        ? [392, 494, 587, 784]
        : event === "finish"
          ? [880, 660]
          : event === "start"
            ? [660, 880]
            : [440, 554];
    notes.forEach((f, i) => {
      const start = ctx.currentTime + i * 0.095;
      const osc = ctx.createOscillator(),
        gain = ctx.createGain();
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.23);
    });
  } catch {
    /* Playing without audio is supported. */
  }
}
export function usePreferences() {
  const [lang, change] = useState(get("language") === "tr" ? "tr" : "en");
  const [sound, audioChange] = useState(get("audio") === "yes"),
    [contrast, contrastChange] = useState(get("contrast") === "yes");
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle("highContrast", contrast);
  }, [lang, contrast]);
  return {
    lang,
    sound,
    contrast,
    language(v: string) {
      setLanguage(v);
      change(v);
      store("language", v);
    },
    audio(v: boolean) {
      store("audio", v ? "yes" : "no");
      audioChange(v);
      if (v) cue("notice");
    },
    high(v: boolean) {
      store("contrast", v ? "yes" : "no");
      contrastChange(v);
    },
  };
}
