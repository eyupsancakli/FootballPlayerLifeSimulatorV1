import { useEffect, useSyncExternalStore } from "react";

function subscribe(update: () => void) {
  document.addEventListener("visibilitychange", update);
  return () => document.removeEventListener("visibilitychange", update);
}
export function useForeground() {
  return useSyncExternalStore(
    subscribe,
    () => document.visibilityState !== "hidden",
    () => true,
  );
}

// Ignore pinch zoom and small changes from collapsing browser toolbars.
export function keyboardHeight(
  focused: boolean,
  height: number,
  visible: number,
  scale: number,
) {
  return focused && scale === 1 && height - visible > 120
    ? Math.round(visible)
    : 0;
}
export function viewportTop(offset: number) {
  return Math.max(0, Math.round(offset || 0));
}
export function useMobileViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    let last = "";
    const clear = () => {
      if (!last && !root.hasAttribute("data-keyboard")) return;
      last = "";
      root.removeAttribute("data-keyboard");
      root.style.removeProperty("--visible-height");
      root.style.removeProperty("--visible-top");
    };
    const update = () => {
      const focused = !!document.activeElement?.matches(
        "textarea,input:not([type=checkbox]):not([type=radio]),[contenteditable=true]",
      );
      const height = keyboardHeight(
        focused,
        window.innerHeight,
        viewport.height,
        viewport.scale,
      );
      if (!height) {
        clear();
        return;
      }
      const key = height + "/" + viewportTop(viewport.offsetTop);
      if (last === key) return;
      last = key;
      root.setAttribute("data-keyboard", "");
      root.style.setProperty(
        "--visible-top",
        viewportTop(viewport.offsetTop) + "px",
      );
      root.style.setProperty("--visible-height", height + "px");
    };
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    window.addEventListener("pageshow", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", clear);
    update();
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("pageshow", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", clear);
      clear();
    };
  }, []);
}
