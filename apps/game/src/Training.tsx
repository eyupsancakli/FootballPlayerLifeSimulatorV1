import { School } from "./Advanced.tsx";
import { displayDay } from "./calendar.ts";
import { tx } from "./language.ts";
import { planName, lifeOf, timeUsed, presets } from "@fpls/simulator";
import { condition } from "@fpls/simulator";
import { useState } from "react";
import {
  trainingOf,
  participation,
  disciplines,
  routines,
  sessionEffect,
  roleSkills,
  seasonOver,
  ageOf,
  clubFor,
  type Command,
  type Slot,
  type Session,
  type Routine,
  type Skill,
} from "@fpls/simulator";
import "./training.css";
const title = (v: string) =>
  tx(v) === v ? v[0]!.toUpperCase() + v.slice(1) : tx(v);
const change = (v: number) =>
  Math.abs(v) < 0.005 ? "—" : (v > 0 ? "+" : "") + v.toFixed(2);
const plans = Object.keys(routines) as Routine[];
const hints = [
  "Steady practice with time to recover.",
  "More practice costs energy and raises injury risk.",
  "No extra practice. Keep your time free.",
];
const tabs = ["This week", "Skills", "History"];
export function TrainingPanel({
  s,
  send,
  busy,
}: {
  s: Slot;
  send: (cmd: Command) => void;
  busy: boolean;
}) {
  const [tab, setTab] = useState(0),
    [year, choose] = useState(s.history[0]?.year);
  const t = trainingOf(s),
    b = s.career!.bio,
    ended = seasonOver(s);
  const main = roleSkills(b.position);
  const order = [...main, ...disciplines.filter((k) => !main.includes(k))];
  const { starts, minutes } = participation(s);
  const archive = s.history.filter((x) => x.progress);
  const selected = archive.find((x) => x.year === year) ?? archive[0];
  const previous = tab === 2 ? selected?.progress : undefined;
  const before = previous?.before ?? t.baseline,
    after = previous?.after ?? b.attributes;
  const total = Object.values(t.points).reduce((a, v) => a + v, 0);
  const focus = t.focus;
  function plan(plan: Routine, focus: Skill) {
    send({ kind: "plan", plan, focus });
  }
  const rows = (
    <div className="skillGrid">
      {order.map((k) => {
        const delta = after[k]! - before[k]!;
        return (
          <div key={k}>
            <div className="skillName">
              <span>
                {title(k)} {main.includes(k) && <i>★</i>}
              </span>
              <b>{after[k]!.toFixed(2)}</b>
              <small
                className={
                  delta < -0.005 ? "loss" : delta > 0.005 ? "gain" : ""
                }
              >
                {change(delta)}
              </small>
            </div>
            <div className="rail">
              <i
                style={{
                  width: after[k]! * 5 + "%",
                  background: main.includes(k) ? "var(--lime)" : "#52cec1",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
  const last = t.log[0];
  return (
    <div className="trainingPanel">
      <div className="trainingHeader">
        <div>
          <small>
            {b.position} {tx("· Age")} {ageOf(s)} · {s.year}/
            {String(s.year + 1).slice(-2)}
          </small>
          <h3>{s.playerName}</h3>
        </div>
        <div>
          <small>{tx("Energy")}</small>
          <strong>{+s.energy.toFixed(1)}%</strong>
        </div>
        <div>
          <small>{tx("Starts")}</small>
          <strong>{starts}</strong>
        </div>
        <div>
          <small>{tx("Minutes")}</small>
          <strong>{minutes}</strong>
        </div>
      </div>
      {condition(s) !== "Fit" && (
        <p className="worked">
          Recovery only · Your weekly plan will resume automatically after full
          clearance.
        </p>
      )}
      <div className="trainingTabs">
        {tabs.map((label, i) => (
          <button
            key={label}
            aria-pressed={tab === i}
            onClick={() => setTab(i)}
          >
            {tx(String(label))}
          </button>
        ))}
      </div>
      {tab === 0 && s.academy && <School s={s} busy={busy} send={send} />}
      {tab === 0 && !s.academy && !ended && (
        <button
          className="aceStart"
          disabled={busy}
          onClick={() => {
            if (
              confirm(
                "Upgrade this career to FPS27 2.0? This replaces annual development with weekly training. Export a copy first to keep the old rules.",
              )
            )
              send({ kind: "academy", action: "enable" });
          }}
        >
          FPS27 · 2.0 → {tx("Training")}
        </button>
      )}
      {tab === 0 && !s.academy && (
        <>
          {ended ? (
            <p>
              Season finished. Choose Next season in the hub to apply growth and
              see your review in History.
            </p>
          ) : (
            <>
              <div className="trainingLine">
                <h3>
                  {tx("Weekly plan ·")} {tx(planName(s))}
                </h3>
                <small>Next update · {displayDay(s.weekEnd)}</small>
              </div>
              <div className="trainingPlans">
                {plans.map((p, i) => (
                  <button
                    key={p}
                    disabled={busy}
                    aria-pressed={planName(s) === p}
                    onClick={() => plan(p, focus)}
                  >
                    <b>{p}</b>
                    <span>
                      {timeUsed({ ...lifeOf(s), time: presets[p]! })[1]}{" "}
                      training ·{" "}
                      {timeUsed({ ...lifeOf(s), time: presets[p]! })[0]} rest
                    </span>
                    <small>{hints[i]}</small>
                  </button>
                ))}
              </div>
              <label className="skillPick">
                {tx("Training focus")}
                <select
                  value={focus}
                  disabled={busy}
                  onChange={(e) => plan(t.plan, e.target.value as Skill)}
                >
                  {order.map((k) => (
                    <option key={k} value={k}>
                      {title(k)} {main.includes(k) ? "★" : ""} ·{" "}
                      {b.attributes[k]!.toFixed(2)} / 20
                    </option>
                  ))}
                </select>
              </label>
              <p>
                Your Personal life plan provides {timeUsed(lifeOf(s))[1]}{" "}
                training points per active week. Choosing a preset here replaces
                it. Points stay with the skill you trained and add a bonus at
                season end.
              </p>
              <div className="trainingLine">
                <h3>{tx("Optional session")}</h3>
                <small>{tx("Once per week")}</small>
              </div>
              {s.trained ? (
                <div role="status" className="worked">
                  {last ? (
                    <>
                      <b>
                        {last.session === "Rest"
                          ? "Rest"
                          : title(last.skill) + " " + change(last.gain)}
                      </b>{" "}
                      · {last.energy > 0 ? "+" : ""}
                      {+last.energy.toFixed(1)} energy · {displayDay(last.day)}
                    </>
                  ) : (
                    "Session complete"
                  )}
                  <p>Next session available {displayDay(s.weekEnd)}.</p>
                </div>
              ) : (
                (["Practice", "Weakest skill", "Rest"] as Session[]).map(
                  (session) => {
                    const { skill, energy, gain } = sessionEffect(
                      s,
                      session,
                      focus,
                    );
                    const rest = session === "Rest";
                    const reason =
                      !rest && condition(s) !== "Fit"
                        ? "Medical restriction"
                        : s.energy + energy < 0
                          ? "Low energy"
                          : rest && s.energy >= 100
                            ? "Full energy"
                            : !rest && !gain
                              ? "Skill at maximum"
                              : "";
                    return (
                      <button
                        key={session}
                        className="practiceAction"
                        disabled={busy || !!reason}
                        onClick={() =>
                          send({ kind: "session", session, focus })
                        }
                      >
                        <span>
                          {session === "Practice"
                            ? "Practise " + title(skill)
                            : rest
                              ? "Rest"
                              : "Weakest skill · " + title(skill)}
                        </span>
                        <small>
                          {reason ||
                            (rest
                              ? "Up to +12 energy · −3 focus"
                              : change(gain) + " now · " + energy + " energy")}
                        </small>
                      </button>
                    );
                  },
                )
              )}
            </>
          )}
          <button className="trainingLink" onClick={() => setTab(1)}>
            View all 12 skills ›
          </button>
        </>
      )}
      {tab === 1 && (
        <>
          <div className="trainingLine">
            <h3>Current skills · /20</h3>
            <small>★ Key for {b.position}</small>
          </div>
          <p>
            Changes since the start of this season or your first training
            update. Your overall rating gives more weight to key skills.
          </p>
          {rows}
          {!s.academy && (
            <div className="worked">
              <b>
                {t.weeks} weeks · {total} training points · {t.log.length}{" "}
                {t.log.length === 1 ? "session" : "sessions"}
              </b>
              <p>
                {Object.entries(t.points)
                  .filter(([, n]) => n)
                  .map(([k, n]) => title(k) + " " + n)
                  .join(" · ") || "No weekly points yet."}
              </p>
              <p>
                {ageOf(s) <= 21
                  ? "Academy quality " +
                    clubFor(s.career!.active.id)!.academy +
                    "/100 influences your growth. "
                  : ""}
                {b.mode === "Late bloomer" && b.bloom > 0
                  ? "Start 15 matches to unlock a growth season. "
                  : ""}
                {b.legs <= 20
                  ? "Your legs are struggling. Injury risk is higher."
                  : b.legs <= 45
                    ? "Your legs need more recovery."
                    : "Starts help your development. Changes apply when you enter the next season."}
              </p>
            </div>
          )}
          {!!t.log.length && (
            <>
              <h3>Session log</h3>
              {t.log.map((l) => (
                <div key={l.day} className="trainingLine">
                  <small>{displayDay(l.day)}</small>
                  <span>
                    {l.session === "Rest"
                      ? "Rest"
                      : title(l.skill) + " " + change(l.gain)}
                  </span>
                  <small>
                    {l.energy > 0 ? "+" : ""}
                    {+l.energy.toFixed(1)} energy
                  </small>
                </div>
              ))}
            </>
          )}
        </>
      )}
      {tab === 2 &&
        (previous && selected ? (
          <>
            <div className="trainingLine">
              <h3>Season review</h3>
              <select
                aria-label="Review season"
                value={selected.year}
                onChange={(e) => choose(Number(e.target.value))}
              >
                {archive.map((x) => (
                  <option key={x.year} value={x.year}>
                    {x.year}/{String(x.year + 1).slice(-2)}
                  </option>
                ))}
              </select>
            </div>
            <div className="worked">
              <b>
                Position rating · {previous.startRating.toFixed(2)} →{" "}
                {previous.rating.toFixed(2)} / 20
              </b>
              <p>
                {previous.starts} starts · {previous.minutes} minutes ·{" "}
                {previous.weeks} training weeks · {previous.sessions}{" "}
                {previous.sessions === 1 ? "session" : "sessions"}
              </p>
              <p>
                Training bonus included ·{" "}
                {Object.entries(previous.bonus)
                  .filter(([, v]) => v >= 0.005)
                  .map(([k, v]) => title(k) + " " + change(v))
                  .join(" · ") || "No bonus of 0.01 or more"}
              </p>
            </div>
            <div className="ratingTrend">
              <small>Position rating · Last five seasons</small>
              {archive
                .slice(0, 5)
                .reverse()
                .map((x) => (
                  <button
                    key={x.year}
                    aria-pressed={x.year === selected.year}
                    onClick={() => choose(x.year)}
                  >
                    <span>
                      {x.year}/{String(x.year + 1).slice(-2)}
                    </span>
                    <span className="rail">
                      <i
                        style={{
                          width: Math.max(0, x.progress!.rating * 5) + "%",
                        }}
                      />
                    </span>
                    <b>{x.progress!.rating.toFixed(2)}</b>
                  </button>
                ))}
            </div>
            <p>
              ★ Key skills · Changes include practice, match experience and
              ageing.
            </p>
            {rows}
          </>
        ) : (
          <p>
            Choose Next season after your final fixture to see your first
            development review.
          </p>
        ))}
    </div>
  );
}
