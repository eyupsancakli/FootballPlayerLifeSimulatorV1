import { useEffect, useRef, useState } from "react";
import type { Slot } from "@fpls/simulator";
import { upload } from "./cloudBackup.ts";
import { gameDay, tx } from "./language.ts";

export function useCloudSync(
  owner: string,
  s: Slot,
  saved: boolean,
  offline: boolean,
) {
  const [link, set] = useState<{
    snapshot: Slot;
    slot: number;
    rev: number;
    next: number;
  }>();
  const [running, busy] = useState(false);
  const [warning, warn] = useState("");
  const generation = useRef(0);
  function stop() {
    generation.current++;
    set(undefined);
    warn("");
  }
  function start(slot: number, rev: number) {
    stop();
    set({ snapshot: s, slot, rev, next: 0 });
  }
  useEffect(() => {
    if (link && link.snapshot.id !== s.id) stop();
  }, [link, s.id]);
  useEffect(() => {
    if (
      !link ||
      link.snapshot === s ||
      link.snapshot.id !== s.id ||
      !saved ||
      offline ||
      running ||
      s.pending
    )
      return;
    const token = generation.current;
    const timer = setTimeout(
      async () => {
        busy(true);
        try {
          const result = await upload(
            s,
            owner,
            link.slot,
            link.rev,
            s.playerName.slice(0, 60) + " · " + gameDay(s.today, true),
            () => {},
          );
          if (token === generation.current)
            set({
              ...link,
              rev: result.rev,
              snapshot: s,
              next: Date.now() + 15000,
            });
        } catch (error) {
          if (token === generation.current) {
            stop();
            warn(
              error === 409
                ? "Cloud data changed. Refresh before continuing."
                : "Sync paused. Check your backup.",
            );
          }
        } finally {
          busy(false);
        }
      },
      Math.max(2500, link.next - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [link, s, owner, offline, saved, running]);
  const status = warning
    ? tx(warning)
    : link
      ? tx("CLOUD") +
        " " +
        link.slot +
        " · " +
        tx(
          running
            ? "Saving…"
            : link.snapshot !== s
              ? "Backup queued"
              : "Verified",
        )
      : "";
  return { link, running, start, stop, status, warning };
}
