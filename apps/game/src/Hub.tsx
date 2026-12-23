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
function actions(s: Slot) {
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
  const n = actions(s).length;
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
export function Inbox({
  s,
  open,
  review,
}: Props & { review: (r: Report) => void }) {
  const list = actions(s);
  const [filter, set] = useState("All");
  const feed = s.media?.feed ?? [];
  const match = (channel: string) =>
    [
      "Match report",
      "Awards",
      "Final match",
      "International",
      "Club news",
      "Confirmed",
      "Rumour",
    ].includes(channel);
  const visible = feed.filter(
    (x) => filter === "All" || match(x.channel) === (filter === "Football"),
  );
  function read(x: (typeof feed)[number]) {
    if (x.channel === "Match report" || x.channel === "Final match") {
      const report = s.reports.find((r) => r.day === x.day);
      return report ? review(report) : open("Results");
    }
    open(
      ["Awards", "International"].includes(x.channel)
        ? x.channel
        : ["Confirmed", "Rumour"].includes(x.channel)
          ? "Transfers"
          : "Media",
    );
  }
  return (
    <div className="newsDesk">
      <h3>
        {tx("Needs attention")} · {list.length}
      </h3>
      {list.length === 0 && <p>{tx("No pending decisions")}</p>}
      {list.map((x) => (
        <button key={x.title} onClick={() => open(x.panel)}>
          <small>{tx(x.panel)}</small>
          {tx(x.title)} ›
        </button>
      ))}
      <h3>{tx("Updates")}</h3>
      <div className="seg">
        {["All", "Football", "Off the pitch"].map((x) => (
          <button aria-pressed={x === filter} key={x} onClick={() => set(x)}>
            {tx(x)}
          </button>
        ))}
      </div>
      {visible.map((x, i) => (
        <button key={i} onClick={() => read(x)}>
          <small>
            {tx(x.channel)} · {displayDay(x.day, true)}
          </small>
          {x.text}
        </button>
      ))}
      {!!feed.length && !visible.length && (
        <p>{tx("No updates in this filter")}</p>
      )}
      {!feed.length && <p>{tx("Updates appear after your first match.")}</p>}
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
