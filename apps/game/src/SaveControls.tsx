import { useEffect, useState } from "react";
import { tx } from "./language.ts";
export function useOffline() {
  const [offline, set] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine === false,
  );
  useEffect(() => {
    const update = () => set(navigator.onLine === false);
    window.addEventListener("offline", update);
    window.addEventListener("online", update);
    update();
    return () => {
      window.removeEventListener("offline", update);
      window.removeEventListener("online", update);
    };
  }, []);
  return offline;
}
export function SaveStatus({
  saved,
  busy,
  offline,
}: {
  saved: boolean;
  busy: boolean;
  offline: boolean;
}) {
  return (
    <span role="status">
      {offline && tx("Offline") + " · "}
      {tx(busy ? "Saving…" : saved ? "Autosaved on this device" : "Unsaved")}
    </span>
  );
}
export function ImportCareer({
  busy,
  restore,
}: {
  busy: boolean;
  restore: (file: File) => Promise<void>;
}) {
  return (
    <label className="saveImport">
      {tx("Import career from file")}
      <input
        disabled={busy}
        type="file"
        accept=".json,application/json"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void restore(file);
        }}
      />
    </label>
  );
}
