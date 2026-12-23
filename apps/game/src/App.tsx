import {
  fixtureDay,
  displayDay,
  targetDay,
  speeds,
  seasonLength,
  type Speed,
} from "./calendar.ts";
import { HubSearch } from "./HubSearch.tsx";
import "./hub.css";
import { Creator, type Profile } from "./Creator.tsx";
import { Avatar } from "./Player.tsx";
const paths = [
  "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  "M3 9v6m4-9v12m10-12v12m4-9v6M7 12h10M1 12h6m10 0h6",
  "M6 3h12v5q0 7-6 7T6 8zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v6m-5 0h10",
  "M2 5h20v14H2zM2 6l10 8L22 6",
  "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18",
  "M14 2L4 14h7l-1 8 10-13h-7z",
  "M3 18l7-7 4 4 7-9m-6 0h6v6",
  "M12 22S4 14 4 10a8 8 0 1 1 16 0q0 4-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  "M8 5l11 7-11 7z",
];
paths.push(
  "M12 3v18M3 12h18",
  "M2 7V4h7l3 3h10v13H2zM2 10h20",
  "M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M7 4h4v4H7zM14 10h4v4h-4zM7 16h4v4H7z",
);
import { useState, useEffect, useRef, type ReactNode } from "react";
import { createCareer } from "@fpls/simulator";
import { loadCareer, saveCareer } from "./save.ts";

import {
  clubs,
  Crest,
  generate,
  summary,
  average,
  Review,
  Stats,
  ResultRow,
  type Report,
  type Season,
} from "./Reports.tsx";
import "./portal.css";
function Icon({ i }: { i: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={paths[i]} />
    </svg>
  );
}
function fresh(name: string, id: string, profile?: Profile) {
  return {
    ...createCareer(name),
    id,
    profile,
    year: 2026,
    today: fixtureDay(2026, 0) - 3,
    until: 0,
    pace: "Day" as Speed,
    games: 0,
    goals: 0,
    assists: 0,
    energy: 100,
    history: [] as Season[],
    reports: [] as Report[],
    ratings: [] as number[],
    points: clubs.map(() => 0),
    trained: false,
    skill: 0,
    read: false,
  };
}
type Slot = ReturnType<typeof fresh>;
const demo = {
  ...fresh("Eren Kaya", "demo"),
  games: 12,
  today: fixtureDay(2026, 12) - 3,
  goals: 8,
  assists: 4,
  energy: 92,
  ratings: [7.4, 8.2, 6.8, 7.9, 8.5],
  points: [26, 23, 28, 18, 16, 13],
};
const key = "firstxi.slots.v1";
function initial() {
  try {
    const slots = JSON.parse(localStorage.getItem(key) || "[]") as Slot[];
    if (
      Array.isArray(slots) &&
      slots.length &&
      slots.every(
        (s) =>
          typeof s?.playerName === "string" &&
          Array.isArray(s.ratings) &&
          Array.isArray(s.points),
      )
    )
      return slots
        .map((x) => ({
          ...x,
          history: x.history ?? [],
          reports: x.reports ?? [],
        }))
        .map((x) =>
          x.today != null
            ? x
            : {
                ...x,
                year: 2026 + Math.floor(x.games / seasonLength),
                games: x.games % seasonLength,
                today:
                  fixtureDay(
                    2026 + Math.floor(x.games / seasonLength),
                    x.games % seasonLength,
                  ) - 3,
                until: 0,
                pace: "Day" as Speed,
              },
        );
  } catch {}
  const old = loadCareer();
  return old ? [fresh(old.playerName, "original"), demo] : [demo];
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={close}>
      <div className="spread">
        <h2>{title}</h2>
        <button id="close" aria-label="Close" onClick={close}>
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
function label(s: Slot) {
  return (
    s.playerName +
    " · " +
    (s.id === "demo" ? "Demo · " : "") +
    displayDay(s.today)
  );
}
export function App() {
  const [slots, setSlots] = useState(initial);
  const [hub, setHub] = useState(false);
  const [panel, setPanel] = useState("");
  const [saved, setSaved] = useState(true);
  const [result, setResult] = useState<Report>();
  function review(r: Report) {
    setResult(r);
    setPanel("Match report");
  }
  const [prefs, setPrefs] = useState(() => {
    try {
      return {
        motion: localStorage.getItem("xi.motion") !== "false",
        odds: localStorage.getItem("xi.odds") !== "false",
      };
    } catch {
      return { motion: true, odds: true };
    }
  });
  const s = slots[0]!;
  const close = () => setPanel("");
  function enter(next: Slot) {
    const list = [next, ...slots.filter((x) => x.id !== next.id)];
    setSlots(list);
    setHub(true);
    close();
    try {
      localStorage.setItem(key, JSON.stringify(list));
      setSaved(true);
      if (next.id !== "demo") saveCareer(createCareer(next.playerName));
    } catch {
      setSaved(false);
    }
    window.scrollTo(0, 0);
  }
  function home() {
    setHub(false);
    close();
    window.scrollTo(0, 0);
  }
  const opponent = 1 + ((s.games + 3) % 5);
  const form = s.ratings.slice(-5);
  const [speed, changeSpeed] = useState<Speed>(() => {
    try {
      return (
        speeds.find((v) => v === localStorage.getItem("xi.speed")) ?? "Day"
      );
    } catch {
      return "Day";
    }
  });
  const ended = s.games >= seasonLength;
  const fixture = fixtureDay(s.year, s.games);
  const matchday = !ended && s.today === fixture;
  const date = displayDay(s.today, true);
  const season = s.year + " / " + String(s.year + 1).slice(-2);
  const until =
    speed !== "Weekly" && s.pace === speed && s.until > s.today
      ? s.until
      : targetDay(s.today, fixture, s.year, speed);
  function advance() {
    if (matchday) return;
    if (ended) {
      const year = s.year + 1;
      enter({
        ...s,
        history: [summary(s), ...s.history],
        year,
        today: fixtureDay(year, 0) - 3,
        until: 0,
        games: 0,
        ratings: [],
        points: clubs.map(() => 0),
        goals: 0,
        assists: 0,
        energy: 100,
        trained: false,
        read: false,
      });
      return;
    }
    const today = Math.min(fixture, until);
    enter({
      ...s,
      today,
      pace: speed,
      until,
      energy: Math.min(100, s.energy + 2 * (today - s.today)),
    });
  }
  function openPanel(item: string) {
    if (item === "Inbox") enter({ ...s, read: true });
    setPanel(item);
  }
  function simulate() {
    if (!matchday) return;
    const score = () =>
      Math.floor(Math.random() * 3) + (Math.random() < 0.18 ? 1 : 0);
    const home = score(),
      away = score();
    let goals = 0,
      assists = 0;
    for (let i = 0; i < home; i++) {
      const r = Math.random();
      const finish = Math.min(0.55, 0.18 + s.energy * 0.0015 + s.skill * 0.01);
      if (r < finish) goals++;
      else if (r < finish + 0.2) assists++;
    }
    const rating = Number(
      Math.min(
        10,
        6 +
          goals * 1.25 +
          assists * 0.8 +
          (home > away ? 0.6 : 0) +
          Math.random(),
      ).toFixed(1),
    );
    record(home, away, goals, assists, rating);
  }
  function record(
    home: number,
    away: number,
    goals: number,
    assists: number,
    rating: number,
    keyMoment = false,
  ) {
    const report = generate(
      s.today,
      opponent,
      home,
      away,
      goals,
      assists,
      rating,
      keyMoment,
    );
    const pts = home === away ? 1 : home > away ? 3 : 0;
    enter({
      ...s,
      reports: [report, ...s.reports],
      games: s.games + 1,
      goals: s.goals + goals,
      assists: s.assists + assists,
      ratings: [...s.ratings, rating],
      energy: Math.max(0, s.energy - 12),
      trained: false,
      read: false,
      points: s.points.map(
        (p, i) =>
          p + (i === 0 ? pts : i === opponent ? (pts === 1 ? 1 : 3 - pts) : 1),
      ),
    });
    setResult(report);
    setPanel(keyMoment ? "Match report" : "Match centre");
  }
  const chance = (pass: boolean) =>
    Math.min(
      95,
      Math.round((pass ? 81 : 60) + (s.energy - 90) * 0.45 + s.skill * 1.5),
    );
  function play(pass: boolean) {
    const win = Math.random() * 100 < chance(pass);
    const rating = win ? (pass ? 8.3 : 8.9) : 6.7;
    if (matchday)
      record(
        win ? 2 : 1,
        1,
        Number(win && !pass),
        Number(win && pass),
        rating,
        true,
      );
  }
  if (panel === "New career")
    return (
      <Creator
        cancel={home}
        start={(p) =>
          enter(
            fresh([p.first, p.last].join(" ").trim(), crypto.randomUUID(), p),
          )
        }
      />
    );
  const targets = [
    ["Score 20 goals", s.goals, 20],
    ["Provide 10 assists", s.assists, 10],
    ["Play 30 matches", s.games, 30],
  ] as const;
  return (
    <>
      {!hub ? (
        <div id="start" className={prefs.motion ? "" : "still"}>
          <div>
            <div className="brand" role="heading" aria-level={1}>
              FIRST <em>XI</em>
            </div>
            <div className="subtitle">PLAYER CAREER SIMULATOR</div>
          </div>
          <div className="menu">
            <button onClick={() => setPanel("New career")}>
              <Icon i={9} />
              Start new career
            </button>
            <button className="resume" onClick={() => enter(s)}>
              <Icon i={8} />
              <div>
                Continue career<small>{label(s)}</small>
              </div>
              <Crest />
            </button>
            <button onClick={() => setPanel("Load career")}>
              <Icon i={10} />
              Load career
            </button>
            <button onClick={() => setPanel("Settings")}>
              <Icon i={11} />
              Settings
            </button>
          </div>
          <footer>
            <span className="season">Season 2026/27</span>
            <span>{saved ? "V 0.4   /   PREVIEW" : "SESSION ONLY"}</span>
          </footer>
        </div>
      ) : (
        <>
          <header>
            <div className="row">
              <button className="logo" onClick={home} aria-label="Main menu">
                FIRST<em>XI</em>
              </button>
              <nav>
                {["Career Hub", "Training", "League", "Inbox"].map(
                  (item, i) => (
                    <button
                      key={item}
                      onClick={() => {
                        if (!i) return window.scrollTo(0, 0);
                        if (i === 3) enter({ ...s, read: true });
                        setPanel(item);
                      }}
                    >
                      <Icon i={i} />
                      {item}
                      {i === 3 && !s.read && <i className="dot" />}
                    </button>
                  ),
                )}
              </nav>
              <HubSearch name={s.playerName} clubs={clubs} open={openPanel} />
              <button
                className="gear"
                onClick={() => setPanel("Settings")}
                aria-label="Settings"
                title="Settings"
              >
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M10 2h4l.7 2.7 2 .9 2.5-1.2 2 3.5-2.1 2v4.2l2.1 2-2 3.5-2.5-1.2-2 .9L14 22h-4l-.7-2.7-2-.9-2.5 1.2-2-3.5 2.1-2V9.9l-2.1-2 2-3.5 2.5 1.2 2-.9Z" />
                </svg>{" "}
                Settings
              </button>
            </div>
          </header>
          <div className="timebar">
            <button className="date flex" onClick={() => setPanel("Fixtures")}>
              <Icon i={4} />
              {date}
            </button>
            <span className="calendarStatus" aria-live="polite">
              {ended
                ? "Season complete"
                : matchday
                  ? "Matchday · 15:00"
                  : "Kick-off in " +
                    (fixture - s.today) +
                    (fixture - s.today === 1 ? " day" : " days")}
            </span>
            <button className="speed" onClick={() => setPanel("Settings")}>
              {speed}
              {!ended && speed !== "Weekly" && until > fixture
                ? " · To " + displayDay(until)
                : ""}
            </button>
            <button
              className="primary advance"
              disabled={matchday}
              onClick={advance}
            >
              {ended ? "Next season" : "Next"}
            </button>
          </div>
          {!saved && (
            <p role="alert">
              Browser storage unavailable. Progress lasts until reload.
            </p>
          )}

          <main className="portal">
            <section id="hero" className="identity">
              <div className={s.profile ? "hubPortrait custom" : "hubPortrait"}>
                {s.profile && <Avatar look={s.profile.look} />}
              </div>
              <div className="bio">
                <em>
                  #9 &nbsp; / &nbsp; STRIKER{" "}
                  {s.profile &&
                    " · " +
                      s.profile.nation +
                      " · " +
                      (s.profile.age + s.year - 2026)}
                </em>
                <h1>
                  <button onClick={() => openPanel("Player details")}>
                    {s.playerName}
                  </button>
                </h1>
                <button onClick={() => openPanel(clubs[0]!)}>
                  <Crest /> Dublin Rovers
                </button>
              </div>
              <div className="metrics">
                {[
                  "Overall",
                  "Energy",
                  "Apps",
                  "Goals",
                  "Assists",
                  "Avg rating",
                ].map((label, i) => (
                  <div key={label}>
                    <small>{label}</small>
                    <b>
                      {
                        [
                          Math.min(99, 78 + Math.floor(s.skill / 3)),
                          s.energy + "%",
                          s.games,
                          s.goals,
                          s.assists,
                          average(s.ratings),
                        ][i]
                      }
                    </b>
                  </div>
                ))}
              </div>
            </section>
            <div className="subnav">
              <b>Overview</b>
              {["Fixtures", "Results", "Career stats"].map((name) => (
                <button key={name} onClick={() => openPanel(name)}>
                  {name}
                </button>
              ))}
              <small>{season} · Premier Division</small>
            </div>
            <div className="tiles">
              <section className="fixture">
                <div className="spread">
                  <h2>
                    {ended
                      ? "Season complete"
                      : matchday
                        ? "Matchday"
                        : "Next match"}
                  </h2>
                  <button className="link" onClick={() => setPanel("Fixtures")}>
                    Fixtures
                  </button>
                </div>
                {ended ? (
                  <>
                    <h2>{season}</h2>
                    <p>
                      {s.games} matches · {s.points[0]} points
                    </p>
                    <button
                      className="primary"
                      onClick={() => setPanel("League")}
                    >
                      Final standings
                    </button>
                  </>
                ) : (
                  <>
                    <div className="teams">
                      <div>
                        <Crest />
                        <h3>Dublin Rovers</h3>
                      </div>
                      <span className="vs">VS</span>
                      <div>
                        <Crest i={opponent} />
                        <h3>{clubs[opponent]}</h3>
                      </div>
                    </div>
                    <div>
                      <b>{displayDay(fixture)} · 15:00</b>
                      <div className="venue">
                        <Icon i={7} /> Riverside Park, Dublin
                      </div>
                    </div>
                    <button
                      className="primary"
                      disabled={!matchday}
                      onClick={simulate}
                    >
                      <Icon i={8} />
                      Simulate match
                    </button>
                    {matchday && (
                      <button
                        className="link moment"
                        onClick={() => setPanel("Matchday")}
                      >
                        Play key moment
                      </button>
                    )}
                  </>
                )}
              </section>

              <section className="performance">
                <div className="spread">
                  <h2>Player form</h2>
                  <button
                    className="link"
                    onClick={() => openPanel("Career stats")}
                  >
                    Career stats ›
                  </button>
                </div>
                <div className="trend">
                  <strong>{average(form)}</strong>{" "}
                  {form.length
                    ? "Average · Last " +
                      form.length +
                      " appearance" +
                      (form.length > 1 ? "s" : "")
                    : "Awaiting debut"}
                </div>
                {form.length ? (
                  <svg
                    className="formPlot"
                    viewBox="0 0 320 118"
                    aria-label="Recent match ratings"
                    role="img"
                  >
                    <defs>
                      <linearGradient id="wash" x1="0" x2="0" y1="0" y2="1">
                        <stop stopColor="#54dcca" stopOpacity=".4" />
                        <stop offset="1" stopColor="#54dcca" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {[26, 62, 98].map((y) => (
                      <path
                        key={y}
                        d={"M12 " + y + "h296"}
                        stroke="#354658"
                        strokeDasharray="3 5"
                      />
                    ))}
                    <polygon
                      points={
                        "18,116 " +
                        form
                          .map((n, i) => 18 + i * 71 + "," + (204 - n * 18))
                          .join(" ") +
                        " " +
                        (18 + (form.length - 1) * 71) +
                        ",116"
                      }
                      fill="url(#wash)"
                      stroke="none"
                    />
                    <polyline
                      points={form
                        .map((n, i) => 18 + i * 71 + "," + (204 - n * 18))
                        .join(" ")}
                      stroke="#54dcca"
                      strokeWidth="2.5"
                    />
                    {form.map((n, i) => (
                      <g key={i}>
                        <circle
                          cx={18 + i * 71}
                          cy={204 - n * 18}
                          r="4"
                          fill="#121e2a"
                          stroke="#54dcca"
                        />
                        <text
                          x={18 + i * 71}
                          y={191 - n * 18}
                          fill="white"
                          stroke="none"
                          textAnchor="middle"
                        >
                          {n.toFixed(1)}
                        </text>
                      </g>
                    ))}
                  </svg>
                ) : (
                  <p>
                    Play your first match to track your last five ratings here.
                  </p>
                )}
                <button className="coach" onClick={() => openPanel("Inbox")}>
                  <em>Head coach {s.read ? "" : " · New"}</em>
                  <b>{ended ? "Season debrief" : "You’re starting up front"}</b>
                  <span>›</span>
                </button>
              </section>
              <section className="tableTile">
                <div className="spread">
                  <h2>Premier Division</h2>
                  <button className="link" onClick={() => openPanel("League")}>
                    Table ›
                  </button>
                </div>
                <div className="rank">
                  <small>#</small>
                  <small>Club</small>
                  <small>Pl</small>
                  <small>Pts</small>
                </div>
                {clubs
                  .map((c, i) => ({ c, i, p: s.points[i] ?? 0 }))
                  .sort((a, b) => b.p - a.p)
                  .map(({ c, i, p }, j) => (
                    <button
                      onClick={() => openPanel(c)}
                      key={c}
                      className={"rank " + (!i ? "ours" : "")}
                    >
                      <span>{j + 1}</span>
                      <span>
                        <Crest i={i} />
                        {c}
                      </span>
                      <span>{s.games}</span>
                      <b>{p}</b>
                    </button>
                  ))}
              </section>
              <section>
                <div className="spread">
                  <h2>Schedule</h2>
                  <button
                    className="link"
                    onClick={() => openPanel("Fixtures")}
                  >
                    All fixtures ›
                  </button>
                </div>
                {ended ? (
                  <p>All fixtures played.</p>
                ) : (
                  Array.from(
                    { length: Math.min(4, seasonLength - s.games) },
                    (_, i) => {
                      const index = 1 + ((s.games + i + 3) % 5);
                      return (
                        <button
                          key={i}
                          className="upcoming"
                          onClick={() => openPanel(clubs[index]!)}
                        >
                          <small>
                            {displayDay(fixtureDay(s.year, s.games + i))}
                          </small>
                          <Crest i={index} />
                          {clubs[index]}
                          <small>15:00</small>
                        </button>
                      );
                    },
                  )
                )}
              </section>
              <section>
                <div className="spread">
                  <h2>Recent results</h2>
                  <button className="link" onClick={() => openPanel("Results")}>
                    All results ›
                  </button>
                </div>
                {!s.reports.length && (
                  <p>
                    Your next match report will appear here with highlights,
                    team stats and feedback from your manager.
                  </p>
                )}
                {s.reports.slice(0, 4).map((r) => (
                  <ResultRow key={r.day} r={r} open={() => review(r)} />
                ))}
              </section>
              <section>
                <div className="spread">
                  <h2>Season targets</h2>
                  <button
                    className="link"
                    onClick={() => openPanel("Training")}
                  >
                    Training ›
                  </button>
                </div>
                {targets.map(([title, n, t]) => (
                  <div className="objective" key={title}>
                    <div className="spread">
                      {title}
                      <em>
                        {n} / {t}
                      </em>
                    </div>
                    <div className="rail">
                      <i
                        style={{ width: Math.min(100, (n * 100) / t) + "%" }}
                      />
                    </div>
                  </div>
                ))}
              </section>
            </div>
          </main>
        </>
      )}
      {panel && (
        <Modal title={panel} close={close}>
          {panel === "Load career" &&
            slots.map((x) => (
              <button
                key={x.id}
                className="option saveitem"
                onClick={() => enter(x)}
              >
                <Crest />
                <div>
                  {label(x)}
                  <small>
                    Dublin Rovers · {x.goals} goals · {x.assists} assists
                  </small>
                </div>
              </button>
            ))}
          {panel === "Fixtures" && (
            <>
              <p>{season} · Premier Division</p>
              {ended ? (
                <p>All fixtures played.</p>
              ) : (
                Array.from({ length: seasonLength - s.games }, (_, i) => (
                  <div className="line" key={i}>
                    <span>{clubs[1 + ((s.games + i + 3) % 5)]}</span>
                    <small>{displayDay(fixtureDay(s.year, s.games + i))}</small>
                  </div>
                ))
              )}
            </>
          )}
          {clubs.includes(panel) && (
            <>
              <p>Premier Division · {s.points[clubs.indexOf(panel)]} points</p>
              <button className="option" onClick={() => setPanel("League")}>
                View league table
              </button>
              <button className="option" onClick={() => setPanel("Fixtures")}>
                View fixtures
              </button>
            </>
          )}
          {panel === "Settings" && (
            <>
              <label className="line">
                Game speed
                <select
                  className="speedSelect"
                  value={speed}
                  onChange={(e) => {
                    const pace = e.target.value as Speed;
                    changeSpeed(pace);
                    try {
                      localStorage.setItem("xi.speed", pace);
                    } catch {}
                  }}
                >
                  {speeds.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <p>
                Next advances the calendar and stops at every match. After full
                time, press Next to continue.
              </p>
              {(["motion", "odds"] as const).map((k) => (
                <label key={k} className="line">
                  {k === "motion" ? "Menu animations" : "Show scoring chances"}
                  <input
                    type="checkbox"
                    checked={prefs[k]}
                    onChange={(e) => {
                      setPrefs({ ...prefs, [k]: e.target.checked });
                      try {
                        localStorage.setItem(
                          "xi." + k,
                          String(e.target.checked),
                        );
                      } catch {}
                    }}
                  />
                </label>
              ))}
              <button className="primary" onClick={close}>
                Done
              </button>
            </>
          )}
          {panel === "Training" &&
            (s.trained ? (
              <p>
                Session complete. Play your next match to unlock another
                session.
              </p>
            ) : (
              <>
                <p>
                  Choose one session. Every three drills raise your rating by
                  one.
                </p>
                {["Finishing", "Passing", "Recovery"].map((t, i) => (
                  <button
                    key={t}
                    className="option"
                    disabled={i !== 2 && s.energy < 10}
                    onClick={() =>
                      enter({
                        ...s,
                        trained: true,
                        skill: s.skill + Number(i !== 2),
                        energy: Math.min(100, s.energy + (i === 2 ? 20 : -10)),
                      })
                    }
                  >
                    {t}
                    <em>
                      {i === 2 ? "Recover energy" : "−10 energy · +1 skill"}
                    </em>
                  </button>
                ))}
              </>
            ))}
          {panel === "League" &&
            clubs
              .map((c, i) => ({ c, p: s.points[i] ?? 0 }))
              .sort((a, b) => b.p - a.p)
              .map(({ c, p }, i) => (
                <div
                  key={c}
                  className={"line " + (c === clubs[0] ? "lime" : "")}
                >
                  {i + 1}. {c}
                  <b>{p} pts</b>
                </div>
              ))}
          {ended && panel === "Inbox" && (
            <p>The season has ended. See you in pre-season!</p>
          )}
          {!ended && panel === "Inbox" && (
            <>
              <p className="lime">Head coach · Matchday {s.games + 1}</p>
              <h3>You’re starting up front</h3>
              <p>
                {clubs[opponent]} leave space behind their fullbacks. Look for
                the winger if the centre backs close you down.
              </p>
            </>
          )}
          {panel === "Player details" && (
            <>
              <h3>{s.playerName} · #9</h3>
              {s.profile && (
                <>
                  <div style={{ height: 220 }}>
                    <Avatar look={s.profile.look} />
                  </div>
                  <p>
                    {s.profile.nation} · Starting age {s.profile.age}
                  </p>
                  <p className="lime">{s.profile.traits.join(" · ")}</p>
                </>
              )}
              <p>Goal contributions · {s.goals + s.assists}</p>
              <p>Next overall rating · {s.skill % 3} / 3 drills</p>
            </>
          )}
          {panel === "Matchday" && (
            <>
              <div className="score">87′ · 1 – 1</div>
              <p>
                You turn past the last defender. The keeper rushes out and your
                winger is free at the far post.
              </p>
              {["Chip the keeper", "Square it for a tap-in"].map((t, i) => (
                <button key={t} className="option" onClick={() => play(!!i)}>
                  {t}
                  {prefs.odds && <em>{chance(!!i)}% goal</em>}
                </button>
              ))}
            </>
          )}

          {panel === "Career stats" && (
            <>
              <Stats seasons={[summary(s), ...s.history]} />
              <button className="option" onClick={() => openPanel("Results")}>
                Match history ›
              </button>
            </>
          )}
          {panel === "Results" && (
            <>
              <button
                className="option"
                onClick={() => openPanel("Career stats")}
              >
                Career stats ›
              </button>
              {!s.reports.length && <p>Reports start with your next match.</p>}
              {s.reports.map((r, i) => (
                <div key={r.day}>
                  {(!i ||
                    displayDay(s.reports[i - 1]!.day, true).slice(-4) !==
                      displayDay(r.day, true).slice(-4)) && (
                    <h3>{displayDay(r.day, true).slice(-4)}</h3>
                  )}
                  <ResultRow r={r} open={() => review(r)} />
                </div>
              ))}
            </>
          )}
          {(panel === "Match centre" || panel === "Match report") && result && (
            <Review
              report={result}
              live={panel === "Match centre"}
              close={close}
            />
          )}
        </Modal>
      )}
    </>
  );
}
