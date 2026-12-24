import {
  step,
  encode,
  decodeChecked,
  type Command,
  type Slot,
} from "@fpls/simulator";

// The shell supplies the revision it actually displayed. No clock, UI or I/O here.
export function transition(slot: Slot, command: Command, revision: number) {
  if (revision !== slot.revision) return slot;
  return step(slot, command, revision);
}
export const maxBackupBytes = 8_000_000;
export class NewerSave extends Error {}
export function checkVersion(data: {
  format?: unknown;
  schema?: unknown;
  portable?: unknown;
}) {
  if (
    data.format === "firstxi" &&
    ((typeof data.schema === "number" && data.schema > 2) ||
      (data.portable !== undefined && data.portable !== 1))
  )
    throw new NewerSave();
}
// Keep the simulator envelope readable by existing schema-2 clients.
export function portableSave(slot: Slot) {
  const payload = encode(slot);
  return JSON.stringify({ ...JSON.parse(payload), portable: 1 });
}
export function restoreSave(text: string) {
  return decodeChecked(text, checkVersion);
}
