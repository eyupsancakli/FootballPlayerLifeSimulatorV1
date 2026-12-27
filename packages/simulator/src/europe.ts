import { EuropeanCups as E } from "./european_cups.ts";
import { catalogue, squad, type Club } from "./world.ts";
import {
  domesticDates,
  cupWeeks,
  countrySeason,
  seasonEnd,
  winner,
} from "./competitions.ts";
import { fixtureDay } from "./calendar.ts";
import { windows } from "./international.ts";
import { broadcast } from "./broadcast.ts";
import { match, type Report } from "./match.ts";
import { personalPayment } from "./finance.ts";
import { publish } from "./media.ts";
import { ageOf } from "./training.ts";
import { PRESTIGE } from "./models.ts";
import type { Slot } from "./engine.ts";
import type { Circuit } from "./circuit.ts";
export const euroGuests: Club[] = E.GUESTS.map((g: any) => ({
  ...g,
  nick: g.name,
  name: g.safe_name,
  division: 0,
  localShare: 0,
  academy: 0,
  reputation: 0,
  wageBase: 0,
}));
export const euroClub = (id: number) =>
  id > 0 ? catalogue[id - 1] : euroGuests.find((c) => c.id === id);
const DAY = 86400000;
export const cupDay = (date: string) => Date.parse(date) / DAY;

export const euKeys = ["EU1", "EU2", "EU3"];
export const roundName = (m: any) =>
  m.round === "PO"
    ? "Play-off"
    : typeof m.round === "number"
      ? "Matchday " + m.round
      : E.ROUNDS[+m.round[1]];
export type EuropeState = {
  data: any;
  next: number;
  roster?: Record<number, [number, string, number, number][]>;
  report?: Report;
  notice?: string;
};
export function europeView(s: Slot) {
  const state = s.circuit?.europe;
  if (!state) return;
  const e = E.load(state.data);
  e.setMine(s.career?.active.id);
  return e;
}
function save(e: any, prev?: EuropeState): EuropeState {
  const next = e.m.reduce(
    (d: number, m: any) => (m.hg == null ? Math.min(d, cupDay(m.date)) : d),
    1e8,
  );
  return { ...prev, data: e.save(), next };
}
export function startEurope(
  s: Slot,
  year: number,
  mine: number,
  order: Record<string, number[]>,
  holders?: any,
) {
  const base = fixtureDay(year, 0);
  const blocked = windows.map((w) => [
    (base + w * 7) * DAY,
    (base + w * 7) * DAY,
  ]);
  const reserved: Record<number, string[]> = {};
  for (const n of Object.keys(E.PLACES)) {
    const size = catalogue.filter(
      (t) => t.country === n && t.division === 1,
    ).length;
    for (const day of [
      ...domesticDates(year, 2 * (size - 1)),
      ...cupWeeks.map((w) => base + 7 * w + 4),
    ])
      (reserved[day] ??= []).push(n);
  }
  const levels = s.living?.years.at(-1)?.levels;
  const clubs = levels
    ? catalogue.map((t) => ({ ...t, level: levels[t.id] || t.level }))
    : catalogue;
  const e = E.create({
    year,
    mine,
    order,
    holders,
    seed: s.seed,
    blocked,
    clubs,
    reserved,
  });
  for (const m of e.m)
    if (cupDay(m.date) <= base - 3)
      m.date = new Date((base - 2) * DAY).toISOString().slice(0, 10);
  return save(e);
}
export function syncEurope(c: Circuit, e: any) {
  euKeys.forEach((k, i) => {
    const K = e.k[k],
      cup = c.cups[i]!;
    const ids = K.ids || e.L[k];
    c.cups[i] = {
      ...cup,
      playoff: i === 0 && !K.ids ? e.L.PO : undefined,
      ids: K.win ? [K.win] : ids.slice(),
      round: e.rounds(k).filter((r: any) => r.done && r.round !== "PO").length,
      table: Object.fromEntries(
        e
          .table(k)
          .map((r: any) => [r.id, r.pts * 10000 + (r.f - r.a) * 100 + r.f]),
      ),
    };
  });
}
// Old active campaigns retain their saved draw and results through the final.
export function migrateEurope(s: Slot) {
  const c = s.circuit,
    id = s.career?.active.id;
  if (!c || !id || c.europe || s.today >= seasonEnd(s.year)) return s;
  const started = s.today >= fixtureDay(s.year, 0);
  if (
    started &&
    (c.cups
      .slice(0, 3)
      .some((k) => k.ids.includes(id) || k.playoff?.includes(id)) ||
      c.games.some((g) => g.cup < 3 && g.day >= fixtureDay(s.year, 0) - 3))
  )
    return s;
  const order: Record<string, number[]> = {};
  for (const n of Object.keys(E.PLACES)) {
    const a = countrySeason(
      {
        ...s,
        career: undefined,
        year: s.year - 1,
        today: seasonEnd(s.year - 1),
        games: 0,
      },
      n,
    );
    order[n] = a.first.rows.map((r) => r.id);
    promoteWinner(order[n]!, n, winner(a.cup.at(-1)!));
  }
  const europe = startEurope(s, s.year, id, order);
  const x = {
    ...c,
    cups: c.cups.slice(),
    europe,
    ledger: (c.ledger || "").replace(/[^;]+;/g, (v) =>
      ["0", "1"].includes(v.split(".")[1]!) ? "" : v,
    ),
  };
  syncEurope(x, E.load(europe.data));
  const migrated = advanceEurope({ ...s, circuit: x }, s.today, true);
  const journal = migrated.circuit!.ledger!;
  migrated.circuit!.ledger = journal
    .split(";")
    .filter(Boolean)
    .sort((a, b) => parseInt(a, 36) - parseInt(b, 36))
    .map((r) => r + ";")
    .join("");
  return migrated;
}
export function promoteWinner(order: number[], land: string, id: number) {
  const p = E.PLACES[land],
    i = order.indexOf(id);
  if (p && id && (i < 0 || i > p[0] + p[1])) {
    if (i >= 0) order.splice(i, 1);
    order.splice(p[0] + p[1], 0, id);
  }
}
function ownMatch(s: Slot, e: any, m: any) {
  const travel = m.a === e.mine,
    rival = euroClub(travel ? m.h : m.a)!;
  const { report: r } = match(
    { ...s, sheet: undefined, rng: (s.seed ^ Math.imul(s.today, 6781)) >>> 0 },
    1,
    undefined,
    undefined,
    { rival, travel, cup: true },
  );
  r.fixture = {
    travel,
    rival: rival.id,
    round: e.name(m.cup) + " · " + roundName(m),
    tier: 0,
    cup: true,
  };
  const b = broadcast(s, r)!;
  const goals = b.events
    .filter((x) => x.type === "goal")
    .map((x) => {
      const p = b.players[x.player]!,
        a = b.players[x.assist!]!;
      return {
        min: x.min,
        side: Number(x.team === "away"),
        id: x.player === "you" ? "me" : p.pid || p.name,
        name: p.name,
        aid: x.assist === "you" ? "me" : a.pid || a.name,
        assist: a.name,
      };
    });
  e.result(m, {
    hg: travel ? r.away : r.home,
    ag: travel ? r.home : r.away,
    goals,
  });
  if (m.pen) r.fixture.pens = travel ? [m.pen[1], m.pen[0]] : m.pen;
  return r;
}
export function advanceEurope(s: Slot, day: number, background = false) {
  const old = s.circuit?.europe;
  if (!old || old.next > day) return s;
  const c: Circuit = {
    ...s.circuit!,
    cups: s.circuit!.cups.slice(),
    scores: { ...s.circuit!.scores },
  };
  const state = { ...old };
  const squads = new Map();
  const e = E.load(
    {
      ...old.data,
      m: old.data.m.slice(),
      k: structuredClone(old.data.k),
      from: { ...old.data.from },
      po: structuredClone(old.data.po),
    },
    {
      squad: (id: number) => {
        if (!squads.has(id))
          squads.set(
            id,
            old.roster?.[id]?.map(([id, name, g, a]) => ({ id, name, g, a })) ||
              squad(euroClub(id)!, s.seed, s.year)
                .filter((p) => p.position !== "GK")
                .slice(0, 18)
                .map((p) => ({
                  id: p.id,
                  name: p.name,
                  g: p.position === "ST" ? 6 : 1,
                  a: 2,
                })),
          );
        return squads.get(id);
      },
    },
  );
  for (const [i, m] of e.m.entries())
    if (m.hg == null && cupDay(m.date) <= day) e.m[i] = { ...m };
  e.setMine(background ? 0 : s.career!.active.id);
  let out = { ...s, circuit: c, today: day } as Slot;
  const { played, stop } = e.advance(day * DAY);
  if (stop) {
    const r = ownMatch(out, e, stop);
    state.report = r;
    played.push(stop);
    const minutes = r.detail!.off - r.detail!.on,
      at = e.mine === stop.h,
      opponent = at ? stop.a : stop.h;
    const gf = at ? stop.hg : stop.ag,
      ga = at ? stop.ag : stop.hg,
      stage = roundName(stop),
      title = e.name(stop.cup);
    const won = stop.round === "K4" ? e.winner(stop.cup) === e.mine : gf > ga;
    const w = PRESTIGE[title] ?? 0.8,
      b = { ...out.career!.bio };
    out = { ...out, career: { ...out.career!, bio: b } };
    if (minutes) {
      b.fame = Math.min(
        100,
        b.fame +
          w * (0.12 + r.goals * 0.5 + r.assists * 0.25) * (1 - b.fame / 110),
      );
      out = personalPayment(
        out,
        {
          ...out,
          balance: out.balance + Math.round((w * 150000 * minutes) / 90),
        },
        false,
      );
      out.energy = Math.max(0, out.energy - Math.round((12 * minutes) / 90));
      if (ageOf(out) >= 30) b.legs = Math.max(0, b.legs - (0.3 * minutes) / 90);
    }
    c.games = [
      {
        day,
        clubId: s.career?.active.id, start: r.detail ? r.detail.on === 0 : undefined, saves: r.detail?.saves, tackles: r.detail?.tackles,
        cup: euKeys.indexOf(stop.cup),
        opponent,
        stage,
        gf,
        ga,
        won,
        goals: r.goals,
        assists: r.assists,
        minutes,
        rating: r.rating,
      },
      ...c.games,
    ];
    if (stage === "Final" && won) {
      const h = out.international ?? { campaigns: [], awards: [] };
      out.international = {
        ...h,
        awards: [
          { title, day, detail: euroClub(e.mine)!.name + " · Champions" },
          ...h.awards,
        ],
      };
      b.fame = Math.min(100, b.fame + 5 * w * (1 - b.fame / 120));
      b.morale = Math.min(100, b.morale + 15);
    }
  }
  for (const m of played) {
    const i = euKeys.indexOf(m.cup);
    if (m.round === "PO") continue;
    const ko = typeof m.round !== "number";
    for (const id of [m.h, m.a]) {
      const land = e.club(id).country;
      c.scores[land] =
        (c.scores[land] || 0) +
        (m.hg === m.ag ? 1 : m.hg > m.ag === (id === m.h) ? 2 : 0) +
        (m.round === 1 ? [6, 3, 1.5][i]! : 0);
    }
    const row = [
      cupDay(m.date),
      [0, 1, 5][i],
      m.h,
      m.a,
      m.hg,
      m.ag,
      ko ? (m.leg === 1 ? 2 : 1) : 0,
      e.winner(m.cup),
    ];
    const g = m === stop ? c.games[0] : undefined;
    row.push(
      g?.minutes || 0,
      g?.goals || 0,
      g?.assists || 0,
      Math.round((g?.rating || 0) * 10),
    );
    for (const goal of m.goals)
      row.push(goal.side, Number(goal.id) || 0, Number(goal.aid) || 0);
    c.ledger =
      (c.ledger || "") + row.map((n) => n.toString(36)).join(".") + ";";
  }
  syncEurope(c, e);
  const status = e.status(e.mine);
  const pending = euKeys.find((k) => e.L[k].includes(e.mine));
  if (!status.cup && pending && !state.notice) {
    state.notice = e.name(pending) + " · Qualified";
    out = publish(out, "International", state.notice!);
  }
  if (status.cup) {
    const label =
      e.name(status.cup) +
      " · " +
      (status.stage === "league"
        ? "League phase draw"
        : status.stage === "play-off"
          ? "Qualified for play-off"
          : status.stage === "out"
            ? "Out after " + status.round
            : status.round + " · " + status.stage);
    if (label !== state.notice) {
      out = publish(out, "International", label);
      state.notice = label;
      if (status.stage === "winner" && out.media) {
        const text =
          e.name(status.cup) + " · " + euroClub(e.mine)!.name + " · Champions";
        out.media = {
          ...out.media,
          journal35: [
            ...(out.media.journal35 || []),
            { text, channel: "Prizes", day },
          ],
        };
      }
    }
  }
  c.europe = save(e, state);
  return out;
}
