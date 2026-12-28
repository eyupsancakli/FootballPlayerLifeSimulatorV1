import {tableHeading75} from "./language.ts"
import { cupTeam } from "@fpls/simulator";
import { getClub } from "./identity33.ts";
import {
  EuropeanCups as E,
  europeView,
  euroClub,
  euKeys,
  roundName,
  cupDay,
  fixtureDay,
  type Slot,
  type Report,
} from "@fpls/simulator";
import { Flag, Tabs, usePage } from "./Navigation.tsx";
import { Crest } from "./Crest.tsx";
import { displayDay } from "./calendar.ts";
import { tx, countryName, currentLanguage } from "./language.ts";
import "./europe.css";
const TR: Record<string, string> = {
  EU1: "M18 8h20v14c0 8-4 13-10 13s-10-5-10-13zM18 12h-7c0 8 3 12 8 12M38 12h7c0 8-3 12-8 12M28 35v9M19 48h18",
  EU2: "M20 8h16l3 20-5 9H22l-5-9zM28 37v7M18 48h20",
  EU3: "M15 10h26c0 13-6 20-13 20s-13-7-13-20zM28 30v14M20 44h16M17 48h22",
};
const date = (v: string) => displayDay(cupDay(v));
const range = (r: any) =>
  r.from === r.to ? date(r.from) : date(r.from) + " – " + date(r.to);
const name = (id: number) => euroClub(id)?.name || tx("To be decided");
const gd = (n: number) => (n > 0 ? "+" + n : n);
const result = (m: any, i: number) => {
  if (m.hg == null) return tx("To play");
  const [f, a] = i === m.h ? [m.hg, m.ag] : [m.ag, m.hg];
  return tx(f > a ? "Won" : f < a ? "Lost" : "Draw") + " " + f + "–" + a;
};
function Sign({ k }: { k: string }) {
  return (
    <svg className={"euSign " + k} viewBox="0 0 56 56" aria-hidden="true">
      <path
        d={TR[k]}
        stroke="currentColor"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function Team({
  id,
  me,
  big = false,
  flag = true,
}: {
  id: number;
  me: number;
  big?: boolean;
  flag?: boolean;
}) {
  const c = euroClub(id);
  return (
    <span className={"euTeam" + (id === me ? " euMe" : "")}>
      {c && (
        <>
          {flag && <Flag name={c.country} size={19} alone />}
          <Crest i={id} size={big ? 50 : 19} />
        </>
      )}
      <span>{name(id)}</span>
    </span>
  );
}
const stage = (v: string) =>
  v.startsWith("Matchday ")
    ? tx("Matchday") + " " + v.slice(9).replace(" of ", "/")
    : tx(v);
const ordinal = (n: number) =>
  currentLanguage() !== "en"
    ? String(n)
    : n +
      ([11, 12, 13].includes(n % 100)
        ? "th"
        : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ||
          "th");
function qualification(e: any, k: string, land: string) {
  const positions = e.places(land).filter((x: any) => x.cup === k);
  return positions
    .map(
      (x: any) =>
        ordinal(x.place) + (x.playoff ? " (" + tx("Play-off") + ")" : ""),
    )
    .join(", ");
}
function progress(e: any, k: string) {
  const rounds = e.rounds(k),
    r = rounds.find((x: any) => !x.done);
  return !r
    ? tx("Winner") + " · " + name(e.winner(k))
    : (typeof r.round === "number"
        ? tx("Matchdays played") +
          " " +
          rounds.filter((x: any) => typeof x.round === "number" && x.done)
            .length +
          "/" +
          E.CUPS[k].days
        : stage(r.name)) +
        " · " +
        tx("Next") +
        " · " +
        range(r);
}
function standing(e: any, k: string, id: number) {
  const a = e.status(id);
  if (a.cup !== k)
    return e.L[k].includes(id)
      ? tx("Awaiting draw")
      : k === "EU1" && a.dropped
        ? tx("Out") + " · " + tx("Play-off")
        : "";
  if (a.stage === "league") return ordinal(a.place) + "/36";
  return a.stage === "out"
    ? tx("Out") + " · " + tx(a.round)
    : a.stage === "knockout"
      ? tx(a.round)
      : tx(
          a.stage === "winner"
            ? "Winner"
            : a.stage === "runner-up"
              ? "Runner-up"
              : "Play-off",
        );
}
export function EuroCards({
  s,
  land,
  choose,
}: {
  s: Slot;
  land: string;
  choose: (i: number) => void;
}) {
  const e = europeView(s);
  if (!e)
    return s.circuit ? (
      <div className="eu">
        <h3>{tx("European cups")}</h3>
        <p>
          {tx(
            "Full fixtures begin next season. Existing results are preserved.",
          )}
        </p>
        <div className="euGrid" role="group" aria-label={tx("European cups")}>
          {euKeys.map((k, i) => (
            <button key={k} className="euCard" onClick={() => choose(i)}>
              <Sign k={k} />
              <span>
                <b>{tx(E.CUPS[k].name)}</b>
                <small>{tx("Season progress")} ›</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    ) : null;
  return (
    <div className="eu">
      <h3>{tx("European cups")}</h3>
      {E.PLACES[land] && (
        <p>
          {tx(
            "Coloured positions qualify for Europe next season. Domestic cup winners can also qualify.",
          )}
        </p>
      )}
      <div className="euGrid" role="group" aria-label={tx("European cups")}>
        {euKeys.map((k, i) => (
          <button className="euCard" key={k} onClick={() => choose(i)}>
            <Sign k={k} />
            <span>
              <strong>{tx(e.name(k))}</strong>
              <span className={k}>{qualification(e, k, land)}</span>
              <small>{progress(e, k)}</small>
              <b className="euMe">{standing(e, k, e.mine)}</b>
            </span>
            <b className="euMe">›</b>
          </button>
        ))}
      </div>
    </div>
  );
}
function Pager({
  i,
  n,
  label,
  change,
}: {
  i: number;
  n: number;
  label: string;
  change: (i: number) => void;
}) {
  return (
    <div className="euPager">
      <button
        disabled={i <= 0}
        aria-label={tx("Previous")}
        onClick={() => change(i - 1)}
      >
        ‹
      </button>
      <strong>{label}</strong>
      <button
        disabled={i >= n - 1}
        aria-label={tx("Next")}
        onClick={() => change(i + 1)}
      >
        ›
      </button>
    </div>
  );
}
function score(e: any, m: any) {
  const t = m.leg === 2 ? e.sum(m.cup, m.round, m.tie) : null;
  const a = t && e.tieOf(m).a === m.h;
  return [
    t && t.n === 2
      ? tx("Aggregate") + " " + (a ? t.a : t.b) + "–" + (a ? t.b : t.a)
      : "",
    m.et ? tx("After extra time") : "",
    m.pen ? tx("Penalties") + " " + m.pen.join("–") : "",
  ]
    .filter(Boolean)
    .join(" · ");
}
function Leaders({ e, k }: { e: any; k: string }) {
  return (
    <div className="euPair">
      {["goals", "assists"].map((kind, i) => {
        const rows = e.scorers(k, kind, 12);
        return (
          <section key={kind}>
            <h3>{tx(i ? "Most assists" : "Top scorers")}</h3>
            {!rows.length && <p>{tx("No goals recorded yet.")}</p>}
            {rows.map((p: any) => (
              <div className="euLine" key={p.id || p.name}>
                <span>
                  <b>{p.name}</b>
                  <Team id={p.club} me={e.mine} />
                </span>
                <b>{p.n}</b>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
export function Europe({
  s,
  k,
  explore,
}: {
  s: Slot;
  k: string;
  explore: (id: number) => void;
}) {
  const e = europeView(s);
  const [tab, set] = usePage("euTab" + k, 0),
    [round, move] = usePage("euRound" + k, -1),
    [page, flip] = usePage("euPage" + k, -1),
    [filter, select] = usePage("euFilter", "all"),
    [detail, show] = usePage("euDetail", ""),
    [all, expand] = usePage("euAll", false),
    [leg, turn] = usePage("euLeg", 0);
  if (!e) {
    const i = euKeys.indexOf(k),
      c = s.circuit?.cups[i];
    return (
      <div className="eu">
        <section>
          <h2>{tx(E.CUPS[k].name)}</h2>
          <p>
            {tx(
              "Full fixtures begin next season. Existing results are preserved.",
            )}
          </p>
          {c && (
            <>
              <h3>{tx(c.ids.length === 1 ? "Winner" : "Clubs remaining")}</h3>
              {c.ids.map((v) => (
                <div className="euLine" key={v}>
                  <Crest i={v} />
                  {cupTeam(v)}
                </div>
              ))}
              {s
                .circuit!.games.filter(
                  (g) => g.cup === i && g.day >= fixtureDay(s.year, 0),
                )
                .map((g) => (
                  <div className="euLine" key={g.day}>
                    {displayDay(g.day)} · {cupTeam(g.opponent)}{" "}
                    <b>
                      {g.gf}–{g.ga}
                    </b>
                  </div>
                ))}
            </>
          )}
        </section>
      </div>
    );
  }
  const id = e.mine,
    land = euroClub(id)?.country || "",
    w = e.winner(k),
    R = e.rounds(k),
    T = e.table(k),
    B = e.bracket(k),
    K = E.CUPS[k];
  const open = (v: string) => show(v, "League");
  const back = (
    <button onClick={() => history.back()}>‹ {tx(e.name(k))}</button>
  );
  const club = (i: number) => (
    <button className="euLink" onClick={() => open(String(i))}>
      <Team id={i} me={id} />
    </button>
  );
  const match = (m: any) => (
    <button key={m.id} className="euTile" onClick={() => open(m.id)}>
      {[m.h, m.a].map((x, j) => (
        <span className="euLine" key={x}>
          <Team id={x} me={id} />
          <b>{j ? m.ag : m.hg}</b>
        </span>
      ))}
      {m.hg != null && score(e, m) && <small>{score(e, m)}</small>}
    </button>
  );
  const m = e.m.find((x: any) => x.id === detail);
  if (m)
    return (
      <div className="eu">
        {back}
        <section className="euCenter">
          <p>
            {stage(roundName(m))}
            {m.leg ? " · " + tx("Leg") + " " + m.leg : ""} · {date(m.date)}
            {m.round === "K4" &&
              " · " + (getClub(e.k[k].city)?.city || name(e.k[k].city))}
          </p>
          <div className="euBoard">
            {[m.h, m.a].map((x, i) => (
              <button
                className="euLink"
                key={x}
                style={{ gridColumn: i ? 3 : 1, gridRow: 1 }}
                onClick={() => open(String(x))}
              >
                <Team id={x} me={id} flag={false} big />
                <small>
                  <Flag name={e.club(x).country} />{" "}
                  {countryName(e.club(x).country)}
                </small>
              </button>
            ))}
            <h2 style={{ gridArea: "1/2" }}>
              {m.hg == null ? "vs" : m.hg + "–" + m.ag}
            </h2>
          </div>
          <b>{score(e, m)}</b>
          <div className="euPair">
            {[0, 1].map((side) => (
              <div key={side}>
                {m.goals
                  .filter((g: any) => g.side === side)
                  .map((g: any, j: number) => (
                    <p key={j}>
                      {g.min}′　<b>{g.name}</b>
                      {g.assist && (
                        <small>
                          {tx("Assist")} · {g.assist}
                        </small>
                      )}
                    </p>
                  ))}
              </div>
            ))}
          </div>
        </section>
        <div className="euPair">
          {[m.h, m.a].map((x) => (
            <section key={x}>
              {club(x)}
              <p>
                {standing(e, k, x)} · {tx("Previous matches")}
              </p>
              {e
                .matches({ cup: k, club: x })
                .filter((g: any) => g.date < m.date && g.hg != null)
                .slice(-3)
                .reverse()
                .map((g: any) => (
                  <button
                    key={g.id}
                    className="euLine"
                    onClick={() => open(g.id)}
                  >
                    <Team id={g.h === x ? g.a : g.h} me={id} flag={false} />
                    <b>{result(g, x)}</b>
                  </button>
                ))}
            </section>
          ))}
        </div>
      </div>
    );
  if (+detail && e.club(+detail)) {
    const i = +detail;
    return (
      <div className="eu">
        {back}
        <section>
          <div className="euLine">
            <Team id={i} me={id} big />
            {i > 0 && (
              <button onClick={() => explore(i)}>{tx("Club profile")} ›</button>
            )}
          </div>
          <p>
            {countryName(e.club(i).country)} · {standing(e, k, i)}
          </p>
          {e.matches({ cup: k, club: i }).map((g: any) => (
            <button key={g.id} className="euLine" onClick={() => open(g.id)}>
              <span>
                <Team id={g.h === i ? g.a : g.h} me={id} />
                <small>
                  {date(g.date)} · {stage(roundName(g))} ·{" "}
                  {tx(g.h === i ? "Home" : "Away")}
                </small>
              </span>
              <b>{result(g, i)}</b>
            </button>
          ))}
        </section>
      </div>
    );
  }
  const place = T.findIndex((x: any) => x.id === id),
    p = page < 0 ? Math.max(0, Math.floor(place / 12)) : page;
  const current = R.findIndex((r: any) => !r.done),
    idx =
      round >= 0
        ? Math.min(round, R.length - 1)
        : current === -1
          ? R.length - 1
          : current,
    r = R[idx];
  const priority = (x: any) =>
    [x.h, x.a].includes(id)
      ? 0
      : [x.h, x.a].some((i) => e.club(i).country === land)
        ? 1
        : 2;
  const list = e
    .matches({
      cup: k,
      round: r.round,
      club: filter === "me" ? id : null,
      country: filter === "country" ? land : null,
    })
    .sort(
      (a: any, b: any) =>
        a.date.localeCompare(b.date) || priority(a) - priority(b),
    );
  const short = list
    .slice()
    .sort((a: any, b: any) => priority(a) - priority(b))
    .slice(0, 6);
  const info = standing(e, k, id),
    next = e.next(id),
    q = qualification(e, k, land);
  return (
    <div className="eu">
      <section className="euHero">
        <Sign k={k} />
        <div>
          <h2>{tx(e.name(k))}</h2>
          <small>{progress(e, k)}</small>
          {info ? (
            <>
              <b>
                {tx("Your club")} · {info}.
              </b>{" "}
              {next?.cup === k && (
                <>
                  {tx("Next match")} · {date(next.date)},{" "}
                  {tx(next.h === id ? "Home" : "Away")} ·{" "}
                  {name(next.h === id ? next.a : next.h)}.
                </>
              )}
            </>
          ) : (
            <>
              {tx(
                e.status(id).cup || euKeys.some((u) => e.L[u].includes(id))
                  ? "Your club is outside this competition."
                  : "Your club is not in Europe this season.",
              )}{" "}
              {q &&
                tx("Qualifying places") +
                  " · " +
                  countryName(land) +
                  " · " +
                  q +
                  "."}
            </>
          )}
        </div>
        {!!w && (
          <div>
            <small>{tx("Winner")}</small>
            {club(w)}
          </div>
        )}
      </section>
      <Tabs
        names={["Matches", "Table", "Knockout", "Players", "About"]}
        value={tab}
        choose={set}
      />
      {tab === 0 ? (
        <section>
          <Pager
            i={idx}
            n={R.length}
            label={stage(r.name) + " · " + range(r)}
            change={(i) => {
              move(i);
              expand(false);
            }}
          />
          <select
            aria-label={tx("Match filter")}
            value={filter}
            onChange={(ev) => {
              select(ev.target.value);
              expand(false);
            }}
          >
            <option value="all">{tx("All matches")}</option>
            <option value="country">
              {countryName(land)} · {tx("Clubs")}
            </option>
            <option value="me">{tx("Your club")}</option>
          </select>
          {!list.length && (
            <p>{tx(r.known ? "No results" : "Awaiting draw")}</p>
          )}
          {Array.from(new Set<string>(list.map((x: any) => x.date))).map(
            (d) => (
              <div
                key={d}
                className={
                  !all && !short.some((x: any) => x.date === d) ? "euExtra" : ""
                }
              >
                <h4>{date(d)}</h4>
                <div className="euGrid" role="group" aria-label={tx("European cups")}>
                  {list
                    .filter((x: any) => x.date === d)
                    .map((x: any) => (
                      <div
                        key={x.id}
                        className={!all && !short.includes(x) ? "euExtra" : ""}
                      >
                        {match(x)}
                      </div>
                    ))}
                </div>
              </div>
            ),
          )}
          {!all && list.length > 6 && (
            <button className="euPhone" onClick={() => expand(true)}>
              {tx("Show all")} ({list.length})
            </button>
          )}
        </section>
      ) : tab === 1 ? (
        <>
          <section>
            {!T.length ? (
              <p>
                {tx("Awaiting draw")} · {tx("Play-off")}
              </p>
            ) : (
              <>
                <div className="euRow">
                  <span>#</span>
                  <span>{tx("Club")}</span>
                  {["P", "W", "D", "L", "Goals", "GD", "Pts"].map((v) => (
                    <span key={v}>{tableHeading75(v)}</span>
                  ))}
                </div>
                {T.slice(12 * p, 12 * p + 12).map((v: any) => (
                  <button
                    key={v.id}
                    className={
                      "euRow " + v.zone + (v.id === id ? " euOwn" : "")
                    }
                    onClick={() => open(String(v.id))}
                  >
                    <span>{v.place}</span>
                    <Team id={v.id} me={id} />
                    {[
                      v.p,
                      v.w,
                      v.d,
                      v.l,
                      v.f + ":" + v.a,
                      gd(v.f - v.a),
                      v.pts,
                    ].map((n, j) => (
                      <span key={j}>{n}</span>
                    ))}
                  </button>
                ))}
                <Pager
                  i={p}
                  n={3}
                  label={
                    tx("Places") + " " + (p * 12 + 1) + "–" + (12 * p + 12)
                  }
                  change={flip}
                />
              </>
            )}
          </section>
          <p>
            <b className="euMe">1–8</b> {tx("Last 16")}　
            <b className="EU1">9–24</b> {tx("Extra round")}　25–36 {tx("Out")}
          </p>
        </>
      ) : tab === 2 ? (
        <section>
          {!B.length && (
            <p>{tx("The draw follows the last league matchday.")}</p>
          )}
          <div className="euPhone">
            <Pager i={leg} n={5} label={tx(E.ROUNDS[leg])} change={turn} />
          </div>
          <div className="euBracket">
            {R.slice(-5).map((v: any, i: number) => (
              <div key={stage(v.name)} className={leg !== i ? "euExtra" : ""}>
                <b>{stage(v.name)}</b>
                <small>{range(v)}</small>
                <div>
                  {B[i]?.ties.map((t: any, j: number) => (
                    <div className="euTile" key={j}>
                      {[t.a, t.b].map((x, l) => (
                        <button
                          key={l}
                          className="euLine"
                          disabled={!x}
                          onClick={() => open(String(x))}
                        >
                          <Team id={x} me={id} flag={false} />
                          <b>
                            {!!t.played && (l ? t.sb : t.sa)}
                            {x && x === t.win ? " ✓" : ""}
                          </b>
                        </button>
                      ))}
                      {t.legs.map((g: any) => (
                        <button
                          className="euLeg"
                          key={g.id}
                          onClick={() => open(g.id)}
                        >
                          {g.leg ? tx("Leg") + " " + g.leg : tx("Final")} ·{" "}
                          {g.hg == null ? date(g.date) : g.hg + "–" + g.ag}
                          {g.pen &&
                            " " + tx("Penalties") + " " + g.pen.join("–")}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p>{tx("Scores combine both legs. The final is one match.")}</p>
        </section>
      ) : tab === 3 ? (
        <Leaders e={e} k={k} />
      ) : (
        <div className="euPair">
          <section>
            <h3>{tx("How it works")}</h3>
            <p>
              {tx(
                "36 clubs face {n} opponents each. The top eight reach the last 16. Places 9–24 play an extra round.",
              ).replace("{n}", String(K.days))}{" "}
              {tx("Scores combine both legs. The final is one match.")}
            </p>
            <p>
              {k === "EU1"
                ? tx(
                    "Seven play-off winners join 29 clubs. The other seven enter the European Tournament.",
                  )
                : ""}{" "}
              {tx("Winner")} · {tx("Next season")} ·{" "}
              {tx(k === "EU3" ? E.CUPS.EU2.name : E.CUPS.EU1.name)}.
            </p>
            <h3>{tx("Prize money")}</h3>
            {K.money.map((x: number, i: number) => (
              <div className="euLine" key={i}>
                {tx(
                  ["Entry", "Win", "Draw", "Each knockout round", "Winner"][i]!,
                )}
                <b>€{x}m</b>
              </div>
            ))}
            <p>{tx("Irish clubs receive 60%.")}</p>
          </section>
          <section>
            <h3>{tx("Dates")}</h3>
            {R.map((v: any) => (
              <div className="euLine" key={stage(v.name)}>
                {stage(v.name)}
                <small>{range(v)}</small>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
export function CupSummary({
  s,
  club,
  profile,
  prizes,
  filter,
  report,
}: {
  s: Slot;
  club?: number;
  profile?: boolean;
  prizes?: boolean;
  filter?: string;
  report?: Report;
}) {
  const e = europeView(s);
  if (!e) return null;
  const me = e.mine,
    id = club || me;
  if (profile)
    return (
      <div className="eu">
        {euKeys.map((k, i) => {
          const games = s.circuit!.games.filter(
            (g) =>
              g.cup === i && g.minutes && g.day >= fixtureDay(s.year, 0) - 3,
          );
          const sum = (field: "goals" | "assists" | "rating") =>
            games.reduce((t, g) => t + g[field], 0);
          return games.length ? (
            <div key={k} className="euLine">
              <Sign k={k} />
              <span>
                {tx(e.name(k))}
                <small>
                  {games.length} {tx("Apps")} · {sum("goals")} {tx("Goals")} ·{" "}
                  {sum("assists")} {tx("Assists")} ·{" "}
                  {(sum("rating") / games.length).toFixed(1)} {tx("Rating")}
                </small>
              </span>
            </div>
          ) : null;
        })}
      </div>
    );
  if (prizes)
    return (
      <div className="eu">
        {euKeys.map((k) => (
          <details key={k}>
            <summary>
              {tx(e.name(k))} · {tx("Players")}
            </summary>
            <Leaders e={e} k={k} />
          </details>
        ))}
      </div>
    );
  const games = e
    .matches({ club: id })
    .filter((m: any) =>
      report
        ? cupDay(m.date) === report.day
        : club || filter
          ? filter === "Results"
            ? m.hg != null
            : filter === "Upcoming"
              ? m.hg == null
              : true
          : m.hg == null,
    )
    .slice(0, filter || club ? 40 : 1);
  if (!games.length) return null;
  return (
    <div className="eu">
      <section>
        {filter && <h3>{tx("European cups")}</h3>}
        {club && <h3>{tx("European cups")}</h3>}
        {games.map((m: any) => (
          <div className="euLine" key={m.id}>
            <Sign k={m.cup} />
            <span>
              <b>
                {tx(e.name(m.cup))} · {stage(roundName(m))}
              </b>
              <small>
                {date(m.date)} · {tx(m.h === id ? "Home" : "Away")} ·{" "}
                <Team id={m.h===id?m.a:m.h} me={me} />
              </small>
              {m.hg != null && (
                <b>
                  {result(m, id)} {score(e, m)}
                </b>
              )}
              {report &&
                m.goals
                  .filter((g: any) => g.min > 90)
                  .map((g: any, i: number) => (
                    <small key={i}>
                      {g.min}′ {g.name}
                    </small>
                  ))}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
