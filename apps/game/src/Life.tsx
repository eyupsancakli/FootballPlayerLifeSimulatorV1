import {timePoints} from "./phase764.ts"
import {peopleText} from "./people75.ts"
import { Pager35 } from "./Shared35.tsx";
import { useStoryLanguage } from "./StoryLanguage.tsx";
import { usePage } from "./Navigation.tsx";
import { displayDay } from "./calendar.ts";
import { tx } from "./language.ts";
import { useState } from "react";
import {
  condition,
  ageOf,
  letterText,
  lifeOf,
  activities,
  timeUsed,
  normalizePlan,
  preferences,
  presets,
  experts,
  questions,
  wants,
  stages,
  hireBlock,
  trainingOf,
  money,
  type Slot,
  type Command,
} from "@fpls/simulator";
import "./life.css";
export function Life({
  people,
  s,
  busy,
  send,
}: {
  people?: boolean;
  s: Slot;
  busy: boolean;
  send: (c: Command) => void;
}) {
  const { local } = useStoryLanguage(
    (s.stories?.box ?? [])
      .filter((x) => x.choice != null && x.choice >= 0)

      .flatMap((x) => {
        const line = letterText(s, x);
        return [line?.sender, line?.answers[x.choice!], x.reaction];
      }),
  );
  const l = lifeOf(s),
    p = l.partner,
    t = trainingOf(s),
    age = ageOf(s),
    q = l.pending === undefined ? undefined : questions[l.pending];
  const [level, setLevel] = useState(0),
    [draft, set] = usePage<number[] | undefined>("draft", undefined);
  const time = draft ?? normalizePlan(l.time, !!p),
    left = 10 - time.reduce((a, b) => a + b, 0),
    used = timeUsed({ ...l, time });
  const cost = Object.entries(l.team).reduce(
    (sum, [name, h]) => sum + experts[name]!.cost[h.level]!,
    0,
  );
  function allocate(plan: number[]) {
    if (plan.reduce((n, x) => n + x, 0) === 10) {
      if (plan.join() !== l.time.join())
        send({ kind: "life", action: "plan", time: plan });
      set(undefined);
    } else set(plan);
  }
  function edit(i: number, by: number) {
    const a = time.slice();
    a[i] = a[i]! + by;
    allocate(a);
  }
  const [month35, monthSet] = usePage("month35", 0),
    [index, pageSet] = usePage("journal35", 0);
  const entries = [
    ...(s.media?.journal35 ?? []),
    ...(s.stories?.box ?? [])
      .filter((x) => x.choice !== undefined && x.choice >= 0)
      .map((x) => ({
        day: x.day,
        channel: local(letterText(s, x)?.sender),
        text:
          local(letterText(s, x)?.answers[x.choice!]) +
          " · " +
          local(x.reaction),
      })),
  ].sort((a, b) => b.day - a.day);
  const month = (n: number) => new Date(n * 86400000).toISOString().slice(0, 7);
  const months = Array.from(new Set(entries.map((x) => month(x.day))));
  const pos = Math.max(0, Math.min(month35, months.length - 1)),
    current = entries.filter((x) => month(x.day) === months[pos]),
    total = Math.ceil(current.length / 5),
    pg = Math.max(0, Math.min(index, total - 1));
  return (
    <div className="life">
      <header>
        <small>
          {tx("Week")} {l.week} {tx("· Age")} {age} · {displayDay(s.today)}
        </small>
        <h3>{s.playerName}</h3><div className="hint72">{tx("Balance")} · {money(s.balance/100)}</div>
        <div className="lifeMeters">
          {[
            ["Family", l.family],
            ["Friends", l.friends],
            ...(p ? [["Partner", l.closeness]] : []),
            ["Life balance", t.balance],
          ].map(([label, n]) => (
            <div key={label}>
              <small>{tx(String(label))}</small>
              <strong>
                {tx(
                  Number(n) > 80
                    ? "Very good"
                    : Number(n) > 60
                      ? "Good"
                      : Number(n) > 40
                        ? "Balanced"
                        : Number(n) > 20
                          ? "Low"
                          : "Very low",
                )}
              </strong>
              <meter
                aria-label={tx(String(label))}
                value={Number(n)}
                max={100}
                low={41}
                high={61}
                optimum={90}
              />
            </div>
          ))}
        </div>
      </header>
      <fieldset disabled={busy || s.retired}>
        {!people && (
          <>
            <div className="grid35">
              <div>
                <section>
                  <h3>1 · {tx("How do you want to live?")}</h3>
                  <div className="cards35">
                    {Object.entries(presets).map(([name, v], i) => (
                      <button
                        key={name}
                        onClick={() => allocate(normalizePlan(v, !!p))}
                        aria-pressed={
                          normalizePlan(v, !!p).join() === time.join()
                        }
                      >
                        {tx(name)}
                        <small>
                          {tx(
                            ["Rest", "Extra training", "Family", "Friends"][
                              i
                            ] ?? name,
                          )}{" "}
                          · {normalizePlan(v, !!p)[[0, 1, 2, 4][i] ?? 0]}/10
                        </small>
                      </button>
                    ))}
                  </div>
                </section>
                <section>
                  <h3>2 · {tx("Your 10 points for the week")}</h3>
                  <p>
                    {left
                      ? left + " / 10"
                      : tx("Take one away before adding another")}
                  </p>
                  {activities.map((name, i) =>
                    i === 3 && !p ? null : (
                      <div className="timeControl" key={name}>
                        <span>
                          {tx(name)}
                          <small>
                            {tx(
                              [
                                "Energy",
                                "Training",
                                "Family",
                                "Partner",
                                "Friends",
                                "Coaching badge",
                              ][i]!,
                            )}
                          </small>
                          {time[i] !== used[i] && (
                            <small>
                              {tx("After experts")} · {used[i]}
                            </small>
                          )}
                        </span>
                        <button
                          aria-label={tx("Reduce") + " " + tx(name)}
                          onClick={() => edit(i, -1)}
                          disabled={!time[i]}
                        >
                          −
                        </button>
                        <b>{time[i]}</b>
                        <button
                          aria-label={tx("Increase") + " " + tx(name)}
                          onClick={() => edit(i, 1)}
                          disabled={!left}
                        >
                          +
                        </button>
                      </div>
                    ),
                  )}
                  <small role="status">
                    {draft
                      ? left + " / 10"
                      : busy
                        ? tx("Saving…")
                        : tx("Saved")}
                  </small>
                </section>
              </div>
              <aside>
                <section>
                  <h3>{tx("This week")}</h3>
                  {time[0]! < 3 && (
                    <p className="warn35">{tx("Rest under 3 drains energy")}</p>
                  )}
                  {time[1]! > 3 && (
                    <p className="warn35">
                      {tx("Extra training above 3 raises injury risk")}
                    </p>
                  )}
                  {condition(s) !== "Fit" && <p>{tx("Recovery")}</p>}
                  <p>
                    {tx("Extra training")} · {used[1]} / 10
                  </p>
                  <small>
                    {tx("Next week")} · {draft ? tx("My time") : tx("Saved")}
                  </small>
                  {l.news[0] && <p>{l.news[0]}</p>}
                </section>
              </aside>
            </div>
          </>
        )}
        {people && (
          <>
            <h4>{peopleText("People & education")}</h4>
            <p>{peopleText("Family and friends drift away below two points each. Low closeness reduces life balance and can lead to burnout.")}</p>
            <div className="people764">
            {age >= 18 &&
              (p ? (
                <article>
                  <h3>
                    {peopleText(stages[p.stage]??"")} · {p.weeks} {peopleText("weeks")}
                  </h3>
                  {peopleText(p.kind??"")} · {peopleText(wants[p.kind]??"")}
                  <p>
                    {peopleText("Children")} · {l.children}
                  </p>
                </article>
              ) : (
                <>
                  <article><h4>{peopleText("Relationships")}</h4>
                  {preferences.map((name, i) => (
                    <button
                      className="prefer"
                      key={name}
                      aria-pressed={l.preference === i}
                      onClick={() =>
                        send({ kind: "life", action: "preference", value: i })
                      }
                    >
                      {peopleText(name)}
                    </button>
                  ))}</article>
                </>
              ))}
            <article>
              {peopleText("Coaching badge")} · {l.coaching.toFixed(1)} / 100
              <small>{peopleText("Each education point earns 0.25 per active week. Reach 60 for a coaching career.")}</small>
            </article>
            </div>
          </>
        )}
        {people && (
          <>
            <h4>
              {money(s.balance / 100)} {peopleText("available")} · {money(cost)}
              {peopleText("/week")}
            </h4>
            <p>{peopleText("Prepay three active weeks. Weekly charges follow until you release the expert or run out of funds. Unused prepayments are lost on release. Your football coach uses your Training focus.")}</p>
            <select
              aria-label={peopleText("Expert level")}
              value={level}
              onChange={(e) => setLevel(+e.target.value)}
            >
              {["Local", "Professional", "Elite"].map((x, i) => (
                <option key={x} value={i}>
                  {peopleText(x)}
                  {q && i === 3 ? " •" : ""}
                </option>
              ))}
            </select>
            <div className="experts76">{Object.entries(experts).map(([name, e]) => {
              const h = l.team[name],
                block = hireBlock(s, name, level);
              return (
                <article key={name}>
                  <b>
                    {peopleText(name??"")} · {money(e.cost[h?.level ?? level]!)}
                    {peopleText("/week")}
                  </b>
                  <p>{peopleText(e.text??"")}</p>
                  <small>
                    {e.time < 0 ? peopleText("Saves 1 point") : timePoints(e.time)}
                    {h ? " · " + h.credit + " "+peopleText("prepaid weeks left") : ""}
                  </small>
                  {h ? (
                    <button
                      onClick={() =>
                        send({ kind: "life", action: "dismiss", name })
                      }
                    >
                      {peopleText("Release")} {peopleText(name)}
                    </button>
                  ) : (
                    <button
                      disabled={!!block}
                      onClick={() =>
                        send({ kind: "life", action: "hire", name, level })
                      }
                    >
                      {block === "Insufficient funds"
                        ? peopleText("Shortfall") +
                          " · " +
                          money(Math.ceil(e.cost[level]! * 3 - s.balance / 100))
                        : block ? peopleText(block) : peopleText("Hire")+" · " + money(e.cost[level]! * 3)}
                    </button>
                  )}
                </article>
              );
            })}</div>
          </>
        )}
      </fieldset>
      {!people && (
        <section className="journal35">
          <h3>{tx("Life journal")} · {current.length}</h3>
          <nav className="pager35">
            <button
              disabled={pos + 1 >= months.length}
              onClick={() => {
                monthSet(pos + 1);
                pageSet(0);
              }}
            >
              ‹
            </button>
            {current.length
              ? new Date(current[0]!.day * 86400000).toLocaleDateString(
                  document.documentElement.lang || "en",
                  { month: "long", year: "numeric", timeZone: "UTC" },
                )
              : tx("No results")}
            <button
              disabled={!pos}
              onClick={() => {
                monthSet(pos - 1);
                pageSet(0);
              }}
            >
              ›
            </button>
          </nav>
          {current.slice(pg * 5, pg * 5 + 5).map((x, i) => (
            <p key={i}>
              <small>
                {displayDay(x.day)} · {tx(x.channel)}
              </small>
              {x.text}
            </p>
          ))}
          <Pager35 page={pg} total={total} set={pageSet} />
        </section>
      )}
    </div>
  );
}
