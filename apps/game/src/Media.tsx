import { displayDay } from "./calendar.ts";
import { tx } from "./language.ts";
import { useState } from "react";
import {
  mediaOf,
  mediaQuestions,
  expectation,
  trustLabel,
  marketOf,
  type Slot,
  type MediaCommand,
} from "@fpls/simulator";
import "./media.css";
const standing = (v: number) =>
  v >= 80
    ? "Icon"
    : v >= 60
      ? "Established"
      : v >= 35
        ? "Recognised"
        : "Emerging";
export function MediaPanel({
  s,
  busy,
  send,
}: {
  s: Slot;
  busy: boolean;
  send: (cmd: MediaCommand) => void;
}) {
  const [tab, select] = useState("Newsroom");
  const m = mediaOf(s),
    b = s.career!.bio,
    p = m.pending,
    q = p && mediaQuestions[p.key];
  const stories = m.feed.filter(
    (x) => (tab === "Social") === ["Social", "Supporter"].includes(x.channel),
  );
  const fans =
    m.fans >= 70
      ? "Adored"
      : m.fans >= 55
        ? "Popular"
        : m.fans >= 45
          ? "Mixed"
          : m.fans >= 30
            ? "Restless"
            : "Hostile";
  const press = m.press >= 65 ? "Warm" : m.press >= 40 ? "Neutral" : "Strained";
  return (
    <div className="mediaDesk">
      <header>
        <small>{tx("PUBLIC REPUTATION")}</small>
        <h3>
          {s.playerName} · {standing(m.standing)}
        </h3>
        <div className="audience">
          <span>
            {tx("Fans")} <b>{fans}</b>
          </span>
          <span>
            {tx("Press")} <b>{press}</b>
          </span>
          <span>
            {tx("Fame")} <b>{standing(b.fame)}</b>
          </span>
        </div>
      </header>
      {p && q && (
        <section>
          <small>
            {q.channel} · {displayDay(p.day)}
          </small>
          <h4>{q.prompt}</h4>
          {[q.a, q.b].map((c, i) => (
            <button
              disabled={busy}
              key={c.label}
              onClick={() => {
                select(q.channel === "Social" ? "Social" : "Newsroom");
                send({ kind: "media", id: p.id, yes: i === 0 });
              }}
            >
              {c.label}
              <small>
                {Object.entries(c.effects)
                  .map(([k, v]) => k + (v > 0 ? " ↑" : " ↓"))
                  .join(" · ")}
                {p.key === "fight" && !i
                  ? " · 10% chance of increased injury risk"
                  : ""}
              </small>
            </button>
          ))}
          <small>Optional · Expires at the next match or season change.</small>
        </section>
      )}
      {m.due && (
        <p role="status">
          Your comments about the manager are making headlines. Follow-up in{" "}
          {m.due - s.reports.length}{" "}
          {m.due - s.reports.length === 1 ? "match" : "matches"}.
        </p>
      )}
      <nav>
        {["Newsroom", "Social", "Relationships"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => select(t)}>
            {tx(String(t))}
          </button>
        ))}
      </nav>
      {tab === "Relationships" ? (
        <>
          {[
            [
              "Manager",
              trustLabel(b.trust),
              "Trust affects selection and playing time.",
            ],
            [
              "Teammates",
              trustLabel(b.teammates),
              "Stronger relationships help you receive the ball.",
            ],
            [
              "Supporters",
              fans,
              "Fans judge appearances against a " +
                expectation(s).toFixed(1) +
                " rating target. Higher fame raises expectations.",
            ],
            [
              "Journalists",
              press,
              "Your public replies shape your relationship with the press.",
            ],
            [
              "Representation",
              marketOf(s).agent,
              "Fame helps attract offers from other clubs.",
            ],
          ].map(([label, value, note]) => (
            <article key={label}>
              <b>
                {tx(String(label))} · {value}
              </b>
              <small>{note}</small>
            </article>
          ))}
        </>
      ) : (
        <div aria-live="polite">
          {tab === "Social" && (
            <small>Simulated fan posts · Nothing is shared online.</small>
          )}
          {!stories.length && (
            <p>
              Play your next match to see{" "}
              {tab === "Social"
                ? "supporter reactions"
                : "coverage and questions"}{" "}
              here.
            </p>
          )}
          {stories.map((x, i) => (
            <article key={i}>
              <small>
                {x.channel} · {displayDay(x.day, true)}
              </small>
              {x.text}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
