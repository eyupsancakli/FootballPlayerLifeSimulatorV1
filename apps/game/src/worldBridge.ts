import { expansion } from "./ground.ts";
import { identities, renameHistory } from "./identity33.ts";
import {
  rivalsEnabled,updateDuel766,
  cupGuests,
  migrateEurope,
  europeView,
  type Slot,
  type Report,
  ageOf,
  broadcast,
  disciplines,
  yearsLeft,
  seasonEnd,
  seasonOver,
  nextFixture,
  countrySeason,
  countries,
  publish,
  winner,
  createWorld,
  stream,
  chooseTeam,
} from "@fpls/simulator";
type Year = NonNullable<Slot["living"]>["years"][number];
let worker: Worker | undefined,
  serial = 0;
const waiting = new Map<
  number,
  {
    done: (x: any) => void;
    fail: (e: Error) => void;
    calendar?: (year: number, levels: number[]) => unknown;
  }
>();
export function resetWorld() {
  worker?.terminate();
  worker = undefined;
  for (const x of waiting.values()) x.fail(Error("World unavailable"));
  waiting.clear();
}
export function askWorld(
  payload: object,
  calendar?: (year: number, levels: number[]) => unknown,
): Promise<any> {
  if (!worker) {
    worker = new Worker("/world32.js");
    worker.onerror = resetWorld;
    worker.onmessageerror = resetWorld;
    worker.onmessage = ({ data }) => {
      const w = waiting.get(data.request);
      if (!w) return;
      if (data.calendar) {
        try {
          worker?.postMessage({
            calendarResult: w.calendar!(data.calendar, data.levels),
          });
        } catch {
          resetWorld();
        }
        return;
      }
      waiting.delete(data.request);
      if (data.error) w.fail(Error(data.error));
      else w.done(data.data);
    };
  }
  return new Promise((done, fail) => {
    const request = ++serial;
    // A worker can stop replying without an error event. Leave saved data intact
    // and let the existing retry UI recreate the worker on the next attempt.
    const timer=setTimeout(()=>{if(waiting.has(request))resetWorld()},45000);
    waiting.set(request, {
      done(value){clearTimeout(timer);done(value)},
      fail(error){clearTimeout(timer);fail(error)},
      calendar
    });
    try {worker!.postMessage({ ...payload, request })}
    catch(e){clearTimeout(timer);waiting.delete(request);fail(e)}
  });
}
function draw(s: Slot, y: Year, reports: Report[]) {
  const year = y.year,
    slot = {
      ...s,
      living: s.living ? { ...s.living, years: [y] } : undefined,
      year,
      top: y.top,
      today: seasonEnd(year),
      reports,
      games: reports.length,
      career: { ...s.career!, active: { ...s.career!.active, id: y.club } },
    };
  const fixtures: number[][] = [],
    cups: Record<string, number> = {};
  for (const country of countries) {
    const { first, second, cup } = countrySeason(slot, country);
    for (const f of [...first.games, ...second.games])
      fixtures.push([f.day, f.home, f.away, ...(f.score ?? [])]);
    if (cup.length && cup.at(-1)?.score) cups[country] = winner(cup.at(-1)!);
  }
  return { fixtures: fixtures.sort((a, b) => a[0]! - b[0]!), cups };
}
const cache = new WeakMap<Report, object>();
function line(s: Slot, r: Report) {
  if (cache.has(r)) return cache.get(r);
  const b = r.cast ? broadcast(s, r) : undefined;
  const list = b
    ? Object.entries(b.players)
        .filter(([, p]) => p.pid && p.off > p.on)
        .map(([id, p]) => ({
          id: p.pid,
          min: p.off - p.on,
          goals: p.goals,
          assists: p.assists,
          rating: b.metrics[id]!.rating,
          yellow: b.metrics[id]!.yellow,
          red: b.metrics[id]!.red,
          cs:
            p.pos === "GK" &&
            p.off - p.on >= 60 &&
            b.score[p.team === "home" ? "away" : "home"] === 0,
        }))
    : undefined;
  const g = {
    day: r.day,
    x: r.fixture!.travel ? r.away : r.home,
    y: r.fixture!.travel ? r.home : r.away,
    list,
  };
  cache.set(r, g);
  return g;
}
export async function connectWorld(s: Slot, owner: string, created = false) {
  if (!s.career || !s.top || typeof Worker === "undefined") return s;
  s = migrateEurope(s);
  const upgrade =
    !created && identities() && s.living?.identity !== identities().mode;
  if (upgrade) s = renameHistory(s);
  const c = s.career!,
    b = c.bio;
  const l: NonNullable<Slot["living"]> = s.living ?? {
    years: [],
    people: {},
    seen: [],
    clubs: [],
    follows: [],
    honours: [],
    migrated: !created,
  };
  const log = l.years.slice();
  if (log.at(-1)?.year !== s.year)
    log.push({
      economy: 2,
      year: s.year,
      top: s.top!,
      club: c.active.id,
      name: s.playerName,
      nation: s.profile!.nation,
      pos: b.position,
      skills: disciplines.map((k) => b.attributes[k]!),
      level: b.rating,
      wage: s.weeklyWage / 100,
      until: s.year + yearsLeft(s),
      age: ageOf(s),
    });
  const reports = new Map<number, Report[]>();
  for (const r of s.reports)
    if (r.fixture && r.broadcast) {
      if (!reports.has(r.broadcast)) reports.set(r.broadcast, []);
      reports.get(r.broadcast)!.push(r);
    }
  if (s.circuit?.ledger != null)
    log[log.length - 1] = {
      ...log.at(-1)!,
      eu: !!s.circuit.europe,
      ledger: s.circuit.ledger,
    };
  const years = log.map((y) => ({
    ...y,
    day: y.year === s.year ? s.today : seasonEnd(y.year),
    end: y.year < s.year || seasonOver(s),
    games: (reports.get(y.year) ?? [])
      .filter((r) => !r.fixture!.cup)
      .map((r) => line(s, r))
      .reverse(),
  }));
  const f = nextFixture(s),
    next = f?.home === c.active.id ? f.away : f?.home;
  const id = JSON.stringify([
    "3.3.33",
    Boolean(log[0]?.ledger != null && s.circuit?.europe),
    identities()?.mode,
    owner,
    s.id,
    s.seed,
    { ...log[0], ledger: undefined },
  ]);
  const signature = JSON.stringify(years.slice(0, -1));
  const european = europeView(s)?.next(c.active.id);
  const data = await askWorld(
    {
      id,
      guests: cupGuests(),
      euroNext:
        european && (european.h === c.active.id ? european.a : european.h),
      euroIds:
        s.circuit?.europe && !s.circuit.europe.roster
          ? Object.values(s.circuit.europe.data.L).flat()
          : undefined,
      labels:
        identities() &&
        Object.values(identities().index).map((v: any) => [
          v.name,
          v.city,
          v.stadium,
        ]),
      signature,
      seed: s.seed,
      years,
      next,
      track766:rivalsEnabled&&!l.duel?.paused&&!s.retired,
      opponent766:l.duel?.opponent,
      follows: l.follows,
      clubs: l.clubs,
    },
    (year, levels) => {
      const i = log.findIndex((x) => x.year === year);
      if (i > 0 && !log[i]!.levels) log[i] = { ...log[i]!, levels };
      return draw(s, log[i]!, reports.get(year) ?? []);
    },
  );
  const living = {
    ...l,
    identity: identities()?.mode,
    years: log,
    people: { ...l.people },
    me: data.me,
    seen: l.seen.slice(),
    honours: l.honours.slice(),
  };
  if(rivalsEnabled&&!l.duel?.paused&&!s.retired&&Object.hasOwn(data,"opponent766"))
    living.duel=updateDuel766(s,data.opponent766,f?.day===s.today);
  let state: Slot = { ...s, living, pools: data.pools };
  if (state.circuit?.europe && data.euroRoster)
    state.circuit = {
      ...state.circuit,
      europe: { ...state.circuit.europe, roster: data.euroRoster },
    };
  for (const roster of Object.values(state.pools!))
    for (const p of roster) living.people[+p.id] = [p.name, p.nation];
  if (upgrade || (!s.living && !created))
    state = publish(
      state,
      "Football world",
      s.living
        ? "Club names and badges updated. Your career history is preserved."
        : "Clubs have new names. World tracking starts this season. Earlier match reports are preserved.",
    );
  for (const [key, text] of data.news)
    if (!living.seen.includes(key)) {
      living.seen.push(key);
      state = publish(state, "Football world", text);
    }
  const ground = data.ground;
  if (ground && ground.id === c.active.id && expansion(ground.before, ground.cap)) {
    const key = "Stadium " + s.year + " " + ground.id;
    if (!living.seen.includes(key)) {
      living.seen.push(key);
      state = publish(state, "Stadium", ground.name + " · " + ground.cap + " seats · #" + ground.id);
    }
  }
  for (const a of data.awards)
    if (
      !living.honours.some(
        ([y, name, area]) => y === a.y && name === a.name && area === a.area,
      )
    ) {
      living.honours.push([a.y, a.name, a.area]);
      state = publish(state, "Prizes", a.name + " · " + a.area);
      state.career = {
        ...c,
        bio: {
          ...state.career!.bio,
          history: [
            ...state.career!.bio.history,
            a.y + " · " + a.name + " · " + a.area,
          ],
          fame: Math.min(
            100,
            state.career!.bio.fame + (a.scope === "World" ? 5 : 1),
          ),
        },
      };
    }
  if (s.sheet && f && state.pools?.[c.active.id] && !s.pending) {
    const rng = stream(s.rng);
    rng.random();
    state.sheet = chooseTeam(
      state,
      createWorld(s.seed, s.year, state.pools),
      rng.random(),
      f.cup,
    );
  }
  return state;
}
