import { guestNames } from "./european_cups.ts";
import { euroClub } from "./europe.ts";
import type { Slot } from "./engine.ts";
import type { Report } from "./match.ts";
import { squad } from "./world.ts";
import { clubFor } from "./start.ts";
export const sides = ["home", "away"] as const;
type Side = (typeof sides)[number];
type Player = {
  pid?: number;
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
    passing: Record<string, number> = {},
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
      club =
        !mine && f!.rival <= -1001
          ? euroClub(f!.rival)!
          : clubFor(mine ? r.clubId! : f!.rival)!,
      pool =
        r.cast?.[club.id]?.map(([pid, position, rating, passing], index) => ({
          id: String(pid),
          index,
          position,
          rating,
          attributes: { passing },
          name: s.living?.people[pid]?.[0] ?? "—",
          nation: s.living?.people[pid]?.[1] ?? "",
        })) ??
        (club.id <= -1001
          ? order.concat(["CB"], order, ["CB"]).map((position, index) => {
              const [first, last] = guestNames[
                club.country as keyof typeof guestNames
              ].map((s: string) => s.split(" ")) as [string[], string[]];
              const n = index - club.id;
              return {
                index,
                position,
                id: "g" + n,
                rating: club.level,
                attributes: { passing: club.level },
                nation: club.country,
                name:
                  first[n % first.length] +
                  " " +
                  last[(n + Math.floor(n / first.length)) % last.length],
              };
            })
          : squad(club, s.seed, r.broadcast!)),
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
      passing[id] = a?.attributes["passing"] ?? 10;
      players[id] = {
        pid: i === -1 ? s.living?.me : r.cast && a ? Number(a.id) : undefined,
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
      clubId: club.id,
      name: club.name,
      color: mine ? "#c0fa39" : "#ffa06a",
      keeper: mine ? "#f7dd60" : "#eef7ff",
      lineup,
      subs,
    };
  }
  const home = team("home"),
    away = team("away");
  function pick(side: Side, m: number, exclude = "", shot = false) {
    const ids = Object.keys(players).filter((k) => {
      const p = players[k]!;
      return (
        p.team === side &&
        p.on < m &&
        p.off >= m &&
        k !== "you" &&
        k !== exclude &&
        (r.model !== 2 ||
          shot ||
          exclude ||
          !events.some((e) => e.type === "yellow" && e.player === k)) &&
        p.pos !== "GK"
      );
    });
    if (!ids.length) return "";
    if (shot && r.model === 2) {
      const pool = ids.flatMap(
        (id) =>
          Array(
            ({ ST: 10, LW: 6, RW: 6, AM: 5, CM: 3 } as Record<string, number>)[
              players[id]!.pos
            ] ?? 1,
          ).fill(id) as string[],
      );
      return pool[Math.floor(rand() * pool.length)]!;
    }
    return ids[Math.floor(rand() * ids.length)]!;
  }
  for (const e of d.events.filter((e) => e.label.startsWith("Yellow"))) {
    const team = e.away ? opp : own;
    const player = e.label.includes("You") ? "you" : pick(team, e.minute);
    if (!player) continue;
    events.push({
      team,
      min: e.minute,
      half: e.minute <= 45 ? 1 : 2,
      type: "yellow",
      player,
    });
  }
  for (const x of r.shots) {
    const team = x.away ? opp : own,
      min = x.minute,
      player = ["Shot", "Goal"].includes(x.role)
        ? "you"
        : pick(team, min, "", true),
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
  // Account for off-ball players without drawing from either the shot or career stream.
  state = seed ^ 0x26acc;
  const blank = () => ({
    passes: 0,
    completed: 0,
    tackles: 0,
    saves: 0,
    chances: 0,
    onTarget: 0,
    xg: 0,
    fouls: 0,
    offsides: 0,
    corners: 0,
    yellow: 0,
    red: 0,
  });
  const totals = { home: blank(), away: blank() };
  const metrics: Record<string, ReturnType<typeof blank> & { rating: number }> =
    {};
  const ids = Object.keys(players);
  for (const id of ids) metrics[id] = { ...blank(), rating: 0 };
  const active = (side: Side, min: number) =>
    ids.filter((id) => {
      const p = players[id]!;
      return p.team === side && p.on < min && p.off >= min;
    });
  for (const e of events) {
    const a = metrics[e.player]!;
    if (e.type === "yellow" || e.type === "red") {
      a[e.type]++;
      a.fouls++;
    }
    if (e.xg === undefined) continue;
    a.xg += e.xg;
    if (e.type !== "miss") a.onTarget++;
    if (e.assist) metrics[e.assist]!.chances++;
    if (e.type === "save") {
      const keeper = active(e.team === "home" ? "away" : "home", e.min).find(
        (id) => players[id]!.pos === "GK",
      );
      if (keeper) metrics[keeper]!.saves++;
    }
    if (e.type !== "goal" && rand() < (e.type === "save" ? 0.65 : 0.27))
      a.corners++;
  }
  for (const [i, bit] of [...d.ball].entries()) {
    const minute = Math.ceil(((i + 1) * 90) / d.ball.length);
    const attack = active(bit === "1" ? own : opp, minute).filter(
      (id) => id !== "you",
    );
    const defenders = active(bit === "1" ? opp : own, minute).filter(
      (id) => players[id]!.pos !== "GK",
    );
    const defend = defenders.filter((id) => id !== "you");
    const any = (arr: string[]) => arr[Math.floor(rand() * arr.length)]!;
    const front = active(bit === "1" ? own : opp, minute).filter((id) =>
      /^(ST|LW|RW|AM)$/.test(players[id]!.pos),
    );
    const backs = defend.filter((id) =>
      /^(DM|CB|LB|RB)$/.test(players[id]!.pos),
    );
    const build = attack.filter((id) =>
      /^(DM|CM|CB|AM)$/.test(players[id]!.pos),
    );
    if (front.length && rand() < 0.04) metrics[any(front)]!.offsides++;
    if (rand() < 0.18) metrics[any(defenders)]!.fouls++;
    const attempts = 5 + Math.floor(rand() * 8);
    for (let j = 0; j < attempts; j++) {
      const id = any(build.length && rand() < 0.27 ? build : attack),
        a = metrics[id]!;
      a.passes++;
      if (
        rand() <
        0.72 + 0.009 * passing[id]! + (players[id]!.pos === "CB" ? 0.065 : 0)
      )
        a.completed++;
      else if (rand() < 0.19)
        metrics[any(backs.length && rand() < 0.55 ? backs : defend)]!.tackles++;
    }
  }
  for (const id of ids) {
    const p = players[id]!,
      a = metrics[id]!,
      total = totals[p.team];
    if (id === "you") {
      for (const field of [
        "passes",
        "completed",
        "saves",
        "tackles",
        "chances",
      ] as const)
        a[field] = d[field];
      a.rating = r.rating;
    } else if (p.on < p.off) {
      const conceded = events.filter(
        (e) =>
          e.team !== p.team &&
          e.type === "goal" &&
          e.min > p.on &&
          e.min <= p.off,
      ).length;
      const defensive = /^(GK|CB|LB|RB)$/.test(p.pos);
      const score =
        6.35 +
        p.goals * 0.95 +
        p.assists * 0.59 +
        a.chances * 0.075 +
        a.saves * 0.19 +
        a.tackles * 0.105 +
        (a.completed - 0.8 * a.passes) * 0.026 +
        (p.goals - a.xg) * 0.28 -
        a.yellow * 0.24 -
        a.red * 1.65 -
        a.fouls * 0.035 +
        (defensive
          ? conceded
            ? -0.22 * conceded
            : p.off - p.on >= 60
              ? 0.38
              : 0
          : 0);
      a.rating = Math.round(Math.max(3, Math.min(10, score)) * 10) / 10;
    }
    for (const key of Object.keys(total) as (keyof typeof total)[])
      total[key] += a[key];
  }
  return {
    metrics,
    totals,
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
