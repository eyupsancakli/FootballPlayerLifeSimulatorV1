// The career owns the domestic calendar. This worker attributes its scores and runs the rest of the world.
importScripts("/engine32.js");
const DAY = 86400000;
let w,
  S,
  key,
  record,
  fixtures,
  at = 0,
  cups = {},
  archive = {},
  transfers = [],
  user,
  season,
  stamp;
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
function restore(data) {
  w = Object.assign(new World(), data.w);
  archive = data.archive;
  transfers = data.transfers;
  user = w.p[data.id];
}
async function checkpoint(id, value) {
  if (typeof indexedDB === "undefined") return;
  return new Promise((resolve) => {
    const req = indexedDB.open("fps32-world-cache", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("seasons");
    req.onerror = req.onblocked = () => resolve();
    req.onsuccess = () => {
      const db = req.result,
        t = db.transaction("seasons", value ? "readwrite" : "readonly"),
        store = t.objectStore("seasons");
      t.onabort = () => resolve();
      const op = value ? store.put(value, id) : store.get(id);
      op.onsuccess = () => resolve(op.result);
      op.onerror = () => resolve();
      db.close();
    };
  }).catch(() => {});
}
let guests = {};
function install() {
  if (season?.ledger != null) {
    w.cupTo = () => {};
    w.who = (_, i) => w.clubs[i] || guests[i] || { n: "–", lv: 12 };
  }
  for (const l of Object.values(w.lg)) l.at = l.n;
  w.nationalCup = function (country) {
    return this.clubs[cups[country]] || this.league(country, 1)[0];
  };
}
function register(a) {
  if (!a.club || a.club < 0) return;
  if (!user) {
    user = w.addMe({
      name: a.name,
      age: a.age,
      nation: a.nation,
      club: a.club,
      skills: a.skills,
      position: a.pos,
      until: a.until,
      wage: a.wage,
    });
  } else {
    const c = w.clubs[user.c];
    if (c.id !== a.club) {
      c.sq = c.sq.filter((p) => p !== user);
      w.level(c);
      user.c = a.club;
      w.clubs[a.club].sq.push(user);
    }
    Object.assign(user, {
      a: a.age,
      s: a.skills,
      pos: World.PO.indexOf(a.pos),
      w: a.wage,
      y: a.until,
      r: a.level,
    });
  }
  w.level(w.clubs[a.club]);
}
function addSeason(a) {
  // Retain original market rules while replaying archived seasons.
  w.dynamicBudgets = a.economy === 2;
  const top = new Set(a.top);
  for (const c of w.clubs) if (c) c.d = top.has(c.id) ? 1 : 2;
  w._n = null;
  // New saves normally use the existing draw. Replace a mismatched draw when migrating an older save.
  if (w.clubs.some((c) => c && !w.lg[c.c + c.d]?.t[c.id])) w.open();
  // Same draw as the career. Index 5 preserves the legacy ledger indices.
  if (a.eu) {
    if (World.CUPS.length === 5)
      World.CUPS.push({
        k: "EU3",
        cont: "Europe",
        name: "Confederation League",
        m: 0,
        ko: 16,
        take: {},
        guests: [],
        prize: [3, 0.4, 1.2],
      });
    if (w.cup.length === 5) w.cup.push({ k: "EU3", ko: [], at: 0 });
  } else {
    w.cup.length = Math.min(5, w.cup.length);
    World.CUPS.length = Math.min(5, World.CUPS.length);
  }
  season = a;
  if (a.ledger != null) {
    w.cursor33 = 0;
    for (const c of w.cup)
      Object.assign(c, { ids: [], t: {}, reach: {}, win: 0 });
  }
  register(a);
  install();
  at = 0;
  fixtures = null;
  cups = {};
  season = a;
}
function end() {
  if (w.seasonEnd) return;
  const home = w.clubs[season.club];
  const before = home?.cap;
  const R = w.endSeason();
  if (home && home.cap > before)
    R.ground = { id: home.id, before, cap: home.cap, name: home.std };
  const up = R.up.filter((i) => !["USA", "Mexico"].includes(w.clubs[i].c)),
    down = R.down.filter((i) => !["USA", "Mexico"].includes(w.clubs[i].c));
  R.up = up;
  R.down = down;
  for (const x of w.gone) archive[x.id] = x;
  for (const x of w.deals) if (x.t >= utc(w.year, 6, 1)) transfers.push(x);
}
function advance(time) {
  for (const d of [utc(w.year + 1, 1, 31), utc(w.year + 1, 2, 15)])
    if (w.now < d && d <= time) w.advance(d);
  if (time > w.now) w.advance(time);
}
function cupsUntil(a, limit) {
  if (!a.ledger) return;
  while (w.cursor33 < a.ledger.length) {
    const end = a.ledger.indexOf(";", w.cursor33);
    if (end < 0) throw Error("Invalid competition data");
    const [day, i, h, v, x, y, ko, win, min, goals, assists, rate, ...events] =
      a.ledger
        .slice(w.cursor33, end)
        .split(".")
        .map((x) => parseInt(x, 36));
    if (day > limit) return;
    const c = w.cup[i];
    for (const [id, opp, f, g] of [
      [h, v, x, y],
      [v, h, y, x],
    ]) {
      if (!c.t[id]) {
        c.ids.push(id);
        c.t[id] = [0, 0, 0, 0, 0, 0];
      }
      const t = c.t[id];
      if (!ko) {
        t[0]++;
        t[f > g ? 1 : f === g ? 2 : 3]++;
        t[4] += f;
        t[5] += g;
      } else if (ko === 1) c.reach[id] = (c.reach[id] || 0) + 1;
      const me = id === a.club && min;
      // Attribute the career's actual scorers once, using the supplied squad hook.
      if (a.eu && [0, 1, 5].includes(i) && w.clubs[id]) {
        const team = w.clubs[id],
          side = Number(id === v),
          list = new Map();
        for (let j = 0; j < events.length; j += 3)
          if (events[j] === side) {
            for (let o = 1; o <= 2; o++) {
              const p = w.p[events[j + o]];
              if (!p || p.me) continue;
              if (!list.has(p.id))
                list.set(p.id, { id: p.id, min: 90, goals: 0, assists: 0 });
              list.get(p.id)[o === 1 ? "goals" : "assists"]++;
            }
          }
        for (const p of [...team.xi, ...team.sq]) {
          if (list.size >= (me ? 10 : 11)) break;
          if (!p.me && !list.has(p.id) && (p.out || 0) <= w.now)
            list.set(p.id, {
              id: p.id,
              min: 90,
              goals: 0,
              assists: 0,
              cs: !g && p.pos <= 3,
            });
        }
        w.record(
          null,
          h,
          v,
          x,
          y,
          Array.from(list.values(), (q) => ({
            ...q,
            rating: Math.min(
              10,
              6.5 +
                0.22 * Math.sign(f - g) +
                q.goals * 0.72 +
                q.assists * 0.5 +
                (q.cs ? 0.35 : 0),
            ),
          })),
        );
      } else if (w.clubs[id])
        w.side(
          w.clubs[id],
          w.who(c, opp).lv,
          f,
          g,
          true,
          me ? goals : 0,
          me ? assists : 0,
        );
      if (me)
        w.record(null, h, v, x, y, [
          { id: user.id, min, goals, assists, rating: rate / 10, cs: !g },
        ]);
    }
    if (win) c.win = win;
    w.cursor33 = end + 1;
  }
}
// Inspect the existing world without consuming any random draws or changing team selection.
function choose766(a,old) {
  const home=w.clubs[a.club], prior=old&&w.p[old.id];
  if(old&&!prior&&!archive[old.id]&&!w.gone.some(x=>x.id===old.id))return {missing:old};
  const far=p=>{
    const c=w.clubs[p.c];
    return !!home && !!c && home.d!==c.d && Math.abs(home.lv-c.lv)>=3;
  };
  const gap=prior&&far(prior)?old.gap??a.day:undefined;
  if(prior&&(gap===undefined||a.day-gap<365))
    return {p:prior,gap,games:old.games.filter(g=>g.day<=a.day)};
  let best,score=Infinity;
  for(const p of w.p){
    if(!p||p.me||!p.c||p.id===old?.id||World.PO[p.pos]!==a.pos||Math.abs(p.a-a.age)>3||far(p))continue;
    const c=w.clubs[p.c];
    const value=(p.c===a.club?0:c.c===home?.c&&c.d===home?.d?3:6)+Math.abs(p.r-(user?.r??a.level))+Math.abs(p.a-a.age)*.6;
    if(value<score){score=value;best=p}
  }
  return best?{p:best,games:[]}:undefined;
}
function snapshot766(track){
  if(!track)return;
  if(track.missing)return track.missing;
  const {p,gap,games}=track, [apps,,goals,assists,sum]=p.st;
  return {id:p.id,name:p.n,club:p.c||0,age:p.a,pos:World.PO[p.pos],gap,games,
    stats:[apps,goals,assists,apps?Number((sum/apps).toFixed(2)):0]};
}
function run(a, final, track) {
  const until = a.day * DAY;
  const reports = new Map(a.games.map((g) => [g.day, g]));
  // Fixed ordering across weekly, daily and match-to-match advancement.
  while (at < fixtures.length) {
    const [day, h, v, x, y] = fixtures[at];
    const time = day * DAY;
    if (time > until) break;
    cupsUntil(a, day);
    const rival=track?.p;
    const before=rival&&(rival.c===h||rival.c===v)?rival.st.slice():null;
    if (h === a.club || v === a.club) {
      const g = reports.get(day);
      if (!g) break;
      advance(time);
      const c = w.clubs[h],
        k = c.c + c.d;
      if (g.list?.length)
        w.record(
          k,
          h,
          v,
          g.x,
          g.y,
          g.list.filter((q) => w.p[q.id]),
        );
      else {
        const b = w.clubs[v];
        w.note(k, h, v, g.x, g.y);
        w.side(c, b.lv, g.x, g.y, false);
        w.side(b, c.lv, g.y, g.x, false);
      }
    } else {
      advance(time);
      const c = w.clubs[h],
        b = w.clubs[v];
      w.note(c.c + c.d, h, v, x, y);
      w.side(c, b.lv, x, y, false);
      w.side(b, c.lv, y, x, false);
    }
    if(before&&rival.st[0]>before[0]&&!track.games.some(g=>g.day===day)){
      track.games.push({day,club:rival.c,against:rival.c===h?v:h,goals:rival.st[2]-before[2],assists:rival.st[3]-before[3]});
      track.games.sort((a,b)=>a.day-b.day);
      track.games=track.games.slice(-6);
    }
    at++;
  }
  cupsUntil(a, a.day);
  // Advance only at calendar boundaries for reproducible random streams.
  for (const date of [utc(w.year + 1, 1, 31), utc(w.year + 1, 2, 15)])
    if (w.now < date && date <= until) w.advance(date);
  if (final) {
    if (at !== fixtures.length) throw Error("Missing fixture");
    end();
  }
}
function squad(c) {
  if (!c) return [];
  const used = new Set(),
    out = [];
  const sorted = c.sq
    .filter((p) => !p.me)
    .sort(
      (a, b) =>
        Number((a.out || 0) > w.now) - Number((b.out || 0) > w.now) ||
        b.r - a.r,
    );
  for (let j = 0; j < 4; j++)
    for (const [pos, count] of World.PLACES.entries()) {
      if (j >= count) continue;
      const p = sorted.find((p) => p.pos === pos && !used.has(p));
      if (p) {
        used.add(p);
        out.push([p, World.PO[pos]]);
      }
    }
  for (const pos of World.PO) {
    const min = pos === "CB" ? 2 : 1;
    while (out.filter((x) => x[1] === pos).length < min) {
      const last = out.findLast(
        (x) =>
          out.filter((z) => z[1] === x[1]).length > (x[1] === "CB" ? 2 : 1),
      );
      if (!last) break;
      last[1] = pos;
    }
  }
  for (const p of sorted)
    if (!used.has(p) && out.length < 25) out.push([p, World.PO[p.pos]]);
  return out.map(([p, position], index) => ({
    id: String(p.id),
    clubId: c.id,
    index,
    name: p.n,
    nation: p.nat,
    position,
    age: p.a,
    rating: p.r,
    potential: p.r,
    attributes: Object.fromEntries(World.SK.map((k, i) => [k, p.s[i]])),
    joined: p.born || 2026,
  }));
}
async function sync(m) {
  if (!S)
    S = await fetch("/world_start.json", {
      cache: "no-store",
      signal: globalThis.AbortSignal?.timeout?.(20000),
    }).then((r) => {
      if (!r.ok) throw Error("Database unavailable");
      return r.json();
    });
  if (m.guests)
    guests = Object.fromEntries(
      Object.entries(m.guests).map(([id, t]) => [
        id,
        { n: t.name, c: t.country, lv: t.level, id: +id },
      ]),
    );
  if (m.labels)
    for (const row of S.clubs) {
      const v = m.labels[row[0] - 1];
      row[1] = v[0];
      row[6] = v[1];
    }
  const years = m.years,
    a = years.at(-1),
    id = m.id;
  if (
    !w ||
    key !== id ||
    (w.year === a.year &&
      (season.signature !== m.signature ||
        !(a.ledger || "").startsWith(season.ledger || ""))) ||
    w.year > a.year ||
    record > a.day ||
    (w.year === a.year &&
      (stamp !==
        JSON.stringify(a.games.slice(0, JSON.parse(stamp || "[]").length)) ||
        (w.seasonEnd && !a.end)))
  ) {
    key = id;
    user = null;
    archive = {};
    transfers = [];
    record = 0;
    season = null;
    stamp = "[]";
    const saved = years.length > 1 ? await checkpoint(id) : undefined;
    if (saved && saved.signature === m.signature && saved.w.year === a.year) {
      restore(saved);
      addSeason(a);
    } else {
      w = World.create(S, { seed: m.seed, year: years[0].year });
      addSeason(years[0]);
    }
  }
  if (m.labels)
    for (const c of w.clubs)
      if (c) {
        const v = m.labels[c.id - 1];
        c.n = v[0];
        c.city = v[1];
        if (v[2]) c.std = v[2];
      }
  let track766;
  for (const row of years) {
    if (row.year < w.year) continue;
    if (!fixtures || row.year !== a.year || row.end) {
      postMessage({
        request: m.request,
        calendar: row.year,
        levels: w.clubs.map((c) => (c ? +c.lv.toFixed(1) : 0)),
      });
      const data = await new Promise((r) => (calendar = r));
      fixtures = data.fixtures;
      cups = data.cups;
    }
    if(m.track766&&row.year===a.year)track766=choose766(a,m.opponent766);
    run(row, row.year < a.year || row.end,track766);
    if (row.year < a.year) {
      const next = years.find((x) => x.year === row.year + 1);
      const t = new Set(next.top);
      for (const c of w.clubs) if (c) c.nx = t.has(c.id) ? 1 : 2;
      w.summer();
      for (const x of w.gone) archive[x.id] = x;
      addSeason(next);
      if (next.year === a.year) {
        delete w.nationalCup;
        delete w.who;
        delete w.cupTo;
        try {
          await checkpoint(id, {
            w,
            archive,
            transfers,
            id: user?.id,
            signature: m.signature,
          });
        } finally {
          install();
        }
      }
    }
  }
  season.ledger = a.ledger;
  season.signature = m.signature;
  record = a.day;
  stamp = JSON.stringify(a.games);
  const news = [];
  if (w.jan)
    news.push([
      "Winter " + a.year,
      w.deals.filter((x) => x.t >= utc(a.year + 1, 1, 1)).length +
        " transfers in January",
    ]);
  if (years.length > 1) {
    news.push([
      "Summer " + a.year,
      w.deals.filter((x) => x.t >= utc(a.year, 6, 1) && x.t < utc(a.year, 9, 1))
        .length + " summer transfers",
    ]);
    const boys = w.fresh.filter((x) => x.y === a.year && x.c === a.club);
    if (boys.length)
      news.push([
        "Academy " + a.year,
        boys
          .map((x) => w.p[x.id]?.n)
          .filter(Boolean)
          .join(", ") + " · Academy intake",
      ]);
  }
  for (const p of w.clubs[a.club]?.sq || [])
    if (p.last) news.push(["Retirement " + p.id, p.n + " · Final season"]);
  for (const t of w.deals)
    if (
      m.follows.includes(t.p) ||
      m.clubs.includes(t.to) ||
      m.clubs.includes(t.f)
    )
      news.push(["Move " + t.p + " " + t.t, t.n + " → " + w.clubs[t.to].n]);
  for (const i of m.follows)
    if (archive[i] || w.p[i]?.last)
      news.push([
        "Retirement " + i,
        (archive[i]?.n || w.p[i].n) + " · Final season",
      ]);
  const pools = {};
  for (const i of new Set([a.club, m.next, m.euroNext]))
    if (i > 0 && !w.seasonEnd) {
      const group = squad(w.clubs[i]);
      if (group.length >= 20) pools[i] = group;
    }
  const euroRoster =
    m.euroIds &&
    Object.fromEntries(
      m.euroIds
        .filter((i) => i > 0)
        .map((i) => {
          const c = w.clubs[i];
          return [
            i,
            [...new Set([...c.xi, ...c.sq])]
              .filter((p) => p.pos && !p.me && (p.out || 0) <= w.now)
              .slice(0, 10)
              .map((p) => [
                p.id,
                p.n,
                +(
                  [0, 0.12, 0.12, 0.2, 0.3, 0.6, 1.2, 2, 2, 3][p.pos] *
                  (p.s[1] / 12) ** 1.6
                ).toFixed(3),
                +(
                  [0, 0.7, 0.7, 0.2, 0.6, 1.2, 2.2, 2, 2, 1.2][p.pos] *
                  ((p.s[2] + p.s[10]) / 24) ** 1.2
                ).toFixed(3),
              ]),
          ];
        }),
    );
  return {
    opponent766:snapshot766(track766),
    ground: w.seasonEnd ? w.report.ground : undefined,
    euroRoster,
    pools,
    news,
    me: user?.id,
    awards: w.seasonEnd ? w.report.awards.filter((x) => x.id === user?.id) : [],
  };
}
function view(q) {
  const person = (p) =>
    p && {
      id: p.id,
      n: p.n,
      nat: p.nat,
      a: p.a,
      c: p.c,
      pos: World.PO[p.pos],
      level: Math.round(p.r * 5),
      value: p.c ? w.value(p) : 0,
      y: p.y,
      st: p.st,
      ct: p.ct,
      me: p.me,
      last: p.last,
    };
  const list = (ps, n = 60) => ps.filter(Boolean).slice(0, n).map(person);
  const player = w.p[q.player],
    c = w.clubs[q.club];
  if (q.player) {
    if (!player)
      return {
        retired: archive[q.player] || w.gone.find((x) => x.id === q.player),
      };
    const p = player,
      club = w.clubs[p.c];
    return {
      player: {
        ...person(p),
        s: p.s,
        w: p.w,
        traits: w.traits(p),
        character: w.char(p),
        body: w.body(p),
        positions: w.knows(p),
        stars: w.stars(p, club),
        future: w.stars({ ...p, r: p.pot }, club),
        history: [
          ...w.past({ ...p, a0: p.a0 ?? p.a - (w.year - 2026) }),
          ...p.h,
        ].reverse(),
        caps: p.caps,
        cg: p.cg,
        aw: p.aw,
        mv: p.mv || [],
        injured: p.out > w.now,
      },
      weights: World.WT[World.PO[p.pos]],
    };
  }
  if (q.mode === "Summer") return {};
  const deals = [
    ...transfers,
    ...w.deals.filter((x) => x.t >= utc(w.year, 6, 1) && !w.seasonEnd),
  ];
  if (c) {
    const { sq, by, xi, ...info } = c;
    const table = w.table(c.c, c.d),
      rank = table.findIndex((t) => t.id === c.id);
    return {
      club: {
        ...info,
        afterBooks: !!w.seasonEnd,
        rank: rank + 1,
        points: table[rank].pts,
        modelText: World.MODELS[c.model]?.text,
        estimate: w.forecast(c),
        squad: list(sq),
        lines: [
          [7, 8, 9],
          [4, 5, 6],
          [0, 1, 2, 3],
        ].map((group) => {
          const a = xi.filter((p) => group.includes(p.pos));
          return Math.round(
            (5 * a.reduce((v, p) => v + p.r, 0)) / Math.max(1, a.length),
          );
        }),
        deals: deals
          .filter((t) => t.f === c.id || t.to === c.id)
          .slice(-40)
          .reverse(),
        legends: w.legends.filter((x) => x.cid === c.id).slice(-10),
      },
    };
  }
  const country = q.country || "England",
    division = q.tier || 1,
    continent = World.CONT[country],
    cup = w.cup[q.cup || 0],
    K = World.CUPS[q.cup || 0];
  const result = {
    continent,
    cups: World.CUPS.slice(0, w.cup.length).map((x) => x.name),
  };
  if (q.text?.trim().length >= 2) {
    const x = w.search(q.text, 50);
    return { players: list(x.players), clubs: x.clubs.map((c) => c.id) };
  }
  if (q.mode === "Season")
    return {
      ...result,
      report: w.report,
      awards: w.report?.awards,
      year: w.report?.year,
      own: user?.id,
    };
  if (q.mode === "Continental")
    return {
      ...result,
      table: w.cupTable(cup).map((t) => ({ ...t, n: w.who(cup, t.id).n })),
      win: cup.win ? w.who(cup, cup.win).n : null,
    };
  if (q.mode === "Prizes")
    return {
      ...result,
      awards: w.awards,
      own: user?.id,
      race: w.seasonEnd
        ? []
        : ["goals", "assists", "clean", "rating"].map((k) => ({
            k,
            leaders: list(w.rank(k, { country, division }, 3).map((x) => x.p)),
          })),
    };
  if (q.mode === "Transfers and news") {
    const group = q.group;
    if (group === "Retired")
      return {
        gone: Object.values(archive)
          .reverse()
          .sort((a, b) => b.y - a.y || b.best - a.best)
          .slice(0, 100),
      };
    const local35 = (id) =>
      w.clubs[id]?.c === country && w.clubs[id]?.d === division;
    if (group === "New talents")
      return {
        players: list(
          w.fresh
            .map((x) => w.p[x.id])
            .filter((p) => p && (q.global35 || local35(p.c)))
            .sort((a, b) => b.r - a.r),
          Infinity,
        ),
      };
    if (group === "Free agents")
      return { players: list([...w.free].sort((a, b) => b.r - a.r)) };
    if (group === "Expiring")
      return {
        players: list(
          w.p
            .filter(
              (p) => p?.c && p.y === w.year + 1 && (q.global35 || local35(p.c)),
            )
            .sort((a, b) => b.r - a.r),
          Infinity,
        ),
      };
    const selected = deals.filter((t) =>
      group === "Following"
        ? q.follows.includes(t.p) ||
          q.clubs.includes(t.to) ||
          q.clubs.includes(t.f)
        : group === "Your club"
          ? t.f === q.own || t.to === q.own
          : group === "Country"
            ? local35(t.to) || local35(t.f)
            : group === "Last season"
              ? t.t >= utc(w.year - 1, 6, 1) && t.t < utc(w.year, 6, 1)
              : t.t >= utc(w.year - 1, 6, 1),
    );
    return {
      deals: selected.sort((a, b) => b.fee - a.fee).slice(0, 100),
      count: selected.length,
      sum: selected.reduce((v, t) => v + t.fee, 0),
    };
  }
  if (q.mode === "Following")
    return {
      players: list(q.follows.map((i) => w.p[i])),
      clubs: q.clubs,
      gone: q.follows.map((i) => archive[i]).filter(Boolean),
    };
  const scope =
    q.scope === "World"
      ? { all: 1 }
      : q.scope === "Continent"
        ? { continent, all: 1 }
        : q.scope === "Cup"
          ? { cup: K.k }
          : { country, division };
  const rank = (kind, n) =>
    w
      .rank(kind, { ...scope, u21: q.young }, scope.cup ? 20000 : n)
      .map((x) => x.p)
      .filter((p) => !scope.cup || cup.ids.includes(p.c))
      .slice(0, n);
  if (q.mode === "Team of the season")
    return {
      ...result,
      players: list(
        [0, 1, 2, 3, 3, 4, 5, 6, 7, 8, 9].map(
          (pos, i) =>
            w.rank("rating", { country, division, pos }, 2)[i === 4 ? 1 : 0]?.p,
        ),
      ),
    };
  return { ...result, players: list(rank(q.kind || "goals", 50)) };
}
let calendar,
  queue = Promise.resolve();
onmessage = ({ data: m }) => {
  if (m.calendarResult) {
    calendar(m.calendarResult);
    return;
  }
  queue = queue.then(async () => {
    try {
      const data = m.years ? await sync(m) : view(m);
      postMessage({ request: m.request, data });
    } catch (e) {
      if (m.years) w = null;
      postMessage({ request: m.request, error: String(e) });
    }
  });
};
