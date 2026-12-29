import {finish47,playerValue47,clubStanding47} from "./review47.ts"
import {money as exactMoney47} from "@fpls/simulator"
import {fixtureDay as firstFixture75} from "@fpls/simulator"
import {gameDay as date75} from "./language.ts"
import {overall} from "./playerLog.ts"
import "./Ground.css";
import { Ground } from "./Ground.tsx";
import { currentLanguage } from "./language.ts";
import { groundWords } from "./ground.ts";
import { CupSummary } from "./Europe.tsx";
import { Pager35, Team35 } from "./Shared35.tsx";
import { Crest } from "./Crest.tsx";
import { getClub } from "./identity33.ts";
import { useEffect, useState } from "react";
import {
  type Slot,
  clubFor,
  countries,
  disciplines,
  schedule,
} from "@fpls/simulator";
import { tx, countryName, localeTag } from "./language.ts";
import { Flag, usePage } from "./Navigation.tsx";
import { askWorld } from "./worldBridge.ts";
import "./living.css";
export const sections32 = [
  "Best players",
  "Transfers and news",
  "Prizes",
  "Following",
  "Team of the season",
];
const euro = (locale: string) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });
const currencies = new Map<string, Intl.NumberFormat>();
function money(n: number) {
  const language = localeTag();
  if (!currencies.has(language)) currencies.set(language, euro(language));
  return currencies.get(language)!.format(n);
}
const year = (y: number) => y - 1 + "/" + String(y).slice(-2);
const avg = (a: number[]) => (a[0] ? (a[4]! / a[0]).toFixed(2) : "–");
const sum = (a: number[], b: number[]) => a.map((x, i) => x + b[i]!);
function skillBars(a: number[], b?: number[]) {
  return <div className="skills76">
    {["Shooting","Technique","Passing","Defending","Strength","Speed"].map((key,i) =>
      <div key={key}>
        <strong>{tx(key)}</strong>
        <progress aria-label={tx(key)} max={80} value={a[i]} />
        {b && <progress aria-label={tx("You")+" · "+tx(key)} max={80} value={b[i]} />}
      </div>)}
  </div>
}
function shape(s: number[]) {
  return [
    s[1]!,
    (s[3]! + s[10]!) / 2,
    s[2]!,
    (s[4]! + s[5]!) / 2,
    s[6]!,
    s[0]!,
  ].map((x) => x * 4);
}
export function Living({
  s,
  mode,
  initial = "",
  save,
  open,
  go,
}: {
  s: Slot;
  mode: string;
  initial?: string;
  save: (a: Slot) => void;
  open: (x: string) => void;
  go?: () => void;
}) {
  const l = s.living!,
    own = s.career!.active.id,
    board = schedule(s);
  const [type, num] = mode.split("/"),
    player = type === "Player" ? Number(num) : 0,
    club = type === "Club" ? Number(num) : 0;
  const [tab, setTab] = usePage("worldTab", "Overview"),
    [country, setCountry] = usePage(
      "country",
      countries.includes(board.club.country)
        ? board.club.country
        : s.profile && countries.includes(s.profile.nation)
          ? s.profile.nation
          : "England",
    ),
    [tier, setTier] = usePage("tier", board.tier || 1);
  const [text, search] = usePage(
      "query32" + mode,
      mode === "Football world" ? initial : "",
    ),
    [scope, setScope] = usePage("scope32", "League"),
    [kind, setKind] = usePage(
      "kind32",
      mode === "Football world" ? "value" : "goals",
    ),
    [group, setGroup] = usePage("news32", "Biggest transfers"),
    [young, setYoung] = usePage("young32", false),
    [cup, setCup] = usePage("cup32", 0),
    [season, setSeason] = usePage("prize32", 0);
  const [sort, order] = usePage("sort32", "Position"),
    [desc, flip] = usePage("desc32", false);
  const [allRetired,showRetired]=useState(false)
  const [tick, retry] = useState(0),
    [res, set] = useState<any>();
  const [global35, globalSet] = usePage("global35", false),
    [showSearch, show] = usePage("show35" + mode, false),
    [cursor, turn] = usePage("cursor35" + mode, "");
  const query = JSON.stringify({
    global35,
    mode,
    player,
    club,
    own,
    country: countries.includes(country) ? country : "England",
    tier,
    group,
    scope,
    kind,
    young,
    text,
    follows: l.follows,
    clubs: l.clubs,
    cup,
    day: s.today,
    games: s.games,
    year: s.year,
    tick,
  });
  useEffect(() => {
    let ok = true;
    const id = setTimeout(
      () =>
        askWorld(JSON.parse(query)).then(
          (data) => {
            if (ok) set({ query, data });
          },
          () => {
            if (ok) set({ query });
          },
        ),
      text ? 120 : 0,
    );
    return () => {
      ok = false;
      clearTimeout(id);
    };
  }, [query]);
  const d = res?.query === query ? res.data : null;
  const team = (id: number) =>
    id > 0 && id <= 736 ? (
      <button className="link32" onClick={() => open("Club/" + id)}>
        <Crest i={id} /> {clubFor(id)?.name ?? "–"}
      </button>
    ) : id ? (
      <Team35 id={id} name={getClub(id)?.name} />
    ) : (
      tx("Free agent")
    );
  const who = (id: number, n: string, nat?: string) => (
    <button
      className="link32"
      onClick={() => open(id === l.me ? "Player details" : "Player/" + id)}
    >
      <Flag name={nat} size={19} /> {n}
    </button>
  );
  const tabs = (items: string[], on: string, choose: (k: string) => void) => (
    <div className="controls32">
      {items.map((k) => (
        <button key={k} aria-pressed={on === k} onClick={() => choose(k)}>
          {tx(k)}
        </button>
      ))}
    </div>
  );
  const metrics = (obj: Record<string, string | number>) => (
    <div className="numbers32">
      {Object.entries(obj).map(([k, v]) => (
        <div key={k}>
          <strong>{v}</strong>
          {tx(k)}
        </div>
      ))}
    </div>
  );
  const line = (key: string, v: any) => (
    <div className="row32" key={key}>
      <span>{tx(key)}</span>
      <b>{v}</b>
    </div>
  );
  const list = club ? l.clubs : l.follows,
    id = club || player,
    has = list.includes(id);
  const follow = (
    <button
      aria-pressed={has}
      onClick={() =>
        save({
          ...s,
          revision: s.revision + 1,
          living: {
            ...l,
            [club ? "clubs" : "follows"]: has
              ? list.filter((i) => i !== id)
              : [...list, id],
          },
        })
      }
    >
      {has ? "★ " + tx("Following") : "☆ " + tx("Follow")}
    </button>
  );
  const moves = (items: any[]) =>
    items.length ? (
      items.map((t, i) => (
        <div key={i} className="row32">
          <div>
            {who(t.p, t.n)}
            <br />
            {team(t.f)} → {team(t.to)} ·{" "}
            {new Date(t.t).toLocaleDateString(localeTag(), { timeZone: "UTC" })}
          </div>
          <b>{money(t.fee)}</b>
        </div>
      ))
    ) : (
      <p>{tx("No transfers yet")}</p>
    );
  const p = d?.player,
    c = d?.club;
  function profile() {
    if (!p)
      return d.retired ? (
        <section>
          <h2>{d.retired.n}</h2>
          <p>
            {tx("Retired")} · {d.retired.y} · {d.retired.after}
          </p>
          {team(d.retired.cid)}
          {metrics({
            Matches: d.retired.ap,
            Goals: d.retired.g,
            Assists: d.retired.as,
            Prizes: d.retired.aw,
          })}
          {follow}
        </section>
      ) : (
        <p>{tx("No data")}</p>
      );
    const known =
      p.c === own ||
      s.reports.some(
        (r) => r.clubId && r.cast?.[r.clubId]?.some((row) => row[0] === p.id),
      );
    const mine = disciplines.map((k) => s.career!.bio.attributes[k]!),
      skills = p.s.map((x: number) => (known ? x : Math.round(x / 2) * 2));
    // AI profiles carry simulated lifetime caps only. Never assign them to a season.
    const internationals = p.me ? s.international?.campaigns
      .filter(c => c.year === s.year).flatMap(c => c.games).filter(g => g.minutes > 0) : undefined;
    const compare = tab === "Compare with you",
      a = sum(p.st, p.ct);
    return (
      <>
        <section className="hero32">
          <Crest i={p.c} shirt={p.pos} size={88} />
          <div>
            <h2>{p.n}</h2>
            <span className="nation76"><Flag name={p.nat} /> {countryName(p.nat)}</span> · {p.a} · {team(p.c)}
            <br />
            {p.character} · {p.body.h} cm · {p.body.foot}{" "}
            {p.injured ? " · " + tx("Injured") : ""}
          </div>
          {metrics({
            Overall: p.me&&s.career?overall(s):p.level,
            Value: (p.me?exactMoney47(playerValue47(s,p)):money(p.value)),
            "Wage a week": p.c ? "≈" + money(p.w) : "–",
            Contract: p.c ? p.y : "–",
          })}
        </section>
        <div className="row32">
          {tabs(["Overview", "Career", "Compare with you"], tab, setTab)}
          {follow}
        </div>
        {tab === "Career" ? (
          <div className="grid32">
            <section>
              <h3>{tx("All seasons")}</h3>
              {p.history.map(([y,i,m,g,a,r]:number[],j:number)=><div className="history75" key={j}>
                <strong>{year(y!)}</strong>{team(i!)}
                {["Matches","Minutes","Goals","Assists","Rating"].map((k,n)=><span key={k}><small>{tx(k)}</small>{[m,"–",g,a,r||"–"][n]}</span>)}
              </div>)}
              {line(
                "Total",
                p.history
                  .reduce(
                    (a: number[], r: number[]) => sum(a, r.slice(2, 5)),
                    [0, 0, 0],
                  )
                  .join(" · "),
              )}
              {!p.me && p.caps != null && line("National team", p.caps + " " + tx("Matches") + " · " + (p.cg ?? 0) + " " + tx("Goals"))}
              <small>{tx("Before 2026/27 · Simulated background")}</small>
            </section>
            <section>
              <h3>{tx("This season")}</h3>
              <div className="scroll32"><table className="stats47"><thead><tr>{["Competition","Matches","Goals","Assists","Rating"].map(t=><th key={t}>{tx(t)}</th>)}</tr></thead>
              <tbody>{[p.st,p.ct].map((row,i)=><tr key={i}><th>{tx(i?"Continental":"League")}</th><td>{row[0]}</td><td>{row[2]}</td><td>{row[3]}</td><td>{avg(row)}</td></tr>)}
              <tr><th>{tx("National team")}</th>{internationals ? <>
                <td>{internationals.length}</td>
                <td>{internationals.reduce((n,g)=>n+g.goals,0)}</td>
                <td>{internationals.reduce((n,g)=>n+g.assists,0)}</td>
                <td>{internationals.length ? (internationals.reduce((n,g)=>n+g.rating,0)/internationals.length).toFixed(2) : "–"}</td>
              </> : <td colSpan={4}>{tx("No season data")}</td>}</tr></tbody></table></div>
              {p.pos==="GK"&&line("Clean sheets",String(p.st[5]??"—"))}
              {p.aw.length>0&&<h3>{tx("Prizes")}</h3>}
              {p.aw.map((x: any[], i: number) => (
                <p key={i}>
                  {x
                    .map((v) => (typeof v === "string" ? tx(v) : v))
                    .join(" · ")}
                </p>
              ))}
              {(p.mv.length>0||p.history.some((row:number[],i:number)=>row[1]&&p.history[i+1]?.[1]&&row[1]!==p.history[i+1][1]))&&<h3>{tx("Transfers")}</h3>}
              {!p.mv.length?p.history.map(([y,i]:number[],j:number)=>{
                const previous=p.history[j+1]?.[1]
                return previous&&i&&previous!==i?<div className="row32" key={j}>{year(y!)} {team(previous)} → {team(i)}</div>:null
              }):moves(
                p.mv.map(([t, f, to, fee]: number[]) => ({
                  p: p.id,
                  n: p.n,
                  t,
                  f,
                  to,
                  fee,
                })),
              )}
            </section>
          </div>
        ) : (
          <div className="grid32">
            <section>
              <h3>{tx("Skills")}</h3>
              <p>
                {known ? tx("Skills") : tx("Estimated skills")} ·{" "}
                {tx("Key for position")} ◆ {compare ? " / " + tx("You") : ""}
              </p>
              <div className="skills32">
                {disciplines.map((k, i) =>
                  k === "goalkeeping" && p.pos !== "GK" && !compare ? null : (
                    <div key={k} className={d.weights[k] >= 2 ? "key32" : ""}>
                      <div>
                        {d.weights[k] >= 2 ? "◆ " : ""}
                        {tx(k[0]!.toUpperCase() + k.slice(1))}{" "}
                        <b>
                          {known ? "" : "≈"}
                          {Math.round(skills[i] * 5)}
                          {compare ? " / " + Math.round(mine[i]! * 5) : ""}
                        </b>
                      </div>
                      <meter min={0} max={100} value={skills[i] * 5} />
                    </div>
                  ),
                )}
              </div>
              <p>{p.traits.join(" · ")}</p>
              {line(
                "Potential",
                "★".repeat(p.future) + "☆".repeat(5 - p.future),
              )}
            </section>
            <section>
              <h3>{tx(compare ? "Compare with you" : "Profile")}</h3>
              {skillBars(shape(skills), compare ? shape(mine) : undefined)}
              {compare ? (
                <p>
                  {p.n} · <b className="key32">{tx("You")}</b>
                </p>
              ) : (
                <div className="pitch32">
                  {[
                    "GK",
                    "RB",
                    "CB",
                    "LB",
                    "DM",
                    "CM",
                    "AM",
                    "RW",
                    "ST",
                    "LW",
                  ].map((k, i) => (
                    <span
                      key={k}
                      style={{
                        left: [9, 25, 25, 25, 41, 53, 66, 79, 91, 79][i] + "%",
                        top: [50, 84, 50, 16, 50, 50, 50, 84, 50, 16][i] + "%",
                      }}
                    >
                      {p.positions[k] ? (
                        <b
                          title={p.positions[k] + "%"}
                          className={p.pos === k ? "key32" : ""}
                        >
                          {k}
                        </b>
                      ) : (
                        "•"
                      )}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
        <section>
          {metrics({
            Matches: a[0]!,
            Goals: a[2]!,
            Assists: a[3]!,
            Minutes: a[1]!,
            "Yellow cards": a[6]!,
            Rating: avg(a),
          })}
        </section>
      </>
    );
  }
  function clubPage() {
    if (!c) return <p>–</p>;
    const standing=clubStanding47(s,c.id)
    const b = c.estimate,
      info = c.books ?? b;
    const keys: Record<string, (x: any) => any> = {
      Position: (x) =>
        ["GK", "RB", "CB", "LB", "DM", "CM", "AM", "RW", "LW", "ST"].indexOf(
          x.pos,
        ),
      Player: (x) => x.n,
      Age: (x) => x.a,
      Overall: (x) => x.level,
      Matches: (x) => x.st[0],
      Goals: (x) => x.st[2],
      Rating: (x) => +avg(x.st) || 0,
      Value: (x) => playerValue47(s,x),
      Contract: (x) => x.y,
    };
    const sorted = [...c.squad].sort((a, b) => {
      const f = keys[sort]!;
      return (
        (desc ? -1 : 1) *
        String(f(a)).localeCompare(String(f(b)), undefined, { numeric: true })
      );
    });
    const amount = (x: number) => "≈" + money(+x.toPrecision(2));
    return (
      <>
        <section className="hero32">
          <Crest i={c.id} size={88} />
          <div>
            <h2>{c.n}</h2>
            <Flag name={c.c} /> {countryName(c.c)} · {tx("Division")} {standing?.tier??c.d} · #
            {standing?.rank??c.rank} · {standing?.points??c.points} {tx("Points")}
            <p>
              {tx("Founded")} {c.year}
            </p>
          </div>
          {metrics({
            "Team level": Math.round(c.lv * 5),
            Reputation: Math.round(c.rep),
            Seats: c.cap.toLocaleString(localeTag()),
            Transfers: amount(c.tb),
          })}
        </section>
        <div className="row32">
          {tabs(
            ["Overview", "Squad", "Money", "Stadium", "History"],
            tab,
            setTab,
          )}
          {follow}
        </div>
        {tab === "Overview" && <CupSummary s={s} club={c.id} />}
        {tab === "Squad" ? (
          <section>
            <h3>
              {sorted.length} {tx("Players")} ·{" "}
              {money(sorted.reduce((v, p) => v + playerValue47(s,p), 0))} · Ø{" "}
              {(sorted.reduce((v, p) => v + p.a, 0) / sorted.length).toFixed(1)}
            </h3>
            <div className="scroll32">
              <table>
                <thead>
                  <tr>
                    {Object.keys(keys).map((k) => (
                      <th key={k}>
                        <button
                          onClick={() => {
                            order(k);
                            flip(sort === k ? !desc : k !== "Player");
                          }}
                        >
                          {tx(k)}
                          {sort === k ? (desc ? " ↓" : " ↑") : ""}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((p) => (
                    <tr key={p.id} className={p.me ? "key32" : ""}>
                      <td>{p.pos}</td>
                      <td>{who(p.id, p.n, p.nat)}</td>
                      <td>{p.a}</td>
                      <td>{p.me&&s.career?overall(s):p.level}</td>
                      <td>{p.st[0]}</td>
                      <td>{p.st[2]}</td>
                      <td>{avg(p.st)}</td>
                      <td>{(p.me?exactMoney47(playerValue47(s,p)):money(p.value))}</td>
                      <td>{p.y}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : tab === "Money" ? (
          <>
            <section>
              <h3>
                {tx("Estimates")} · {c.model}
              </h3>
              <p>{c.modelText}</p>
              {metrics({
                "Transfer budget": amount(c.tb),
                "Wage room / week": amount((c.wb - b.wages) / 52),
                "In the bank": amount(b.cash),
                "Expected result": amount(
                  b.tv +
                    b.tickets +
                    b.sponsors +
                    b.sales +
                    b.prizes +
                    b.owner -
                    b.wages -
                    b.run -
                    b.youth -
                    b.buys -
                    b.build,
                ),
              })}
            </section>
            <div className="grid32">
              {[
                [
                  "Income",
                  "sponsors",
                  "tv",
                  "tickets",
                  "prizes",
                  "sales",
                  "owner",
                ],
                ["Costs", "wages", "run", "youth", "buys", "build"],
              ].map(([k, ...items]) => (
                <section key={k}>
                  <h3>
                    {tx(k!)} · {amount(items.reduce((t, i) => t + b[i], 0))}
                  </h3>
                  {items.map((i) =>
                    line(
                      (
                        {
                          run: "Staff, travel, stadium",
                          tv: "Television",
                          buys: "Transfers",
                          build: "Construction",
                          youth: "Academy",
                        } as any
                      )[i] ?? i[0]!.toUpperCase() + i.slice(1),
                      <span>
                        {amount(b[i])}
                        <meter
                          style={{
                            display: "block",
                            width: "100%",
                            maxWidth: 100,
                          }}
                          min={0}
                          max={Math.max(
                            1,
                            items.reduce((t, j) => t + b[j], 0),
                          )}
                          value={b[i]}
                        />
                      </span>,
                    ),
                  )}
                </section>
              ))}
            </div>
            {c.books && (
              <section>
                {line("Last annual result", money(info.result))}
                {line("Closing balance", money(info.cash))}
                {line("Construction", money(info.build))}
                {info.adjustment !== 0 &&
                  info.adjustment != null &&
                  line(
                    "Ownership and debt adjustments",
                    money(info.adjustment),
                  )}
              </section>
            )}
          </>
        ) : tab === "Stadium" ? (
          <div className="grid32 stadiumCard">
            <section>
              <h3>
                {c.std} · {tx("Opened")} {Math.max(Number(c.founded)||0,c.built)}
              </h3>
              <Ground id={c.id} cap={c.cap} name={c.std} />
            </section>
            <section>
              {line("Seats", c.cap.toLocaleString(localeTag()))}
              {line(
                "Average crowd",
                Math.round(b.crowd).toLocaleString(localeTag()) +
                  " · " +
                  Math.round((b.crowd / c.cap) * 100) +
                  "%",
              )}
              {line("Income per visitor", money(b.price))}
              {line("Training ground", "★".repeat(c.train))}
              {line("Academy", Math.round(c.ac) + "/100")}
              {c.work &&
                line(
                  "Construction",
                  groundWords(currentLanguage())[8]!
                    .replace("{n}", c.work.seats.toLocaleString(localeTag()))
                    .replace("{y}", String(s.year + c.work.left + Number(c.afterBooks))),
                )}
            </section>
          </div>
        ) : tab === "History" ? (
          <div className="grid32">
            <section>
              <h3>{tx("History")}</h3>
              {c.h
                .slice()
                .reverse()
                .map(([y, d, r, i, v]: number[]) =>
                  line(
                    year(y!) + " · D" + d + " · #" + r,
                    money(i!) + " / " + money(v!),
                  ),
                )}
              {!c.h.length && <p>{tx("No completed season")}</p>}
              {c.tro.map((a: any[], i: number) => (
                <p key={i}>★ {a.join(" · ")}</p>
              ))}
              {c.legends.map((x: any) => (
                <p key={x.id}>
                  {who(x.id, x.n)} · {x.ap}
                </p>
              ))}
            </section>
            <section>{moves(c.deals)}</section>
          </div>
        ) : (
          <>
            <section>
              <h3>
                {tx("Manager")} · <Flag name={c.boss.nat} /> {c.boss.n}
              </h3>
              <p>
                {c.boss.st} · {c.boss.since} · {c.model}
              </p>
              {metrics({
                Attack: c.lines[0],
                Midfield: c.lines[1],
                Defence: c.lines[2],
              })}
            </section>
            <section>
              {sorted
                .sort((a, b) => b.level - a.level)
                .slice(0, 5)
                .map((x) => (
                  <div className="row32" key={x.id}>
                    {who(x.id, x.n, x.nat)}
                    <b>
                      {x.pos} · {x.level}
                    </b>
                  </div>
                ))}
            </section>
          </>
        )}
      </>
    );
  }
  const news = mode === "Transfers and news",
    prizes = mode === "Prizes",
    end = mode === "Season",
    continental = mode === "Continental";
  const years = Array.from(
    new Set<number>(d?.awards?.map((a: any) => a.y)),
  ).reverse();
  const area = country + (tier === 2 ? ", Division 2" : "");
  function awards() {
    const y = season || years[0];
    if (!end && d.race?.length && !season)
      return (
        <>
          {tabs(["Race", ...years.map(year)], "Race", (k) =>
            setSeason(years.find((x) => year(x) === k) ?? 0),
          )}
          <div className="grid32">
            {d.race.map(({ k, leaders }: any, i: number) => (
              <section key={k}>
                <h3>
                  {tx(
                    [
                      "Golden Boot",
                      "Best Passer",
                      "Golden Glove",
                      "Player of the Season",
                    ][i]!,
                  )}
                </h3>
                {leaders.length ? (
                  leaders.map((x: any) => (
                    <div className="row32" key={x.id}>
                      {who(x.id, x.n, x.nat)}
                      <b>{[x.st[2], x.st[3], x.st[5], avg(x.st)][i]}</b>
                    </div>
                  ))
                ) : (
                  <p>{tx("No results")}</p>
                )}
              </section>
            ))}
          </div>
        </>
      );
    if (!y) return <p>{tx("No completed season")}</p>;
    return (
      <>
        {!end &&
          tabs(
            [...(d.race?.length ? ["Race"] : []), ...years.map(year)],
            year(y),
            (k) => setSeason(years.find((x) => year(x) === k) ?? 0),
          )}
        {[area, d.continent, "World", ...(d.cups || [])]
          .filter(Boolean)
          .map((k) => {
            const items = d.awards.filter(
              (a: any) => a.area === k && a.y === y,
            );
            return items.length ? (
              <section key={k}>
                <h3>{tx(k)}</h3>
                <div className="skills32">
                  {items.map((a: any) => (
                    <article
                      key={a.name}
                      className={a.id === l.me ? "key32" : ""}
                    >
                      <strong>{tx(a.name)}</strong>
                      {who(a.id, a.p, a.nat)}
                      {team(a.cid)}
                      <small>{a.v}</small>
                    </article>
                  ))}
                </div>
              </section>
            ) : null;
          })}
      </>
    );
  }
  function listing() {
    if (end && d.report) {
      const r = d.report;
      const final=finish47(s);
      return (
        <>
          {(board.rank===1||board.cupWinner===board.club.id||r.up.includes(board.club.id))&&<section className="cup75"><h2>🏆 <Team35 id={board.club.id}/></h2>
          {board.rank===1&&<h3>{tx("League champions")}</h3>}{board.cupWinner===board.club.id&&<h3>{tx("Cup winners")}</h3>}{r.up.includes(board.club.id)&&<h3>{tx("Promoted")}</h3>}</section>}
          <section className="hero32">
            <div>
              <h2>
                {tx("Season")} {year(r.year)}
              </h2>
              {s.playerName} · <Team35 id={board.club.id} /> · #{board.rank}
            </div>
            {metrics({
              Matches: final.apps,
              Goals: final.goals??0,
              Assists: final.assists??0,
            })}
            <div>{tx("Rating")} · {final.rating?.toFixed(1)??"–"}<br/>{tx("Cup")} · {board.cupWinner===board.club.id?tx("Cup winners"):board.cupWinner?team(board.cupWinner):"–"}</div><button onClick={go}>{tx("Go to summer")} ›</button>
          </section>
          {awards()}
          <section>
            <h3>
              {tx("Retired")} · {r.retired.length}
            </h3>
            {[...r.retired]
              .sort(
                (a, b) =>
                  Number(b.cid === own) - Number(a.cid === own) ||
                  b.best - a.best,
              )
              .slice(0, allRetired?r.retired.length:8)
              .map((x) => (
                <div className="row32" key={x.id}>
                  {who(x.id, x.n, x.nat)}
                  {team(x.cid)}
                </div>
              ))}
          {r.retired.length>8&&<button onClick={()=>showRetired(!allRetired)}>{tx(allRetired?"Show less":"Show all")}</button>}
          </section>
          <section>
            <h3>{tx("Champions")}</h3>
            {r.champions
              .filter((a: any[]) => a[0] === country || a[1] === 1)
              .map(([k, t, i]: any[]) =>
                line(countryName(k) + " · " + (t?tx("Division")+" "+t:tx("Cup")), team(i)),
              )}
            {["up", "down"].map((k) => (
              <p key={k}>
                {k === "up" ? tx("Promoted") : tx("Relegated")}{" "}
                {r[k]
                  .filter((i: number) => clubFor(i)?.country === country)
                  .map((i: number) => (
                    <span key={i}>{team(i)}　</span>
                  ))}
              </p>
            ))}
          </section>
        </>
      );
    }
    if (mode === "Summer")
      return (
        <section>
          <h2>
            {tx("Summer")} {s.year + 1}
          </h2>
          <p>
            {tx("Contract")} · {s.career!.signed + s.career!.active.years} ·{" "}
            <Team35 id={board.club.id} />
          </p>
          <p>
            {tx("Season")} {year(s.year + 1)} · {tx("Finished")}
          </p>
          <p>{s.market?.offers.length?tx("Offers")+" · "+s.market.offers.length:tx("No offers yet")}</p>
          <p>{tx("Pre-season starts")} · {date75(firstFixture75(s.year+1,0)-3,true)}</p>
          <div className="bar73"><button onClick={() => open("Transfers")}>{tx("Transfers")} ›</button>
          <button onClick={go}>{tx("Start")} {year(s.year+2)} ›</button></div>
        </section>
      );
    if (continental)
      return (
        <section>
          <h3>
            {tx("Continental")} · {tx("World")}
          </h3>
          {tabs(d.cups, d.cups[cup], (k) => setCup(d.cups.indexOf(k)))}
          {d.win && <p>★ {d.win}</p>}
          <details>
            <summary>
              {tx("Table")} · {tx("Points")}
            </summary>
            {d.table.map((x: any, i: number) => (
              <div className="row32" key={x.id}>
                <span>
                  {i + 1}　{x.id > 0 && x.id <= 736 ? team(x.id) : x.n}
                </span>
                <b>
                  {x.p} · {x.pts}
                </b>
              </div>
            ))}
          </details>
        </section>
      );
    if (text.trim().length < 2 && prizes) return awards();
    const players = d.players ?? [];
    const key =
      JSON.stringify([
        mode,
        group,
        scope,
        kind,
        young,
        text,
        global35,
        country,
        tier,
        cup,
      ]) + "|";
    const count = Math.ceil(
      Math.max(
        players.length,
        d.clubs?.length || 0,
        d.gone?.length || 0,
        d.deals?.length || 0,
      ) / 8,
    );
    const page = cursor.startsWith(key)
      ? Math.max(0, Math.min(count - 1, Number(cursor.slice(key.length))))
      : 0;
    const start = page * 8,
      ranked = mode === "Best players" || mode === "Football world";

    return (
      <section>
        {d.clubs?.slice(start, start + 8).map((i: number) => (
          <div className="row32" key={i}>
            {team(i)}
          </div>
        ))}
        {d.deals && (
          <>
            <h3>
              {d.count} {tx("Transfers")} · {money(d.sum)}
            </h3>
            {moves(d.deals.slice(start, start + 8))}
          </>
        )}
        {d.gone
          ?.slice(start, start + 8)
          .map((x: any) => line(x.y + " · " + x.n, who(x.id, x.n, x.nat)))}
        {news && group === "Expiring" && !text && (
          <p>
            {tx("Contracts that end soon")} · {s.year + 1}
          </p>
        )}
        {players.length > 0 && (
          <div className="players35 head35">
            {[
              "Player",
              "Position",
              "Age",
              "Club",
              "Level",
              ranked && !text
                ? kind === "clean"
                  ? "Clean sheets"
                  : kind[0]!.toUpperCase() + kind.slice(1)
                : "Value",
            ].map((k) => (
              <span key={k}>{tx(k)}</span>
            ))}
          </div>
        )}
        {players.slice(start, start + 8).map((x: any) => {
          const a =
            scope === "Cup"
              ? x.ct
              : scope === "League"
                ? x.st
                : sum(x.st, x.ct);
          const score = (
            {
              goals: a[2],
              assists: a[3],
              rating: avg(a),
              clean: a[5],
              value: (x.me?exactMoney47(playerValue47(s,x)):money(x.value)),
            } as any
          )[kind];
          return (
            <div
              className={"row32 players35" + (x.me ? " key32" : "")}
              key={x.id}
            >
              <span>{who(x.id, x.n, x.nat)}</span>
              <span>{tx(x.pos)}</span>
              <span>{x.a}</span>
              <span>{team(x.c)}</span>
              <b>{x.me&&s.career?overall(s):x.level}</b>
              <b>
                {ranked && !text
                  ? score
                  : mode === "Team of the season"
                    ? avg(x.st)
                    : (x.me?exactMoney47(playerValue47(s,x)):money(x.value))}
              </b>
            </div>
          );
        })}
        <Pager35 page={page} total={count} set={(n) => turn(key + n)} />
        {!count && <p>{tx("No results")}</p>}
      </section>
    );
  }
  const find = !player && !club && !end && !continental && mode !== "Summer";
  return (
    <div className="living">
      {find && (
        <>
          <div className="controls32 filters35">
            {!text.trim() && mode !== "Following" && (
              <>
                {news ? (
                  <select
                    aria-label={tx("Transfers")}
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                  >
                    {[
                      "Biggest transfers",
                      "Country",
                      "Your club",
                      "Following",
                      "Last season",
                      "Retired",
                      "New talents",
                      "Free agents",
                      "Expiring",
                    ].map((k) => (
                      <option key={k} value={k}>
                        {tx(k === "Expiring" ? "Contracts that end soon" : k)}
                      </option>
                    ))}
                  </select>
                ) : prizes || mode === "Team of the season" ? null : (
                  <>
                    <select
                      aria-label={tx("Best players")}
                      value={kind}
                      onChange={(e) => setKind(e.target.value)}
                    >
                      {[
                        "Goals",
                        "Assists",
                        "Rating",
                        "Clean sheets",
                        "Value",
                      ].map((k) => (
                        <option key={k} value={k.split(" ")[0]!.toLowerCase()}>
                          {tx(k)}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={tx("League")}
                      value={scope}
                      onChange={(e) => setScope(e.target.value)}
                    >
                      {["League", "Continent", "World", "Cup"].map((k) => (
                        <option key={k} value={k}>
                          {tx(k)}
                        </option>
                      ))}
                    </select>
                    <button
                      aria-pressed={young}
                      onClick={() => setYoung(!young)}
                    >
                      U21
                    </button>
                    {scope === "Cup" &&
                      d?.cups &&
                      tabs(d.cups, d.cups[cup], (k) =>
                        setCup(d.cups.indexOf(k)),
                      )}
                  </>
                )}
                {(news
                  ? ["Expiring", "Country", "New talents"].includes(group)
                  : prizes ||
                    mode === "Team of the season" ||
                    scope === "League" ||
                    scope === "Continent") && (
                  <select
                    aria-label={tx("Country")}
                    value={
                      global35 && news && group !== "Country"
                        ? "*"
                        : country + "|" + tier
                    }
                    onChange={(e) => {
                      const [c, t] = e.target.value.split("|");
                      globalSet(c === "*");
                      if (c !== "*") {
                        setCountry(c!);
                        setTier(Number(t));
                      }
                    }}
                  >
                    {news && group !== "Country" && (
                      <option value="*">{tx("World")}</option>
                    )}
                    {countries.flatMap((k) =>
                      [1, 2].map((n) => (
                        <option key={k + n} value={k + "|" + n}>
                          {countryName(k)} · {tx("Division")} {n}
                        </option>
                      )),
                    )}
                  </select>
                )}
              </>
            )}
            {mode !== "Football world" && <button
              aria-expanded={showSearch || !!text}
              onClick={() => {
                show(!showSearch && !text);
                search("");
              }}
            >
              {tx(showSearch || text ? "Close" : "Search")}
            </button>}
          </div>
          {(mode === "Football world" || showSearch || text) && (
            <input
              type="search"
              aria-label={tx("Search a player or a club")}
              placeholder={tx("Search a player or a club")}
              value={text}
              onChange={(e) => search(e.target.value)}
            />
          )}
        </>
      )}
      {res?.query !== query ? (
        <p role="status">…</p>
      ) : !d ? (
        <button onClick={() => retry(tick + 1)}>{tx("Retry")}</button>
      ) : player ? (
        profile()
      ) : club ? (
        clubPage()
      ) : (
        listing()
      )}
    </div>
  );
}
