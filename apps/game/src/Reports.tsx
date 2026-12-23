import { useState, useEffect } from "react";
import { displayDay } from "./calendar.ts";
export const clubs = [
  "Dublin Rovers",
  "Kingston FC",
  "Cork Athletic",
  "Galway City",
  "Northport",
  "Liffey United",
];
export function Crest({ i = 0 }: { i?: number }) {
  const color = [
    "#bcfa39",
    "#ff654b",
    "#ffbc48",
    "#50b2ff",
    "#ba94ff",
    "#f5efff",
  ][i];
  return (
    <svg className="crest" aria-hidden="true" viewBox="0 0 80 90">
      <path fill={color} d="M4 10L40 2l36 8v34Q76 70 40 88 4 70 4 44Z" />
      <path fill="#101b20" d="M8 13L40 6l32 7v31Q72 68 40 83 8 68 8 44Z" />
      <path
        fill={color}
        d={
          i
            ? "M15 25l14 10 11-17 11 17 14-10-6 23H21zM22 52h36L40 73z"
            : "M40 11l24 7v22L53 29l-13-5-13 5-11 11V18zM14 46l17-14 9 2 9-2 17 14-9 12-1-12-9 7 5 10-12 12-12-12 5-10-9-7-1 12z"
        }
      />
      <text
        x="40"
        y={i ? 45 : 24}
        fill="#101b20"
        fontFamily="head"
        fontSize="12"
        textAnchor="middle"
      >
        {i ? "FC" : "DR"}
      </text>
    </svg>
  );
}
export type Season = {
  year: number;
  games: number;
  goals: number;
  assists: number;
  ratings: number[];
};
export function summary({ year, games, goals, assists, ratings }: Season) {
  return { year, games, goals, assists, ratings };
}
export function average(r: number[]) {
  return r.length ? (r.reduce((a, b) => a + b, 0) / r.length).toFixed(2) : "—";
}
type Shot = {
  minute: number;
  away: boolean;
  goal: boolean;
  target: boolean;
  role: string;
};
export function generate(
  day: number,
  opponent: number,
  home: number,
  away: number,
  goals: number,
  assists: number,
  rating: number,
  key = false,
) {
  const shots: Shot[] = [];
  const minutes = Array.from({ length: key ? 85 : 89 }, (_, i) => i + 1);
  function add(visitor: boolean, goal: boolean, role = "", late = false) {
    const minute = late
      ? 87
      : minutes.splice(Math.floor(Math.random() * minutes.length), 1)[0]!;
    shots.push({
      minute,
      away: visitor,
      goal,
      target: goal || Math.random() < 0.38,
      role,
    });
  }
  for (let i = 0; i < home; i++)
    add(
      false,
      true,
      i < goals ? "Goal" : i < goals + assists ? "Assist" : "",
      key && i === 0 && home === 2,
    );
  for (let i = 0; i < away; i++) add(true, true);
  if (key && home === 1) add(false, false, "Chance", true);
  for (const visitor of [false, true]) {
    const count = 5 + Math.floor(Math.random() * 8);
    for (let i = 0; i < count; i++)
      add(visitor, false, !visitor && i < 2 ? "Shot" : "");
  }
  return {
    day,
    opponent,
    home,
    away,
    goals,
    assists,
    rating,
    possession: 40 + Math.floor(Math.random() * 21),
    shots: shots.sort((a, b) => a.minute - b.minute),
  };
}
export type Report = ReturnType<typeof generate>;
export function ResultRow({ r, open }: { r: Report; open: () => void }) {
  return (
    <button className="resultRow" onClick={open}>
      <small>{displayDay(r.day)}</small>
      <Crest i={r.opponent} />
      <span>{clubs[r.opponent]}</span>
      <b
        style={{
          color:
            r.home === r.away
              ? "#ffcd76"
              : r.home > r.away
                ? "var(--lime)"
                : "#ff868f",
        }}
      >
        {r.home} – {r.away}
      </b>
      <strong>{r.rating.toFixed(1)}</strong> ›
    </button>
  );
}
export function Stats({ seasons }: { seasons: Season[] }) {
  const total = seasons.reduce(
    (a, b) => ({
      games: a.games + b.games,
      goals: a.goals + b.goals,
      assists: a.assists + b.assists,
      ratings: a.ratings.concat(b.ratings),
    }),
    { games: 0, goals: 0, assists: 0, ratings: [] as number[] },
  );
  return (
    <>
      <p>Dublin Rovers · Premier Division</p>
      <div className="seasonRows">
        <div>
          <span>Season</span>
          <span>Apps</span>
          <span>Goals</span>
          <span>Ast</span>
          <span>Avg</span>
        </div>
        {[...seasons, total].map((x, i) => (
          <div key={i}>
            <b>
              {"year" in x
                ? String(x.year) + "/" + String(Number(x.year) + 1).slice(-2)
                : "Career"}
            </b>
            <span>{x.games}</span>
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
      {total.games > total.ratings.length && (
        <small>
          Average based on {total.ratings.length} available ratings.
        </small>
      )}
    </>
  );
}
export function Review({
  report: r,
  live,
  close,
}: {
  report: Report;
  live: boolean;
  close: () => void;
}) {
  const [minute, tick] = useState(live ? 0 : 90),
    [paused, pause] = useState(false),
    [rate, speed] = useState(1);
  const done = minute >= 90;
  useEffect(() => {
    if (paused || done) return;
    const timer = setInterval(
      () => tick((m) => Math.min(90, m + 1)),
      220 / rate,
    );
    return () => clearInterval(timer);
  }, [paused, done, rate]);
  const shots = r.shots.filter((x) => x.minute <= minute);
  const sides = [shots.filter((x) => !x.away), shots.filter((x) => x.away)];
  const goals = sides.map((a) => a.filter((x) => x.goal).length);
  const mine = shots.filter((x) => x.role === "Goal").length,
    created = shots.filter((x) => x.role === "Assist").length;
  const events = shots.filter((x) => x.goal || x.role || x.target).reverse();
  return (
    <div className="review">
      <div className="competition">
        Premier Division · {displayDay(r.day, true)}
      </div>
      <div className="duel">
        <div>
          <Crest />
          {clubs[0]}
        </div>
        <div>
          <em>{done ? "Full time" : minute + "′"}</em>
          <strong>{goals.join(" – ")}</strong>
        </div>
        <div>
          <Crest i={r.opponent} />
          {clubs[r.opponent]}
        </div>
      </div>
      <div className="rail">
        <i style={{ width: (minute / 90) * 100 + "%" }} />
      </div>
      {!done && (
        <div className="transport">
          <button onClick={() => pause(!paused)}>
            {paused ? "Resume" : "Pause"}
          </button>
          <button onClick={() => speed(rate === 4 ? 1 : rate * 2)}>
            {rate}× speed
          </button>
          <button onClick={() => tick(90)}>Skip to result »</button>
        </div>
      )}
      <div className="myNumbers">
        {["Minutes", "Goals", "Assists", "Rating"].map((l, i) => (
          <div key={l}>
            <small>{l}</small>
            <b>
              {[minute, mine, created, done ? r.rating.toFixed(1) : "—"][i]}
            </b>
          </div>
        ))}
      </div>
      {done && (
        <div className="verdict">
          <em>Manager review</em> ·{" "}
          {mine >= 2
            ? "Clinical finishing. Keep attacking the space behind the defence."
            : mine
              ? "Good movement for your goal. Keep making those runs."
              : created
                ? "Great vision to set up a goal. Keep linking up with the wide players."
                : "Work on your finishing in training. Get across your marker earlier."}
        </div>
      )}
      <div className="reviewGrid">
        <div>
          <h2>Team stats</h2>
          {["Possession", "Shots", "On target", "Saves"].map((l, i) => {
            const values =
              i === 0
                ? [minute ? r.possession : 50, minute ? 100 - r.possession : 50]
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
                  {l}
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
          <h2>Match timeline</h2>
          <div className="events" tabIndex={0}>
            {events.map((x) => (
              <div key={x.minute} className={x.goal ? "scored" : ""}>
                <em>{x.minute}′</em>
                <Crest i={x.away ? r.opponent : 0} />
                <span>
                  {x.role === "Goal"
                    ? "You scored"
                    : x.role === "Assist"
                      ? "Goal · Your assist"
                      : x.goal
                        ? "Goal"
                        : x.role === "Chance"
                          ? "Chance missed"
                          : x.role
                            ? x.target
                              ? "Your shot saved"
                              : "You shot wide"
                            : "Shot saved"}
                  <small>{clubs[x.away ? r.opponent : 0]}</small>
                </span>
              </div>
            ))}
            <small>0′ · Kick-off at Riverside Park</small>
          </div>
        </div>
      </div>
      <button className="primary" onClick={close}>
        Back to hub
      </button>
    </div>
  );
}
