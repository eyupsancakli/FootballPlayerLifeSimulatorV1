import { useState } from "react";
import {
  ageOf,
  caps,
  honours,
  overLimit,
  wealth,
  lifeOf,
  lifeScore,
  activities,
  timeUsed,
  normalizePlan,
  preferences,
  presets,
  experts,
  questions,
  wants,
  stages,
  condition,
  hireBlock,
  trainingOf,
  displayDay,
  money,
  type Slot,
  type Command,
} from "@fpls/simulator";
import "./life.css";
export function Life({
  s,
  busy,
  send,
}: {
  s: Slot;
  busy: boolean;
  send: (c: Command) => void;
}) {
  const l = lifeOf(s),
    p = l.partner,
    t = trainingOf(s),
    age = ageOf(s),
    q = l.pending === undefined ? undefined : questions[l.pending];
  const [page, show] = useState(q ? 3 : 0),
    [level, setLevel] = useState(0),
    [draft, set] = useState<number[]>();
  const time = draft ?? normalizePlan(l.time, !!p),
    left = 10 - time.reduce((a, b) => a + b, 0),
    used = timeUsed({ ...l, time });
  const cost = Object.entries(l.team).reduce(
    (sum, [name, h]) => sum + experts[name]!.cost[h.level]!,
    0,
  );
  function edit(i: number, by: number) {
    const a = time.slice();
    a[i] = a[i]! + by;
    set(a);
  }
  return (
    <div className="life">
      <header>
        <small>
          Week {l.week} · Age {age} · {displayDay(s.today)}
        </small>
        <h3>{s.playerName}</h3>
        <div className="lifeMeters">
          {[
            ["Family", l.family],
            ["Friends", l.friends],
            ...(p ? [["Partner", l.closeness]] : []),
            ["Life balance", t.balance],
          ].map(([label, n]) => (
            <div key={label}>
              <small>{label}</small>
              <strong>{Math.round(Number(n))}</strong>
              <meter
                value={Number(n)}
                max={100}
                low={48}
                high={70}
                optimum={90}
              />
            </div>
          ))}
        </div>
      </header>
      <nav>
        {["My week", "My people", "My team", "Questions" + (q ? " •" : "")].map(
          (x, i) => (
            <button key={x} aria-pressed={i === page} onClick={() => show(i)}>
              {x}
            </button>
          ),
        )}
      </nav>
      <fieldset disabled={busy || s.retired}>
        {page === 0 && (
          <>
            <h4>Weekly plan · {left} points left</h4>
            <small>
              Allocate 10 points. Presets fill the plan. Save to apply it on the
              next active week. Expert hours come out of your plan.
            </small>
            <div className="preset">
              {Object.entries(presets).map(([name, v]) => (
                <button
                  key={name}
                  onClick={() => set(normalizePlan(v, !!p))}
                  aria-pressed={normalizePlan(v, !!p).join() === time.join()}
                >
                  {name}
                </button>
              ))}
            </div>
            {activities.map((name, i) =>
              i === 3 && !p ? null : (
                <div className="timeControl" key={name}>
                  <span>
                    {name}
                    {time[i] !== used[i] && (
                      <small>After experts · {used[i]}</small>
                    )}
                  </span>
                  <button
                    aria-label={"Reduce " + name}
                    onClick={() => edit(i, -1)}
                    disabled={!time[i]}
                  >
                    −
                  </button>
                  <b>{time[i]}</b>
                  <button
                    aria-label={"Increase " + name}
                    onClick={() => edit(i, 1)}
                    disabled={!left}
                  >
                    +
                  </button>
                </div>
              ),
            )}
            <button
              className="lifeSave"
              disabled={!draft || !!left}
              onClick={() => {
                send({ kind: "life", action: "plan", time });
                set(undefined);
              }}
            >
              {draft ? "Save week" : "Plan saved"}
            </button>
            <p>
              Rest under 3 drains energy. Extra training above 3 raises injury
              risk. Education builds your coaching badge. Football training
              pauses during recovery.
            </p>
          </>
        )}
        {page === 1 && (
          <>
            <h4>People & education</h4>
            <p>
              Family and friends drift away below two points each. Low closeness
              reduces life balance and can lead to burnout.
            </p>
            {age >= 18 &&
              (p ? (
                <article>
                  <h3>
                    {stages[p.stage]} · {p.weeks} weeks
                  </h3>
                  {p.kind} · {wants[p.kind]}
                  <p>Children · {l.children}</p>
                </article>
              ) : (
                <>
                  <h4>Relationships</h4>
                  {preferences.map((name, i) => (
                    <button
                      className="prefer"
                      key={name}
                      aria-pressed={l.preference === i}
                      onClick={() =>
                        send({ kind: "life", action: "preference", value: i })
                      }
                    >
                      {name}
                    </button>
                  ))}
                </>
              ))}
            <article>
              Coaching badge · {l.coaching.toFixed(1)} / 100
              <small>
                Each education point earns 0.25 per active week. Reach 60 for a
                coaching career.
              </small>
            </article>
          </>
        )}
        {page === 2 && (
          <>
            <h4>
              {money(s.balance / 100)} available · {money(cost)}/week
            </h4>
            <p>
              Prepay three active weeks. Weekly charges follow until you release
              the expert or run out of funds. Unused prepayments are lost on
              release. Your football coach uses your Training focus.
            </p>
            <select
              aria-label="Expert level"
              value={level}
              onChange={(e) => setLevel(+e.target.value)}
            >
              {["Local", "Professional", "Elite"].map((x, i) => (
                <option key={x} value={i}>
                  {x}
                </option>
              ))}
            </select>
            {Object.entries(experts).map(([name, e]) => {
              const h = l.team[name],
                block = hireBlock(s, name, level);
              return (
                <article key={name}>
                  <b>
                    {name} · {money(e.cost[h?.level ?? level]!)}/week
                  </b>
                  <p>{e.text}</p>
                  <small>
                    {e.time < 0 ? "Saves 1 point" : e.time + " time points"}
                    {h ? " · " + h.credit + " prepaid weeks left" : ""}
                  </small>
                  {h ? (
                    <button
                      onClick={() =>
                        send({ kind: "life", action: "dismiss", name })
                      }
                    >
                      Release {name}
                    </button>
                  ) : (
                    <button
                      disabled={!!block}
                      onClick={() =>
                        send({ kind: "life", action: "hire", name, level })
                      }
                    >
                      {block || "Hire · " + money(e.cost[level]! * 3)}
                    </button>
                  )}
                </article>
              );
            })}
          </>
        )}
        {page === 3 && (
          <>
            {q ? (
              <article>
                <small>{q[0]} · Choose one</small>
                <h4>{q[2]}</h4>
                {[true, false].map((yes) => {
                  const e = q[yes ? 4 : 6],
                    restricted = e.skill && condition(s) !== "Fit";
                  return (
                    <button
                      className="prefer"
                      key={String(yes)}
                      disabled={!!restricted || overLimit(s, e)}
                      onClick={() =>
                        send({
                          kind: "life",
                          action: "answer",
                          id: l.pending!,
                          yes,
                        })
                      }
                    >
                      {q[yes ? 3 : 5]}
                      <small>
                        {overLimit(s, e)
                          ? "Credit unavailable"
                          : restricted
                            ? "Medical restriction"
                            : Object.entries(e)
                                .map(([k, v]) =>
                                  k === "wage"
                                    ? (v < 0 ? "Spend " : "Receive ") +
                                      money(
                                        Math.abs(
                                          Math.round(v * s.weeklyWage * 0.55),
                                        ) / 100,
                                      )
                                    : k === "meet"
                                      ? "Chance to meet someone"
                                      : k === "stage"
                                        ? stages[v]
                                        : k === "skill"
                                          ? "Skill improves"
                                          : k + (v > 0 ? " ↑" : " ↓"),
                                )
                                .join(" · ")}
                      </small>
                    </button>
                  );
                })}
              </article>
            ) : (
              <p>
                Next question in {3 - (l.week % 3)} active weeks. Unanswered
                questions stay available while relevant.
              </p>
            )}
            <h4>Life journal</h4>
            {l.news.map((x, i) => (
              <p key={i}>{x}</p>
            ))}
          </>
        )}
      </fieldset>
    </div>
  );
}
export function CareerEnd({
  s,
  busy,
  send,
}: {
  s: Slot;
  busy: boolean;
  send: () => void;
}) {
  const [confirm, ask] = useState(false);
  const b = s.career!.bio,
    l = lifeOf(s),
    all = [s, ...s.history],
    apps = all.reduce((a, x) => a + (x.apps ?? x.games), 0);
  const moves = [...(s.market?.history ?? [])].reverse(),
    first = moves[0]?.from ?? s.career!.active.id;
  let seasonsHome = 0,
    club = first;
  for (let year = 2026; year <= s.year; year++) {
    club = moves.find((m) => m.year === year)?.to ?? club;
    if (club === first) seasonsHome++;
  }
  const score = Math.round(
    Math.min(
      100,
      trainingOf(s).peak * 2 + Math.min(30, apps / 15) + b.fame * 0.3,
    ),
  );
  return (
    <div className="life">
      <header>
        <small>
          {s.playerName} · Age {ageOf(s)} · {all.length} seasons
        </small>
        <h3>{s.retired ? "Career complete" : "Season review"}</h3>
        <p>
          {apps} appearances · {all.reduce((a, x) => a + x.goals, 0)} goals ·{" "}
          {all.reduce((a, x) => a + x.assists, 0)} assists
        </p>
        <b>
          {caps(s, "Senior").apps} senior caps · {caps(s, "U21").apps} youth
          caps · {honours(s).awards.length} honours
          <br />
          Net worth {money(wealth(s) / 100)} · Football {score}/100 · Life{" "}
          {lifeScore(s)}/100
        </b>
        <small>
          Football reflects peak ability, appearances and fame. Life reflects
          relationships and balance.
        </small>
      </header>
      {s.retired ? (
        <article>
          <h3>
            {l.coaching >= 60
              ? "Coach"
              : b.fame >= 70
                ? "TV star"
                : wealth(s) > 2e9
                  ? "Club owner"
                  : seasonsHome >= 3
                    ? "Hometown hero"
                    : "Starting again"}
          </h3>
          Your career is archived. You can still review your results and
          statistics.
        </article>
      ) : (
        <>
          <p>
            {b.legs <= 20 ? "Doctor · Your body is exhausted. " : ""}
            {b.morale < 40
              ? "Family · We miss seeing you enjoy football. "
              : ""}
            You can keep playing by closing this panel and advancing, or retire
            now. Retirement is permanent for this save, including any signed
            move. Create a checkpoint first to keep another path.
          </p>
          <button
            className="lifeSave"
            disabled={busy}
            onClick={() => (confirm ? send() : ask(true))}
          >
            {confirm ? "Confirm retirement" : "Retire now"}
          </button>
        </>
      )}
    </div>
  );
}
