import { Cups } from "./Advanced.tsx";
import { movement, line } from "@fpls/simulator";
import { displayDay } from "./calendar.ts";
import { tx, countryName } from "./language.ts";
import { useMemo, useState } from "react";
import {
  schedule,
  countrySeason,
  clubFor,
  countries,
  difference,
  other,
  winner,
  type Fixture,
  type Report,
  type Slot,
} from "@fpls/simulator";
import "./competitions.css";
const name = (id: number) => clubFor(id)?.name ?? "To be decided";
export function competitionName(f: Fixture) {
  return (
    (f.cup ? tx("Cup") + " · " : "") +
    tx(f.round).replace(
      /^League · Round /,
      tx("League") + " · " + tx("Round") + " ",
    )
  );
}
export function Competitions({
  slot,
  calendar,
  review,
  explore,
}: {
  slot: Slot;
  calendar: boolean;
  review: (r: Report) => void;
  explore: (id: number) => void;
}) {
  const board = schedule(slot),
    id = board.club.id;
  const [country, choose] = useState(board.club.country);
  const [tier, setTier] = useState(board.tier || 1);
  const [tab, view] = useState(calendar ? "Calendar" : "Table");
  const [filter, setFilter] = useState("Upcoming");
  const [round, change] = useState("");
  const nation = useMemo(
    () =>
      country === board.club.country
        ? board.national
        : countrySeason(slot, country),
    [country, slot, board],
  );
  const league = tier === 1 ? nation.first : nation.second;
  const count = movement(slot, country, nation.first.rows.length);
  const cup = tab === "Domestic cup",
    games = cup ? nation.cup : league.games;
  const rounds = [...new Set(games.map((f) => f.round))];
  const active = rounds.includes(round)
    ? round
    : (games.find((f) => !f.score)?.round ?? rounds.at(-1));
  const visible = board.fixtures.filter(
    (f) =>
      filter === "All" ||
      (filter === "Upcoming"
        ? !f.score
        : filter === "Results"
          ? !!f.score
          : f.cup),
  );
  const ownCup = board.fixtures.filter((f) => f.cup);
  const last = ownCup.at(-1);
  const cupStatus =
    board.cupWinner === id
      ? "Cup winners"
      : last?.score
        ? "Eliminated · " + last.round
        : last
          ? "Next tie · " + last.round
          : "Awaiting draw";
  const champion = winner(nation.cup[nation.cup.length - 1]!);
  const academy = !countries.includes(country);
  const tabs = calendar
    ? ["Upcoming", "Results", "Cup", "All"]
    : ["Table", "Rounds", "Domestic cup", "History"];
  return (
    <div className="competitions">
      {slot.circuit && <Cups s={slot} land={country} />}
      <div className="compHeading">
        <div>
          <small>
            {tx("Season")} {slot.year}/{String(slot.year + 1).slice(-2)}
          </small>
          <h3>
            {calendar
              ? board.club.name
              : tab === "History"
                ? tx("Season history")
                : cup
                  ? countryName(country) + " · " + tx("Cup")
                  : countryName(country) +
                    " · " +
                    (academy ? tx("Academies") : tx("Division " + tier))}
          </h3>
        </div>
        {!calendar && tab !== "History" && (
          <select
            aria-label={tx("Country")}
            value={country}
            onChange={(e) => {
              choose(e.target.value);
              setTier(1);
              change("");
            }}
          >
            {[...new Set([board.club.country, ...countries])].map((c) => (
              <option key={c} value={c}>
                {countryName(c)}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="compTabs">
        {tabs.map((t) => (
          <button
            key={t}
            aria-pressed={t === (calendar ? filter : tab)}
            onClick={() => {
              if (calendar) setFilter(t);
              else {
                view(t);
                change("");
              }
            }}
          >
            {tx(String(t))}
          </button>
        ))}
      </div>
      {calendar ? (
        <>
          <p>
            {filter === "Cup"
              ? cupStatus
              : "H = home · A = away · Your score is shown first."}{" "}
            Later cup ties appear as you qualify.
          </p>
          {!visible.length && <p>No fixtures in this view.</p>}
          {visible.map((f) => {
            const rival = other(f, id),
              travel = f.away === id,
              r = slot.reports.find((x) => x.day === f.day);
            return (
              <button
                className={
                  "calendarLine " + (f === board.upcoming[0] ? "nextTie" : "")
                }
                key={f.day}
                disabled={!r && rival <= 0}
                onClick={() => (r ? review(r) : explore(rival))}
              >
                <small>{displayDay(f.day)}</small>
                <b>{travel ? "A" : "H"}</b>
                <span>
                  {name(rival)}
                  <small>{competitionName(f)}</small>
                </span>
                <strong>
                  {r ? r.home + " – " + r.away : "15:00"}
                  {r?.fixture?.pens && (
                    <small>pens {r.fixture.pens.join("–")}</small>
                  )}
                </strong>
              </button>
            );
          })}
        </>
      ) : tab === "History" ? (
        <>
          {!slot.history.some((x) => x.outcome) && (
            <p>
              Complete a season and select Next season to archive your finish.
            </p>
          )}
          {slot.history.map(
            ({ year, outcome: o }) =>
              o && (
                <div className="seasonFinish" key={year}>
                  <b>
                    {year}/{String(year + 1).slice(-2)} · {name(o.club)}
                  </b>
                  <p>
                    {o.tier ? tx("Division " + o.tier) : tx("Academy")} · #
                    {o.rank} · {o.points} pts · {o.status}
                  </p>
                  League winners · {name(o.champion)}
                  <br />
                  Cup winners · {name(o.cupWinner)}
                </div>
              ),
          )}
        </>
      ) : (
        <>
          <div className="compActions">
            {!cup &&
              !academy &&
              [1, 2].map((n) => (
                <button
                  key={n}
                  aria-pressed={tier === n}
                  onClick={() => {
                    setTier(n);
                    change("");
                  }}
                >
                  {tx("Division")} {n}
                </button>
              ))}
            {tab !== "Table" && (
              <select
                aria-label={tx("Round")}
                value={active}
                onChange={(e) => change(e.target.value)}
              >
                {rounds.map((k) => (
                  <option key={k} value={k}>
                    {tx(String(k))}
                  </option>
                ))}
              </select>
            )}
          </div>
          {tab === "Table" ? (
            <>
              <p>
                {!academy &&
                  (count
                    ? (tier === 1 ? "↓ " : "↑ ") + count + " · "
                    : "Closed league · ")}
                Ties use goal difference, goals scored, then club ID.
              </p>
              <div className="standings">
                <div className="standing">
                  {[
                    "#",
                    "Club",
                    "P",
                    "W",
                    "D",
                    "L",
                    "GF",
                    "GA",
                    "GD",
                    "Pts",
                  ].map((h) => (
                    <small key={h}>{h}</small>
                  ))}
                </div>
                {league.rows.map((r, i) => (
                  <button
                    key={r.id}
                    disabled={r.id < 0}
                    className={
                      "standing " +
                      (r.id === id ? "ours " : "") +
                      (academy
                        ? ""
                        : tier === 2 && i < count
                          ? "goingUp"
                          : tier === 1 && i >= league.rows.length - count
                            ? "goingDown"
                            : "")
                    }
                    onClick={() => explore(r.id)}
                  >
                    <span
                      className={
                        slot.circuit &&
                        tier === 1 &&
                        line(slot.circuit, country, i + 1) !== undefined
                          ? "zone z" + line(slot.circuit, country, i + 1)
                          : ""
                      }
                    >
                      {i + 1}
                    </span>
                    <span>{name(r.id)}</span>
                    {[r.played, r.w, r.d, r.l, r.gf, r.ga, difference(r)].map(
                      (v, j) => (
                        <span key={j}>{v}</span>
                      ),
                    )}
                    <b>{r.pts}</b>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              {cup && (
                <p>
                  {(champion
                    ? "Cup winners · " + name(champion)
                    : "Single elimination · Draws go straight to penalties. Byes advance automatically.") +
                    (country === board.club.country ? " · " + cupStatus : "")}
                </p>
              )}
              {games
                .filter((f) => f.round === active)
                .map((f, i) => {
                  const r =
                    f.home === id || f.away === id
                      ? slot.reports.find((x) => x.day === f.day)
                      : undefined;
                  return (
                    <button
                      disabled={!r}
                      key={i}
                      className={
                        "cupFixture " +
                        (f.home === id || f.away === id ? "ours" : "")
                      }
                      onClick={() => r && review(r)}
                    >
                      <small>{displayDay(f.day)}</small>
                      <span>{name(f.home)}</span>
                      <b>
                        {f.score?.join(" – ") ?? "vs"}
                        {f.pens && <small>pens {f.pens.join("–")}</small>}
                      </b>
                      <span>{name(f.away)}</span>
                    </button>
                  );
                })}
            </>
          )}
        </>
      )}
    </div>
  );
}
