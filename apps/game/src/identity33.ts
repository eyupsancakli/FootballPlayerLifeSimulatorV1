import type { Slot } from "@fpls/simulator";
export const identities = () => (globalThis as any).fpsIdentity;
export const getClub = (id: number) => identities()?.index[id];
export const crests = () => (globalThis as any).ClubCrests;
let ready: Promise<void> | undefined;
export function loadIdentity(): Promise<void> {
  return (ready ??= new Promise<void>((resolve, reject) => {
    function inject(attempt:number) {
    const el = document.createElement("script");
    el.src = "/identity33.js";
    el.onerror = () => {
      el.remove();
      if(attempt<2)setTimeout(()=>inject(attempt+1),350*(attempt+1));
      else reject(Error("Club script unavailable"));
    };
    el.onload = () =>
      Promise.resolve((window as any).identityReady)
        .then(async () => {
          const { catalogue, cupGuests } = await import("@fpls/simulator");
          if(!catalogue.every(c=>getClub(c.id)))throw Error("Missing club");
          for (const c of catalogue) {
            const v = getClub(c.id);
            if (!v) throw Error("Missing club");
            identities().aliases.set(c.name, c.id);
            c.name = v.name;
          }
          const guests = Object.values(identities().index).slice(736) as any[];
          for (const t of Object.values(cupGuests())) {
            if (t.id <= -1001) {
              const v = t as any;
              t.name = identities().mode === "nick" ? v.nick : v.safe_name;
              identities().index[t.id] = v;
              continue;
            }
            const i = guests.findIndex((v) => v.country === t.country);
            if (i >= 0) {
              const v = guests.splice(i, 1)[0];
              t.name = v.name;
              identities().index[t.id] = v;
            }
          }
          resolve();
        })
        .catch(reject);
    document.head.append(el);
    }
    inject(0);
  }).catch((error)=>{ ready=undefined;throw error; }));
}
export function renameHistory(s: Slot) {
  const reg = identities();
  if (!reg || s.living?.identity === reg.mode) return s;
  const aliases = [...reg.aliases.keys()]
    .filter((k) => k !== getClub(reg.aliases.get(k))?.name)
    .sort((a, b) => b.length - a.length);
  const pattern = new RegExp(
    "(?<![\\p{L}\\p{N}])(?:" +
      aliases.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
      ")(?![\\p{L}\\p{N}])",
    "gu",
  );
  const swap = (v: any): any =>
    typeof v === "string"
      ? v.replace(pattern, (k: string) => getClub(reg.aliases.get(k)).name)
      : Array.isArray(v)
        ? v.map(swap)
        : v && typeof v === "object"
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)]))
          : v;
  const out = { ...s };
  for (const k of [
    "media",
    "history",
    "international",
    "stories",
    "legacy",
    "market",
    "staff",
    "sheet",
  ] as const)
    if (s[k]) (out as any)[k] = swap(s[k]);
  if (s.career)
    out.career = {
      ...s.career,
      bio: { ...s.career.bio, history: swap(s.career.bio.history) },
    };
  return out;
}
