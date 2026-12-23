import { useState } from "react";
import {
  type Slot,
  type Command,
  PRESETS,
  INTENSITY,
  TEAM,
  SESSIONS,
  TQ,
  PROJECTS,
  projectsFor,
  teamPlan,
  roles,
  positionHint,
  seasonOver,
  capBook,
  nationList,
  ranks,
  places,
  titles,
  cupTeam,
  circuitDays,
  fixtureDay,
  ageOf,
} from "@fpls/simulator";
import { countryName } from "./language.ts";
import { displayDay } from "./calendar.ts";
import { tr } from "./engineText.ts";
import "./advanced.css";
type Props = { s: Slot; send: (c: Command) => void; busy: boolean };
const light = (v: number) =>
  v >= 60 ? "High concern" : v >= 35 ? "Monitor" : "Healthy";
export function Physical({ s }: { s: Slot }) {
  const a = s.academy!;
  const areas = Object.entries(a.wear).sort((a, b) => b[1] - a[1]);
  const average = areas.reduce((n, x) => n + x[1], 0) / areas.length;
  return (
    <section className="ace">
      <h4>
        {tr("Medical outlook")} {s.retired ? "· 45" : ""}
      </h4>
      {s.retired && (
        <p>
          {average < 25
            ? "You still win the fathers’ race at school."
            : average < 45
              ? "You feel the weather one day before it changes."
              : "You take the lift, and the lift is a good friend."}{" "}
          · {tr(areas[0]![0])}
        </p>
      )}
      <div className="aceGrid">
        {areas.map(([k, v]) => (
          <div key={k}>
            {tr(k)} <b data-risk={light(v)}>{tr(light(v))}</b>
          </div>
        ))}
      </div>
    </section>
  );
}
export function School({ s, send, busy }: Props) {
  const a = s.academy!,
    b = s.career!.bio,
    presets = PRESETS[b.position];
  const [page, set] = useState(0),
    [choice, pick] = useState(""),
    [target, learn] = useState("");
  const setPlan = (sessions: string[], intensity: string) =>
    send({ kind: "academy", action: "plan", sessions, intensity });
  const preset =
    Object.keys(presets).find(
      (k) =>
        presets[k][0].join() === a.sessions.join() &&
        presets[k][1] === a.intensity,
    ) ?? "Custom";
  const q = TQ[a.question],
    available = projectsFor(s),
    project = available.includes(choice) ? choice : available[0];
  const options = roles.filter((v) => v !== b.position && v !== "GK"),
    pos = options.find((v) => v === target) ?? a.target ?? options[0]!;
  const j = a.project;
  return (
    <section className="ace">
      <div className="aceBar">
        <b>FPS27 / 2.0</b>
        <span>
          {tr(a.result || "Weekly plan")} · {a.minutes}′
        </span>
        <span>
          {tr("Fatigue")} <b data-risk={light(a.tired)}>{tr(light(a.tired))}</b>
        </span>
      </div>
      <div className="aceNav">
        {["Weekly plan", "Body & mind", "Projects"].map((l, i) => (
          <button key={i} aria-pressed={i === page} onClick={() => set(i)}>
            {tr(l)}
          </button>
        ))}
      </div>
      <fieldset disabled={busy || seasonOver(s)}>
        {page === 0 && (
          <>
            {q && (
              <div className="aceQuestion">
                <p>{q[2]}</p>
                {([0, 1] as const).map((choice) => (
                  <button
                    key={choice}
                    onClick={() =>
                      send({ kind: "academy", action: "answer", choice })
                    }
                  >
                    {q[3 + choice * 2]}
                  </button>
                ))}
              </div>
            )}
            <div className="aceGrid">
              <label>
                {tr("Weekly plan")}
                <select
                  value={preset}
                  onChange={(e) => {
                    const [l, i] = presets[e.target.value];
                    setPlan(l, i);
                  }}
                >
                  {["Custom", ...Object.keys(presets)].map((k) => (
                    <option disabled={k === "Custom"} key={k} value={k}>
                      {tr(k)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {tr("Intensity")}
                <select
                  value={a.intensity}
                  onChange={(e) => setPlan(a.sessions, e.target.value)}
                >
                  {Object.keys(INTENSITY).map((k) => (
                    <option key={k} value={k}>
                      {tr(k)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <h4>
              {tr("My sessions")} · {displayDay(s.weekEnd)}
            </h4>
            <div className="aceGrid">
              {a.sessions.map((v, i) => (
                <label key={i}>
                  0{i + 1}
                  <select
                    aria-label={tr("My sessions") + " " + (i + 1)}
                    value={v}
                    onChange={(e) =>
                      setPlan(
                        a.sessions.map((t, n) =>
                          n === i ? e.target.value : t,
                        ),
                        a.intensity,
                      )
                    }
                  >
                    {Object.keys(SESSIONS).map((k) => (
                      <option key={k} value={k}>
                        {tr(k)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <p>
              {tr(
                "Repeats weekly. Over 100 match minutes, only two personal sessions count. A project takes the last slot.",
              )}
            </p>
            <h4>
              {tr("Manager")} · {tr(teamPlan(s))}
            </h4>
            <div className="aceGrid">
              {TEAM[teamPlan(s)].map((t: string) => (
                <div key={t}>{tr(t)}</div>
              ))}
            </div>
          </>
        )}
        {page === 1 && (
          <>
            <h4>
              {tr("Body & mind")} · {b.height} cm ·{" "}
              {Math.round(
                (b.height / 100) ** 2 * (20.6 + a.body.muscle! * 0.05),
              )}{" "}
              kg
            </h4>
            <div className="aceGrid">
              {Object.entries({ ...a.body, ...a.mind }).map(([k, v]) => (
                <div key={k}>
                  {tr(k)}
                  <progress
                    aria-label={k}
                    max={k in a.body ? 100 : 20}
                    value={v}
                  />
                </div>
              ))}
            </div>
            <Physical s={s} />
          </>
        )}
        {page === 2 && (
          <>
            <h4>
              {tr("Projects")} · {tr("Weak foot")} {a.foot}/5
            </h4>
            {j ? (
              <>
                <b>
                  {tr(j.name)} · {j.weeks} / {PROJECTS[j.name][0]}
                </b>
                <progress value={j.weeks} max={PROJECTS[j.name][0]} />
              </>
            ) : (
              project && (
                <div className="aceGrid">
                  <select
                    aria-label={tr("Projects")}
                    value={project}
                    onChange={(e) => pick(e.target.value)}
                  >
                    {available.map((k) => (
                      <option key={k} value={k}>
                        {tr(k)} · {PROJECTS[k][0]} × 7d
                      </option>
                    ))}
                  </select>
                  <button
                    className="aceGo"
                    onClick={() =>
                      send({
                        kind: "academy",
                        action: "project",
                        name: project,
                      })
                    }
                  >
                    {tr("Start project")}
                  </button>
                </div>
              )
            )}
            {b.position !== "GK" && (
              <>
                {positionHint(s) && (
                  <p>
                    {tr("Manager")} · {tr("New position")} → {positionHint(s)}?
                  </p>
                )}
                <h4>
                  {tr("New position")} · {b.position} → {a.target ?? "—"}
                </h4>
                <div className="aceGrid">
                  <select
                    aria-label={tr("New position")}
                    value={pos}
                    onChange={(e) => learn(e.target.value)}
                  >
                    {options.map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                  <button
                    disabled={pos === a.target}
                    onClick={() =>
                      send({ kind: "academy", action: "learn", name: pos })
                    }
                  >
                    {tr("New position school")}
                  </button>
                </div>
                {a.target && (
                  <>
                    <progress value={a.know[a.target]} max={100} />
                    <button
                      disabled={a.know[a.target]! < 75 || !!s.sheet}
                      onClick={() =>
                        send({ kind: "academy", action: "switch" })
                      }
                    >
                      {tr("Change position")} · {a.target}
                    </button>
                  </>
                )}
              </>
            )}
            {a.perks.map((k) => (
              <p key={k}>★ {tr(k)}</p>
            ))}
            {a.done.map((k) => (
              <span key={k}> ✓ {tr(k)} </span>
            ))}
          </>
        )}
      </fieldset>
      {a.news.map((k, i) => (
        <p key={i}>{k.split(" · ").map(tr).join(" · ")}</p>
      ))}
    </section>
  );
}
export function Cups({ s, land }: { s: Slot; land: string }) {
  const c = s.circuit!,
    id = s.career!.active.id;
  const [group, select] = useState("Europe");
  const [year, change] = useState(s.year);
  const past = c.history.find((x) => x.year === year);
  const games = c.games.filter(
    (g) => g.day >= fixtureDay(year, 0) && g.day < fixtureDay(year + 1, 0),
  );
  const next = c.cups.filter(
    (k) => (k.ids.length > 1 && k.ids.includes(id)) || k.playoff?.includes(id),
  );
  return (
    <details
      className="ace"
      open={!!c.games[0] && s.today - c.games[0].day <= 6}
    >
      <summary>
        {tr("Continental football")} · {tr("League rankings")}
      </summary>
      <h4>
        {tr("Qualification")} · {countryName(land)}
      </h4>
      {places(c, land).map(([k, n]) =>
        n ? (
          <p key={k}>
            <b className={"zone z" + k}>{n}</b> {titles[Math.max(0, k)]}{" "}
            {k === -1 ? " · Play-off" : ""}
          </p>
        ) : null,
      )}
      <details>
        <summary>{tr("League rankings")}</summary>
        <select
          aria-label={tr("League rankings")}
          value={group}
          onChange={(e) => select(e.target.value)}
        >
          {["Europe", "Asia West", "Asia East"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        {ranks(c, group).map((k, i) => (
          <div className="aceBar" key={k}>
            <span>
              {i + 1}. {countryName(k)}
            </span>
            <small>
              {places(c, k)
                .map(([, n]) => n)
                .join(" / ")}
            </small>
            <b>{c.chart[k]!.reduce((v, n) => v + n, 0).toFixed(2)}</b>
          </div>
        ))}
      </details>
      <h4>{tr("Continental football")}</h4>
      <select
        aria-label={tr("Season")}
        value={year}
        onChange={(e) => change(+e.target.value)}
      >
        {[s.year, ...c.history.map((t) => t.year)].map((y) => (
          <option key={y} value={y}>
            {y}/{y + 1}
          </option>
        ))}
      </select>
      {!past &&
        next.map((k) => (
          <p key={k.id}>
            {titles[k.id]} ·{" "}
            {displayDay(
              circuitDays(year).find(
                (d, i) => d > s.today && (i > 0 || k.playoff?.includes(id)),
              ) ?? s.today,
            )}
          </p>
        ))}
      <div className="aceBar">
        {["Apps", "Goals", "Assists", "Minutes"].map((k, i) => (
          <span key={k}>
            {tr(k)}{" "}
            <b>
              {games.reduce(
                (t, g) =>
                  t +
                  [Number(g.minutes > 0), g.goals, g.assists, g.minutes][i]!,
                0,
              )}
            </b>
          </span>
        ))}
      </div>
      {games.map((g, i) => (
        <div className="aceBar" key={i}>
          <small>
            {displayDay(g.day)} · {titles[g.cup]} · {g.stage}
            <br />
            {cupTeam(g.opponent)}
          </small>
          <b>
            {g.gf}–{g.ga}
            {g.gf === g.ga && !g.stage.startsWith("League")
              ? g.won
                ? " ✓"
                : " ×"
              : ""}
          </b>
          <span>
            {g.minutes}′ · {g.rating || "—"}
          </span>
        </div>
      ))}
      {c.cups.map((k) => {
        const win = past
          ? past.winners[k.id]
          : k.ids.length === 1
            ? k.ids[0]
            : 0;
        return win ? (
          <p key={k.id}>
            ★ {titles[k.id]} · {cupTeam(win)}
          </p>
        ) : null;
      })}
    </details>
  );
}
export function Passport({ s, send, busy }: Props) {
  const c = s.circuit!,
    book = capBook(s),
    [choice, pick] = useState("");
  const open =
    s.international?.campaigns[0]?.year !== s.year &&
    !s.retired &&
    !seasonOver(s);
  return (
    <details className="ace">
      <summary>
        {tr("Second nationality")} · {countryName(c.country)}{" "}
        {c.captain ? "★" : ""}
      </summary>
      <div className="aceBar">
        <span>
          {tr("Competitive caps")} <b>{book.competitive}</b>
        </span>
        <span>
          {tr("Finals")} <b>{book.finals}</b>
        </span>
      </div>
      {!c.switched && !c.retired && (
        <>
          {s.year === 2026 && !c.declared && open && (
            <div className="aceGrid">
              <select
                aria-label={tr("Second nationality")}
                value={choice}
                onChange={(e) => pick(e.target.value)}
              >
                <option value="">—</option>
                {nationList
                  .filter((t) => t !== c.country)
                  .map((k) => (
                    <option value={k} key={k}>
                      {countryName(k)}
                    </option>
                  ))}
              </select>
              <button
                disabled={!choice || busy}
                onClick={() =>
                  send({ kind: "passport", action: "declare", country: choice })
                }
              >
                {tr("Choose once")}
              </button>
            </div>
          )}
          {c.second && (
            <button
              disabled={!book.allowed || !open || busy}
              onClick={() => {
                if (confirm(tr("Choose once") + " · " + countryName(c.second!)))
                  send({ kind: "passport", action: "switch" });
              }}
            >
              {tr("Represent")} · {countryName(c.second)}{" "}
              {book.allowed && open ? "" : " 🔒"}
            </button>
          )}
        </>
      )}
      {!s.retired && !c.retired && ageOf(s) >= 18 && (
        <button
          disabled={busy || seasonOver(s)}
          onClick={() => {
            if (confirm(tr("Retire") + " · " + countryName(c.country) + "?"))
              send({ kind: "passport", action: "retire" });
          }}
        >
          {tr("Retire")} · {countryName(c.country)}
        </button>
      )}
      {c.retired && <p>{tr("Retired")}</p>}
    </details>
  );
}
