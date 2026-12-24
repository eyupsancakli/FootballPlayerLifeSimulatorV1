import { Talk } from "./Manager.tsx";
import { usePage } from "./Navigation.tsx";
import {
  questions,
  overLimit,
  mediaQuestions,
  trainingOf,
  lifeOf,
  type Command,
} from "@fpls/simulator";
import { storyText } from "./language.ts";

import { unread } from "./mail.ts";
import { displayDay } from "./calendar.ts";
import { useState } from "react";
import {
  clubFor,
  condition,
  conversation,
  seasonOver,
  mustSign,
  ageOf,
  type Slot,
  type Report,
} from "@fpls/simulator";
import { selectedReports } from "./results.ts";
import { tx } from "./language.ts";
import "./experience.css";

type Props = { s: Slot; open: (panel: string) => void };
const groups = [
  [
    "My player",
    "Player details",
    "Training",
    "Manager",
    "Medical",
    "Career stats",
    "Career review",
  ],
  [
    "Competition",
    "Fixtures",
    "League",
    "Results",
    "Football world",
    "International",
    "Awards",
  ],
  [
    "Off the pitch",
    "Inbox",
    "Media",
    "Transfers",
    "Finances",
    "Personal life",
    "Account & cloud saves",
    "Save centre",
    "Settings",
  ],
];
const basic = [
  "Player details",
  "Training",
  "Career stats",
  "Fixtures",
  "League",
  "Results",
  "Football world",
  "Inbox",
  "Account & cloud saves",
  "Save centre",
  "Settings",
];
export function Directory({ s, open }: Props) {
  return (
    <div className="directory">
      {groups.map(([group, ...links]) => (
        <div key={group}>
          <h3>{tx(group!)}</h3>
          <div>
            {links
              .filter((k) => s.career || basic.includes(k))
              .map((k) => (
                <button key={k} onClick={() => open(k)}>
                  {tx(k === "Career review" ? "Legacy" : k)}
                  <span aria-hidden>›</span>
                </button>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
export function actions(s: Slot) {
  if (!s.career || s.retired) return [];
  return [
    [condition(s) !== "Fit", "Medical", "Recovery update"],
    [seasonOver(s) && ageOf(s) >= 30, "Career review", "Summer decision"],
    [mustSign(s) && seasonOver(s), "Transfers", "Contract expiring"],
    [!!s.market?.offers.length, "Transfers", "Review offers"],
    [!!s.media?.pending, "Media", "New question"],
    [s.life?.pending !== undefined, "Personal life", "Personal decision"],
    [
      !seasonOver(s) && !s.sheet && !!conversation(s),
      "Manager",
      "The manager wants a word",
    ],
    [s.balance < 0, "Finances", "Negative balance"],
  ].flatMap(([active, panel, title]) =>
    active ? [{ panel: String(panel), title: String(title) }] : [],
  );
}
export function JumpBar({ s, open }: Props) {
  const n = unread(s);
  const shortcuts = s.career
    ? [
        "Career stats",
        "Football world",
        "Transfers",
        "Media",
        "International",
        "Career review",
      ]
    : ["Career stats", "Football world", "Results"];
  return (
    <div className="jumpBar">
      <button className="browseAll" onClick={() => open("All sections")}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" />
        </svg>
        {tx("All sections")}
      </button>
      {shortcuts.map((k) => (
        <button key={k} onClick={() => open(k)}>
          {tx(
            k === "Career review"
              ? "Legacy"
              : k === "Football world"
                ? "World"
                : k,
          )}
        </button>
      ))}
      <button className="taskCount" onClick={() => open("Inbox")}>
        {tx("Inbox")} <b>{n}</b>
      </button>
    </div>
  );
}
type MailProps = Props & {
  coach: string;
  busy: boolean;
  selected: number | null;
  send: (cmd: Command) => void;
  select: (id: number | null) => void;
  mark: (id: number | "all", read: boolean) => void;
  review: (r: Report) => void;
};
function messages(s: Slot, coach: string) {
  const news = (s.media?.feed ?? []).map((x, i) => ({
    ...x,
    text: storyText(x.text, x.channel),
    id: i,
  }));
  return [
    { channel: "Head coach", day: s.today, text: coach, id: -1, read: s.read },
    ...news,
  ];
}
function MailRow({
  m,
  onClick,
  active = false,
}: {
  m: ReturnType<typeof messages>[number];
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      className={
        "mailRow" + (m.read ? "" : " fresh") + (active ? " reading" : "")
      }
      onClick={onClick}
      aria-current={active ? "true" : undefined}
    >
      <span className="mailMeta">
        <span className="mailSender">{tx(m.channel)}</span>
        {!m.read && <strong>{tx("Unread")}</strong>}
        <time>{displayDay(m.day)}</time>
      </span>
      <span className="mailText">{m.text}</span>
    </button>
  );
}
export function RecentInbox({
  s,
  coach,
  show,
}: {
  s: Slot;
  coach: string;
  show: (i: number | null) => void;
}) {
  const rows = messages(s, coach).sort(
    (a, b) => Number(!!a.read) - Number(!!b.read),
  );
  return (
    <section className="recentMail">
      <div className="spread">
        <h2>
          {tx("Inbox")} <b className="mailCount">{unread(s)}</b>
        </h2>
        <button className="link" onClick={() => show(null)}>
          {tx("View inbox")} ›
        </button>
      </div>
      {rows.slice(0, 3).map((m) => (
        <MailRow m={m} key={m.id} onClick={() => show(m.id)} />
      ))}
    </section>
  );
}
export function Inbox({
  s,
  open,
  coach,
  selected: initial,
  send,
  select: remember,
  mark,
  busy,
  review,
}: MailProps) {
  const list = actions(s),
    rows = messages(s, coach),
    n = unread(s);
  const [filter, set] = usePage("mailFilter", "All");
  const [selected, choose] = usePage<number | null>("mail", initial);
  const [before, snapshot] = useState<Slot>();
  const current = rows.find((m) => m.id === selected);
  const pendingTasks = list.filter((x) =>
    filter === "Life"
      ? x.panel === "Personal life"
      : filter === "Decisions"
        ? !["Medical", "Finances"].includes(x.panel)
        : filter === "All",
  );
  const pending =
    selected === -2 && s.life?.pending !== undefined
      ? questions[s.life.pending]
      : undefined;
  const press = selected === -3 ? s.media?.pending : undefined;
  const question = press && mediaQuestions[press.key];
  const manager = selected === -4 && !s.sheet && conversation(s);
  const answer = (cmd: Command) => {
    snapshot(s);
    send(cmd);
  };
  const values = (a: Slot) => ({
    Cash: a.balance / 100,
    Energy: a.energy,
    Trust: a.career?.bio.trust,
    Morale: a.career?.bio.morale,
    Fame: a.career?.bio.fame,
    Family: lifeOf(a).family,
    Friends: lifeOf(a).friends,
    Balance: trainingOf(a).balance,
    Fans: a.media?.fans,
    Press: a.media?.press,
    ...Object.fromEntries(
      Object.entries(a.career?.bio.attributes ?? {}).map(([k, v]) => [
        k,
        Math.round(v * 5),
      ]),
    ),
  });
  const changes =
    before && before !== s
      ? Object.entries(values(s)).flatMap(([k, v]) => {
          const prev = values(before)[k as keyof ReturnType<typeof values>];
          return v !== undefined && prev !== undefined && prev !== v
            ? [
                tx(k) +
                  " " +
                  Number(prev.toFixed(2)) +
                  " → " +
                  Number(v.toFixed(2)),
              ]
            : [];
        })
      : [];
  function select(id: number | null) {
    if (id === null && window.history.state?.from === "Inbox") {
      window.history.back();
      return;
    }
    remember(null);
    snapshot(undefined);
    choose(id, id !== null && selected === null ? "Inbox" : undefined);
  }
  const next = rows.find((m) => !m.read && m.id !== selected);
  const nextButton = next && (
    <button
      className="vLink"
      disabled={busy}
      onClick={() => {
        select(next.id);
        mark(next.id, true);
      }}
    >
      {tx("Next new message")} ›
    </button>
  );
  const football = (c: string) =>
    [
      "Head coach",
      "Match report",
      "Awards",
      "Final match",
      "International",
      "Club news",
      "Confirmed",
      "Rumour",
    ].includes(c);
  const visible = rows.filter(
    (m) =>
      filter !== "Decisions" &&
      (filter === "All" ||
        (filter === "Unread"
          ? !m.read
          : football(m.channel) === (filter === "Football"))),
  );
  function target(m: (typeof rows)[number]) {
    if (m.id === -1)
      return s.career ? (s.retired ? "Career review" : "Manager") : "Fixtures";
    if (["Match report", "Final match"].includes(m.channel))
      return "Match report";
    return ["International", "Awards"].includes(m.channel)
      ? m.channel
      : ["Confirmed", "Rumour"].includes(m.channel)
        ? "Transfers"
        : "Media";
  }
  function link(m: (typeof rows)[number]) {
    const name = target(m);
    if (name !== "Match report") return open(name);
    const r = s.reports.find((x) => x.day === m.day);
    return r ? review(r) : open("Results");
  }
  return (
    <div className={"newsDesk" + (selected !== null ? " vReading" : "")}>
      <div className="spread mailToolbar">
        <b>
          {tx("Unread")} · {n}
        </b>
        <button disabled={!n || busy} onClick={() => mark("all", true)}>
          {tx("Mark all as read")}
        </button>
      </div>
      {pendingTasks.length > 0 && (
        <div className="mailTasks">
          <h3>
            {tx("Needs attention")} · {pendingTasks.length}
          </h3>
          {pendingTasks.map((x) => (
            <button
              key={x.title}
              onClick={() =>
                x.panel === "Personal life"
                  ? select(-2)
                  : x.panel === "Media"
                    ? select(-3)
                    : x.panel === "Manager"
                      ? select(-4)
                      : open(x.panel)
              }
            >
              {tx(x.panel)} · {tx(x.title)} ›
            </button>
          ))}
        </div>
      )}
      <div className="seg mailFilters">
        {["All", "Decisions", "Unread", "Football", "Life"].map((x) => (
          <button
            aria-pressed={x === filter}
            key={x}
            onClick={() => {
              set(x);
              select(null);
            }}
          >
            {tx(x)}
          </button>
        ))}
      </div>
      {selected !== null && selected < -1 && (
        <article className="mailReader">
          {pending ? (
            <>
              <h3>{pending[2]}</h3>
              {[true, false].map((yes) => {
                const effect = pending[yes ? 4 : 6];
                return (
                  <button
                    className="option"
                    disabled={
                      busy ||
                      !!(effect.skill && condition(s) !== "Fit") ||
                      overLimit(s, effect)
                    }
                    key={String(yes)}
                    onClick={() =>
                      answer({
                        kind: "life",
                        action: "answer",
                        id: s.life!.pending!,
                        yes,
                      })
                    }
                  >
                    {pending[yes ? 3 : 5]}
                  </button>
                );
              })}
            </>
          ) : press && question ? (
            <>
              <h3>{question.prompt}</h3>
              {[question.a, question.b].map((x, i) => (
                <button
                  key={i}
                  className="option"
                  disabled={busy}
                  onClick={() =>
                    answer({ kind: "media", id: press.id, yes: i === 0 })
                  }
                >
                  {x.label}
                </button>
              ))}
            </>
          ) : manager ? (
            <>
              <h3>{tx("The manager wants a word")}</h3>
              <Talk
                s={s}
                busy={busy}
                send={(yes) => answer({ kind: "respond", yes })}
              />
            </>
          ) : (
            <p role="status">
              {tx("Done")} · {changes.join(" · ")}
            </p>
          )}
          {nextButton}
        </article>
      )}
      {selected === null && (
        <article className="mailReader vSelect">
          <h3>{tx("Inbox")}</h3>
          <p>
            {tx("Unread")} · {n}
          </p>
          {nextButton}
        </article>
      )}
      {current && (
        <article className="mailReader">
          <div className="spread">
            <h3>{tx(current.channel)}</h3>
            <button onClick={() => select(null)}>{tx("Close")} ×</button>
          </div>
          <small>{displayDay(current.day, true)}</small>
          <p>{current.text}</p>
          {nextButton}
          {current.id === -1 && (
            <button className="vLink" onClick={() => open("Training")}>
              {tx("Training")} ›
            </button>
          )}
          <div className="spread">
            <button className="mailGo" onClick={() => link(current)}>
              {tx(target(current))} ›
            </button>
            <button
              disabled={busy}
              onClick={() => {
                mark(current.id, !current.read);
                select(null);
              }}
            >
              {tx(current.read ? "Mark unread" : "Mark read")}
            </button>
          </div>
        </article>
      )}
      <div className="mailList">
        {visible.map((m) => (
          <MailRow
            m={m}
            key={m.id}
            active={selected === m.id}
            onClick={() => {
              if (!busy) {
                select(m.id);
                if (!m.read) mark(m.id, true);
              }
            }}
          />
        ))}
        {!visible.length &&
          !(filter === "Decisions" && pendingTasks.length) && (
            <p>
              {tx(
                filter === "Unread"
                  ? "All caught up"
                  : "No updates in this filter",
              )}
            </p>
          )}
      </div>
    </div>
  );
}
const fmt = (n: number) => (n ? n.toFixed(2) : "—");
export function Analytics({
  s,
  review,
}: {
  s: Slot;
  review: (r: Report) => void;
}) {
  const [year, change] = useState(s.year),
    [comp, set] = useState("All"),
    [metric, show] = useState("Rating");
  const years = [s.year, ...s.history.map((x) => x.year)];
  const rows = selectedReports(s.reports, year, comp).filter(
    (r) => r.rating > 0,
  );
  const sum = (f: (r: Report) => number) => rows.reduce((n, r) => n + f(r), 0);
  const mins = (r: Report) => (r.detail ? r.detail.off - r.detail.on : 90);
  const value = (r: Report) =>
    metric === "Minutes"
      ? mins(r)
      : metric === "Goals"
        ? r.goals
        : metric === "Assists"
          ? r.assists
          : r.rating;
  const max =
    metric === "Minutes"
      ? 90
      : metric === "Rating"
        ? 10
        : Math.max(1, ...rows.map(value));
  const name = (r: Report) =>
    r.fixture ? clubFor(r.fixture.rival)?.name : tx("Opponent");
  const minutes = sum(mins);
  return (
    <div className="analytics">
      <div className="analysisFilters">
        <select
          aria-label={tx("Season")}
          value={year}
          onChange={(e) => change(Number(e.target.value))}
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}/{String(y + 1).slice(-2)}
            </option>
          ))}
          <option value={0}>{tx("All seasons")}</option>
        </select>
        <select
          aria-label={tx("Competition")}
          value={comp}
          onChange={(e) => set(e.target.value)}
        >
          {["All", "League", "Cup"].map((x) => (
            <option key={x} value={x}>
              {tx(x)}
            </option>
          ))}
        </select>
      </div>
      <div className="figures">
        {[
          ["Apps", rows.length],
          ["Minutes", minutes],
          ["Avg rating", fmt(sum((r) => r.rating) / rows.length)],
          [
            "G+A / 90",
            minutes
              ? ((sum((r) => r.goals + r.assists) * 90) / minutes).toFixed(2)
              : "—",
          ],
        ].map(([l, v]) => (
          <div key={l}>
            <small>{tx(String(l))}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <div className="seg">
        {["Rating", "Minutes", "Goals", "Assists"].map((x) => (
          <button aria-pressed={metric === x} key={x} onClick={() => show(x)}>
            {tx(x)}
          </button>
        ))}
      </div>
      <p>{tx("Last 10 appearances · Select a bar for the report")}</p>
      {rows.length ? (
        <div className="bars">
          {rows
            .slice(0, 10)
            .reverse()
            .map((r) => (
              <button
                key={r.day}
                title={displayDay(r.day, true) + " · " + name(r)}
                aria-label={
                  name(r) +
                  " · " +
                  displayDay(r.day, true) +
                  " · " +
                  tx(metric) +
                  " " +
                  value(r)
                }
                onClick={() => review(r)}
              >
                <small>{value(r)}</small>
                <i style={{ height: Math.max(3, (80 * value(r)) / max) }} />
                <small>{name(r)?.slice(0, 2).toUpperCase()}</small>
              </button>
            ))}
        </div>
      ) : (
        <p>{tx("No appearances in this selection.")}</p>
      )}
      {rows.length > 0 && (
        <details>
          <summary>
            {tx("Match history")} · {rows.length}
          </summary>
          {rows.map((r) => (
            <button className="option" key={r.day} onClick={() => review(r)}>
              {displayDay(r.day, true)} · {name(r)}
              <strong>{value(r)} ›</strong>
            </button>
          ))}
        </details>
      )}
      <h3>{tx("Career history")}</h3>
    </div>
  );
}
