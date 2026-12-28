import {tableHeading75} from "./language.ts"
import { EuroCards, CupSummary } from "./Europe.tsx";
import { Fixture35, Team35 } from "./Shared35.tsx";
import { Crest } from "./Crest.tsx";
import { Country, usePage } from "./Navigation.tsx";
import { Cups } from "./Advanced.tsx";
import { europeView, movement, line, places, titles } from "@fpls/simulator";
import { displayDay } from "./calendar.ts";
import { tx } from "./language.ts";
import { useMemo } from "react";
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
  continental,
  chooseEuro,
  review,
  explore,
}: {
  slot: Slot;
  calendar: boolean;
  continental: boolean;
  chooseEuro?: (i: number) => void;
  review: (r: Report) => void;
  explore: (id: number) => void;
}) {
  const board = schedule(slot),
    id = board.club.id;
  const [country, choose] = usePage("country", board.club.country);
  const [tier, setTier] = usePage("tier", board.tier || 1);
  const [tab, view] = usePage("roundTab", "Table");
  const [filter, setFilter] = usePage("fixtureFilter", "Upcoming");
  const [round, change] = usePage("round", "");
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
  const hasEuropean =
    calendar &&
    europeView(slot)
      ?.matches({ club: id })
      .some((m: any) =>
        filter === "Upcoming"
          ? m.hg == null
          : filter === "Results"
            ? m.hg != null
            : true,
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
  if (continental)
    return slot.circuit ? (
      <Cups s={slot} land={country} />
    ) : (
      <p>{tx("No results")}</p>
    );
  const started = league.rows.some((r) => r.played > 0);
  const tabs = calendar
    ? ["Upcoming", "Results", "Cup", "All"]
    : ["Table", "Rounds", "Domestic cup", "History"];
  return (
    <div className="competitions">
      <div className="compHeading">
        {!calendar && tab !== "History" && (
          <div className="vSplit">
            <Country
              value={country}
              items={[...new Set([board.club.country, ...countries])]}
              choose={(c) => {
                choose(c);
                setTier(1);
                change("");
              }}
            />
            {!academy && !cup && (
              <select
                aria-label={tx("Division")}
                value={tier}
                onChange={(e) => {
                  setTier(+e.target.value);
                  change("");
                }}
              >
                {[1, 2].map((n) => (
                  <option key={n} value={n}>
                    {tx("Division")} {n}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
        <div className="vSubfilter">
          <select
            aria-label={tx(calendar ? "Fixtures" : "Competition")}
            value={calendar ? filter : tab}
            onChange={(e) => {
              if (calendar) setFilter(e.target.value);
              else {
                view(e.target.value);
                change("");
              }
            }}
          >
            {tabs.map((t) => (
              <option key={t} value={t}>
                {tx(t)}
              </option>
            ))}
          </select>
        </div>
      </div>
      {calendar ? (
        <>
          <p>
            {filter === "Cup"
              ? cupStatus
              : filter === "Results"
                ? tx("Your score is shown first.")
                : ""}
          </p>
          <CupSummary s={slot} filter={filter} />
          {!visible.length && !hasEuropean && <p>No fixtures in this view.</p>}
          {visible.map((f) => {
            const rival = other(f, id),
              travel = f.away === id,
              r = slot.reports.find((x) => x.day === f.day);
            return (
              <Fixture35
                key={f.day}
                id={rival}
                day={f.day}
                away={travel}
                r={r}
                next={f === board.upcoming[0]}
                open={() => r && review(r)}
                detail={competitionName(f)}
              />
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
                    {year}/{String(year + 1).slice(-2)} · <Team35 id={o.club} />
                  </b>
                  <p>
                    {o.tier ? tx("Division " + o.tier) : tx("Academy")} · #
                    {o.rank} · {o.points} pts · {o.status}
                  </p>
                  League winners · <Team35 id={o.champion} />
                  <br />
                  Cup winners · <Team35 id={o.cupWinner} />
                </div>
              ),
          )}
        </>
      ) : (
        <>
          <div className="compActions">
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
              {!started && league.games.length > 0 && (
                <p>
                  {tx("Season starts")} · {displayDay(league.games[0]!.day)}
                </p>
              )}{" "}
              {league.rows.some(r=>r.id===id)&&<div className="hint72"><b>{tx("Your club")} · #{league.rows.findIndex(r=>r.id===id)+1}</b><span>{league.rows.find(r=>r.id===id)?.pts} {tx("Pts")}</span></div>}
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
                    <small
                      title={tx(
                        (
                          {
                            P: "Matches",
                            W: "Wins",
                            D: "Draws",
                            L: "Losses",
                            GF: "Goals for",
                            GA: "Goals against",
                            GD: "Goal difference",
                            Pts: "Points",
                          } as Record<string, string>
                        )[h] ?? h,
                      )}
                      key={h}
                    >
                      {tableHeading75(h)}
                    </small>
                  ))}
                </div>
                {league.rows.map((r, i) => (
                  <button
                    key={r.id}
                    disabled={r.id < 0}
                    className={
                      "standing " +
                      (r.id === id ? "ours " : "") +
                      (academy || !started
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
                        (started || slot.circuit?.europe) &&
                        slot.circuit &&
                        tier === 1 &&
                        line(slot.circuit, country, i + 1) !== undefined
                          ? "zone z" + line(slot.circuit, country, i + 1)
                          : ""
                      }
                    >
                      {i + 1}
                      {started && !academy && tier === 1 && i >= league.rows.length - count
                        ? <small className="place76" aria-label={tx("Relegation")}>↓</small>
                        : (started || slot.circuit?.europe) && slot.circuit && tier === 1 &&
                          line(slot.circuit, country, i + 1) !== undefined
                          ? <small className="place76" aria-label={tx("Continental")}>E</small> : null}
                    </span>
                    <span>
                      <Crest i={r.id} /> {name(r.id)}
                    </span>
                    {[r.played, r.w, r.d, r.l, r.gf, r.ga, difference(r)].map(
                      (v, j) => (
                        <span key={j}>{v}</span>
                      ),
                    )}
                    <b>{r.pts}</b>
                  </button>
                ))}
              </div>
              {started && !academy && (
                <div className="vLegend">
                  {tier === 1 && slot.circuit && <span>E · {tx("Continental")}</span>}
                  {!!count && (
                    <span>
                      {tier === 1
                        ? "↓ " + tx("Relegation")
                        : "↑ " + tx("Promotion")}{" "}
                      · {count}
                    </span>
                  )}
                  {tier === 1 &&
                    !slot.circuit?.europe &&
                    slot.circuit &&
                    places(slot.circuit, country).map(([id, n]) => (
                      <span key={id} className={"zone z" + id}>
                        {titles[Math.max(0, id)]}
                        {id === -1 ? " · Play-off" : ""} · {n}
                      </span>
                    ))}
                </div>
              )}
              {chooseEuro && (
                <EuroCards s={slot} land={country} choose={chooseEuro} />
              )}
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
                    <div
                      key={i}
                      className={
                        "cupFixture " +
                        (f.home === id || f.away === id ? "ours" : "")
                      }
                    >
                      <small>{displayDay(f.day)}</small>
                      <button
                        className="clubLink32"
                        disabled={!f.home}
                        onClick={() => explore(f.home)}
                      >
                        <Crest i={f.home} /> {name(f.home)}
                      </button>
                      <button
                        className="clubLink32"
                        disabled={!r}
                        onClick={() => r && review(r)}
                      >
                        {f.score?.join(" – ") ?? "vs"}
                        {f.pens && <small>pens {f.pens.join("–")}</small>}
                      </button>
                      <button
                        className="clubLink32"
                        disabled={!f.away}
                        onClick={() => explore(f.away)}
                      >
                        <Crest i={f.away} /> {name(f.away)}
                      </button>
                    </div>
                  );
                })}
            </>
          )}
        </>
      )}
    </div>
  );
}
