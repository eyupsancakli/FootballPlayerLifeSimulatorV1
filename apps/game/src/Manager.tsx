import { Flag, usePage } from "./Navigation.tsx";
import { displayDay } from "./calendar.ts";
import { tx } from "./language.ts";
import { ux } from "./ux.ts";
import { covered77, coveredObjectives } from "./targets.ts";
import { condition } from "@fpls/simulator";

import {
  ageOf,
  assessment,
  tacticalFit,
  teamPlan,
  alternative,
  clubFor,
  conversation,
  matchDate,
  participation,
  positionNames,
  roleSkills,
  seasonOver,
  staffOf,
  trustLabel,
  type Report,
  type Sheet,
  type Slot,
  type World,
} from "@fpls/simulator";
import "./manager.css";

export function Manager({
  open,
  s,
  world,
  sheet,

  review,

  train,
}: {
  open?: (p: string) => void;
  s: Slot;
  world: World;
  sheet?: Sheet;
  send: (yes: boolean) => void;
  review: (r: Report) => void;
  busy: boolean;
  train: () => void;
}) {
  const [page, show] = usePage("coachTab", 0);
  const b = s.career!.bio,
    staff = staffOf(s),
    ended = seasonOver(s);
  const { players, rivals, rank, pos, ability, average, tired } = assessment(
    s,
    world,
    matchDate(s),
  );
  const question = !ended && !sheet && conversation(s);
  const logs = s.reports.slice(0, s.games);
  const { starts, minutes } = participation(s);
  const sub = logs.filter(
    (r) => r.detail && r.detail.on > 0 && r.detail.on < 90,
  ).length;
  const unused = logs.filter(
    (r) =>
      r.detail?.on === 90 &&
      (!r.detail.sheet || r.detail.sheet.status === "Bench"),
  ).length;
  const main = roleSkills(pos);
  const skill = main.reduce((a, k) =>
    b.attributes[a]! <= b.attributes[k]! ? a : k,
  );
  const depth = rivals.map((p) => p.index);
  depth.splice(rank - 1, 0, -1);
  const list = (ids: number[], ranking = false) =>
    ids.map((i, n) => {
      const player = players[i];
      return (
        <div key={i} className={"managerRow " + (i === -1 ? "ours" : "")}>
          <small>{ranking ? "#" + (n + 1) : (player?.position ?? pos)}</small>
          <span>
            <Flag size={20} name={player?.nation ?? s.profile?.nation} alone />
            {player && s.living?.people[+player.id] && open ? (
              <button
                className="vLink"
                onClick={() => open("Player/" + player.id)}
              >
                {player.name}
              </button>
            ) : (
              (player?.name ?? s.playerName)
            )}
            {i === -1 && " · You"}
          </span>
          <b>{Math.round((player?.rating ?? ability) * 5)}</b>
        </div>
      );
    });
  const fit = tacticalFit(s);
  const last = logs[0]?.detail?.sheet;
  const lineup = sheet ?? last;
  return (
    <div className="managerPanel">
      <div className="managerBanner">
        <small>
          {clubFor(s.career!.active.id)!.name} ·{" "}
          {tx(String(positionNames[pos]))}
        </small>
        <h3>
          {ended
            ? "Season debrief"
            : (sheet?.status ??
              (question ? tx("The manager wants a word") : "Squad status"))}
        </h3>
        <p>
          {tx(teamPlan(s))} · {tx("Tactical fit")} ·{" "}
          {tx(
            fit > 0.07
              ? "Strong fit"
              : fit < -0.07
                ? "Needs work"
                : "Neutral fit",
          )}
        </p>
        {sheet && <p>{sheet.reason}</p>}
        {staff.cover && (
          <p>
            Covering {pos} · {staff.remaining} fixtures remaining
          </p>
        )}
        {staff.note && <p role="status">{staff.note}</p>}
      </div>
      <select
        aria-label={tx("Manager")}
        value={page}
        onChange={(e) => show(+e.target.value)}
      >
        {["Manager", "Team sheet", "Playing time"].map((x, i) => (
          <option key={x} value={i}>
            {tx(x)}
          </option>
        ))}
      </select>
      {page === 0 && (
        <>
          {question && <p>{tx("Inbox")} ›</p>}
          <div className="managerMetrics">
            {[
              ["Trust", trustLabel(b.trust)],
              ["Energy", Math.round(s.energy) + "%"],
              ["Recent form", s.ratings.length ? average.toFixed(2) : "—"],
              ["Depth", rank + " / " + depth.length],
            ].map(([k, v]) => (
              <div key={k}>
                <small>{tx(String(k))}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          {!ended && !sheet && (
            <p>
              {condition(s) === "Injured"
                ? "Medical staff have ruled you out until clearance."
                : condition(s) === "Limited"
                  ? "Only substitute minutes are permitted."
                  : s.reports[0]?.detail?.red
                    ? "You are suspended for the next fixture."
                    : tired
                      ? "The next fixture comes soon after a long shift. The manager may rotate the squad."
                      : "The manager names the team on matchday."}
            </p>
          )}
          <h3>Competition for {pos}</h3>
          <small>
            Position rating out of 100 · Form, trust and fitness also affect
            selection.
          </small>
          {list(depth, true)}
          <button className="managerTrain" onClick={train}>
            {s.energy < 65 ? "Prioritise recovery" : "Work on " + skill} · Open
            training ›
          </button>
        </>
      )}
      {page === 1 &&
        (lineup ? (
          <>
            <p>
              {sheet
                ? "Today · " + displayDay(s.today)
                : "Last match · " + displayDay(logs[0]!.day)}{" "}
              · {lineup.status} · {lineup.position}
            </p>
            {!sheet && <p>{lineup.reason}</p>}
            <div className="managerSquad">
              <div>
                <h3>{tx("Starting XI")}</h3>
                {list(lineup.eleven)}
              </div>
              <div>
                <h3>Substitutes</h3>
                {list(lineup.bench)}
              </div>
            </div>
          </>
        ) : (
          <p>
            The manager announces the starting XI and substitutes on matchday.
            Advance to your first fixture to see them here.
          </p>
        ))}
      {page === 2 && (
        <>
          <div className="managerMetrics">
            {[
              ["Starts", starts],
              ["Sub apps", sub],
              ["Unused", unused],
              ["Minutes", minutes],
            ].map(([k, v]) => (
              <div key={k}>
                <small>{tx(String(k))}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <h3>
            {tx("Season")} {s.year}/{String(s.year + 1).slice(-2)}
          </h3>
          <p>
            {s.games
              ? Math.round((minutes / (s.games * 90)) * 100) +
                "% of available minutes · Choose a fixture for the report."
              : "Your first appearance will be recorded here."}
          </p>
          {logs.map((r) => {
            const d = r.detail,
              played = d ? d.off - d.on : 90;
            const label =
              d?.sheet?.status === "Bench" || (d?.on === 90 && !d.sheet)
                ? played
                  ? "Substitute"
                  : "Unused"
                : (d?.sheet?.status ?? (d?.on ? "Substitute" : "Starting XI"));
            return (
              <button key={r.day} className="timeRow" onClick={() => review(r)}>
                <small>{displayDay(r.day)}</small>
                <span>
                  {r.fixture
                    ? clubFor(r.fixture.rival)?.name
                    : tx("Match report")}
                  <small>
                    {tx(String(label))} · {d?.position ?? pos}
                  </small>
                </span>
                <span className="rail">
                  <i
                    style={{
                      marginLeft: ((d?.on ?? 0) * 100) / 90 + "%",
                      width: (played * 100) / 90 + "%",
                    }}
                  />
                </span>
                <b>{played}′</b>
              </button>
            );
          })}
        </>
      )}
    </div>
  );
}

export function Talk({
  league,
  s,
  busy,
  send,
}: {
  league: number;
  s: Slot;
  busy: boolean;
  send: (yes: boolean) => void;
}) {
  const question = conversation(s),
    b = s.career!.bio;
  if (!question) return null;
  const target = (accept: boolean) =>
    coveredObjectives(b.position, league, ageOf(s), ...covered77(s, accept));
  const now = target(false),
    then = target(true);
  const same = now.goals === then.goals && now.assists === then.assists;
  return (
    <div className="managerTalk">
      {question === "minutes" ? (
        <>
          <p>
            You’ve been named on the bench three times in a row. How do you
            respond?
          </p>
          <button disabled={busy} onClick={() => send(true)}>
            {tx("Talk to the manager")}
          </button>
          <button disabled={busy || s.energy < 8} onClick={() => send(false)}>
            {tx("Train harder")}
          </button>
        </>
      ) : (
        <>
          <p>
            “Can you cover{" "}
            {positionNames[alternative[b.position]!]!.toLowerCase()} for our
            next five eligible fixtures?”
          </p>
          <p>{ux(same ? "same77" : "swap77")}</p>
          {!same && (
            <ul>
              {(["goals", "assists"] as const).filter((k) => now[k] !== then[k]).map((k) => (
                <li key={k}>
                  {tx(k === "goals" ? "Goals" : "Assists")}{" "}
                  <bdi>{now[k]} → <b>{then[k]}</b></bdi>
                </li>
              ))}
            </ul>
          )}
          <button disabled={busy} onClick={() => send(true)}>
            {tx("Accept the role")}
          </button>
          <button disabled={busy} onClick={() => send(false)}>
            {tx("Keep my position")}
          </button>
        </>
      )}
    </div>
  );
}
