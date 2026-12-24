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
export function useMobileViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    const clear = () => {
      root.removeAttribute("data-keyboard");
      root.style.removeProperty("--visible-height");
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
      root.setAttribute("data-keyboard", "");
      root.style.setProperty("--visible-height", height + "px");
    };
    viewport.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", clear);
    update();
    return () => {
      viewport.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", clear);
      clear();
    };
  }, []);
}
