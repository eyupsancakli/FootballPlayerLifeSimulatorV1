import {outcome75} from "./outcome75.ts"
import {ux} from "./ux.ts"
import {why77} from "./why77.ts"
import { CupSummary } from "./Europe.tsx";
import { celebration } from "./phase764.ts";
import { matchScale,eventTime } from "./match763.ts";
import { Team35 } from "./Shared35.tsx";
import { getClub, crests } from "./identity33.ts";
import "./match_viewer.js";
import "./match_sound.js";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  broadcast,
  schedule,
  sides,
  type Slot,
  type Report,
  type Play,
} from "@fpls/simulator";
import { Flag, usePage } from "./Navigation.tsx";
import { tx } from "./language.ts";
import { Crest } from "./Crest.tsx";
import { tr } from "./engineText.ts";
function get(k: string) {
  try {
    return localStorage.getItem("fps31." + k);
  } catch {
    return null;
  }
}
export function save31(k: string, v: string) {
  try {
    if (v) localStorage.setItem("fps31." + k, v);
    else localStorage.removeItem("fps31." + k);
  } catch {}
}
export const checkpoint = (s: Slot) => "viewer." + s.id + "." + s.seed;
export const watching = (s: Slot) =>
  !!(s.reports[0]?.broadcast || s.circuit?.europe?.report) &&
  get(checkpoint(s))?.split("/")[0] ===
    String(
      s.circuit?.europe?.report?.day === s.today ? s.today : s.reports[0]?.day,
    );
const opts = {
  on: get("sound") !== "0",
  volume: Math.min(1, Math.max(0, Number(get("volume") ?? 0.6))),
  crowd: get("crowd") !== "0",
  effects: get("effects") !== "0",
};
let sound: any;
export function audio31(name: string, value?: any) {
  try {
    if (!sound && typeof window !== "undefined")
      sound = new (window as any).MatchSound(opts);
    if (opts.on || ["stop", "set", "hush"].includes(name))
      sound?.[name]?.(value);
  } catch {
    /* Playback remains available without audio. */
  }
}
function toggle(k: "on" | "crowd" | "effects") {
  opts[k] = !opts[k];
  save31(k === "on" ? "sound" : k, String(+opts[k]));
  audio31("set", opts);
}
export function AudioSettings() {
  const [, draw] = useState(0);
  return (
    <fieldset className="audio31">
      <legend>{tx("Match sounds")}</legend>
      {(["on", "crowd", "effects"] as const).map((k, i) => (
        <label className="line" key={k}>
          {tx(["Sound", "Crowd", "Whistle and ball"][i]!)}
          <input
            type="checkbox"
            disabled={k !== "on" && !opts.on}
            checked={opts[k]}
            onChange={() => {
              toggle(k);
              draw((n) => n + 1);
            }}
          />
        </label>
      ))}
      <label className="line">
        {tx("Volume")} {Math.round(opts.volume * 100)}%
        <input
          type="range"
          disabled={!opts.on}
          min="0"
          max="100"
          value={Math.round(opts.volume * 100)}
          onChange={(e) => {
            opts.volume = +e.target.value / 100;
            save31("volume", String(opts.volume));
            audio31("set", opts);
            draw((n) => n + 1);
          }}
        />
      </label>
    </fieldset>
  );
}
type Match = NonNullable<ReturnType<typeof broadcast>>;
function amount(n: number, k: string) {
  return (
    n +
    " " +
    tx(n === 1 ? k : k === "Pass" ? "Passes" : k + "s").toLocaleLowerCase()
  );
}
function stats(m: Match, events: Play[], possession: number, final: boolean) {
  const values = sides.map((side) => {
    const es = events.filter((e) => e.team === side),
      n = (v: string) => es.filter((e) => e.type === v).length;
    const a = m.totals[side];
    return [
      es.filter((e) => e.xg != null).length,
      n("goal") + n("save"),
      es.reduce((a, e) => a + (e.xg ?? 0), 0),
      n("yellow"),
      n("red"),
      events.filter((e) => e.team !== side && e.type === "save").length,
      n("sub"),
      ...(final
        ? [
            a.passes,
            Math.round((a.completed * 100) / (a.passes || 1)),
            a.tackles,
            a.corners,
            a.fouls,
            a.offsides,
          ]
        : []),
    ];
  });
  values[0]!.unshift(possession);
  values[1]!.unshift(100 - possession);
  return (
    <section>
      <h3>{tx("Statistics")}</h3>
      {[
        "Possession",
        "Shots",
        "On target",
        "Expected goals",
        "Yellow cards",
        "Red cards",
        "Saves",
        "Substitutions",
        ...(final
          ? [
              "Passes",
              "Pass accuracy",
              "Tackles",
              "Corners",
              "Fouls",
              "Offsides",
            ]
          : []),
      ]
        .slice(0, final ? undefined : 3)
        .map((k, i) => {
          const a = values[0]![i]!,
            b = values[1]![i]!,
            fmt = (n: number) =>
              k === "Expected goals"
                ? n.toFixed(2)
                : n + (k === "Possession" || k === "Pass accuracy" ? "%" : "");
          return (
            <div key={k} className="stat31">
              <div className="vSplit">
                <b>{fmt(a)}</b>
                {tx(k)}
                <b>{fmt(b)}</b>
              </div>
              <div style={{ background: a + b ? m.away.color : "#354452" }}>
                <div
                  style={{
                    height: 5,
                    width: (100 * a) / (a + b || 1) + "%",
                    background: m.home.color,
                  }}
                />
              </div>
            </div>
          );
        })}
    </section>
  );
}
function Round({ s, r }: { s: Slot; r: Report }) {
  if (r.fixture?.tier === 0 && r.fixture.cup)
    return <CupSummary s={s} report={r} />;
  if (s.year !== r.broadcast || r.clubId !== s.career?.active.id)
    return (
      <p>
        {tx("Match history")} · {r.broadcast} · {tr(r.fixture!.round)}
      </p>
    );
  const board = schedule({
      ...s,
      today: r.day,
      reports: s.reports.filter((x) => x.day <= r.day),
    }),
    f = r.fixture!;
  const games = (f.cup ? board.national.cup : board.league.games).filter(
    (g) => g.round === f.round,
  );
  const day = Math.min(...games.map((g) => g.day), r.day);
  const before = schedule({
    ...s,
    today: day - 1,
    reports: s.reports.filter((x) => x.day < day),
  }).league.rows;
  return (
    <div className="pair31">
      <section>
        <h3>{tr(f.round)}</h3>
        {games.map((g) => (
          <div
            key={g.home}
            className={
              "row31 " +
              ([g.home, g.away].includes(board.club.id) ? "mine31" : "")
            }
          >
            <span>
              <Team35 id={g.home} />
            </span>
            <b>
              {g.score?.join(" – ") ?? "–"}{" "}
              {g.pens && "(" + g.pens.join("–") + ")"}
            </b>
            <span>
              <Team35 id={g.away} />
            </span>
          </div>
        ))}
      </section>
      <section>
        <h3>{tx("League table")}</h3>
        {board.league.rows.map((p, i) => {
          const shift = before.findIndex((v) => v.id === p.id) - i;
          return (
            <div
              className={"row31 " + (p.id === board.club.id ? "mine31" : "")}
              key={p.id}
            >
              <span>
                {i + 1}　<Team35 id={p.id} />
              </span>
              <span>
                {shift !== 0 && (shift > 0 ? "▲" : "▼") + Math.abs(shift)}
              </span>
              <b>
                {p.pts} {tx("Pts")}
              </b>
            </div>
          );
        })}
      </section>
    </div>
  );
}
export function Broadcast({
  open,
  s,
  r,
  live,
  finish,
}: {
  s: Slot;
  r: Report;
  live: boolean;
  open: (p: string) => void;
  finish: () => void;
}) {
  function link(p: Match["players"][string] | undefined) {
    return p?.pid ? (
      <button
        className="vLink"
        onClick={() =>
          open(p.pid === s.living?.me ? "Player details" : "Player/" + p.pid)
        }
      >
        {p.short}
      </button>
    ) : (
      p?.short
    );
  }
  const m = useMemo(() => {
      const m = broadcast(s, r)!;
      const a = getClub(m.home.clubId),
        b = getClub(m.away.clubId);
      if (a && b) {
        const k = crests().kits(a, b);
        for (const side of ["home", "away"] as const)
          Object.assign(m[side], k[side], {
            color: k[side].main,
            keeper: k.keeper,
          });
      }
      return m;
    }, [s, r]),
    canvas = useRef<HTMLCanvasElement>(null),
    v = useRef<any>(null);
  const [tab, setTab] = usePage("result31-" + r.day, 0),
    [tick, draw] = useState(0),
    [paused, pause] = useState(false),
    [rate, speed] = useState(1),
    [full, mode] = useState(get("mode") === "full");
  const [goal, showGoal] = useState<{title:string;minute:string;name:string;score:string;color:string}>();
  const [details72, stats72]=useState(false);
  const [replay, watch] = useState<number>();
  const [failed, fail] = useState(false),
    end = useRef(finish);
  end.current = finish;
  const refresh = () => draw((n) => n + 1);
  function togglePause() {
    const a = v.current;
    if (!a) return;
    if (a.running) {
      a.pause();
      audio31("hush", true);
      pause(true);
    } else {
      audio31("start", m.own === "home");
      a.play();
      pause(false);
    }
  }
  function mute() {
    toggle("on");
    if (opts.on && v.current?.running) audio31("start", m.own === "home");
    refresh();
  }
  // On a short window bring the whole pitch into view once, at kick-off.
  useEffect(() => {
    if (!live || !window.matchMedia("(min-width:761px)").matches) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => {
      const below = (canvas.current?.getBoundingClientRect().bottom ?? 0) - window.innerHeight;
      if (below > 8) window.scrollBy({ top: below, behavior: "instant" });
    }));
    return () => cancelAnimationFrame(id);
  }, [live]);
  useEffect(() => {
    if (!canvas.current || (!live && (tab !== 0 || replay === undefined)))
      return;
    let expiry: ReturnType<typeof setTimeout> | undefined;
    const key = checkpoint(s);
    let done = false,
      last = -1,
      active = true;
    const persist = () => {
      if (live && !done && v.current && !v.current.over && watching(s))
        save31(key, r.day + "/" + v.current.clock);
    };
    function hide() {
      if (document.hidden && v.current?.running) {
        v.current.pause();
        pause(true);
        audio31("hush", true);
        persist();
      }
    }
    function keys(e: KeyboardEvent) {
      if (
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        (e.target as HTMLElement)?.closest?.(
          "input,textarea,select,[contenteditable]",
        )
      )
        return;
      if (live && ["1", "2", "4"].includes(e.key)) {
        speed(Number(e.key));
        v.current?.speed(Number(e.key));
      }
      if (e.key.toLowerCase() === "m") mute();
      if (
        live &&
        e.code === "Space" &&
        !(e.target as HTMLElement)?.closest?.("button,summary,a")
      ) {
        e.preventDefault();
        togglePause();
      }
    }
    try {
      const a = (v.current = new (window as any).MatchViewer(
        canvas.current,
        m,
        {
          own: m.own,
          you: m.players.you ? "you" : null,
          mode: full ? "full" : "highlights",
          onTick: (z: any) => {
            if (Math.floor(z.clock) !== last) {
              last = Math.floor(z.clock);
              refresh();
              persist();
            }
          },
          goalBand: true,
          onEvent: (e: Play, viewer: {score:{home:number;away:number}}) => {
            refresh();
            const band = celebration(e, m.own, live);
            if (!active || !band) return;
            clearTimeout(expiry);
            showGoal({
              title:band.title, minute:eventTime(e.min),
              name:m.players[e.player]?.short || m[e.team].name,
              score:viewer.score.home+" – "+viewer.score.away,
              color:band.quiet ? "#69717c" : m[m.own].color,
            });
            expiry=setTimeout(()=>showGoal(undefined),band.ms);
          },
          onSound: (k: string, x: any) => {
            if (k==="goal" && (!live || x!==m.own)) return;
            audio31(k, k === "goal" ? x === "home" : x);
          },
          onReplayEnd: () => audio31("stop"),
          onEnd: () => {
            if (active && live) {
              done = true;
              end.current();
            }
          },
        },
      ));
      if (live) {
        const target = Math.min(90, Number(get(key)?.split("/")[1] || 0));
        a.quiet = true;
        for (
          let i = 0;
          i < 24000 && target > 0 && a.clock < target - 0.001 && !a.over;
          i++
        )
          a.step(1 / 60);
        a.quiet = false;
        if (!done) {
          audio31("start", m.own === "home");
          a.play();
        }
      } else {
        a.replay(replay!);
      }
    } catch {
      fail(true);
    }
    if (document.hidden) hide();
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("keydown", keys);
    window.addEventListener("pagehide", persist);
    return () => {
      active = false;
      clearTimeout(expiry);
      persist();
      v.current?.destroy();
      v.current = null;
      audio31("stop");
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("keydown", keys);
      window.removeEventListener("pagehide", persist);
    };
  }, [m, live, tab, replay]);
  const visible: Play[] = live
    ? tick && v.current
      ? v.current.ev.filter((e: any) => e.done)
      : []
    : m.events;
  const goals = visible.filter((e) => e.type === "goal"),
    minute = live ? Math.floor(v.current?.clock ?? 0) : 90,
    d = r.detail!;
  const event = (e: Play, extra = false) => {
    const actor = m.players[e.player]?.short || m[e.team].name;
    const text = (
      {
        goal: "Goal by {p}",
        save: "Shot by {p}, saved",
        miss: "{p} misses",
        red: "Red card for {p}",
        yellow: "Yellow card for {p}",
        sub: "{p} goes off",
      } as Record<string, string>
    )[e.type];
    return (
      <span className="event34">
        <b>{eventTime(e.min, extra)}</b> <Crest i={m[e.team].clubId} />{" "}
        <span>
          {text ? tx(text).replace("{p}", actor) : actor + " · " + tx(e.type)}
          {e.assist && e.type === "goal"
            ? " (" + tx("Assist") + " · " + m.players[e.assist]?.short + ")"
            : ""}
          {e.on ? " · " + m.players[e.on]?.short : ""}.
        </span>
      </span>
    );
  };
  const touches = (d.touches ?? []).filter(
    (n) => (n > 100 ? n - 100 : Math.abs(n)) <= minute,
  );
  const passes = touches.filter((n) => n < 100),
    tackles = touches.length - passes.length;
  const ball = d.ball.slice(0, Math.floor((minute * 100) / 90));
  const share = ball
    ? Math.round(((ball.split("1").length - 1) * 100) / ball.length)
    : 50;
  const possession = m.own === "home" ? share : 100 - share;
  const attacks = visible.filter((e) => e.player === "you" && e.xg != null),
    myGoals = attacks.filter((e) => e.type === "goal").length;
  const creations = visible.filter((e) => e.assist === "you"),
    assists = creations.filter((e) => e.type === "goal").length;
  const against = visible.filter(
    (e) => e.team !== m.own && e.min > d.on && e.min <= d.off,
  );
  const grade =
    6.35 +
    (d.form ?? 0) +
    myGoals * 1.1 +
    assists * 0.72 +
    tackles * 0.105 +
    creations.length * 0.065 +
    (passes.filter((n) => n > 0).length - passes.length * 0.78) * 0.045 -
    (visible.some((e) => e.type === "red" && e.player === "you")
      ? 1.8
      : visible.some((e) => e.type === "yellow" && e.player === "you")
        ? 0.2
        : 0) +
    (d.position === "GK"
      ? against.filter((e) => e.type === "save").length * 0.14
      : 0) -
    (["GK", "CB", "RB", "LB"].includes(d.position)
      ? against.filter((e) => e.type === "goal").length * 0.16
      : 0);
  const card = (
    <section className="personal31">
      <h3>
        {tx("Your match")}{" "}
        <strong>
          {live
            ? minute > d.on
              ? Math.max(3, Math.min(10, grade)).toFixed(1)
              : ""
            : r.rating
              ? r.rating.toFixed(1)
              : "—"}
        </strong>
      </h3>
      {live ? (
        <p>
          {tx(
            d.on === 90
              ? "You watch from the stand"
              : minute < d.on
                ? d.sheet!.status
                : minute >= d.off
                  ? "Off the pitch"
                  : "You are on the pitch",
          )}
        </p>
      ) : (
        <p>{why77(d,r.goals,r.assists)??tr(d.reason)}</p>
      )}
      {!!(live ? minute > d.on : r.rating) && (
        <>
          <b>
            {Math.max(0, Math.min(minute, d.off) - d.on)}′ ·{" "}
            {amount(goals.filter((e) => e.player === "you").length, "Goal")} ·{" "}
            {amount(goals.filter((e) => e.assist === "you").length, "Assist")}
          </b>
          {live && (
            <p>
              {amount(attacks.length, "Shot")} · {amount(passes.length, "Pass")}
            </p>
          )}
          {!live && (
            <p>
              {amount(attacks.length, "Shot")} · {d.completed}/{d.passes}{" "}
              {tx(d.passes === 1 ? "Pass" : "Passes").toLowerCase()} ·{" "}
              {amount(d.tackles, "Tackle")} ·{" "}
              {d.position === "GK"
                ? amount(d.saves, "Save")
                : amount(d.chances, "Chance")}
            </p>
          )}
        </>
      )}
    </section>
  );
  const recent74=visible.filter(e=>e.player==="you"||e.assist==="you").at(-1)
  const pitch = (
    <div className="pitch31">
      {live && goal && <div role="status" className="goal764" key={goal.score} style={{backgroundColor:goal.color}}>
        <div><span><strong>{tx(goal.title)}</strong><br/>{goal.name} · <bdi>{goal.minute}</bdi></span>
          <bdi dir="ltr">{goal.score}</bdi>
        </div>
      </div>}
      {failed ? (
        <p>
          {tx("Pitch unavailable")} · {tx("Skip")}
        </p>
      ) : (
        <canvas ref={canvas} aria-label={tx("Match highlights")} />
      )}
    </div>
  );
  const major=(e:Play)=>["goal","yellow","red","sub"].includes(e.type)
  const chances=m.events.filter(e=>!major(e)&&e.xg!=null)
  const selected=new Set(m.events.filter(major))
  for(const e of chances)if((e.player==="you"||e.assist==="you")&&selected.size<24)selected.add(e)
  for(const side of ["home","away"]){
    const best=chances.filter(e=>e.team===side).sort((a,b)=>(b.xg??0)-(a.xg??0))[0]
    if(best)selected.add(best)
  }
  const pens=r.fixture?.pens
  const won=pens ? pens[0]>pens[1] : outcome75(r.home,r.away,pens)==="Won"
  const winner=(won?m.own:m.own==="home"?"away":"home")
  const final75=r.fixture?.cup&&r.fixture.round==="Final"
  const cupFinal =
    !live && r.fixture?.tier === 0 && r.fixture.cup
      ? s.circuit?.europe?.data.m.find(
          (x: any) =>
            Date.parse(x.date) === r.day * 86400000 &&
            [x.h, x.a].includes(r.clubId),
        )
      : undefined;
  const extra=!!cupFinal?.et
  // Cup extra-time goals are recorded separately and have no viewer clips.
  const lateGoals: {min:number;side:number;name?:string}[] = extra ?
    (cupFinal?.goals??[]).filter((g:{min:number})=>g.min>90) : []
  const moments:{e:Play;i:number;scorer?:string}[]=m.events.map((e,i)=>({e,i})).filter(({e})=>selected.has(e))
  lateGoals.forEach((g,index)=>moments.push({
    e:{min:g.min,half:3,team:g.side?"away":"home",type:"goal",player:""},
    i:-index-1,scorer:g.name
  }))
  moments.sort((a,b)=>a.e.min-b.e.min)
  const timelineEnd=matchScale([...m.events,...lateGoals].map(e=>e.min),extra)
  // Goals and the player's own moments first. Cards and changes wait behind a link.
  const quiet=(e:Play)=>["yellow","red","sub"].includes(e.type)&&e.player!=="you"
  const main77=moments.filter(({e})=>!quiet(e)),cards77=moments.filter(({e})=>quiet(e))
  function playRecorded(i:number) {
    audio31("start", m.own === "home")
    if(replay===i)v.current?.replay(i)
    else watch(i)
    requestAnimationFrame(()=>canvas.current?.scrollIntoView({block:"center"}))
  }
  function moment({e,i,scorer}:{e:Play;i:number;scorer?:string}){
    const label=scorer||m.players[e.player]?.short||m[e.team].name
    const what=tx(e.type==="goal"?"Goal":e.type==="sub"?"Substitution":e.type==="yellow"?"Yellow card":e.type==="red"?"Red card":"Shot")
    const title=eventTime(e.min,extra)+" "+label+" · "+what
    const content=<>
      <i aria-hidden="true">{e.type==="goal"?"⚽":e.type==="red"?"🟥":e.type==="yellow"?"🟨":e.type==="sub"?"⇄":"◎"}</i>
      <span className="list763">{i<0?title:event(e,extra)}</span>
      {e.xg!=null&&<b>{tx("Watch again")} ›</b>}
    </>
    return <div key={i} className="point763" data-own={e.player==="you"} style={{borderInlineStartColor:m[e.team].color}}>
      {e.xg!=null
        ? <button title={title} aria-label={tx("Watch again")+" · "+title} aria-pressed={replay===i} onClick={()=>playRecorded(i)}>{content}</button>
        : <div title={title} aria-label={title} role="group">{content}</div>}
    </div>
  }
  return (
    <div className={live?"board31":"board31 results763"}>
      {live&&<div className="live74"><strong>● {tx(paused?"Paused":ux("live74"))} · {minute}′</strong><span>{tx("Your match")} · {minute>d.on&&d.off>d.on?Math.max(3,Math.min(10,grade)).toFixed(1):"—"}</span><button onClick={finish}>{tx("Skip to the result")} ›</button></div>}
      {!live&&final75&&<h2 className="cup75">🏆 {tx("Cup winners")} · {m[winner].name}</h2>}
      <section className="score31">
        <div className="row31">
          {[
            <b key="h">
              <Team35 id={m.home.clubId} name={m.home.name} size={40} />
            </b>,
            <strong key="s">
              {cupFinal
                ? cupFinal.hg + " – " + cupFinal.ag
                : sides
                    .map((side) => goals.filter((e) => e.team === side).length)
                    .join(" – ")}
              <small>
                {live
                  ? minute + "′"
                  : cupFinal?.et
                    ? tx("After extra time")
                    : tx("Full time")}{" "}
              </small>
            </strong>,
            <b key="a">
              <Team35 id={m.away.clubId} name={m.away.name} size={40} />
            </b>,
          ]}
        </div>
        {!live&&pens&&<p className="cup75">{m[winner].name} {tx("won")} <bdi>{Math.max(...pens)}–{Math.min(...pens)}</bdi> {tx("on penalties")}</p>}
        {live ? (
          <div className="timeline31">
            <div style={{ width: Math.min(100,minute / 90 * 100) + "%" }} />
            {goals.map((e, i) => (
              <i
                key={i}
                style={{
                  left: Math.min(100,e.min / 90 * 100) + "%",
                  background: m[e.team].color,
                  top: e.team === "home" ? -6 : 4,
                }}
              />
            ))}
          </div>
        ) : (
          <div className="row31">
            {sides.map((side) => (
              <span key={side}>
                {goals
                  .filter((e) => e.team === side)
                  .map((e, i) => (
                    <small key={i}>
                      {live
                        ? m.players[e.player]?.short
                        : link(m.players[e.player])}{" "}
                      {eventTime(e.min,extra)}
                    </small>
                  ))}
                {lateGoals.filter(g=>g.side===Number(side==="away")).map((g,i)=>
                  <small key={"et"+i}>{g.name||m[side].name} {eventTime(g.min,true)}</small>)}
              </span>
            ))}
          </div>
        )}
      </section>
      {!live && (
        <div className="tabs31">
          {["Overview", "Players", "Statistics", "Round and table"].map(
            (x, i) => (
              <button
                aria-pressed={tab === i}
                key={x}
                onClick={() => {
                  watch(undefined);
                  setTab(i);
                }}
              >
                {tx(x)}
              </button>
            ),
          )}
        </div>
      )}
      {(live || tab === 0) && (
        <div className={live ? "pair31 watch31" : "overview34"}>{!live&&card}
          <section className={live?undefined:"highlights763"}>
            {live
              ? <>{null}                <div className="tabs31 controls75">
                  <button
                    onClick={(e) => {
                      e.currentTarget.blur();
                      togglePause();
                    }}
                  >
                    {tx(paused ? "Resume" : "Pause")}
                  </button>
                  <button
                    onClick={(e) => {
                      e.currentTarget.blur();
                      mute();
                    }}
                  >
                    {tx(opts.on ? "Sound on" : "Sound off")}
                  </button>
                  {[1, 2, 4].map((n) => (
                    <button
                      key={n}
                      aria-pressed={rate === n}
                      onClick={() => {
                        v.current?.speed(n);
                        speed(n);
                      }}
                    >
                      {n}×
                    </button>
                  ))}
                  {["Highlights", "Full match"].map((x, i) => (
                    <button
                      key={x}
                      aria-pressed={full === !!i}
                      onClick={() => {
                        mode(!!i);
                        save31("mode", i ? "full" : "highlights");
                        v.current?.mode(i ? "full" : "highlights");
                      }}
                    >
                      {tx(x)}
                    </button>
                  ))}
                </div>
{pitch}</>
              : replay !== undefined && (
                  <div className="replay34"><h3>{tx("Watch again")}</h3>
                    {pitch}<p>{m.events[replay]&&event(m.events[replay]!,extra)}</p>
                    <button onClick={() => watch(undefined)}>
                      {tx("Close")}
                    </button>
                  </div>
                )}
            {live ? (
              <>
                {recent74&&<div className="moment74"><strong>{recent74.player==="you"?ux("moment74"):tx("Your pass")}</strong> {event(recent74)}</div>}
                <p className="event72" aria-live="polite">
                  {visible.length ? event(visible.at(-1)!) : tx("Kick-off")}
                </p>
              </>
            ) : (
              <>
                <h3>{tx("Big moments")}</h3>
                {!moments.some(({e})=>e.xg!=null) && <p>{tx("No replay was recorded.")}</p>}
                <div className="line77" dir="ltr" aria-hidden="true">
                  <span>0′</span>
                  <div>{main77.map(({e,i})=><i key={i} data-goal={e.type==="goal"} data-own={e.player==="you"} style={{left:Math.min(100,100*Math.floor(e.min)/timelineEnd)+"%",background:m[e.team].color}}/>)}</div>
                  <span>{eventTime(timelineEnd,extra)}</span>
                </div>
                <div className="track763" role="group" aria-label={tx("Match timeline")}>{main77.map(moment)}</div>
                {!!cards77.length&&<details className="cards77"><summary>{ux("cards77")} ({cards77.length})</summary>{cards77.map(moment)}</details>}
                {pens&&<p className="pens763">{tx("Full time")} · {tx("on penalties")} <bdi>{(m.own==="home"?pens:[pens[1],pens[0]]).join(" – ")}</bdi></p>}
              </>
            )}
          </section>
          <aside>
            {live&&card}
            {!live && (
              <section>
                <h3>{tx("Best players")}</h3>
                {Object.entries(m.players)
                  .filter(([id]) => m.metrics[id]!.rating > 0)
                  .sort(
                    ([a], [b]) => m.metrics[b]!.rating - m.metrics[a]!.rating,
                  )
                  .slice(0, 3)
                  .map(([id, p],rank) => (
                    <div key={id} className={"row31"+(id==="you"?" mine31":"")}>
                      <span>
                        {rank===0 && <span aria-label={tx("Best players")}>★ </span>}<Crest i={m[p.team].clubId} /> {link(p)}
                      </span>
                      <b>{m.metrics[id]!.rating.toFixed(1)}</b>
                    </div>
                  ))}
              </section>
            )}
            {live && <><div className="mobile72"><button aria-pressed={!details72} onClick={()=>stats72(false)}>{tx("What happened")}</button><button aria-pressed={details72} onClick={()=>stats72(true)}>{tx("Statistics")}</button></div>
             <div className={details72?"":"hide72"}>{stats(m,visible,possession,false)}</div></>}
            {live && (
              <section className={"recent34"+(details72?" hide72":"")}>
                <h3>{tx("What happened")}</h3>
                {visible
                  .slice()
                  .reverse()
                  .map((e, i) => (
                    <p key={i}>{event(e)}</p>
                  ))}
              </section>
            )}
          </aside>
        </div>
      )}
      {!live && tab === 1 && (
        <div className="pair31">
          {sides.map((side) => (
            <section key={side}>
              <h3>
                {s.living && m[side].clubId > 0 ? (
                  <button
                    className="vLink"
                    onClick={() => open("Club/" + m[side].clubId)}
                  >
                    {m[side].name}
                  </button>
                ) : (
                  m[side].name
                )}
              </h3>
              <div className="players31">
                <b>{tx("Player")}</b>
                <b>Min</b>
                <b>G</b>
                <b>A</b>
                <b className="wide31">{tx("Shots")}</b>
                <b className="wide31">{tx("Passes")} %</b>
                <b className="wide31">{tx("Tackles")}</b>
                <b>{tx("Rating")}</b>
              </div>
              {[...m[side].lineup, ...m[side].subs].map((k) => {
                const p = m.players[k]!,
                  a = m.metrics[k]!,
                  minutes = p.off - p.on;
                return (
                  <details className="lineup31" key={k}>
                    <summary
                      className={"players31 " + (k === "you" ? "mine31" : "")}
                    >
                      <span>
                        {p.no} <Flag name={p.nat} /> {p.short}{" "}
                        <small>{p.pos}</small>
                      </span>
                      <span>{minutes || "–"}</span>
                      <span>{p.goals || "–"}</span>
                      <span>{p.assists || "–"}</span>
                      <span className="wide31">{minutes ? p.shots : "–"}</span>
                      <span className="wide31">
                        {a.passes
                          ? Math.round((100 * a.completed) / a.passes) + "%"
                          : "–"}
                      </span>
                      <span className="wide31">
                        {minutes ? a.tackles : "–"}
                      </span>
                      <b
                        className={
                          !minutes
                            ? ""
                            : a.rating >= 8
                              ? "great31"
                              : a.rating >= 7
                                ? "good31"
                                : a.rating < 6
                                  ? "poor31"
                                  : "avg31"
                        }
                      >
                        {a.rating ? a.rating.toFixed(1) : "–"}
                      </b>
                    </summary>
                    <strong>
                      {p.pid ? (
                        <button
                          className="vLink"
                          onClick={() =>
                            open(
                              p.pid === s.living?.me
                                ? "Player details"
                                : "Player/" + p.pid,
                            )
                          }
                        >
                          {p.name} ›
                        </button>
                      ) : (
                        p.name
                      )}{" "}
                      · {p.pos}
                    </strong>
                    {minutes ? (
                      <dl>
                        {Object.entries({
                          Shots: p.shots,
                          "On target": a.onTarget,
                          "Expected goals": a.xg.toFixed(2),
                          "Key passes": a.chances,
                          Passes: a.completed + " / " + a.passes,
                          Tackles: a.tackles,
                          Saves: a.saves,
                          Fouls: a.fouls,
                          Offsides: a.offsides,
                          "Yellow cards": a.yellow,
                          "Red cards": a.red,
                        }).map(([label, v]) => (
                          <div key={label}>
                            <dt>{tx(label)}</dt>
                            <dd>{v}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p>{tx("Unused substitute")}</p>
                    )}
                  </details>
                );
              })}
            </section>
          ))}
          {card}
        </div>
      )}
      {!live && tab === 2 && (
        <div className="pair31">
          {stats(m, visible, possession, true)}
          <section>
            <h3>{tx("Shots")}</h3>
            <svg
              viewBox="0 0 105 68"
              role="img"
              aria-label="Illustrative shot positions"
            >
              <rect width="105" height="68" fill="#123d2e" />
              <path
                d="M1 1H104V67H1Z M52.5 1V67 M1 14H17V54H1 M104 14H88V54H104"
                fill="none"
                stroke="#719586"
                strokeWidth=".35"
              />
              {visible.map(
                (e, i) =>
                  e.xg != null && (
                    <circle
                      key={i}
                      cx={e.team === "home" ? e.x : 105 - e.x!}
                      cy={e.y}
                      r={1 + e.xg * 4}
                      strokeWidth=".45"
                      stroke={m[e.team].color}
                      fill={e.type === "goal" ? m[e.team].color : "none"}
                    />
                  ),
              )}
            </svg>
            <small>
              {tx("Filled circles are goals. Size shows chance quality.")}
            </small>
          </section>
        </div>
      )}
      {!live && r.fixture?.tier === 0 && r.fixture.cup && (
        <CupSummary s={s} report={r} />
      )}
      {!live && tab === 3 && <Round s={s} r={r} />}
      <small>
        {tx(
          "Team statistics and ratings are simulated. Pitch positions are illustrative.",
        )}
      </small>
    </div>
  );
}
