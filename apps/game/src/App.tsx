import { tr } from "./engineText.ts";
import { upgrade, cupTeam, titles } from "@fpls/simulator";
import { GameMenu } from "./Site.tsx";
import { LanguageMenu } from "./LanguageMenu.tsx";
import { localeTag, countryName } from "./language.ts";
import { SessionGate, Brand } from "./SignIn.tsx";
import { markMail, unread } from "./mail.ts";
import { GUEST, moveGuest, saveGuest, importPreviousDevice } from "./vault.ts";
import { AccountPanel, backupGuest, request } from "./Account.tsx";
import { objectives } from "./targets.ts";
import { Directory, JumpBar, Analytics, Inbox, RecentInbox } from "./Hub.tsx";
import { cue, usePreferences } from "./preferences.ts";
import { tx } from "./language.ts";
import { International } from "./International.tsx";
import { MediaPanel } from "./Media.tsx";
import { Finance } from "./Finance.tsx";
import { Legacy } from "./Legacy.tsx";
import { farewell } from "@fpls/simulator";
import { Life } from "./Life.tsx";
import { planName, ageOf } from "@fpls/simulator";
import { Medical } from "./Medical.tsx";
import { condition, dates } from "@fpls/simulator";
import { Transfers } from "./Transfers.tsx";
import { mustSign } from "@fpls/simulator";
import { Manager } from "./Manager.tsx";
import { conversation } from "@fpls/simulator";
import { TrainingPanel } from "./Training.tsx";
import { trainingOf } from "@fpls/simulator";
import { Competitions, competitionName } from "./Competitions.tsx";
import { WorldBrowser } from "./WorldBrowser.tsx";
import {
  fixtureDay,
  displayDay,
  speeds,
  seasonLength,
  type Speed,
} from "./calendar.ts";
import { HubSearch } from "./HubSearch.tsx";
import "./hub.css";
import { Creator } from "./Creator.tsx";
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
import { useMemo, useState, useEffect, useRef, type ReactNode } from "react";
import {
  leagueOf,
  schedule,
  other,
  matchDate,
  seasonOver,
  createWorld,
  catalogue,
  academies,
  summary,
  leagueLabel,
  shirts,
  positionNames,
  money,
  clubFor,
  demo,
  step,
  deadline,
  previewMatch,
  opponentOf,
  encode,
  decode,
  type Report,
  type Slot,
  type Command,
} from "@fpls/simulator";
import { boot, Conflict, write, type Entry } from "./vault.ts";
import {
  Crest,
  average,
  Review,
  Stats,
  ResultRow,
  ResultHistory,
} from "./Reports.tsx";
import "./portal.css";
function Icon({ i }: { i: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={paths[i]} />
    </svg>
  );
}
function Modal({
  context,
  onToggle,
  title,
  close,
  children,
}: {
  context: string;
  onToggle: (v: boolean) => void;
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
    <dialog
      ref={ref}
      aria-label={tx(title)}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="spread">
        <h2>{tx(String(title))}</h2>
        {["Matchday", "Match centre", "Match report"].includes(title) && (
          <GameMenu screen={title + " · " + context} onToggle={onToggle} />
        )}
        <button id="close" aria-label={tx("Close")} onClick={close}>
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
  return (
    <SessionGate>
      {(owner, exit) => <Game key={owner} owner={owner} exit={exit} />}
    </SessionGate>
  );
}
export function Game({ owner, exit }: { owner: string; exit: () => void }) {
  const [selected, select] = useState<number | null>(null);

  const ui = usePreferences();
  const [reading, readGuide] = useState(false);
  const guest = owner === GUEST;
  const [candidate, offer] = useState<Entry>();
  const [dismissed, dismiss] = useState("");
  useEffect(() => {
    if (guest) return;
    let live = true;
    void boot(GUEST).then(({ entries }) => {
      if (live && entries[0]?.token) offer(entries[0]);
    });
    return () => {
      live = false;
    };
  }, [guest]);
  async function transfer(entry: Entry) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await request("list", owner);
      await moveGuest(owner, entry);
      offer(undefined);
      setEntries([
        entry,
        ...entries.filter((x) => x.slot.id !== entry.slot.id),
      ]);
      setSaved(true);
      setPanel("");
      setHub(false);
      try {
        const cloud = await backupGuest(entry.slot, owner);
        notify(
          cloud
            ? tx("Career moved to your account. Cloud backup verified.")
            : tx(
                "Career moved to your account on this device. Cloud slots are full. Choose a slot in Account & cloud saves.",
              ),
        );
      } catch {
        notify(
          tx(
            "Career moved to your account on this device. Check your backup in Account & cloud saves before switching devices.",
          ),
        );
      }
    } catch {
      notify(
        tx("Transfer incomplete. Reload to check your careers and retry."),
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const [entries, setEntries] = useState<Entry[]>([]);
  const [notice, notify] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [seedText, chooseSeed] = useState("");
  useEffect(() => {
    let active = true;
    boot(owner).then(({ entries, warning, online }) => {
      if (active) {
        setEntries(entries);
        setSaved(online);
        notify(warning);
      }
    });
    return () => {
      active = false;
    };
  }, []);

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
  const current = entries[0] ?? { slot: demo };
  const s = current.slot;
  const emptyGuest = guest && s.id === "demo";
  const reminderKey = "fps27.reminder." + s.id;
  function remind() {
    if (!guest || !saved || !s.reports.length || dismissed === s.id)
      return false;
    try {
      return !localStorage.getItem(reminderKey);
    } catch {
      return true;
    }
  }
  const clubs = leagueOf(s);
  const career = s.career,
    bio = career?.bio,
    position = bio?.position ?? "ST",
    number = shirts[position];
  const board = s.top ? schedule(s) : undefined;
  const tie = board?.upcoming[0];
  const competition = board?.tier
    ? countryName(board.club.country) + " · " + tx("Division " + board.tier)
    : leagueLabel(career?.active.id);
  const rival =
    tie && board ? clubFor(other(tie, board.club.id))?.name : undefined;
  const ranked = board
    ? board.league.rows.map((r) => ({
        c: clubFor(r.id)!.name,
        i: clubs.indexOf(clubFor(r.id)!.name),
        p: r.pts,
        played: r.played,
      }))
    : clubs
        .map((c, i) => ({ c, i, p: s.points[i] ?? 0, played: s.games }))
        .sort((a, b) => b.p - a.p);
  const firstRank = board
    ? Math.min(Math.max(0, board.rank - 4), Math.max(0, ranked.length - 7))
    : 0;
  const goal = objectives(
    position,
    board?.fixtures.filter((f) => !f.cup).length ?? 30,
    s.profile ? ageOf(s) : 22,
  );
  const role = tx(positionNames[position]);
  const selection = useMemo(
    () =>
      !seasonOver(s) && s.today === matchDate(s) ? previewMatch(s) : undefined,
    [s],
  );
  const moment = selection?.prompt;
  const assigned = selection?.sheet?.position ?? position;
  const status =
    selection?.sheet?.status ?? (selection?.starting ? "Starting XI" : "Bench");
  const health = condition(s),
    issue = s.medical?.[0];
  const message =
    health !== "Fit" && issue
      ? issue.name + " · " + tx(health)
      : selection
        ? tx(status) + " · " + assigned
        : conversation(s)
          ? tx("The manager wants a word")
          : tx("Team news on matchday") + " · " + role;

  const world = useMemo(() => createWorld(s.seed, s.year), [s.seed, s.year]);
  const [worldQuery, setWorldQuery] = useState("");
  const [startClub, setStartClub] = useState<number>();
  function explore(query = "", id?: number) {
    setWorldQuery(query);
    setStartClub(id);
    setPanel("Football world");
  }

  function close() {
    if (lock.current) return;
    if (panel === "Matchday" && s.pending) {
      dispatch({ kind: "cancel" });
      return;
    }
    setPanel("");
  }
  async function enter(
    next: Slot,
    destination = "",
    manual = false,
    retainPrevious = false,
  ) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    const old = entries.find((x) => x.slot.id === next.id);
    let entry: Entry = {
      ...old,
      slot: next,
      manual: manual ? next : old?.manual,
      previous:
        !retainPrevious && old && old.slot !== next ? old.slot : old?.previous,
    };
    try {
      entry = guest
        ? await saveGuest(entry, current.token)
        : await write(entry, owner);
      setSaved(true);
      notify(
        manual
          ? "Checkpoint saved."
          : destination === "Save centre"
            ? guest
              ? "Guest save loaded."
              : "Loaded as a separate career."
            : "",
      );
    } catch (e) {
      if (e instanceof Conflict) {
        notify(
          "Another tab updated this career. Reload before continuing or export this copy.",
        );
        setSaved(false);
        setPanel("Save centre");
        return;
      }
      setSaved(false);
      notify("Save failed. Export your career before leaving.");
    } finally {
      setBusy(false);
      lock.current = false;
    }
    setEntries(
      guest
        ? [entry]
        : [entry, ...entries.filter((x) => x.slot.id !== next.id)],
    );
    setHub(true);
    setPanel(
      next.pending
        ? "Matchday"
        : next.retired && !destination
          ? "Career review"
          : destination,
    );
    window.scrollTo(0, 0);
  }
  function dispatch(cmd: Command, destination = "") {
    if (lock.current) return;
    const next = step(s, cmd, s.revision);
    if (next === s) {
      if (destination) setPanel(destination);
      return;
    }
    if (next.reports !== s.reports) {
      setResult(next.reports[0]);
      cue(cmd.kind === "simulate" ? "start" : "finish");
    } else if (
      cmd.kind === "advance" &&
      (next.sheet ||
        next.life?.pending !== s.life?.pending ||
        next.international !== s.international)
    )
      cue("notice");
    void enter(next, destination);
  }
  function copy(slot: Slot) {
    if (guest && !emptyGuest) {
      if (window.confirm(tx("Replace your guest progress with this save?")))
        void enter({ ...slot, id: s.id }, "Save centre");
      return;
    }
    void enter({ ...slot, id: crypto.randomUUID() }, "Save centre");
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([encode(s)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "FPS27-" + s.year + "-" + s.games + "-" + s.seed + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function restore(file: File) {
    try {
      copy(decode(await file.text()));
    } catch {
      notify("Invalid or incompatible save. Your careers are unchanged.");
    }
  }
  function home() {
    if (lock.current) return;
    setHub(false);
    close();
    window.scrollTo(0, 0);
  }
  const opponent = opponentOf(s);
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
  const ended = seasonOver(s);
  const fixture = matchDate(s);
  const calendarOnly = !!board && !tie && !ended;
  const matchday = !ended && !calendarOnly && s.today === fixture;
  const date = displayDay(s.today, true);
  const latestCap = s.international?.campaigns[0]?.games.at(-1);
  const prize = s.international?.awards[0];
  const season = s.year + " / " + String(s.year + 1).slice(-2);
  const until = deadline(s, speed);
  const talkDue = !!career && ended && ageOf(s) >= 30;
  const advance = () =>
    s.retired || talkDue
      ? openPanel("Career review")
      : ended && mustSign(s)
        ? openPanel("Transfers")
        : dispatch({ kind: "advance", speed });
  const simulate = () => dispatch({ kind: "simulate" }, "Match centre");
  const play = (pass: boolean) =>
    dispatch({ kind: "play", pass }, "Match report");
  const coach = ended
    ? tx(s.retired ? "Playing career ended." : "Season complete")
    : calendarOnly
      ? tx("No more club fixtures. Press Next to advance the calendar.")
      : [message, selection?.sheet?.reason, rival ?? clubs[opponent]]
          .filter(Boolean)
          .join(" · ");
  function mark(index: number | "all", read: boolean) {
    if (!lock.current)
      void enter(markMail(s, index, read), "Inbox", false, true);
  }
  function showMail(id: number | null) {
    if (lock.current) return;
    select(id);
    setPanel("Inbox");
    if (id !== null && !(id === -1 ? s.read : s.media?.feed[id]?.read))
      mark(id, true);
  }
  function openPanel(item: string) {
    if (lock.current) return;
    if (item === "Football world") return explore();
    if (clubs.includes(item) && s.databaseVersion === "world-1") {
      const team =
        catalogue.find((c) => c.name === item) ??
        academies.find((c) => c.name === item);
      if (team) return explore("", team.id);
    }
    if (item === "Inbox") return showMail(null);
    if (item === "Manager") dispatch({ kind: "inbox" }, item);
    else setPanel(item);
  }
  if (!entries.length) return <p role="status">{tx("Loading careers…")}</p>;
  if (panel === "New career")
    return (
      <Creator
        seedText={seedText}
        cancel={home}
        start={(slot) => {
          if (
            emptyGuest ||
            !guest ||
            window.confirm(
              tx(
                "Starting this career will replace your only guest save. Continue?",
              ),
            )
          )
            void enter(upgrade(slot));
        }}
      />
    );
  const guestOffer = candidate && (
    <div className="guestCard">
      <strong>
        {tx("Guest career found")} · {candidate.slot.playerName}
      </strong>
      <p>
        {displayDay(candidate.slot.today, true)} ·{" "}
        {tx(
          "Move it to this account and back it up in a free cloud slot. Existing careers stay intact.",
        )}
      </p>
      <button disabled={busy} onClick={() => transfer(candidate)}>
        {tx("Move my career")}
      </button>
      <button disabled={busy} onClick={() => offer(undefined)}>
        {tx("Keep separate")}
      </button>
    </div>
  );
  const targets = (
    [
      [
        ui.lang !== "tr" && ui.lang !== "en"
          ? tx("Goals") + " · " + goal.goals
          : ui.lang === "tr"
            ? goal.goals + " gol at"
            : "Score " + goal.goals + " goals",
        s.goals,
        goal.goals,
      ],
      [
        ui.lang !== "tr" && ui.lang !== "en"
          ? tx("Assists") + " · " + goal.assists
          : ui.lang === "tr"
            ? goal.assists + " asist yap"
            : "Provide " +
              goal.assists +
              (goal.assists === 1 ? " assist" : " assists"),
        s.assists,
        goal.assists,
      ],
      [
        ui.lang !== "tr" && ui.lang !== "en"
          ? tx("Apps") + " · " + goal.apps
          : ui.lang === "tr"
            ? goal.apps + " maça çık"
            : "Play " + goal.apps + " matches",
        s.apps ?? s.games,
        goal.apps,
      ],
    ] as const
  ).filter(([, , t]) => t > 0);
  return (
    <>
      {!hub ? (
        <div id="start" className={prefs.motion ? "" : "still"}>
          <div>
            <LanguageMenu />
            <div className="gameMenuAccess">
              <GameMenu open={openPanel} />
            </div>
            <Brand />
          </div>
          {guestOffer}
          {guest && (
            <div className="guestLabel">{tx("GUEST · THIS BROWSER ONLY")}</div>
          )}
          {busy && !hub && <p role="status">{tx("Saving…")}</p>}
          <div className="menu" inert={busy}>
            <button onClick={() => setPanel("New career")}>
              <Icon i={9} />
              {tx("Start new career")}
            </button>
            {!emptyGuest && (
              <button className="resume" onClick={() => enter(s)}>
                <Icon i={8} />
                <div>
                  {tx("Continue career")}
                  <small>{label(s)}</small>
                </div>
                <Crest />
              </button>
            )}
            {!emptyGuest && (
              <button onClick={() => setPanel("Load career")}>
                <Icon i={10} />
                {tx("Load career")}
              </button>
            )}
            <button
              onClick={() =>
                guest && emptyGuest ? exit() : setPanel("Account & cloud saves")
              }
            >
              <Icon i={4} />
              {guest ? tx("Sign in with Google") : tx("Account & cloud saves")}
            </button>
            <button onClick={() => setPanel("Settings")}>
              <Icon i={11} />
              {tx("Settings")}
            </button>
          </div>
          {notice && (
            <div className="saveNotice" role="status">
              {tx(notice)}
            </div>
          )}
          <footer>
            <span className="season">
              {tx("Season")} {season}
            </span>
            <span>{saved ? "V 2.0   /   TEST" : "SESSION ONLY"}</span>
          </footer>
        </div>
      ) : (
        <>
          <header>
            <div className="row">
              <button
                className="logo"
                onClick={home}
                aria-label={tx("Main menu")}
              >
                FPS<em>27</em>
              </button>
              <nav>
                {["Career Hub", "Training", "League", "Inbox"].map(
                  (item, i) => (
                    <button
                      key={item}
                      onClick={() => {
                        if (!i) return window.scrollTo(0, 0);
                        openPanel(item);
                      }}
                    >
                      <Icon i={i} />
                      {tx(String(item))}
                      {i === 3 && unread(s) > 0 && (
                        <b className="mailCount">{unread(s)}</b>
                      )}
                    </button>
                  ),
                )}
              </nav>
              <HubSearch
                career={!!career}
                name={s.playerName}
                clubs={clubs}
                open={openPanel}
                explore={explore}
              />
              <button
                className="gear"
                onClick={() => setPanel("Settings")}
                aria-label={tx("Settings")}
                title={tx("Settings")}
              >
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M10 2h4l.7 2.7 2 .9 2.5-1.2 2 3.5-2.1 2v4.2l2.1 2-2 3.5-2.5-1.2-2 .9L14 22h-4l-.7-2.7-2-.9-2.5 1.2-2-3.5 2.1-2V9.9l-2.1-2 2-3.5 2.5 1.2 2-.9Z" />
                </svg>{" "}
                {tx("Settings")}
              </button>
              <GameMenu
                screen={"Dashboard · " + date + " · " + (bio?.mode ?? "Demo")}
                open={openPanel}
                home={home}
              />
            </div>
          </header>
          <div className="timebar">
            <button className="date flex" onClick={() => setPanel("Fixtures")}>
              <Icon i={4} />
              {date}
            </button>
            <span className="calendarStatus" aria-live="polite">
              {ended
                ? tx("Season complete")
                : calendarOnly
                  ? tx("Season ends") + " · " + displayDay(fixture)
                  : matchday
                    ? tx("Matchday · 15:00")
                    : ui.lang !== "en" && ui.lang !== "tr"
                      ? tx("Next match") + " · " + displayDay(fixture)
                      : ui.lang === "tr"
                        ? "Maça " + (fixture - s.today) + " gün kaldı"
                        : "Kick-off in " +
                          (fixture - s.today) +
                          (fixture - s.today === 1 ? " day" : " days")}
            </span>
            <button
              className="saveShortcut"
              onClick={() => setPanel("Save centre")}
              aria-label={tx("Save centre")}
              title={tx("Save centre")}
            >
              <svg viewBox="0 0 24 24">
                <path d="M4 3H17L21 7V21H3V3Z M7 3V10H16V3 M7 21V14H17V21" />
              </svg>
              {busy ? tx("Saving…") : saved ? tx("Saved") : tx("Unsaved")}
            </button>
            <button className="speed" onClick={() => setPanel("Settings")}>
              {tx(String(speed))}
              {!ended && speed !== "Weekly" && until > fixture
                ? " · To " + displayDay(until)
                : ""}
            </button>
            <button
              className="primary advance"
              disabled={busy}
              onClick={matchday ? simulate : advance}
            >
              {matchday
                ? tx("Simulate match")
                : s.retired || talkDue
                  ? tx("Review")
                  : ended
                    ? mustSign(s)
                      ? tx("Contract")
                      : tx("Next season")
                    : tx("Next")}
            </button>
          </div>
          {notice && (
            <div className="saveNotice" role="status">
              {tx(notice)}
            </div>
          )}
          {!saved && (
            <p role="alert">
              Progress may be unsaved. Open Save centre to export a copy.
            </p>
          )}

          {remind() && !panel && (
            <aside className="guestReminder">
              <span>
                {tx(
                  "Your career is saved in this browser. Sign in to back it up.",
                )}
              </span>
              <button disabled={!saved || busy} onClick={exit}>
                {tx("Save my career")}
              </button>
              <button
                onClick={() => {
                  dismiss(s.id);
                  try {
                    localStorage.setItem(reminderKey, "1");
                  } catch {}
                }}
              >
                {tx("Maybe later")}
              </button>
            </aside>
          )}
          <main className="portal">
            <section id="hero" className="identity">
              <div className={s.profile ? "hubPortrait custom" : "hubPortrait"}>
                {s.profile && <Avatar number={number} look={s.profile.look} />}
              </div>
              <div className="bio">
                <em>
                  #{number} &nbsp; / &nbsp; {tx(String(role))}{" "}
                  {s.profile &&
                    " · " +
                      countryName(s.profile.nation) +
                      " · " +
                      (s.profile.age + s.year - 2026)}
                </em>
                <h1>
                  <button onClick={() => openPanel("Player details")}>
                    {s.playerName}
                  </button>
                </h1>
                <button
                  onClick={() =>
                    career
                      ? explore("", career.active.id)
                      : openPanel(clubs[0]!)
                  }
                >
                  <Crest /> {clubs[0]}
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
                    <small>{tx(String(label))}</small>
                    <b>
                      {
                        [
                          Math.min(
                            99,
                            (bio ? Math.round(bio.rating * 5) : 78) +
                              Math.floor(s.skill / 3),
                          ),
                          +s.energy.toFixed(1) + "%",
                          s.apps ?? s.games,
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
            {career && (
              <button
                className="signedBar"
                onClick={() => openPanel("Player details")}
              >
                <em>
                  {tx(bio!.mode)} · {tx(career.active.kind)}
                </em>
                <span>
                  {money(career.active.wage)}
                  {tx("/week")}
                  {career.future
                    ? " · " + clubFor(career.future.id)!.name + " at 18"
                    : ""}
                </span>
                <b>{tx("Profile ›")}</b>
              </button>
            )}
            {issue && health !== "Fit" && (
              <button className="medAlert" onClick={() => openPanel("Medical")}>
                {issue.name} ·{" "}
                {health === "Injured"
                  ? "Out until " + displayDay(dates(issue).back)
                  : "Limited until " + displayDay(dates(issue).full)}{" "}
                · Medical ›
              </button>
            )}
            {career && ended && ageOf(s) >= 30 && (
              <button
                className="signedBar"
                onClick={() => openPanel("Career review")}
              >
                {s.retired
                  ? "Retired · View career summary"
                  : "Season complete · Retirement talk"}
                <b>{tx("Career review")} ›</b>
              </button>
            )}
            <JumpBar s={s} open={openPanel} />
            {s.academy && s.academy.question >= 0 && !ended && (
              <button
                className="mediaInvite"
                onClick={() => openPanel("Training")}
              >
                {tx("Training")} · {tx("Respond ›")}
              </button>
            )}
            {s.circuit?.games.slice(0, 1).map(
              (g) =>
                s.today - g.day <= 6 && (
                  <button
                    key={g.day}
                    className="mediaInvite"
                    onClick={() => openPanel("Fixtures")}
                  >
                    {titles[g.cup]} · {g.gf}–{g.ga} {cupTeam(g.opponent)} ·{" "}
                    {g.minutes}′ <b>{tx("Report ›")}</b>
                  </button>
                ),
            )}
            {career && latestCap && s.today - latestCap.day <= 7 && (
              <button
                className="mediaInvite"
                onClick={() => openPanel("International")}
              >
                International · {latestCap.opponent} · {latestCap.role}
                <b>{tx("Report ›")}</b>
              </button>
            )}
            {career && prize && s.today - prize.day <= 7 && (
              <button
                className="mediaInvite"
                onClick={() => openPanel("Awards")}
              >
                {prize.title}
                <b>Awards ›</b>
              </button>
            )}
            {career && s.media?.pending && (
              <button
                className="mediaInvite"
                onClick={() => openPanel("Media")}
              >
                {tx("Media · New question")} <b>{tx("Respond ›")}</b>
              </button>
            )}
            {farewell(s) && !ended && (
              <button
                className="signedBar"
                onClick={() => openPanel("Career review")}
              >
                Farewell season · Home games sold out<b>Legacy ›</b>
              </button>
            )}
            <div className="tiles">
              <section className="fixture">
                <div className="spread">
                  <h2>
                    {ended
                      ? tx("Season complete")
                      : matchday
                        ? tx("Matchday")
                        : tx("Next match")}
                  </h2>
                  <button className="link" onClick={() => setPanel("Fixtures")}>
                    {tx("Fixtures")}
                  </button>
                </div>
                {calendarOnly ? (
                  <p>
                    {tx(
                      "No more club fixtures. Press Next to advance the calendar.",
                    )}
                  </p>
                ) : ended ? (
                  <>
                    <h2>{season}</h2>
                    <p>
                      {s.games} matches · {s.points[0]} points{" "}
                      {board && (
                        <>
                          <br />#{board.rank} · {board.status}
                          {board.cupWinner === board.club.id
                            ? " · Cup winners"
                            : ""}
                        </>
                      )}
                    </p>
                    <button
                      className="primary"
                      onClick={() => setPanel("League")}
                    >
                      {tx("Final standings")}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="teams">
                      <div>
                        <Crest />
                        <h3>{clubs[0]}</h3>
                      </div>
                      <span className="vs">VS</span>
                      <div>
                        <Crest i={opponent} />
                        <h3>{rival ?? clubs[opponent]}</h3>
                      </div>
                    </div>
                    <div>
                      <b>
                        {displayDay(fixture)} · 15:00{" "}
                        {selection && "· " + tx(status)}
                      </b>
                      <div className="venue">
                        <Icon i={7} />{" "}
                        {tie
                          ? competitionName(tie) +
                            (tie.away === career?.active.id
                              ? " · " + tx("Away")
                              : " · " + tx("Home"))
                          : career
                            ? clubs[0] + " · " + tx("Home")
                            : "Riverside Park, Dublin"}
                      </div>
                    </div>
                    <button
                      className="primary"
                      disabled={!matchday || busy}
                      onClick={simulate}
                    >
                      <Icon i={8} />
                      {tx("Simulate match")}
                    </button>
                    {selection?.sheet && (
                      <button
                        className="link teamLink"
                        onClick={() => openPanel("Manager")}
                      >
                        {tx("Manager · Selection details ›")}
                      </button>
                    )}
                    {matchday && moment && (
                      <button
                        className="link moment"
                        onClick={() => dispatch({ kind: "moment" })}
                      >
                        {tx("Play key moment")}
                      </button>
                    )}
                  </>
                )}
              </section>

              <section className="performance">
                <div className="spread">
                  <h2>{tx("Player form")}</h2>
                  <button
                    className="link"
                    onClick={() => openPanel("Career stats")}
                  >
                    {tx("Career stats ›")}
                  </button>
                </div>
                <div className="trend">
                  <strong>{average(form)}</strong>{" "}
                  {form.length
                    ? ui.lang !== "en" && ui.lang !== "tr"
                      ? tx("Avg rating") +
                        " · " +
                        form.length +
                        " " +
                        tx("Apps")
                      : ui.lang === "tr"
                        ? "Son " + form.length + " maç ortalaması"
                        : "Average · Last " +
                          form.length +
                          " appearance" +
                          (form.length > 1 ? "s" : "")
                    : tx("Awaiting debut")}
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
                          .map((n, i) => 18 + i * 71 + "," + (104 - n * 8))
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
                        .map((n, i) => 18 + i * 71 + "," + (104 - n * 8))
                        .join(" ")}
                      stroke="#54dcca"
                      strokeWidth="2.5"
                    />
                    {form.map((n, i) => (
                      <g key={i}>
                        <circle
                          cx={18 + i * 71}
                          cy={104 - n * 8}
                          r="4"
                          fill="#121e2a"
                          stroke="#54dcca"
                        />
                        <text
                          x={18 + i * 71}
                          y={93 - n * 8}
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
                    {tx(
                      "Play your first match to track your last five ratings here.",
                    )}
                  </p>
                )}
                <button
                  className="coach"
                  onClick={() => openPanel(career ? "Manager" : "Inbox")}
                >
                  <em>
                    {tx("Head coach")} {s.read ? "" : " · " + tx("New")}
                  </em>
                  <b>{ended ? tx("Season debrief") : message}</b>
                  <span>›</span>
                </button>
              </section>
              <section className="tableTile">
                <div className="spread">
                  <h2>{competition}</h2>
                  <button className="link" onClick={() => openPanel("League")}>
                    {tx("Table ›")}
                  </button>
                </div>
                <div className="rank">
                  <small>#</small>
                  <small>{tx("Club")}</small>
                  <small>{tx("Pl")}</small>
                  <small>{tx("Pts")}</small>
                </div>
                {ranked
                  .slice(firstRank, board ? firstRank + 7 : undefined)
                  .map(({ c, i, p, played }, j) => (
                    <button
                      onClick={() => openPanel(c)}
                      key={c}
                      className={"rank " + (!i ? "ours" : "")}
                    >
                      <span>{j + firstRank + 1}</span>
                      <span>
                        <Crest i={i} />
                        {c}
                      </span>
                      <span>{played}</span>
                      <b>{p}</b>
                    </button>
                  ))}
              </section>
              <section>
                <div className="spread">
                  <h2>{tx("Schedule")}</h2>
                  <button
                    className="link"
                    onClick={() => openPanel("Fixtures")}
                  >
                    {tx("All fixtures ›")}
                  </button>
                </div>
                {ended ? (
                  <p>{tx("All fixtures played.")}</p>
                ) : board ? (
                  board.upcoming.length ? (
                    board.upcoming.slice(0, 4).map((f) => {
                      const id = other(f, board.club.id);
                      return (
                        <button
                          key={f.day}
                          className="upcoming"
                          onClick={() => openPanel("Fixtures")}
                        >
                          <small>{displayDay(f.day)}</small>
                          <Crest i={Math.abs(id)} />
                          {clubFor(id)?.name ?? tx("To be decided")}
                          <small>
                            {f.cup ? tx("Cup") : tx("League")} ·{" "}
                            {tx(f.home === board.club.id ? "H" : "A")}
                          </small>
                        </button>
                      );
                    })
                  ) : (
                    <p>Fixtures complete. Advance to the end of the season.</p>
                  )
                ) : (
                  Array.from(
                    { length: Math.min(4, seasonLength - s.games) },
                    (_, i) => {
                      const index = opponentOf(s, i);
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
                  <h2>{tx("Recent results")}</h2>
                  <button className="link" onClick={() => openPanel("Results")}>
                    {tx("All results ›")}
                  </button>
                </div>
                {!s.reports.length && (
                  <p>
                    {tx(
                      "Your next match report will appear here with highlights, team stats and feedback from your manager.",
                    )}
                  </p>
                )}
                {s.reports.slice(0, 4).map((r) => (
                  <ResultRow
                    clubs={clubs}
                    key={r.day}
                    r={r}
                    open={() => review(r)}
                  />
                ))}
              </section>
              <RecentInbox s={s} coach={coach} show={showMail} />
              <section>
                <div className="spread">
                  <h2>{tx("Season targets")}</h2>
                  <button
                    className="link"
                    onClick={() => openPanel("Training")}
                  >
                    {tx("Training ›")}
                  </button>
                </div>
                {career && (
                  <button
                    className="coach"
                    onClick={() => openPanel("Training")}
                  >
                    <em>
                      {s.academy
                        ? tr(s.academy.intensity) +
                          " · " +
                          tr(s.academy.result || s.academy.sessions[0]!)
                        : tx(planName(s)) + " · " + tx(trainingOf(s).focus)}
                    </em>
                    <b>
                      {ended
                        ? tx("Review after Next season")
                        : health !== "Fit"
                          ? tx("Recovery only")
                          : s.trained
                            ? tx("Session complete")
                            : tx("Training available")}
                    </b>
                    <span>›</span>
                  </button>
                )}
                {targets.map(([title, n, t]) => (
                  <div className="objective" key={title}>
                    <div className="spread">
                      {tx(String(title))}
                      <em>
                        {n} / {tx(String(t))}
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
        <Modal
          context={date + " · " + (bio?.mode ?? "Demo")}
          onToggle={readGuide}
          key={panel + String(s.retired)}
          title={panel}
          close={close}
        >
          {panel === "Account & cloud saves" && guest && (
            <div className="guestCard">
              <strong>
                {s.playerName} · {tx("Guest")}
              </strong>
              <p>
                {saved
                  ? tx(
                      "Saved in this browser only. Clearing site data removes this career. Sign in, then choose Move my career to add it to your account.",
                    )
                  : tx("Save failed. Export your career before leaving.")}
              </p>
              <button disabled={busy || !saved} onClick={exit}>
                {tx("Continue with Google")}
              </button>
              <button onClick={download}>{tx("Export career ↓")}</button>
            </div>
          )}
          {panel === "Account & cloud saves" && !guest && (
            <AccountPanel owner={owner} exit={exit} s={s} restore={copy} />
          )}
          {panel === "All sections" && <Directory s={s} open={openPanel} />}
          {panel === "Inbox" && (
            <Inbox
              s={s}
              coach={coach}
              selected={selected}
              select={select}
              mark={mark}
              busy={busy}
              open={openPanel}
              review={review}
            />
          )}
          {panel === "Football world" && (
            <WorldBrowser
              s={s}
              world={world}
              top={s.top}
              initial={worldQuery}
              start={startClub}
              home={clubs[0]!}
              player={s.playerName + " · #" + number}
            />
          )}
          {(panel === "Load career" || panel === "Save centre") && (
            <>
              {notice && <p role="status">{tx(notice)}</p>}
              <button
                className="option"
                disabled={busy}
                onClick={() => openPanel("Account & cloud saves")}
              >
                {tx("Account & cloud saves")} ›
              </button>
              {panel === "Save centre" && (
                <>
                  <div className="saveInfo">
                    <h3>{s.playerName}</h3>
                    {displayDay(s.today, true)} · {s.apps ?? s.games}{" "}
                    {tx("Apps")}
                    <br />
                    {tx("Seed")} {s.seed} · {tx("Engine")} {s.engineVersion} ·
                    v2
                    <br />
                    {tx("Slot")} {s.id.slice(0, 6)} · {tx("Week")} {s.weeks + 1}
                    <small>
                      {busy
                        ? tx("Saving…")
                        : saved && current.stamp
                          ? tx("Autosaved on this device") +
                            " · " +
                            new Date(current.stamp).toLocaleString(localeTag())
                          : tx("Session only")}
                    </small>
                  </div>
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() => enter(s, "Save centre", true)}
                  >
                    {tx("Save checkpoint")}
                  </button>
                  <p>
                    {guest
                      ? tx(
                          "Restoring a checkpoint replaces your guest progress.",
                        )
                      : "Autosave follows every action. Loading a checkpoint or backup creates a separate career."}
                  </p>
                  {(
                    [
                      ["Checkpoint", current.manual],
                      ["Previous autosave", current.previous],
                    ] as const
                  ).map(
                    ([label, slot]) =>
                      slot && (
                        <button
                          className="option"
                          key={label}
                          disabled={busy}
                          onClick={() => copy(slot)}
                        >
                          {tx(String(label))}
                          <small>
                            {displayDay(slot.today, true)} ·{" "}
                            {slot.apps ?? slot.games} apps
                          </small>
                        </button>
                      ),
                  )}
                  <button className="option" onClick={download}>
                    {tx("Export career ↓")}
                  </button>
                  <button
                    className="option"
                    onClick={() => setPanel("Load career")}
                  >
                    {tx("Load career ›")}
                  </button>
                </>
              )}
              {panel === "Load career" &&
                !guest &&
                entries.every(
                  (e) =>
                    e.slot.id === "demo" && e.slot.revision === demo.revision,
                ) && (
                  <button
                    className="option"
                    disabled={busy}
                    onClick={async () => {
                      if (
                        !window.confirm(
                          tx(
                            "Copy previous local careers to this account? Only continue on your own device.",
                          ),
                        )
                      )
                        return;
                      setBusy(true);
                      try {
                        if (await importPreviousDevice(owner)) {
                          const loaded = await boot(owner);
                          setEntries(loaded.entries);
                          notify(tx("Previous careers copied."));
                        } else notify(tx("No previous careers found."));
                      } catch {
                        notify(
                          tx(
                            "Import unavailable. You can still import a saved file.",
                          ),
                        );
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    {tx("Import previous device careers")}
                  </button>
                )}
              {!guest && (
                <label className="saveImport">
                  {tx("Import career from file")}
                  <input
                    disabled={busy}
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) void restore(file);
                    }}
                  />
                </label>
              )}
            </>
          )}

          {panel === "Load career" &&
            entries.map(({ slot: x }) => (
              <button
                key={x.id}
                className="option saveitem"
                onClick={() => enter(x)}
              >
                <Crest />
                <div>
                  {label(x)}
                  <small>
                    {leagueOf(x)[0]} · {x.year} season · {x.apps ?? x.games}{" "}
                    apps · {x.goals} goals · Seed {x.seed} · {x.id.slice(0, 6)}
                  </small>
                </div>
              </button>
            ))}
          {board && (panel === "Fixtures" || panel === "League") && (
            <Competitions
              slot={s}
              calendar={panel === "Fixtures"}
              review={review}
              explore={(id) => explore("", id)}
            />
          )}
          {!board && panel === "Fixtures" && (
            <>
              <p>
                {season} · {competition}
              </p>
              {ended ? (
                <p>{tx("All fixtures played.")}</p>
              ) : (
                Array.from({ length: seasonLength - s.games }, (_, i) => (
                  <div className="line" key={i}>
                    <span>{clubs[opponentOf(s, i)]}</span>
                    <small>{displayDay(fixtureDay(s.year, s.games + i))}</small>
                  </div>
                ))
              )}
            </>
          )}
          {clubs.includes(panel) && (
            <>
              <p>
                {competition} · {s.points[clubs.indexOf(panel)]} points
              </p>
              <button className="option" onClick={() => setPanel("League")}>
                {tx("Table ›")}
              </button>
              <button className="option" onClick={() => setPanel("Fixtures")}>
                {tx("Fixtures")}
              </button>
            </>
          )}
          {panel === "Settings" && (
            <>
              <LanguageMenu settings />
              <label className="line">
                {tx("Match sounds")}
                <input
                  type="checkbox"
                  checked={ui.sound}
                  onChange={(e) => ui.audio(e.target.checked)}
                />
              </label>
              <label className="line">
                {tx("High contrast")}
                <input
                  type="checkbox"
                  checked={ui.contrast}
                  onChange={(e) => ui.high(e.target.checked)}
                />
              </label>
              {hub ? (
                <button
                  className="option"
                  onClick={() => setPanel("Save centre")}
                >
                  {tx("Save centre ›")}
                </button>
              ) : (
                <label className="seedInput">
                  {tx("Next career seed (optional)")}
                  <input
                    inputMode="numeric"
                    placeholder={tx("Random")}
                    value={seedText}
                    onChange={(e) => {
                      if (
                        /^\d{0,10}$/.test(e.target.value) &&
                        Number(e.target.value) <= 4294967295
                      )
                        chooseSeed(e.target.value);
                    }}
                  />
                  <small>
                    {tx("Use the same seed and choices to replay a career.")}
                  </small>
                </label>
              )}
              <label className="line">
                {tx("Game speed")}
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
                    <option key={v} value={v}>
                      {tx(v)}
                    </option>
                  ))}
                </select>
              </label>
              <p>
                {tx(
                  "Next advances the calendar and stops at every match. After full time, press Next to continue.",
                )}
              </p>
              {(["motion", "odds"] as const).map((k) => (
                <label key={k} className="line">
                  {k === "motion"
                    ? tx("Menu animations")
                    : tx("Show key moment odds")}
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
                {tx("Done")}
              </button>
            </>
          )}
          {panel === "Training" && career && (
            <TrainingPanel
              s={s}
              busy={busy || s.retired}
              send={(cmd) => dispatch(cmd, "Training")}
            />
          )}
          {panel === "Training" &&
            !career &&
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
                      dispatch({ kind: "train", recovery: i === 2 })
                    }
                  >
                    {tx(String(t))}
                    <em>
                      {i === 2 ? "Recover energy" : "−10 energy · +1 skill"}
                    </em>
                  </button>
                ))}
              </>
            ))}
          {!board && (panel === "League" || panel === "Fixtures") && (
            <p>
              {s.career
                ? "This preview season keeps its original results. The new league and cup begin next season."
                : "Start a new career to play the full league and domestic cup."}
            </p>
          )}
          {!board &&
            panel === "League" &&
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
          {career && (panel === "International" || panel === "Awards") && (
            <International
              s={s}
              busy={busy}
              send={(cmd) => dispatch(cmd, "International")}
              awards={panel === "Awards"}
            />
          )}
          {career && ["Career stats", "Fixtures"].includes(panel) && (
            <button
              className="option"
              onClick={() => openPanel("International")}
            >
              {tx("International · Awards and records")} ›
            </button>
          )}
          {panel === "Media" && career && (
            <MediaPanel
              s={s}
              busy={busy || s.retired}
              send={(cmd) => dispatch(cmd, "Media")}
            />
          )}
          {career && ["Player details"].includes(panel) && (
            <button className="option" onClick={() => openPanel("Media")}>
              Media ·{" "}
              {s.media?.pending
                ? tx("New question")
                : "Reputation and relationships"}{" "}
              ›
            </button>
          )}
          {panel === "Finances" && career && (
            <Finance
              s={s}
              busy={busy}
              send={(cmd) => dispatch(cmd, "Finances")}
            />
          )}
          {career && ["Player details", "Transfers"].includes(panel) && (
            <button className="option" onClick={() => openPanel("Finances")}>
              Finances · {money(s.balance / 100)} cash ›
            </button>
          )}
          {panel === "Personal life" && career && (
            <Life
              s={s}
              busy={busy || s.retired}
              send={(cmd) => dispatch(cmd, "Personal life")}
            />
          )}
          {panel === "Career review" && career && (
            <Legacy
              key={s.id + String(s.retired)}
              s={s}
              busy={busy}
              review={review}
              number={number}
              open={openPanel}
              send={(cmd) =>
                dispatch(
                  cmd,
                  cmd.kind === "retire" ||
                    (cmd.kind === "legacy" && cmd.action === "close")
                    ? "Career review"
                    : "",
                )
              }
            />
          )}
          {panel === "Career stats" && career && (
            <button
              className="option"
              onClick={() => openPanel("Career review")}
            >
              {tx("Career review")} ›
            </button>
          )}
          {(panel === "Training" || panel === "Player details") && career && (
            <button
              className="option"
              onClick={() => openPanel("Personal life")}
            >
              Personal life ·{" "}
              {s.life?.pending !== undefined
                ? "Question waiting"
                : "Weekly plan"}{" "}
              ›
            </button>
          )}
          {panel === "Medical" && career && (
            <Medical
              s={s}
              busy={busy || s.retired}
              choose={(plan) => dispatch({ kind: "rehab", plan }, "Medical")}
            />
          )}
          {(panel === "Player details" || panel === "Training") && career && (
            <button className="option" onClick={() => openPanel("Medical")}>
              Medical · {tx(String(health))} ›
            </button>
          )}
          {panel === "Transfers" && career && (
            <Transfers
              s={s}
              busy={busy || s.retired || farewell(s)}
              send={(cmd) => dispatch(cmd, "Transfers")}
            />
          )}
          {panel === "Player details" && career && (
            <button className="option" onClick={() => openPanel("Transfers")}>
              Transfers ·{" "}
              {mustSign(s) ? tx("Contract expiring") : "Contract & agent"} ›
            </button>
          )}
          {panel === "Manager" && career && (
            <Manager
              s={s}
              sheet={selection?.sheet}
              world={world}
              send={(yes) => dispatch({ kind: "respond", yes }, "Manager")}
              busy={busy || s.retired}
              review={review}
              train={() => openPanel("Training")}
            />
          )}
          {panel === "Player details" && (
            <>
              <h3>
                {s.playerName} · #{number} · {tx(String(role))}
              </h3>
              {s.profile && (
                <>
                  <div style={{ height: 220 }}>
                    <Avatar number={number} look={s.profile.look} />
                  </div>
                  <p>
                    {s.profile.nation} · Starting age {s.profile.age}
                  </p>
                  <p className="lime">{s.profile.traits.join(" · ")}</p>
                </>
              )}
              {career && bio && (
                <>
                  <h3>
                    {bio.mode} · {clubs[0]}
                  </h3>
                  {bio.history.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  <p>
                    {bio.foot === "Both" ? "Two-footed" : bio.foot + " foot"} ·{" "}
                    {bio.height} cm · {bio.weight} kg
                    <br />
                    {bio.childhood} · {bio.character} · {bio.build}
                  </p>
                  <p>
                    {career.active.kind} · {money(career.active.wage)}
                    {tx("/week")}
                    <br />
                    Current agreement · {career.signed}–
                    {career.signed + career.active.years}
                    <br />
                    {tx("Balance")} {money(s.balance / 100)}
                  </p>
                  {career.future && (
                    <p>
                      Moving to {clubFor(career.future.id)!.name} at 18 ·{" "}
                      {money(career.future.wage)}
                      {tx("/week")}
                    </p>
                  )}
                  {career.trialRating && (
                    <p>Trial rating · {career.trialRating.toFixed(1)}</p>
                  )}
                  <h3>Current skills · /20</h3>
                  <div className="worldSkills">
                    {Object.entries(bio.attributes).map(([k, v]) => (
                      <div key={k} className="spread">
                        {tx(String(k))}
                        <b>{v.toFixed(2)}</b>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <p>Goal contributions · {s.goals + s.assists}</p>
              {career ? (
                <button className="option" onClick={() => setPanel("Training")}>
                  Training & development ›
                </button>
              ) : (
                <p>Next overall rating · {s.skill % 3} / 3 drills</p>
              )}
            </>
          )}
          {panel === "Matchday" && (
            <>
              {moment ? (
                <>
                  <div className="score">
                    {moment.minute}′ · {moment.score}
                  </div>
                  <p>{moment.text}</p>
                  {moment.options.map((t, i) => (
                    <button
                      key={t}
                      className="option"
                      disabled={busy}
                      onClick={() => play(!!i)}
                    >
                      {tx(String(t))}
                      {prefs.odds && (
                        <em>
                          {Math.round(moment.odds[i]! * 100)}%{" "}
                          {assigned === "GK"
                            ? "stop"
                            : ["CB", "LB", "RB", "DM"].includes(assigned)
                              ? "win duel"
                              : "goal"}
                        </em>
                      )}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <p>
                    {selection?.sheet?.reason ??
                      "The manager has kept you on the bench."}
                  </p>
                  <button className="primary" onClick={() => play(false)}>
                    {tx("View result")}
                  </button>
                </>
              )}
            </>
          )}

          {panel === "Career stats" && (
            <>
              <Analytics s={s} review={review} />
              <Stats
                competition={competition}
                clubs={clubs}
                seasons={[summary(s), ...s.history]}
                reports={s.reports}
              />
              <button className="option" onClick={() => openPanel("Results")}>
                {tx("Match history ›")}
              </button>
            </>
          )}
          {panel === "Results" && (
            <>
              <button
                className="option"
                onClick={() => openPanel("Career stats")}
              >
                {tx("Career stats ›")}
              </button>
              <ResultHistory
                reports={s.reports}
                clubs={clubs}
                review={review}
              />
            </>
          )}
          {(panel === "Match centre" || panel === "Match report") && result && (
            <Review
              clubs={clubs}
              report={result}
              reading={reading}
              live={panel === "Match centre"}
              close={close}
            />
          )}
        </Modal>
      )}
    </>
  );
}
