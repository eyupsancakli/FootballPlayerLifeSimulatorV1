
import { displayDay } from "./calendar.ts";
import { tx } from "./language.ts";
import { useState } from "react";
import {
  ageOf,
  legacyReview,
  canReturn,
  lifeOf,
  seasonOver,
  clubFor,
  mustSign,
  employer,
  talk,
  farewell,
  fixtureDay,
  trainingOf,
  type Command,
  type Report,
  type Slot,
} from "@fpls/simulator";
import { Avatar } from "./Player.tsx";
import "./legacy.css";
const euro = (amount: number) =>
  new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount / 100);
const season = (year: number) => year + "/" + String(year + 1).slice(-2);
export function Legacy({
  s,
  busy,
  send,
  review,
  open,
  number,
}: {
  s: Slot;
  busy: boolean;
  send: (c: Command) => void;
  review: (r: Report) => void;
  open: (t: string) => void;
  number: number;
}) {
  const [tab, select] = useState(
    s.retired ? "Story" : ageOf(s) >= 30 ? "Decision" : "Story",
  );
  const [confirm, ask] = useState("");
  const r = legacyReview(s),
    b = s.career!.bio,
    l = lifeOf(s),
    ended = seasonOver(s),
    final = farewell(s),
    contract = s.market?.agreed;
  const continental = (s.circuit?.games ?? []).filter(
    (game) => game.minutes > 0,
  );
  const active = employer(s).active;
  const base = s.history.at(-1)?.progress?.before ?? trainingOf(s).baseline;
  const target = clubFor(contract?.id ?? active.id)!.name;
  const coaching =
    contract?.type === "Loan" ||
    (active.kind === "Player-coach" &&
      (!contract || contract.type === "Renewal"));
  function decision(label: string, detail: string, cmd: Command) {
    return (
      <div className="legacyChoice">
        <strong>{tx(String(label))}</strong>
        <p>{detail}</p>
        {confirm === label ? (
          <div className="legacyGrid">
            <button
              className="legacyGo"
              disabled={busy}
              onClick={() => send(cmd)}
            >
              Confirm {label.toLowerCase()}
            </button>
            <button onClick={() => ask("")}>{tx("Cancel")}</button>
          </div>
        ) : (
          <button disabled={busy} onClick={() => ask(label)}>
            {tx(String(label))} ›
          </button>
        )}
      </div>
    );
  }
  function highlight(title: string, g?: Report) {
    if (!g) return null;
    const club = g.clubId ? clubFor(g.clubId)?.name : "Your club";
    return (
      <button className="legacyMoment" onClick={() => review(g)}>
        <small>
          {tx(String(title))} · {displayDay(g.day, true)}
        </small>
        <b>
          {club} {g.home}–{g.away}{" "}
          {g.fixture ? clubFor(g.fixture.rival)?.name : tx("Opponent")} ›
        </b>
        <small>
          {g.rating
            ? g.rating.toFixed(1) +
              " rating · " +
              g.goals +
              " G · " +
              g.assists +
              " A"
            : "Did not play"}
          {g.fixture?.pens
            ? " · " + g.fixture.pens.join("–") + " on penalties"
            : ""}
        </small>
      </button>
    );
  }
  return (
    <div className="legacy">
      
      <header>
        <div>
          <small>
            FPS27 /{" "}
            {s.retired
              ? "THE FINAL WHISTLE"
              : final
                ? "FAREWELL TOUR"
                : "MY CAREER"}
          </small>
          <h3>{s.playerName}</h3>
          <p>
            {s.profile!.nation} · {b.position} {tx("· Age")} {ageOf(s)}
          </p>
          <strong>
            {tx("Domestic")} · {r.apps} apps · {r.goals} goals · {r.assists}{" "}
            assists
          </strong>
          <small>
            {tx("Continental")} · {continental.length} apps ·{" "}
            {continental.reduce((n, g) => n + g.goals, 0)} goals ·{" "}
            {continental.reduce((n, g) => n + g.assists, 0)} assists
          </small>
          <small>
            {r.senior.apps} senior caps · {r.youth.apps} youth caps ·{" "}
            {r.awards.length} honours
          </small>
        </div>
        <Avatar club={s.career!.active.id} number={number} look={s.profile!.look} />
      </header>
      <div className="legacyGrid">
        {(
          [
            ["Football legacy", r.football],
            ["Personal life", r.life],
          ] as const
        ).map(([label, v]) => (
          <div className="legacyMeter" key={label}>
            <small>{tx(String(label))}</small>
            <strong>{v} / 100</strong>
            <progress value={v} max={100} />
          </div>
        ))}
      </div>
      <nav>
        {[
          ...(!s.retired && ageOf(s) >= 30 ? ["Decision"] : []),
          "Story",
          "Timeline",

        ].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              ask("");
              select(t);
            }}
          >
            {tx(String(t))}
          </button>
        ))}
      </nav>
      {tab === "Decision" && (
        <>
          <article>
            <small>SUMMER REVIEW · {season(s.year)}</small>
            <h4>{final ? "One last season" : "The retirement talk"}</h4>
            {talk(s).map((x) => (
              <p key={x}>{x}</p>
            ))}
            <small>
              Peak ability {trainingOf(s).peak.toFixed(1)} · Now{" "}
              {b.rating.toFixed(1)} · Coaching badge {Math.floor(l.coaching)}
              /100
            </small>
            <small>
              Since career start · Pace {base.pace!.toFixed(1)} →{" "}
              {b.attributes.pace!.toFixed(1)} · Stamina{" "}
              {base.stamina!.toFixed(1)} → {b.attributes.stamina!.toFixed(1)}
            </small>
          </article>
          {!ended ? (
            <article>
              {final
                ? "Every home game is sold out. Your final appearance will be saved here."
                : "Finish the season to decide whether to play on, coach or retire."}
            </article>
          ) : (
            <>
              {final ? (
                highlight("Last club appearance", r.last)
              ) : mustSign(s) ? (
                <article>
                  Choose a contract before continuing. You can also retire
                  below.
                  <button onClick={() => open("Transfers")}>
                    Review offers and renew ›
                  </button>
                </article>
              ) : (
                <>
                  <button
                    className="legacyGo"
                    disabled={busy}
                    onClick={() => send({ kind: "advance", speed: s.pace })}
                  >
                    Play one more year · {target} ›
                  </button>
                  {decision(
                    "Announce a farewell season",
                    "Start " +
                      season(s.year + 1) +
                      " with " +
                      target +
                      ". Gain 15 morale and 10 fame. Home fixtures sell out and no further contracts can be signed. At season end you can retire and decide on a comeback.",
                    { kind: "legacy", action: "farewell" },
                  )}
                  {!coaching &&
                    decision(
                      "Become player-coach",
                      "Start next season at " +
                        target +
                        " on " +
                        euro(
                          Math.round((contract?.wage ?? active.wage) * 0.6) *
                            100,
                        ) +
                        "/week, a 40% cut. Coach every third club match and earn an extra half badge point each active week. The role continues on renewal.",
                      { kind: "legacy", action: "coach" },
                    )}
                </>
              )}
              {!final && highlight("Last club appearance", r.last)}
              {decision(
                "Retire now",
                "End your playing contract and cancel any future agreement. " +
                  (s.legacy?.returned
                    ? "You have already used your comeback."
                    : "You can return once, next pre-season."),
                { kind: "retire" },
              )}
            </>
          )}
        </>
      )}
      {tab === "Story" && (
        <>
          {s.retired && (
            <article>
              <small>LIFE AFTER FOOTBALL</small>
              <h4>{r.ending[0]}</h4>
              <p>{r.ending[1]}</p>
            </article>
          )}
          <article>
            <small>01 / THE FIRST SHIRT</small>
            <h4>{r.first.club}</h4>
            <p>
              At {s.profile!.age}, {s.playerName} joined {r.first.club} to play
              at {b.position}.{" "}
              {r.senior.apps > 0
                ? "The international record shows " +
                  r.senior.apps +
                  " senior appearances for " +
                  s.profile!.nation +
                  "."
                : ""}
            </p>
            {r.debut
              ? highlight("First appearance", r.debut)
              : "Waiting for a first appearance."}
          </article>
          <article>
            <small>02 / THE HIGHLIGHTS</small>
            <h4>
              {r.awards.length} honours across {r.seasons.length}{" "}
              {r.seasons.length === 1 ? "season" : "seasons"}
            </h4>
            {highlight("Highest rating", r.best)}
            {r.milestones.length > 0 && (
              <details>
                <summary>
                  {tx("Domestic")} · {tx("Club appearances")}
                </summary>
                {r.milestones.map(({ count, report }) => (
                  <div key={count}>
                    {highlight(tx("Club appearances") + " · " + count, report)}
                  </div>
                ))}
              </details>
            )}
            <details className="awards72" open><summary>{tx("Awards")} · {r.awards.length}</summary>
            {r.awards.map((a) => (
              <p key={a.day + a.title}>
                {tx(a.title)}
                <small>
                  {displayDay(a.day, true)} · {a.detail}
                </small>
              </p>
            ))}
            </details><button onClick={() => open("Awards")}>
              Trophy cabinet and records ›
            </button>
          </article>
          <article>
            <small>
              03 / {s.retired ? "THE LAST SHIRT" : "THE LATEST CHAPTER"}
            </small>
            <h4>{clubFor(s.career!.active.id)!.name}</h4>
            {s.legacy?.returned && (
              <p>Returned for {season(s.legacy.returned)} after retirement.</p>
            )}
            {highlight(
              s.retired ? "Final appearance" : "Latest appearance",
              r.last,
            )}
            {s.reports[0] !== r.last &&
              highlight(
                s.retired ? "Final team fixture" : "Latest team fixture",
                s.reports[0],
              )}
          </article>
          <details>
            <summary>How the scores work</summary>
            <p>
              Football combines starts weighted by ability and your starting age
              (×{r.weight}), peak ability, honours and international caps. Life
              combines family (30%), friends (20%), partner (20%) and balance
              (30%). Single players receive a neutral partner score.
            </p>
          </details>
          {canReturn(s) && (
            <>
              {decision(
                "Make a comeback",
                "Return to " +
                  activeClub(s) +
                  " on " +
                  displayDay(fixtureDay(s.year + 1, 0) - 3, true) +
                  " for one season at " +
                  euro(active.wage * 100) +
                  "/week. Your history stays intact. No signing bonus. This is your only comeback.",
                { kind: "legacy", action: "comeback" },
              )}
              {decision(
                "Close comeback window",
                "Keep this career permanently archived. You will no longer be able to play in this save.",
                { kind: "legacy", action: "close" },
              )}
            </>
          )}
          {s.retired && !canReturn(s) && (
            <p>
              Career archived · Your story and match reports remain available.
            </p>
          )}
        </>
      )}
      {tab === "Timeline" && (
        <>
          {[...r.seasons].reverse().map((x) => (
            <article key={x.year}>
              <small>
                {season(x.year)} {tx("· Age")} {s.profile!.age + x.year - 2026}
                {x.rank ? " · " + tx("Finished") + " #" + x.rank : ""}
              </small>
              <h4>{x.club}</h4>
              {s.legacy?.farewell === x.year && <b>{tx("Farewell season")} </b>}
              {s.legacy?.returned === x.year && <b>{tx("Comeback")} </b>}
              {s.legacy?.coaching === x.year && <b>Player-coach </b>}
              <p>
                {tx("Domestic")} · {x.apps} apps · {x.starts} starts · {x.goals}{" "}
                G · {x.assists} A · {x.average ? x.average.toFixed(2) : "—"} avg
              </p>
              {[...new Set(x.awards.map((a) => a.title))].map((t) => (
                <small key={t}>
                  {tx(String(t))} ×{" "}
                  {x.awards.filter((a) => a.title === t).length}
                </small>
              ))}
            </article>
          ))}
          <button onClick={() => open("International")}>
            International history ›
          </button>
        </>
      )}


    </div>
  );
}
function activeClub(s: Slot) {
  return clubFor(employer(s).active.id)!.name;
}

export function Budget({s,open}:{s:Slot,open:(p:string)=>void}){const r=legacyReview(s);return <div className="legacy"><article>
          <small>RETIREMENT BUDGET</small>
          <h4>{euro(r.wealth)} net worth</h4>
          {(
            [
              ["Cash", s.balance],
              ["Assets", r.wealth - s.balance],
              ["Annual lifestyle costs", r.cost],
              ["Estimated annual asset income", r.income],
              ["Cash after one year", s.balance + r.income - r.cost],
              ["Cash after five years", s.balance + 5 * (r.income - r.cost)],
            ] as const
          ).map(([label, v]) => (
            <p key={label}>
              {tx(String(label))} <b>{euro(v)}</b>
            </p>
          ))}
          <small>
            Game projection at your last spending rate, with flat asset values
            and no playing wages, staff costs, new job income or interest. This
            does not change your balance.
          </small>
          <button onClick={() => open("Finances")}>
            Financial statements ›
          </button>
        </article></div>}
