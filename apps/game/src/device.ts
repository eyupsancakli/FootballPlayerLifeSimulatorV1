import {
  boot,
  write,
  saveGuest,
  moveGuest,
  importPreviousDevice,
  GUEST,
  type Entry,
} from "./vault.ts";
import { portableSave } from "./careerRuntime.ts";
import type { Slot } from "@fpls/simulator";
export interface Device {
  boot: typeof boot;
  moveGuest: typeof moveGuest;
  importPreviousDevice: typeof importPreviousDevice;
  commit(owner: string, entry: Entry, token?: string): Promise<Entry>;
  exportFile(slot: Slot): Promise<void>;
  newId(): string;
}
export const browserDevice: Device = {
  boot,
  moveGuest,
  importPreviousDevice,
  commit(owner, entry, token) {
    return owner === GUEST ? saveGuest(entry, token) : write(entry, owner);
  },
  newId: () => crypto.randomUUID(),
  async exportFile(s) {
    const url = URL.createObjectURL(
      new Blob([portableSave(s)], { type: "application/json" }),
    );
    try {
      const link = document.createElement("a");
      link.href = url;
      link.download =
        "FPS27-" + s.year + "-" + s.games + "-" + s.seed + ".json";
      link.click();
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
  },
};
