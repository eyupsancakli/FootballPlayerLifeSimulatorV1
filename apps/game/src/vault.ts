import { checkVersion, NewerSave, restoreSave } from "./careerRuntime.ts";
import { encode, migrate, demo, fresh, type Slot } from "@fpls/simulator";
import { loadCareer } from "./save.ts";

export type Entry = {
  slot: Slot;
  previous?: Slot;
  manual?: Slot;
  token?: string;
  stamp?: number;
};
type Row = {
  id: string;
  current: string;
  previous?: string;
  manual?: string;
  token: string;
  stamp: number;
};
import { GUEST } from "./request.ts";
export { GUEST };
export class Conflict extends Error {}
function legacy() {
  const entries: Entry[] = [];
  let warning = "";
  try {
    const raw = JSON.parse(localStorage.getItem("firstxi.slots.v1") || "[]");
    for (const x of raw) {
      try {
        const slot = migrate(x);
        if (!entries.some((e) => e.slot.id === slot.id)) entries.push({ slot });
      } catch {
        warning =
          "Some older saves could not be read. The originals are still on this device.";
      }
    }
  } catch {
    warning =
      "Older saves could not be read. Their original storage is unchanged.";
  }
  if (!entries.length) {
    const old = loadCareer();
    if (old) entries.push({ slot: fresh(old.playerName, "original", 1) });
    entries.push({ slot: demo });
  }
  return { entries, warning };
}
function connect(owner: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(owner ? "fps27-" + owner : "firstxi-careers", 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore("slots", { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = req.onblocked = () => reject(Error("Storage unavailable"));
  });
}
async function transaction<T>(
  owner: string,
  work: (
    store: IDBObjectStore,
    done: (v: T) => void,
    fail: (e: unknown) => void,
  ) => void,
) {
  const db = await connect(owner);
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction("slots", "readwrite");
      let value: T;
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(tx.error);
      work(
        tx.objectStore("slots"),
        (v) => {
          value = v;
        },
        (e) => {
          reject(e);
          tx.abort();
        },
      );
    });
  } finally {
    db.close();
  }
}
// The simulator returns new snapshots. Reuse an already validated encoding
// when moving the same snapshot into checkpoint or previous-autosave storage.
const serialized = new WeakMap<Slot, string>();
function backup(slot: Slot) {
  const text = serialized.get(slot) ?? encode(slot);
  serialized.set(slot, text);
  return text;
}
function row(entry: Entry, stamp: number): Row {
  const current = encode(entry.slot);
  serialized.set(entry.slot, current);
  return {
    id: entry.slot.id,
    token: crypto.randomUUID(),
    stamp,
    current,
    manual: entry.manual && backup(entry.manual),
    previous: entry.previous && backup(entry.previous),
  };
}
// Never replace a newer snapshot with an older fallback after a client downgrade.
function newer(row: Row) {
  for (const text of [row.current, row.previous, row.manual]) {
    if (!text) continue;
    try {
      checkVersion(JSON.parse(text));
    } catch (e) {
      if (e instanceof NewerSave) return true;
    }
  }
  return false;
}
function read(text: string | undefined, id: string) {
  try {
    if (!text) return;
    const s = restoreSave(text);
    if (s.id === id) return s;
  } catch (e) {
    if (e instanceof NewerSave) throw e;
  }
}
export async function boot(owner = "") {
  let warning = "";
  try {
    const rows = await transaction<Row[]>(owner, (store, done, fail) => {
      const req = store.getAll();
      req.onsuccess = () => {
        try {
          if (req.result.length) return done(req.result);
          if (owner === GUEST) return done([]);
          const start = owner
            ? { warning: "", entries: [{ slot: demo }] }
            : legacy();
          warning = start.warning;
          const time = Date.now();
          const rows = start.entries.map((e, i) => row(e, time - i));
          rows.forEach((r) => store.add(r));
          done(rows);
        } catch (e) {
          fail(e);
        }
      };
    });
    const entries: Entry[] = [];
    for (const r of rows.sort((a, b) => b.stamp - a.stamp)) {
      // Snapshots are immutable. Reuse an identical checkpoint only within this row.
      let current, previous, manual;
      try {
        current = read(r.current, r.id);
        previous = r.previous === r.current ? current : read(r.previous, r.id);
        manual =
          r.manual === r.current
            ? current
            : r.manual === r.previous
              ? previous
              : read(r.manual, r.id);
      } catch (e) {
        if (!(e instanceof NewerSave)) throw e;
        warning = "Update FPS27 to open this backup.";
        continue;
      }
      const slot = current ?? previous ?? manual;
      if (!slot) {
        warning =
          "An unreadable save was left untouched. You can import a backup.";
        continue;
      }
      if (!current) warning = "Recovered a career from its last valid backup.";
      entries.push({ slot, previous, manual, token: r.token, stamp: r.stamp });
      // Let the browser paint between large careers, outside the IndexedDB transaction.
      if (
        r.current?.length > 250000 &&
        r !== rows[rows.length - 1] &&
        typeof window !== "undefined" &&
        "scheduler" in window
      ) {
        const scheduler = window.scheduler as { yield?: () => Promise<void> };
        if (scheduler.yield) await scheduler.yield();
      }
    }
    if (owner === GUEST && !entries.length) entries.push({ slot: demo });
    if (!entries.length)
      entries.push({ slot: { ...demo, id: crypto.randomUUID() } });
    return { entries, warning, online: true };
  } catch {
    return owner
      ? {
          entries: [{ slot: demo }],
          warning: "Device storage unavailable.",
          online: false,
        }
      : { ...legacy(), online: false };
  }
}
export async function write(entry: Entry, owner = ""): Promise<Entry> {
  const next = row(entry, Date.now());
  return transaction<Entry>(owner, (store, done, fail) => {
    const req = store.get(next.id);
    req.onsuccess = () => {
      // boot never hands out a newer row's token. A subsequent change rotates it.
      if (req.result?.token !== entry.token) return fail(new Conflict());
      store.put(next);
      done({ ...entry, token: next.token, stamp: next.stamp });
    };
  });
}

export async function importPreviousDevice(owner: string) {
  if (!owner) throw Error();
  const migrate = async () => {
    const marker = "fps27.previousDeviceOwner";
    if (localStorage.getItem(marker)) throw Error();
    const result = await boot();
    if (!result.online) throw Error();
    const entries = result.entries.filter(
      (x) => x.slot.id !== "demo" || x.slot.revision > demo.revision,
    );
    if (!entries.length) return 0;
    await transaction<void>(owner, (store, done, fail) => {
      const all = store.getAll();
      all.onsuccess = () => {
        if (
          all.result.some(
            (record: Row) => record.id !== "demo" || newer(record),
          )
        )
          return fail(new Conflict());
        for (const [i, e] of entries.entries())
          store.put(row(e, e.stamp ?? Date.now() - i));
        done();
      };
    });
    localStorage.setItem(marker, owner);
    return entries.length;
  };
  return navigator.locks
    ? navigator.locks.request("fps27-device-import", migrate)
    : migrate();
}

// Compare the whole single-slot vault, including when a second tab starts a career.
export async function saveGuest(entry: Entry, expected?: string) {
  const next = row(entry, Date.now());
  return transaction<Entry>(GUEST, (store, done, fail) => {
    const q = store.getAll(undefined, 2);
    q.onsuccess = () => {
      if (q.result.length > 1 || q.result[0]?.token !== expected)
        return fail(new Conflict());
      if (q.result.length && q.result[0].id !== next.id)
        store.delete(q.result[0].id);
      store.put(next);
      done({ ...entry, token: next.token, stamp: next.stamp });
    };
  });
}
async function stored(owner: string, id: string) {
  return transaction<Row | undefined>(owner, (store, done) => {
    const q = store.get(id);
    q.onsuccess = () => done(q.result);
  });
}
export async function moveGuest(owner: string, entry: Entry) {
  if (!owner || owner === GUEST || !entry.token) throw new Conflict();
  const move = async () => {
    const original = await stored(GUEST, entry.slot.id);
    if (
      !original ||
      original.token !== entry.token ||
      !read(original.current, original.id)
    )
      throw new Conflict();
    // Preserve checkpoint and previous autosave byte-for-byte, even after an interrupted transfer.
    const copy = { ...original, stamp: Date.now() };
    await transaction<void>(owner, (store, done, fail) => {
      const q = store.get(copy.id);
      q.onsuccess = () => {
        if (q.result && q.result.token !== copy.token)
          return fail(new Conflict());
        if (!q.result) store.add(copy);
        done();
      };
    });
    const verified = await stored(owner, copy.id);
    if (
      !verified ||
      verified.token !== copy.token ||
      verified.current !== copy.current ||
      verified.manual !== copy.manual ||
      verified.previous !== copy.previous
    )
      throw new Conflict();
    await transaction<void>(GUEST, (store, done, fail) => {
      const q = store.get(copy.id);
      q.onsuccess = () => {
        if (q.result?.token !== original.token) return fail(new Conflict());
        store.delete(copy.id);
        done();
      };
    });
  };
  return navigator.locks
    ? navigator.locks.request("fps27-transfer", move)
    : move();
}
