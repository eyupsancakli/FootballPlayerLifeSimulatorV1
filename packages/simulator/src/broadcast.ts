import type { Slot } from "./engine.ts";
import type { Report } from "./match.ts";
import { squad } from "./world.ts";
import { clubFor } from "./start.ts";
export const sides = ["home", "away"] as const;
type Side = (typeof sides)[number];
type Player = {
  name: string;
  short: string;
  no: number;
  pos: string;
  nat: string;
  team: Side;
  on: number;
  off: number;
  shots: number;
  goals: number;
  assists: number;
};
export type Play = {
  half: number;
  min: number;
  type: string;
  team: Side;
  player: string;
  assist?: string;
  on?: string;
  xg?: number;
  x?: number;
  y?: number;
};
// Attribute anonymous team events using an independent stream. Never consume career RNG.
export function broadcast(s: Slot, r: Report) {
  const f = r.fixture,
    d = r.detail;
  if (!f || !d?.sheet || !r.broadcast || !r.clubId) return;
  const own: Side = f.travel ? "away" : "home",
    opp: Side = f.travel ? "home" : "away",
    players: Record<string, Player> = {},
    events: Play[] = [],
    seed = (s.seed ^ Math.imul(r.day, 997)) >>> 0;
  let state = seed;
  function rand() {
    return (
      (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
    );
  }
  const order = ["GK", "RB", "CB", "LB", "DM", "CM", "AM", "RW", "ST", "LW"];
  function team(side: Side) {
    const mine = side === own,
      club = clubFor(mine ? r.clubId! : f!.rival)!,
      pool = squad(club, s.seed, r.broadcast!),
      sheet = d!.sheet!;
    const slots = mine
      ? sheet.eleven.slice()
      : [...order, "CB"].map(
          (pos, i) =>
            pool
              .filter((p) => p.position === pos)
              .sort((a, b) => b.rating - a.rating)[Number(i === 10)]!.index,
        );
    const bench = mine
      ? sheet.bench
      : pool.filter((p) => !slots.includes(p.index)).map((p) => p.index);
    const add = (i: number, no: number, on: number) => {
      const a = pool[i],
        id = i === -1 ? "you" : side + i,
        name = a?.name ?? s.playerName;
      players[id] = {
        name,
        short: name.replace(/^(\S)\S+ /, "$1. "),
        no,
        pos: a?.position ?? d!.position,
        nat: a?.nation ?? s.profile?.nation ?? "",
        team: side,
        on,
        off: 90,
        shots: 0,
        goals: 0,
        assists: 0,
      };
      return id;
    };
    const role = (i: number) => order.indexOf(pool[i]?.position ?? d!.position);
    const lineup = slots
      .sort((a, b) => role(a) - role(b))
      .map((i, n) => add(i, [1, 2, 4, 5, 3, 6, 8, 10, 7, 9, 11][n]!, 0));
    const subs = bench.map((i, n) => add(i, n + 12, 90));
    const sub = (out: string, id: string, min: number) => {
      players[out]!.off = min;
      players[id]!.on = min;
      events.push({
        team: side,
        type: "sub",
        min: min + 0.01,
        half: min <= 45 ? 1 : 2,
        player: out,
        on: id,
      });
    };
    if (mine && d!.on > 0 && d!.on < 90)
      sub(
        lineup.find((k) => players[k]!.pos === d!.position)!,
        "you",
        d!.on,
      );
    if (mine && d!.off < 90 && players.you && d!.on < 90) {
      players.you.off = d!.off;
      if (d!.red)
        events.push({
          team: side,
          type: "red",
          min: d!.off,
          half: d!.off <= 45 ? 1 : 2,
          player: "you",
        });
      else
        sub(
          "you",
          subs.find((k) => players[k]!.pos === d!.position && k !== "you") ??
            subs.find((k) => k !== "you" && players[k]!.pos !== "GK")!,
          d!.off,
        );
    }
    for (const e of d!.events.filter(
      (x) => x.away !== mine && x.label === "Substitution",
    )) {
      const out = lineup.find(
        (k) =>
          k !== "you" &&
          players[k]!.off === 90 &&
          players[k]!.pos !== "GK" &&
          subs.some(
            (j) =>
              j !== "you" &&
              players[j]!.on === 90 &&
              players[j]!.pos === players[k]!.pos,
          ),
      );
      if (out)
        sub(
          out,
          subs.find(
            (k) =>
              k !== "you" &&
              players[k]!.on === 90 &&
              players[k]!.pos === players[out]!.pos,
          )!,
          e.minute,
        );
    }
    return {
      name: club.name,
      color: mine ? "#c0fa39" : "#ffa06a",
      keeper: mine ? "#f7dd60" : "#eef7ff",
      lineup,
      subs,
    };
  }
  const home = team("home"),
    away = team("away");
  function pick(side: Side, m: number, exclude = "") {
    const ids = Object.keys(players).filter((k) => {
      const p = players[k]!;
      return (
        p.team === side &&
        p.on < m &&
        p.off >= m &&
        k !== "you" &&
        k !== exclude &&
        p.pos !== "GK"
      );
    });
    return ids[Math.floor(rand() * ids.length)]!;
  }
  for (const e of d.events.filter((e) => e.label.startsWith("Yellow"))) {
    const team = e.away ? opp : own;
    events.push({
      team,
      min: e.minute,
      half: e.minute <= 45 ? 1 : 2,
      type: "yellow",
      player: e.label.includes("You") ? "you" : pick(team, e.minute),
    });
  }
  for (const x of r.shots) {
    const team = x.away ? opp : own,
      min = x.minute,
      player = ["Shot", "Goal"].includes(x.role) ? "you" : pick(team, min),
      assist = ["Assist", "Created"].includes(x.role)
        ? "you"
        : pick(team, min, player);
    players[player]!.shots++;
    if (x.goal) {
      players[player]!.goals++;
      players[assist]!.assists++;
    }
    events.push({
      min,
      team,
      half: min <= 45 ? 1 : 2,
      player,
      assist,
      type: x.goal ? "goal" : x.target ? "save" : "miss",
      xg: x.xg,
      x: 77 + rand() * 12 + Math.min(9, 30 * (x.xg ?? 0)),
      y: 15 + rand() * 38,
    });
  }
  events.sort(
    (a, b) =>
      a.min - b.min || Number(a.type === "sub") - Number(b.type === "sub"),
  );
  return {
    seed,
    players,
    events,
    home,
    away,
    own,
    kickoff: "home",
    added: [0, 0],
    possession: Array.from({ length: 6 }, (_, i) => {
      const a = d.ball.slice(
          Math.round((i * 100) / 6),
          Math.round(((i + 1) * 100) / 6),
        ),
        p = Math.round((100 * (a.split("1").length - 1)) / a.length);
      return f.travel ? 100 - p : p;
    }),
    score: {
      home: f.travel ? r.away : r.home,
      away: f.travel ? r.home : r.away,
    },
  };
}
