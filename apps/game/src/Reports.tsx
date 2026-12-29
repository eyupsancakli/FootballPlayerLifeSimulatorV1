import {why77} from "./why77.ts"
import { matchScale,eventTime } from "./match763.ts";
import { usePage } from "./Navigation.tsx";
import { Fixture35, Team35 } from "./Shared35.tsx";
import { useForeground } from "./mobile.ts";
import { matchSeason, seasonLabel, selectedReports } from "./results.ts";
import { cue } from "./preferences.ts";
import { tx } from "./language.ts";
import { useState, useEffect, useMemo } from "react";
import { displayDay } from "./calendar.ts";
import {
  divisionOf,
  clubFor,
  leagueLabel,
  type Season,
  type Report,
} from "@fpls/simulator";
import { Crest } from "./Crest.tsx";
export { Crest };
export function average(r: number[]) {
  return r.length ? (r.reduce((a, b) => a + b, 0) / r.length).toFixed(1) : "—";
}
export function ResultRow({
  r,
  open,
  clubs,
}: {
  clubs: string[];
  r: Report;
  open: () => void;
}) {
  const id =
    r.fixture?.rival ??
    (r.clubId ? divisionOf(r.clubId)[r.opponent]?.id : 0) ??
    0;
  return (
    <Fixture35
      id={id}
      day={r.day}
      name={clubFor(id)?.name ?? clubs[r.opponent]}
      away={r.fixture?.travel}
      r={r}
      open={open}
    />
  );
}
export function ResultHistory({
  reports,
  clubs,
  review,
}: {
  reports: Report[];
  clubs: string[];
  review: (r: Report) => void;
}) {
  const years = [...new Set(reports.map((r) => matchSeason(r.day)))];
  const [year, change] = usePage("reportYear35", years[0] ?? 0),
    [comp, set] = usePage("comp35", "All");
  if (!reports.length)
    return <p>{tx("Reports start with your next match.")}</p>;
  const rows = selectedReports(reports, year, comp);
  return (
    <div className="analytics">
      <div className="analysisFilters">
        <select
          aria-label={tx("Season")}
          value={year}
          onChange={(e) => change(Number(e.target.value))}
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {seasonLabel(y)}
            </option>
          ))}
          <option value={0}>{tx("All seasons")}</option>
        </select>
        <select
          aria-label={tx("Competition")}
          value={comp}
          onChange={(e) => set(e.target.value)}
        >
          {["All", "League", "Cup"].map((c) => (
            <option key={c} value={c}>
              {tx(c)}
            </option>
          ))}
        </select>
      </div>
      {!rows.length && <p>{tx("No fixtures in this selection")}</p>}
      {rows.map((r, i) => {
        const y = matchSeason(r.day);
        return (
          <div key={r.day}>
            {(!i || matchSeason(rows[i - 1]!.day) !== y) && (
              <h3>
                {seasonLabel(y)} ·{" "}
                {r.clubId ? <Team35 id={r.clubId} /> : clubs[0]}
              </h3>
            )}
            <ResultRow clubs={clubs} r={r} open={() => review(r)} />
          </div>
        );
      })}
    </div>
  );
}
export function Stats({
  competition,
  seasons,
  reports,
  clubs,
}: {
  clubs: string[];
  competition: string;
  seasons: Season[];
  reports: Report[];
}) {
  const logs = reports.flatMap((r) => (r.detail ? [r.detail] : []));
  const sum = (f: (d: NonNullable<Report["detail"]>) => number) =>
    logs.reduce((n, d) => n + f(d), 0);
  const total = seasons.reduce(
    (a, b) => ({
      games: a.games + (b.apps ?? b.games),
      goals: a.goals + b.goals,
      assists: a.assists + b.assists,
      ratings: a.ratings.concat(b.ratings),
    }),
    { games: 0, goals: 0, assists: 0, ratings: [] as number[] },
  );
  return (
    <>
      <p>
        {clubs[0]} · {competition}
      </p>
      <div className="seasonRows">
        <div>
          <span>{tx("Season")}</span>
          <span>{tx("Apps")}</span>
          <span>{tx("Goals")}</span>
          <span>{tx("Ast")}</span>
          <span>{tx("Avg")}</span>
        </div>
        {[...seasons, total].map((x, i) => (
          <div key={i}>
            <b>
              {"year" in x
                ? String(x.year) + "/" + String(Number(x.year) + 1).slice(-2)
                : tx("Career")}
            </b>
            <span>{seasons[i]?.apps ?? x.games}</span>
            <span>{x.goals}</span>
            <span>{x.assists}</span>
            <b>{average(x.ratings)}</b>
          </div>
        ))}
      </div>
      <p>
        {total.goals + total.assists} goal contributions ·{" "}
        {total.games
          ? ((total.goals + total.assists) / total.games).toFixed(2)
          : "—"}{" "}
        per appearance
      </p>
      {logs.length > 0 && (
        <>
          <h3>Detailed match records · {logs.length} fixtures</h3>
          <div className="myNumbers">
            {[
              ["Starts", sum((d) => +(d.on === 0))],
              ["Minutes", sum((d) => d.off - d.on)],
              ["Tackles", sum((d) => d.tackles)],
              ["Saves", sum((d) => d.saves)],
            ].map(([label, n]) => (
              <div key={label}>
                <small>{tx(String(label))}</small>
                <b>{n}</b>
              </div>
            ))}
          </div>
        </>
      )}
      {total.games > total.ratings.length && (
        <small>
          Average based on {total.ratings.length} available ratings.
        </small>
      )}
    </>
  );
}
export function Review({
  reading = false,
  report: r,
  clubs,
  live,
  close,
  impact,
  next,
}: {
  report: Report;
  clubs: string[];
  reading?: boolean;
  live: boolean;
  close: () => void;
  impact?: string[];
  next?: React.ReactNode;
}) {
  const foreground = useForeground();
  const names = useMemo(() => {
    const list = r.clubId
      ? divisionOf(r.clubId).map((c) => c.name)
      : clubs.slice();
    if (r.fixture) list[r.opponent] = clubFor(r.fixture.rival)!.name;
    return list;
  }, [clubs, r]);
  const end=matchScale([...r.shots,...(r.detail?.events??[])].map(e=>e.minute))
  const [reportTab,pickTab]=useState(0)
  const [minute, tick] = useState(live ? 0 : end),
    [paused, pause] = useState(false),
    [rate, speed] = useState(1);
  const done = minute >= end;
  const highlights = useMemo(
    () =>
      [
        ...r.shots.filter((x) => x.goal || x.role),
        ...(r.detail?.events ?? []),
      ].sort((a, b) => a.minute - b.minute),
    [r],
  );
  const upcoming = highlights.find((x) => x.minute > minute);
  useEffect(() => {
    if (!live) return;
    if (minute === end) cue("finish");
    else if (r.shots.some((x) => x.goal && x.minute === minute)) cue("goal");
  }, [minute, r, live]);
  useEffect(() => {
    if (!foreground || reading || paused || done) return;
    const timer = setTimeout(
      () => tick((m) => Math.min(end, m + 1)),
      220 / rate,
    );
    return () => clearTimeout(timer);
  }, [foreground, reading, paused, done, rate, minute]);
  const shots = r.shots.filter((x) => x.minute <= minute);
  const sides = [shots.filter((x) => !x.away), shots.filter((x) => x.away)];
  const goals = done ? [r.home,r.away] : sides.map((a) => a.filter((x) => x.goal).length);
  const mine = shots.filter((x) => x.role === "Goal").length,
    created = shots.filter((x) => x.role === "Assist").length;
  const d = r.detail;
  const minutes = d ? Math.max(0, Math.min(minute, d.off) - d.on) : minute;
  const ball = d?.ball.slice(0, Math.floor((minute * 100) / 90));
  const possession = ball
    ? Math.round((100 * ball.replaceAll("0", "").length) / ball.length)
    : minute
      ? r.possession
      : 50;
  const events = [
    ...shots.filter((x) => x.goal || x.role || x.target),
    ...(d?.events.filter((x) => x.minute <= minute) ?? []),
  ]
    .reverse()
    .sort((x, y) => y.minute - x.minute);

  return (
    <div className="review">
      <div className="competition">
        {r.fixture
          ? (r.fixture.cup
              ? "Cup"
              : r.fixture.tier
                ? "Division " + r.fixture.tier
                : "Academies") +
            " · " +
            r.fixture.round.replace("League · ", "") +
            (r.fixture.travel ? " · Away" : " · Home")
          : leagueLabel(r.clubId)}{" "}
        · {displayDay(r.day, true)}
      </div>
      <div className="duel">
        <div>
          <Team35 id={r.clubId??0} name={names[0]}/>
        </div>
        <div>
          <em aria-live="off">{done ? tx("Full time") : minute + "′"}</em>
          <strong aria-live="polite">{goals.join(" – ")}</strong>
        </div>
        <div>
          <Team35 id={r.fixture?.rival??0} name={names[r.opponent]}/>
        </div>
      </div>
      {done&&<div className="scorers763">{sides.map((shots,i)=><span key={i}>
        {shots.filter(x=>x.goal).map((shot,j)=><small key={j}>{shot.role==="Goal"?tx("You"):tx("Goal")} {eventTime(shot.minute)}</small>)}
      </span>)}</div>}
      <div className="matchRibbon" aria-label={tx("Match timeline")}>
        {[false, true].map((side) => (
          <div key={String(side)}>
            {shots
              .filter((x) => x.away === side && (x.goal || x.role))
              .map((x, i) => (
                <i
                  key={i}
                  style={{ left: (x.minute / end) * 100 + "%" }}
                  title={x.minute + "′ " + tx(x.goal ? "Goal" : x.role)}
                  className={x.goal ? "ball" : ""}
                />
              ))}
          </div>
        ))}
        <b style={{ left: (minute / end) * 100 + "%" }} />
      </div>
      {done && r.fixture?.pens && (
        <div className="competition">
          <b>
            {tx(r.fixture.pens[0] > r.fixture.pens[1] ? "Won" : "Lost")}{" "}
            {r.fixture.pens.join(" – ")} {tx("on penalties")}
          </b>
        </div>
      )}
      <div className="rail">
        <i style={{ width: (minute / end) * 100 + "%" }} />
      </div>
      {!done && (
        <div className="transport">
          <button onClick={() => pause(!paused)}>
            {paused ? tx("Resume") : tx("Pause")}
          </button>
          <button onClick={() => speed(rate === 4 ? 1 : rate * 2)}>
            {rate}
            {tx("× speed")}
          </button>
          {upcoming && (
            <button onClick={() => tick(upcoming.minute)}>
              {tx("Next highlight")}
            </button>
          )}
          <button onClick={() => tick(end)}>{tx("Skip to result »")}</button>
        </div>
      )}
      {done&&<div className="tabs31">{["Overview","Statistics","Match timeline"].map((name,i)=>
        <button key={name} aria-pressed={i===reportTab} onClick={()=>pickTab(i)}>{tx(name)}</button>)}</div>}
      {(!done||reportTab===0)&&<>
      {d && (
        <div className="matchStatus">
          <b>{d.position}</b>{" "}
          {d.sheet &&
          (d.sheet.status === "Not selected" ||
            d.sheet.status === "Suspended" ||
            d.sheet.status === "Injured")
            ? tx(d.sheet.status)
            : d.on === 0
              ? tx("Starting XI")
              : minute <= d.on
                ? done
                  ? tx("Unused substitute")
                  : tx("On the bench")
                : tx("Came on") + " · " + d.on + "′"}{" "}
          {minute >= d.off &&
            d.off < 90 &&
            (d.red
              ? " · " + tx("Sent off") + " "
              : d.injury
                ? " · " + tx("Injured") + " "
                : " · " + tx("Subbed off") + " ") +
              d.off +
              "′"}
        </div>
      )}
      {done && (
        <section className="vRating">
          <small>{tx("Rating")}</small>
          <strong>{r.rating ? r.rating.toFixed(1) : "—"}</strong>
          <div>
            {impact?.map((t) => (
              <b className={t.startsWith("-") ? "bad" : ""} key={t}>
                {t}
              </b>
            ))}
          </div>
        </section>
      )}
      <div className="myNumbers">
        {["Minutes", "Goals", "Assists", "Rating"].map((l, i) => (
          <div key={l}>
            <small>{tx(String(l))}</small>
            <b>
              {
                [
                  minutes,
                  mine,
                  created,
                  done && r.rating ? r.rating.toFixed(1) : "—",
                ][i]
              }
            </b>
          </div>
        ))}
      </div>
      {done && (
        <div className="verdict">
          {d?.sheet && d.sheet.reason !== d.reason && (
            <p>
              <em>{tx("Selection")}</em> · {d.sheet.reason}
            </p>
          )}
          <em>{tx("Manager review")}</em> ·{" "}
          {(d && done ? why77(d, r.goals, r.assists) : undefined) ?? d?.reason ??
            (mine >= 2
              ? "Clinical finishing. Keep attacking the space behind the defence."
              : mine
                ? "Good movement for your goal. Keep making those runs."
                : created
                  ? "Great vision to set up a goal. Keep linking up with the wide players."
                  : "Work on your finishing in training. Get across your marker earlier.")}
        </div>
      )}
      {done && d && minutes > 0 && (
        <div className="playerLine">
          <span>
            {tx("Passes")}{" "}
            <b>
              {d.completed}/{d.passes}
            </b>
          </span>
          <span>
            {tx("Chances created")} <b>{d.chances}</b>
          </span>
          <span>
            {tx("Tackles")} <b>{d.tackles}</b>
          </span>
          {d.position === "GK" ? (
            <span>
              {tx("Saves")} <b>{d.saves}</b>
            </span>
          ) : (
            <span>
              {tx("Shots")} <b>{d.attempts}</b>
            </span>
          )}
        </div>
      )}
      </>}
      {done&&reportTab!==1&&<p>{tx("No replay was recorded.")}</p>}
      <div className="reviewGrid" data-view={done?reportTab:undefined}>
        <div>
          <h2>{tx("Team stats")}</h2>
          {["Possession", "Shots", "On target", "Saves"].map((l, i) => {
            const values =
              i === 0
                ? [possession, 100 - possession]
                : sides.map(
                    (a) =>
                      a.filter(
                        (x) => i === 1 || (x.target && (i === 2 || !x.goal)),
                      ).length,
                  );
            if (i === 3) values.reverse();
            const [a, b] = [values[0]!, values[1]!],
              unit = i ? "" : "%";
            return (
              <div key={l}>
                <div className="spread">
                  <b>
                    {a}
                    {unit}
                  </b>
                  {tx(String(l))}
                  <b>
                    {b}
                    {unit}
                  </b>
                </div>
                <div className="rail split">
                  <i
                    style={{ width: (a + b ? (a / (a + b)) * 100 : 50) + "%" }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div>
          <h2>{tx("Match timeline")}</h2>
          <div className="events" tabIndex={0}>
            {events.map((x, i) => (
              <div key={i} className={"goal" in x && x.goal ? "scored" : ""}>
                <em>{eventTime(x.minute)}</em>
                <Crest i={x.away ? r.fixture?.rival : r.clubId} />
                <span>
                  {"label" in x
                    ? x.label
                    : x.role === "Save"
                      ? tx("Your save")
                      : x.role === "Created"
                        ? tx("You created a chance")
                        : x.role === "Goal"
                          ? tx("You scored")
                          : x.role === "Assist"
                            ? tx("Goal · Your assist")
                            : x.goal
                              ? tx("Goal")
                              : x.role === "Chance"
                                ? tx("Chance missed")
                                : x.role
                                  ? x.target
                                    ? tx("Your shot saved")
                                    : tx("You shot wide")
                                  : tx("Shot saved")}
                  <small>{names[x.away ? r.opponent : 0]}</small>
                </span>
              </div>
            ))}
            <small>
              {tx("0′ · Kick-off ·")} {names[0]}
            </small>
          </div>
        </div>
      </div>
      {done && next}
      <button className={done && next ? "option" : "primary"} onClick={close}>
        {tx(next ? "Back to hub" : "Back")}
      </button>
    </div>
  );
}
