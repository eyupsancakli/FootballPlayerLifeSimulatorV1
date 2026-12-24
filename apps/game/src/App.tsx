import { playEvent, usePlaySession } from "./playEvents.ts";
import { PlayConsent } from "./PlayConsent.tsx";
import {
  ScreenBoundary,
  useNavigation,
  labelOf,
  Flag,
  Tabs,
  usePage,
} from "./Navigation.tsx";
import { actions } from "./Hub.tsx";
import { participation, roleSkills } from "@fpls/simulator";

import { tr } from "./engineText.ts";
import { upgrade, cupTeam, titles } from "@fpls/simulator";
import { GameMenu } from "./Site.tsx";
import { LanguageMenu } from "./LanguageMenu.tsx";
import { localeTag, countryName } from "./language.ts";
import { SessionGate, Brand } from "./SignIn.tsx";
import { markMail, unread } from "./mail.ts";
import { GUEST } from "./vault.ts";
import { browserDevice, type Device } from "./device.ts";
import {
  transition,
  restoreSave,
  maxBackupBytes,
  NewerSave,
} from "./careerRuntime.ts";
import { ImportCareer, SaveStatus, useOffline } from "./SaveControls.tsx";
import { AccountPanel, backupGuest, request } from "./Account.tsx";
import { objectives } from "./targets.ts";
import { Directory, Analytics, Inbox } from "./Hub.tsx";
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
  deadline,
  previewMatch,
  opponentOf,
  type Report,
  type Slot,
  type Command,
} from "@fpls/simulator";
import { Conflict, type Entry } from "./vault.ts";
import {
  Crest,
  average,
  Review,
  Stats,
  ResultRow,
  ResultHistory,
} from "./Reports.tsx";
import "./portal.css";
import "./ui3.css";
import "./mobile.css";
import { useMobileViewport } from "./mobile.ts";
function Icon({ i }: { i: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={paths[i]} />
    </svg>
  );
}
function Modal({
  context,
  embedded,
  from,
  onToggle,
  title,
  close,
  children,
}: {
  context: string;
  embedded: boolean;
  from: string;
  onToggle: (v: boolean) => void;
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const inline = embedded;

  useEffect(() => {
    if (inline) return;
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  if (inline)
    return (
      <main className="vPage">
        <button id="close" className="vLink" onClick={close}>
          ‹ {labelOf(from)}
        </button>
        <div className="vSplit">
          <h2 tabIndex={-1}>{labelOf(title)}</h2>
          {["Matchday", "Match centre", "Match report"].includes(title) && (
            <GameMenu screen={title + " · " + context} onToggle={onToggle} />
          )}
        </div>
        {children}
      </main>
    );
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
export function Game({
  owner,
  exit,
  device = browserDevice,
}: {
  owner: string;
  exit: () => void;
  device?: Device;
}) {
  useMobileViewport();
  const offline = useOffline();
  const { boot, moveGuest, importPreviousDevice } = device;
  const [selected, select] = useState<number | null>(null);

  const ui = usePreferences();
  const [reading, readGuide] = useState(false);
  const guest = owner === GUEST;
  usePlaySession(guest);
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
      const listing = await (await request("list", owner)).json();
      if (listing.owner !== owner || !Array.isArray(listing.slots))
        throw Error();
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
        const cloud = await backupGuest(entry.slot, owner, listing);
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
  const { panel, setPanel, back, from, serial } = useNavigation(
    hub,
    entries[0]?.slot.id || "",
    () => dispatch({ kind: "cancel" }),
  );
  const [week, recap] = useState<string[]>();
  const [impact, setImpact] = useState<string[]>([]);
  useEffect(() => {
    if (!panel || !hub) return;
    const key = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        !document.querySelector("dialog[open]")
      )
        close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const [saved, setSaved] = useState(true);
  const [result, setResult] = useState<Report>();
  function review(r: Report) {
    setImpact([]);
    setResult(r);
    setPanel("Match report");
  }
  const [prefs, setPrefs] = useState(() => {
    try {
      return {
        motion: localStorage.getItem("xi.motion") !== "false",
        odds: localStorage.getItem("xi.odds") === "true",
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
    ? Math.min(Math.max(0, board.rank - 3), Math.max(0, ranked.length - 5))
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
    back();
  }
  async function enter(
    next: Slot,
    destination = "",
    manual = false,
    retainPrevious = false,
    created = false,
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
      entry = await device.commit(owner, entry, current.token);
      if (created) playEvent(guest, "create", next);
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
    if (!hub || s.id !== next.id) {
      recap(undefined);
      select(null);
      setImpact([]);
      setResult(undefined);
    }
    if (destination !== panel) window.scrollTo(0, 0);
  }
  function dispatch(cmd: Command, destination = "") {
    if (lock.current) return;
    const next = transition(s, cmd, s.revision);
    if (next === s) {
      if (destination) setPanel(destination);
      return;
    }
    if (next.reports !== s.reports) {
      setImpact(
        ["Trust", "Morale", "Fame", "Energy"].flatMap((key, i) => {
          const metric = (a: Slot) =>
            [
              a.career?.bio.trust,
              a.career?.bio.morale,
              a.career?.bio.fame,
              a.energy,
            ][i];
          const x = metric(s),
            y = metric(next);
          if (x === undefined || y === undefined) return [];
          const diff = Math.round((y - x) * 10) / 10;
          return [(diff > 0 ? "+" : "") + diff + " " + tx(key)];
        }),
      );
      setResult(next.reports[0]);
      if (next.reports.length > s.reports.length)
        playEvent(guest, cmd.kind === "simulate" ? "sim" : "match");
      cue(cmd.kind === "simulate" ? "start" : "finish");
    } else if (
      cmd.kind === "advance" &&
      (next.sheet ||
        next.life?.pending !== s.life?.pending ||
        next.international !== s.international)
    )
      cue("notice");
    if (
      cmd.kind === "advance" &&
      next.today > s.today &&
      s.year === next.year
    ) {
      recap([
        displayDay(s.today) + " – " + displayDay(next.today),
        tx("Energy") +
          " " +
          Math.round(s.energy) +
          "% → " +
          Math.round(next.energy) +
          "%",
        tx("Balance") +
          " " +
          money(s.balance / 100) +
          " → " +
          money(next.balance / 100),
        ...(next.academy?.result ? [tr(next.academy.result)] : []),
      ]);
    } else if (!destination || next.reports !== s.reports) recap(undefined);
    void enter(next, destination);
  }
  function copy(slot: Slot) {
    if (guest && !emptyGuest) {
      if (window.confirm(tx("Replace your guest progress with this save?")))
        void enter({ ...slot, id: s.id }, "Save centre");
      return;
    }
    void enter({ ...slot, id: device.newId() }, "Save centre");
  }
  function download() {
    void device.exportFile(s).catch(() => notify("Export failed. Try again."));
  }
  async function restore(file: File) {
    if (lock.current) return;
    if (file.size > maxBackupBytes) {
      notify("Backup exceeds 8 MB.");
      return;
    }
    lock.current = true;
    setBusy(true);
    let restored: Slot;
    try {
      restored = restoreSave(await file.text());
    } catch (error) {
      if (error instanceof NewerSave) {
        notify("Update FPS27 to open this backup.");
        return;
      }
      notify("Invalid or incompatible save. Your careers are unchanged.");
      return;
    } finally {
      lock.current = false;
      setBusy(false);
    }
    copy(restored);
  }
  function home() {
    if (lock.current) return;
    setHub(false);
    setPanel("");
    window.scrollTo(0, 0);
  }
  const opponent = opponentOf(s);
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
    select(null);
    setPanel("Inbox");
    if (id !== null) {
      const h = window.history;
      h.replaceState({ ...h.state, view: { ...h.state?.view, mail: id } }, "");
    }
    if (id !== null && !(id === -1 ? s.read : s.media?.feed[id]?.read))
      mark(id, true);
  }
  function openPanel(item: string) {
    if (s.pending) {
      setPanel("Matchday");
      return;
    }
    if (lock.current) return;
    if (item === "Football world") return explore();
    if (clubs.includes(item) && s.databaseVersion === "world-1") {
      const team =
        catalogue.find((c) => c.name === item) ??
        academies.find((c) => c.name === item);
      if (team) return explore("", team.id);
    }
    if (item === "Inbox") {
      if (panel === "Inbox" && window.history.state?.from === "Inbox")
        return back();
      return showMail(null);
    }
    if (item === "Manager") dispatch({ kind: "inbox" }, item);
    else setPanel(item);
  }
  const tasks = actions(s);
  const count =
    unread(s) +
    tasks.filter(
      (a) =>
        !["Medical", "Finances"].includes(a.panel) &&
        !(a.panel === "Manager" && !s.read),
    ).length;
  const section = ["Training", "Manager"].includes(panel)
    ? "Training"
    : [
          "League",
          "Football world",
          "International",
          "Awards",
          "Fixtures",
          "Results",
        ].includes(panel)
      ? "League"
      : ["Personal life", "Media", "Finances", "Transfers"].includes(panel)
        ? "Personal life"
        : panel === "Inbox"
          ? "Inbox"
          : "";
  const recent = s.reports
    .filter((r) => r.day >= fixtureDay(s.year, 0))
    .slice(0, 3);
  const nationalities = Array.from(
    new Set(
      [s.circuit?.country || s.profile?.nation, s.circuit?.second].filter(
        (x): x is string => !!x,
      ),
    ),
  );
  const identity = (
    <section id="hero3" className="vIdentity">
      {s.profile && (
        <div className="vFace">
          <Avatar number={number} look={s.profile.look} />
        </div>
      )}
      <div>
        <h1>{s.playerName}</h1>
        <div>
          {nationalities.map((n) => (
            <span key={n}>
              <Flag name={n} />
              {countryName(n)}{" "}
            </span>
          ))}{" "}
          · {role} {s.profile && " · " + ageOf(s)}
        </div>
        <div>
          {clubs[0]} {career && " · " + money(career.active.wage) + tx("/week")}
        </div>
        {panel !== "Player details" && (
          <button className="vLink" onClick={() => openPanel("Player details")}>
            {tx("Open your profile")} ›
          </button>
        )}
      </div>
      <div className="metrics">
        {["Overall", "Energy", "Apps", "Goals", "Assists", "Avg rating"].map(
          (label, i) => (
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
                    +s.energy.toFixed(0) + "%",
                    s.apps ?? s.games,
                    s.goals,
                    s.assists,
                    average(s.ratings),
                  ][i]
                }
              </b>
            </div>
          ),
        )}
      </div>
    </section>
  );
  if (!entries.length) return <p role="status">{tx("Loading careers…")}</p>;
  if (panel === "New career")
    return (
      <Creator
        seedText={seedText}
        cancel={() => {
          playEvent(guest, "cancel");
          home();
        }}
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
            void enter(upgrade(slot), "", false, false, true);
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
            <button
              onClick={() => {
                playEvent(guest, "setup");
                setPanel("New career");
              }}
            >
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
            <button onClick={() => setPanel("Load career")}>
              <Icon i={10} />
              {tx("Load career")}
            </button>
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
            <span>{saved ? "V 16.9   /   TEST" : "SESSION ONLY"}</span>
          </footer>
        </div>
      ) : (
        <>
          <div className="vShell">
            <div className="vBar">
              <div>
                <button
                  className="vBrand"
                  aria-label={tx("Main menu")}
                  onClick={home}
                >
                  FPS <i>27</i>
                </button>
                <nav aria-label={tx("Career")}>
                  {["", "Training", "League", "Personal life", "Inbox"].map(
                    (name) => (
                      <button
                        key={name}
                        aria-current={section === name ? "page" : undefined}
                        onClick={() =>
                          s.pending
                            ? close()
                            : name
                              ? openPanel(name)
                              : setPanel("")
                        }
                        disabled={!!s.pending && !!name}
                      >
                        {labelOf(name)}
                        {name === "Inbox" && count > 0 && <b>{count}</b>}
                      </button>
                    ),
                  )}
                </nav>
                <small>
                  {date} ·{" "}
                  <SaveStatus busy={busy} saved={saved} offline={offline} />
                </small>
                <button
                  disabled={!!s.pending}
                  className="vLink"
                  onClick={() =>
                    openPanel(guest ? "Account & cloud saves" : "Save centre")
                  }
                >
                  {tx("Back up")}
                </button>
                <button
                  aria-label={tx("Settings")}
                  className="vSettings"
                  disabled={!!s.pending}
                  onClick={() => openPanel("Settings")}
                >
                  ⚙
                </button>
              </div>
            </div>
            {notice && (
              <div className="saveNotice" role="status">
                {tx(notice)}
              </div>
            )}
            {offline && (
              <div role="status" className="saveNotice">
                {tx("Offline · Cloud backup unavailable")}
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

            {!panel && (
              <main className="vHome">
                {identity}
                <div className="vGrid">
                  <section className="vFixture">
                    <div className="vSplit">
                      <h3>
                        {ended
                          ? tx("Season complete")
                          : matchday
                            ? tx("Match day")
                            : calendarOnly
                              ? tx("Season ends")
                              : ui.lang === "en"
                                ? "Kick-off in " +
                                  (fixture - s.today) +
                                  (fixture - s.today === 1 ? " day" : " days")
                                : tx("Next match")}
                      </h3>
                      <button
                        className="vLink"
                        onClick={() => openPanel("Fixtures")}
                      >
                        {ended
                          ? season
                          : displayDay(fixture) +
                            (calendarOnly ? "" : " · 15:00")}
                      </button>
                    </div>
                    {!ended && !calendarOnly ? (
                      <div className="vTeams">
                        <Crest />
                        <strong>{clubs[0]}</strong>
                        <span>–</span>
                        <strong>{rival ?? clubs[opponent]}</strong>
                        <Crest i={opponent || 1} />
                      </div>
                    ) : (
                      <h2>
                        {clubs[0]} · {s.games} {tx("Matches")}
                      </h2>
                    )}
                    <div
                      className={
                        "vReason" +
                        (health !== "Fit" || (selection && !selection.starting)
                          ? " warn"
                          : "")
                      }
                    >
                      <b>
                        {tie ? (
                          <>
                            <Flag name={board?.club.country} />
                            {competitionName(tie)} ·{" "}
                            {tx(
                              tie.away === career?.active.id ? "Away" : "Home",
                            )}
                          </>
                        ) : (
                          competition
                        )}
                      </b>
                      <div>
                        {ended
                          ? tx(
                              s.retired
                                ? "Playing career ended."
                                : "Season complete",
                            )
                          : calendarOnly
                            ? tx("Season ends")
                            : message}{" "}
                        {selection?.sheet?.reason}
                      </div>
                      {issue && health !== "Fit" && (
                        <button
                          className="vLink"
                          onClick={() => openPanel("Medical")}
                        >
                          {tx("Health")} ·{" "}
                          {displayDay(
                            health === "Injured"
                              ? dates(issue).back
                              : dates(issue).full,
                          )}{" "}
                          ›
                        </button>
                      )}
                    </div>
                    <div className="vButtons">
                      <button
                        className="primary advance"
                        disabled={busy}
                        onClick={
                          matchday
                            ? moment
                              ? () => dispatch({ kind: "moment" })
                              : simulate
                            : advance
                        }
                      >
                        {tx(
                          matchday
                            ? moment
                              ? "Play match"
                              : "Simulate match"
                            : s.retired || talkDue
                              ? "Review"
                              : ended
                                ? mustSign(s)
                                  ? "Contract"
                                  : "Next season"
                                : until === fixture && !calendarOnly
                                  ? "Go to match day"
                                  : speed === "Weekly"
                                    ? "Next week"
                                    : speed === "Day"
                                      ? "Next day"
                                      : "Next",
                        )}
                      </button>
                      {matchday && moment && (
                        <button disabled={busy} onClick={simulate}>
                          {tx("Skip match")}
                        </button>
                      )}
                    </div>
                    {!matchday && !ended && (
                      <button
                        className="vLink"
                        onClick={() => openPanel("Settings")}
                      >
                        {tx(speed)} · {tx("Change speed")} ›
                      </button>
                    )}
                  </section>
                  <section className="vTasks">
                    <h3>
                      {tx(ended ? "Season complete" : "Before the match")}
                    </h3>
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
                            {titles[g.cup]} · {g.gf}–{g.ga}{" "}
                            {cupTeam(g.opponent)} · {g.minutes}′{" "}
                            <b>{tx("Report ›")}</b>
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
                    {tasks.map((x) => (
                      <button key={x.title} onClick={() => openPanel(x.panel)}>
                        {tx(x.title)} ›
                      </button>
                    ))}
                    {!s.retired && (
                      <button onClick={() => openPanel("Training")}>
                        {tx("Training this week")} ›
                        <small>
                          {s.academy
                            ? tr(s.academy.intensity) +
                              " · " +
                              tr(s.academy.sessions[0]!)
                            : career
                              ? tx(planName(s)) +
                                " · " +
                                tx(trainingOf(s).focus)
                              : tx("Training")}
                        </small>
                      </button>
                    )}
                    <button onClick={() => showMail(-1)}>
                      {tx("Head coach")} ›<small>{message}</small>
                    </button>
                    {career && (
                      <button onClick={() => openPanel("Career stats")}>
                        {tx("Career stats")} ›
                      </button>
                    )}
                  </section>
                  <section>
                    <div className="vSplit">
                      <h3>
                        <Flag name={board?.club.country} />
                        {competition}
                      </h3>
                      <button
                        className="vLink"
                        onClick={() => openPanel("League")}
                      >
                        {tx("Full table")} ›
                      </button>
                    </div>
                    <div className="vTable">
                      <span>#</span>
                      <span>{tx("Club")}</span>
                      <span>P</span>
                      <span>{tx("Pts")}</span>
                    </div>
                    {ranked.slice(firstRank, firstRank + 5).map((r, i) => (
                      <button
                        className={"vTable" + (r.c === clubs[0] ? " vOwn" : "")}
                        key={r.c}
                        onClick={() => openPanel(r.c)}
                      >
                        <span>{i + firstRank + 1}</span>
                        <span>
                          <Crest i={r.i} />
                          {r.c}
                        </span>
                        <span>{r.played}</span>
                        <b>{r.p}</b>
                      </button>
                    ))}
                  </section>
                  <section>
                    <div className="vSplit">
                      <h3>{tx("Your matches")}</h3>
                      <button
                        className="vLink"
                        onClick={() =>
                          openPanel(recent.length ? "Results" : "Fixtures")
                        }
                      >
                        {tx(recent.length ? "Results" : "Fixtures")} ›
                      </button>
                    </div>
                    {recent.map((r) => (
                      <ResultRow
                        key={r.day}
                        r={r}
                        clubs={clubs}
                        open={() => review(r)}
                      />
                    ))}
                    {board?.upcoming.slice(0, 5 - recent.length).map((f) => (
                      <button
                        className="vMatch"
                        key={f.day}
                        onClick={() => openPanel("Fixtures")}
                      >
                        <small>{displayDay(f.day)}</small>
                        <span>
                          <Crest i={Math.abs(other(f, board.club.id))} />
                          {clubFor(other(f, board.club.id))?.name ??
                            tx("To be decided")}
                          <small>
                            {tx(f.home === board.club.id ? "Home" : "Away")}
                          </small>
                        </span>
                      </button>
                    ))}
                    <button
                      className="vLink"
                      onClick={() => openPanel("Fixtures")}
                    >
                      {tx("All fixtures ›")}
                    </button>
                  </section>
                  <section>
                    <h3>{tx("Season targets")}</h3>
                    {targets.map(([title, n, t]) => (
                      <div key={title} className="vTarget">
                        <div className="vSplit">
                          {title}
                          <b>{n >= t ? tx("Done") : n + " / " + t}</b>
                        </div>
                        <progress
                          aria-label={title}
                          value={Math.min(n, t)}
                          max={t}
                        />
                      </div>
                    ))}
                    {career && (
                      <button
                        className="vLink"
                        onClick={() => openPanel("Career review")}
                      >
                        {tx("Career review")} ›
                      </button>
                    )}
                  </section>
                </div>
                {week && (
                  <section className="vWeek">
                    <h3>{tx("Career update")}</h3>
                    {week.map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </section>
                )}
              </main>
            )}
          </div>
        </>
      )}
      {panel && (
        <ScreenBoundary key={panel + serial} leave={close}>
          <Modal
            context={date + " · " + (bio?.mode ?? "Demo")}
            onToggle={readGuide}
            embedded={hub}
            from={from}
            key={panel + String(s.retired) + serial}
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
                <button disabled={offline || busy || !saved} onClick={exit}>
                  {tx("Continue with Google")}
                </button>
                <button onClick={download}>{tx("Export career ↓")}</button>
                <ImportCareer busy={busy} restore={restore} />
                {notice && <p role="status">{tx(notice)}</p>}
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
                send={(cmd) => dispatch(cmd, "Inbox")}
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
                  disabled={busy || emptyGuest}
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
                      {tx("Slot")} {s.id.slice(0, 6)} · {tx("Week")}{" "}
                      {s.weeks + 1}
                      <small>
                        {busy
                          ? tx("Saving…")
                          : saved && current.stamp
                            ? tx("Autosaved on this device") +
                              " · " +
                              new Date(current.stamp).toLocaleString(
                                localeTag(),
                              )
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
                <ImportCareer busy={busy} restore={restore} />
              </>
            )}
            {panel === "Load career" &&
              !emptyGuest &&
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
                      apps · {x.goals} goals · Seed {x.seed} ·{" "}
                      {x.id.slice(0, 6)}
                    </small>
                  </div>
                </button>
              ))}
            {board && (panel === "Fixtures" || panel === "League") && (
              <LeaguePage
                s={s}
                calendar={panel === "Fixtures"}
                busy={busy}
                open={openPanel}
                review={review}
                explore={(id) => explore("", id)}
                send={(cmd) => dispatch(cmd, panel)}
              />
            )}{" "}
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
                      <small>
                        {displayDay(fixtureDay(s.year, s.games + i))}
                      </small>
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
                <PlayConsent />
                {hub && (
                  <div className="vTabs">
                    <button onClick={() => openPanel("Account & cloud saves")}>
                      {tx("Account & cloud saves")}
                    </button>
                    <button onClick={() => openPanel("Load career")}>
                      {tx("Load career")}
                    </button>
                    <button onClick={home}>{tx("Main menu")}</button>
                    <GameMenu open={openPanel} home={home} />
                  </div>
                )}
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
                open={openPanel}
                coach={(train) => (
                  <Manager
                    s={s}
                    sheet={selection?.sheet}
                    world={world}
                    send={(yes) =>
                      dispatch({ kind: "respond", yes }, "Training")
                    }
                    busy={busy || s.retired}
                    review={review}
                    train={train}
                  />
                )}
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
            {career && panel === "Personal life" && (
              <button className="option" onClick={() => openPanel("Media")}>
                {tx("Media")} ·{" "}
                {s.media?.pending
                  ? tx("New question")
                  : tx("Reputation and relationships")}{" "}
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
            {career && ["Personal life", "Transfers"].includes(panel) && (
              <button className="option" onClick={() => openPanel("Finances")}>
                {tx("Finances")} · {money(s.balance / 100)} ›
              </button>
            )}
            {panel === "Personal life" && career && (
              <>
                <button
                  className="vLink"
                  onClick={() => openPanel("Transfers")}
                >
                  {tx("Transfers")} ›
                </button>
                <Life
                  s={s}
                  busy={busy || s.retired}
                  send={(cmd) => dispatch(cmd, "Personal life")}
                />
              </>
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
            {panel === "Transfers" && career && (
              <Transfers
                s={s}
                busy={busy || s.retired || farewell(s)}
                send={(cmd) => dispatch(cmd, "Transfers")}
              />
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
            {(panel === "Player details" || panel === "Medical") && (
              <>
                {identity}
                <Profile
                  s={s}
                  medical={panel === "Medical"}
                  open={openPanel}
                  busy={busy}
                  dispatch={dispatch}
                />
                <details>
                  <summary>{tx("Player details")}</summary>
                  <h3>
                    {s.playerName} · #{number} · {tx(String(role))}
                  </h3>
                  {career && bio && (
                    <>
                      <h3>
                        {bio.mode} · {clubs[0]}
                      </h3>
                      {bio.history.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                      <p>
                        {bio.foot === "Both"
                          ? "Two-footed"
                          : bio.foot + " foot"}{" "}
                        · {bio.height} cm · {bio.weight} kg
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
                    </>
                  )}
                  <p>Goal contributions · {s.goals + s.assists}</p>
                  {career ? (
                    <button
                      className="option"
                      onClick={() => setPanel("Training")}
                    >
                      Training & development ›
                    </button>
                  ) : (
                    <p>Next overall rating · {s.skill % 3} / 3 drills</p>
                  )}
                </details>
              </>
            )}
            {panel === "Matchday" && (
              <>
                {moment ? (
                  <>
                    <div className="vSplit">
                      <strong>{clubs[0]}</strong>
                      <strong>{rival ?? clubs[opponent]}</strong>
                    </div>
                    <progress
                      aria-label={tx("Minutes")}
                      value={moment.minute}
                      max={90}
                    />
                    <div className="score">
                      {moment.minute}′ · {moment.score}
                    </div>
                    <div className="vPitch" aria-hidden="true">
                      <i />
                      <b />
                      <span />
                    </div>
                    <h3 className="vPrompt">{moment.text}</h3>
                    {moment.options.map((t, i) => (
                      <button
                        key={t}
                        className="option"
                        disabled={busy}
                        onClick={() => play(!!i)}
                      >
                        {tx(String(t))}
                        <small>
                          {tx(
                            (assigned === "GK"
                              ? ["goalkeeping", "positioning"]
                              : ["CB", "LB", "RB", "DM"].includes(assigned)
                                ? ["tackling", "positioning"]
                                : ["finishing", "passing"])[i]!,
                          )}
                        </small>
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
            {(panel === "Match centre" || panel === "Match report") &&
              result && (
                <Review
                  clubs={clubs}
                  report={result}
                  impact={impact}
                  next={
                    impact.length && result === s.reports[0] && !matchday ? (
                      <button
                        className="primary"
                        disabled={busy}
                        onClick={advance}
                      >
                        {tx(
                          talkDue || s.retired
                            ? "Review"
                            : ended
                              ? mustSign(s)
                                ? "Contract"
                                : "Next season"
                              : speed === "Weekly"
                                ? "Next week"
                                : until === fixture
                                  ? "Go to match day"
                                  : speed === "Day"
                                    ? "Next day"
                                    : "Next",
                        )}
                      </button>
                    ) : null
                  }
                  reading={reading}
                  live={panel === "Match centre"}
                  close={close}
                />
              )}
          </Modal>
        </ScreenBoundary>
      )}
    </>
  );
}

type Open = (p: string) => void;
function LeaguePage({
  s,
  calendar,
  busy,
  open,
  review,
  explore,
  send,
}: {
  s: Slot;
  calendar: boolean;
  busy: boolean;
  open: Open;
  review: (r: Report) => void;
  explore: (n: number) => void;
  send: (c: Command) => void;
}) {
  const [tab, set] = usePage("league", calendar ? 1 : 0);
  return (
    <>
      <div className="vSplit">
        <Tabs
          names={["Table", "Your matches", "Continental", "National teams"]}
          value={tab}
          choose={set}
        />
        <button className="vLink" onClick={() => open("Football world")}>
          {tx("Football world")} ›
        </button>
      </div>
      {tab === 3 && s.career ? (
        <International s={s} busy={busy} send={send} awards={false} />
      ) : (
        <Competitions
          key={tab}
          continental={tab === 2}
          slot={s}
          calendar={tab === 1}
          review={review}
          explore={explore}
        />
      )}
    </>
  );
}
function Profile({
  s,
  medical,
  open,
  busy,
  dispatch,
}: {
  s: Slot;
  medical: boolean;
  open: Open;
  busy: boolean;
  dispatch: (c: Command, p: string) => void;
}) {
  const [tab, set] = usePage("profile", medical ? 2 : 0);
  const c = s.career;
  if (!c) return null;
  const b = c.bio,
    key = roleSkills(b.position),
    data = Object.entries(b.attributes)
      .filter(([k]) => b.position === "GK" || !/^goalkeeping$/i.test(k))
      .sort((a, b) => b[1] - a[1]);
  const { starts, minutes } = participation(s),
    baseline = trainingOf(s).baseline;
  return (
    <>
      <Tabs
        names={["Overview", "Skills", "Health", "Contract"]}
        value={tab}
        choose={set}
      />
      {tab < 2 && (
        <div className="vGrid">
          {tab === 0 && (
            <>
              <section>
                <h3>{tx("Overview")}</h3>
                <p>
                  {tx("Strongest")} ·{" "}
                  {data
                    .slice(0, 2)
                    .map(([k]) => tx(k))
                    .join(", ")}
                </p>
                <p>
                  {tx("Weakest")} ·{" "}
                  {data
                    .slice(-2)
                    .map(([k]) => tx(k))
                    .join(", ")}
                </p>
                {tx(b.character)} · {tx(b.build)}
                <p>{s.profile?.traits.map(tx).join(", ")}</p>
              </section>
              <section>
                <h3>{tx("This season")}</h3>
                <p>
                  {tx("Starts")} · {starts}
                </p>
                <p>
                  {tx("Minutes")} · {minutes}
                </p>
                <button className="vLink" onClick={() => open("Career stats")}>
                  {tx("Career stats")} ›
                </button>
              </section>
            </>
          )}
          <section className={tab ? "vAll" : ""}>
            <h3>
              {tx("Skills")} · {b.position}
            </h3>
            {data
              .filter(([k]) => tab || key.some((n) => n === k))
              .map(([k, v]) => (
                <div key={k}>
                  <div className="vSplit">
                    {tx(k)}
                    <b>
                      {Math.round(v * 5)}{" "}
                      {(() => {
                        const delta =
                          Math.round(v * 5) -
                          Math.round(
                            (baseline[k as keyof typeof baseline] ?? v) * 5,
                          );
                        return delta ? (
                          <span className={delta > 0 ? "gain" : "loss"}>
                            {delta > 0 ? "+" : ""}
                            {delta}
                          </span>
                        ) : null;
                      })()}
                    </b>
                  </div>
                  <progress aria-label={k} value={v * 5} max={100} />
                </div>
              ))}
            <button className="vLink" onClick={() => open("Training")}>
              {tx("Training")} ›
            </button>
          </section>
        </div>
      )}
      {tab === 2 && (
        <>
          <h3>{tx(condition(s))}</h3>
          <Medical
            s={s}
            busy={busy || s.retired}
            choose={(plan) =>
              dispatch(
                { kind: "rehab", plan },
                medical ? "Medical" : "Player details",
              )
            }
          />
        </>
      )}
      {tab === 3 && (
        <section>
          <h3>
            {c.signed} – {c.signed + c.active.years} · {money(c.active.wage)}
            {tx("/week")}
          </h3>
          <Transfers
            s={s}
            busy={busy || s.retired || farewell(s)}
            send={(cmd) =>
              dispatch(cmd, medical ? "Medical" : "Player details")
            }
          />
        </section>
      )}
    </>
  );
}
