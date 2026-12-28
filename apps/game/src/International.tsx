import { Flag, usePage } from "./Navigation.tsx";
import { Passport } from "./Advanced.tsx";
import type { Command } from "@fpls/simulator";
import { displayDay } from "./calendar.ts";
import { countryName, tx } from "./language.ts";

import {
  ageOf,
  capBook,
  caps,
  condition,
  draw,
  countryOf,
  currentCampaign,
  honours,
  stageLabel,
  records,
  tournament,
  campaignDay,
  awardStandards,
  seasonOver,
  clubFor,
  type Slot,
} from "@fpls/simulator";
import "./international.css";
const count = (n: number, label: string) =>
  n + " " + label + (n === 1 ? "" : "s");
export function International({
  s,
  profile=false,
  awards = false,
  send,
  busy,
}: {
  s: Slot;
  profile?: boolean;
  awards?: boolean;
  send?: (c: Command) => void;
  busy?: boolean;
}) {
  const [tab, choose] = usePage(
    "international",
    awards ? "Awards" : "National team",
  );
  const h = honours(s),
    current = currentCampaign(s);
  const [year, change] = usePage("intlYear", s.year);
  const c = h.campaigns.find((x) => x.year === year) ?? current;
  const { table, next, status } = draw(s, c),
    country = c.country ?? countryOf(s);
  const stats = records(s),
    bar = awardStandards(s, s.today);
  const pending =
    s.top && next && c.year === s.year && !s.retired && !s.circuit?.retired && !seasonOver(s);
  const league = s.reports
    .slice(0, s.games)
    .filter((r) => !r.fixture?.cup && r.rating > 0);
  const avg = league.length
    ? (league.reduce((a, r) => a + r.rating, 0) / league.length).toFixed(2)
    : "—";
  const grouped = [...new Set(h.awards.map((x) => x.title))];
  const last = c.games.length;
  const upcoming = next ? campaignDay(current, last) : 0;
  return (
    <div className="intl nation764">
      {!awards && s.circuit && (
        <section tabIndex={-1} id="eligibility35">
          <h3>{tx("Who can you play for?")}</h3>
          {[s.circuit.country, s.circuit.second].filter((n,i,a)=>a.indexOf(n)===i).map(
            (n, i) =>
              n && (
                <div className="line" key={n}>
                  <span>
                    <Flag name={n} /> {countryName(n)}
                    <small>
                      {i
                        ? (s.circuit!.residence[n] ?? 0) >= 5
                          ? tx("Residence")
                          : tx("Second nationality")
                        : tx("National team")}
                    </small>
                  </span>
                  <b>
                    {tx(
                      s.circuit!.retired || s.retired
                        ? "Retired"
                        : !i
                          ? "Your team"
                          : capBook(s).allowed && !s.circuit!.switched
                            ? seasonOver(s) || s.international?.campaigns[0]?.year === s.year
                              ? "Next season"
                              : "Possible"
                            : "Not possible",
                    )}
                  </b>
                </div>
              ),
          )}
        </section>
      )}
      {!profile&&<><header>
        <small>
          <Flag name={country} />
          {country.toUpperCase()} · {s.playerName}
        </small>
        <h3>
          {tab === "National team"
            ? current.level + " · " + (current.title ?? tournament(s.year))
            : tab === "Awards"
              ? count(h.awards.length, "honour")
              : "Club career"}
        </h3>
        <div className="intlNumbers">
          {(["U21", "Senior"] as const).map((level) => {
            const t = caps(s, level);
            return (
              <div key={level}>
                <b>
                  {level} · {count(t.apps, "cap")}
                </b>
                <small>
                  {count(t.goals, "goal")} · {count(t.assists, "assist")}
                </small>
                <small>
                  {t.minutes} min · {t.apps ? t.average.toFixed(2) : "—"} avg
                </small>
              </div>
            );
          })}
        </div>
      </header>
      <nav>
        {["National team", "Awards", "Records"].map((t) => (
          <button key={t} aria-pressed={t === tab} onClick={() => choose(t)}>
            {tx(String(t))}
          </button>
        ))}
      </nav></>}
      {(profile||tab === "National team") && (
        <>
          {s.circuit && send && <Passport s={s} send={send} busy={!!busy} />}
          <select
            aria-label={tx("Season")}
            value={year}
            onChange={(e) => change(Number(e.target.value))}
          >
            {[...new Set([s.year, ...h.campaigns.map((x) => x.year)])].map(
              (y) => (
                <option key={y} value={y}>
                  {y}/{String(y + 1).slice(-2)} ·{" "}
                  {h.campaigns.find((x) => x.year === y)?.title ??
                    (y === s.year ? current.title : undefined) ??
                    tournament(y)}
                </option>
              ),
            )}
          </select>
          <article>
            <small>
              {c.level} · {c.title ?? tournament(c.year)} · {tx(String(status))}
            </small>
            {pending && upcoming > s.today ? (
              <>
                <h4>
                  {tx("Next match")} · {stageLabel(c, last)} · {countryName(next)}
                </h4>
                <b>{displayDay(upcoming, true)}</b>
                <p>
                  {condition(s) !== "Fit"
                    ? tx("Return to full fitness to be eligible.")
                    : tx("The coach is watching you.")}
                </p>
                <small>
                  {c.title ? (
                    "Advance the club calendar to play automatically. Selection depends on form, club level, experience and fitness."
                  ) : (
                    <>
                      Advance the club calendar to play automatically. Ability,
                      recent club ratings and energy affect selection. The first
                      call-up each campaign adds 10 fame and 10 morale. Each
                      trip costs 10 energy.
                    </>
                  )}
                </small>
              </>
            ) : pending ? (
              <p>
                Existing save · International coverage starts at the next
                available window. Earlier fixtures add no caps.
              </p>
            ) : (
              <h4>{next ? "No further fixtures" : status}</h4>
            )}
            {!!table.length && (
              <>
                <table>
                  <thead>
                    <tr>
                      <th>Group</th>
                      <th>P</th>
                      <th>GD</th>
                      <th>{tx("Pts")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((r) => (
                      <tr
                        key={r.name}
                        className={r.name === country ? "mine" : ""}
                      >
                        <td>
                          <Flag name={r.name} />
                          {r.name}
                        </td>
                        <td>{r.played}</td>
                        <td>{r.gf - r.ga}</td>
                        <td>{r.pts}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <small>
                  Top two qualify · Goal difference, then goals scored
                </small>
              </>
            )}
          </article>
          <h4>{tx("Match reports")}</h4>
          {!last && <p>No results recorded for this campaign.</p>}
          {c.games
            .map((g, i) => (
              <article className="result76" key={g.day}>
                <small>
                  {displayDay(g.day, true)} · {stageLabel(c, i)}
                </small>
                <h4>
                  <Flag name={country} />
                  {countryName(country)} {g.for}–{g.against} <Flag name={g.opponent} />
                  {countryName(g.opponent)}
                  {g.pens ? " (" + g.pens.join("–") + " pens)" : ""}
                </h4>
                <b>{g.role}</b>
                {g.minutes > 0 && (
                  <>
                    {" "}
                    · {g.minutes} min · {g.rating.toFixed(1)} rating
                    <small>
                      {count(g.goals, "goal")} · {count(g.assists, "assist")}
                    </small>
                  </>
                )}
              </article>
            ))
            .reverse()}
          <small>
            Up to age 21 you can play for the U21s. Strong players can step up
            early. Selection is reviewed each window.
          </small>
        </>
      )}
      {!profile&&tab === "Awards" && (
        <>
          <article>
            <h4>
              {s.year}/{String(s.year + 1).slice(-2)} · Award targets
            </h4>
            <p>
              League · {count(league.length, "appearance")} ·{" "}
              {count(
                league.reduce((n, r) => n + r.goals, 0),
                "goal",
              )}{" "}
              · {avg} average
            </p>
            <small>
              Rating targets vary by position and season. Monthly awards need
              two appearances. Season rating awards require appearances in at
              least half the league fixtures.
            </small>
            {(
              [
                ["Player of the Month", bar.month],
                ["Team of the Season", bar.team],
                ["Player of the Season", bar.player],
                ["World Player of the Year", bar.world],
              ] as const
            ).map(([k, v]) => (
              <div className="intlRow" key={k}>
                {tx(String(k))}
                <b>{tx(Number(avg)>=v-.25?"Very close":"Far away this season")}</b>
              </div>
            ))}
            <small>
              {ageOf(s) <= 21 && (
                <span>
                  {tx("Young Player of the Season")} · ≤21 · ≥8 {tx("Matches")}{" "}
                 
                  <br />
                </span>
              )}
              World honours also require top-flight football, a senior cap this
              season, ability of 16 and fame of 60. The Golden Boot compares
              your league goals with simulated scorers using each club’s actual
              league total. Ties share the award.
            </small>
          </article>
          {!grouped.length && (
            <p>
              Your first award will appear here. Check after each month and at
              season end.
            </p>
          )}
          {grouped.map((title) => (
            <details key={title}>
              <summary>
                {tx(String(title))} ·{" "}
                {h.awards.filter((a) => a.title === title).length}
              </summary>
              {h.awards
                .filter((a) => a.title === title)
                .map((a) => (
                  <p key={a.day}>
                    <small>{displayDay(a.day, true)}</small>
                    {a.detail}
                  </p>
                ))}
            </details>
          ))}
        </>
      )}
      {!profile&&tab === "Records" && (
        <>
          <article>
            <h4>Personal bests</h4>
            <div className="intlRow">
              Goals in a season
              <b>
                {stats.goals.goals} · {stats.goals.year}/
                {String(stats.goals.year + 1).slice(-2)}
              </b>
            </div>
            <div className="intlRow">
              Assists in a season
              <b>
                {stats.assists.assists} · {stats.assists.year}/
                {String(stats.assists.year + 1).slice(-2)}
              </b>
            </div>
          </article>
          <h4>By club</h4>
          <small>All competitions during your time at each club.</small>
          {!stats.clubs.length && (
            <p>Complete a club match to start your record.</p>
          )}
          {stats.clubs.map((r) => (
            <article key={r.id}>
              <h4>{r.name}</h4>
              {count(r.apps, "appearance")} · {count(r.goals, "goal")} ·{" "}
              {count(r.assists, "assist")}
              {r.points && (
                <small>
                  Best league points · {r.points.points} in {r.points.year}/
                  {String(r.points.year + 1).slice(-2)} · {r.titles} league
                  titles · {r.cups} cups
                </small>
              )}
              {r.best && (
                <small>
                  Biggest win · {r.best.home}–{r.best.away}{" "}
                  {r.best.fixture ? clubFor(r.best.fixture.rival)?.name : ""} ·{" "}
                  {displayDay(r.best.day, true)}
                </small>
              )}
            </article>
          ))}
        </>
      )}
    </div>
  );
}
