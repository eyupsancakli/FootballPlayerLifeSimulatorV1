import {tx} from "./language.ts";
import "./season73.css";
import {ux} from "./ux.ts";
import { useEffect, useState } from "react";
import {
  ageOf,
  clubFor,
  fixtureDay,
  seasonOver,
  type Slot,
} from "@fpls/simulator";
import { countries } from "./countries.ts";
import { api } from "./feedbackApi.ts";
import { release } from "./release.ts";
import "./Board.css";
const send = (action: string, data = {}) => api("board", { action, ...data });
const consent = "fps.board.visible";
function guestId() {
  const key = "fps-board=";
  const stored = document.cookie
    .split("; ")
    .find((s) => s.startsWith(key))
    ?.slice(key.length);
  const [id, expiry] = stored?.split(".") || [];
  if (id && Number(expiry) > Date.now()) return { id, expires: Number(expiry) };
  const guest = { id: crypto.randomUUID(), expires: Date.now() + 86400000 };
  document.cookie =
    key +
    guest.id +
    "." +
    guest.expires +
    "; Max-Age=86400; Secure; SameSite=Strict; Path=/";
  if (!document.cookie.includes(key + guest.id)) throw Error();
  return guest;
}
const pending = "fps.board.queue.";
async function flush(owner: string) {
  for (const key of Object.keys(localStorage).filter((k) =>
    k.startsWith(pending + owner + "."),
  )) {
    const value = localStorage.getItem(key);
    if (!value) continue;
    try {
      const { action, ...data } = JSON.parse(value);
      await send(action, { ...data, owner });
    } catch (e) {
      if (e !== 409 && e !== 400) break;
    }
    localStorage.removeItem(key);
  }
}
export function record(owner: string, prev: Slot, s: Slot, created: boolean) {
  if (!s.career || !s.profile || s.id === "demo") return;
  const career = s.id,
    season = s.year;
  if (
    !created &&
    (owner === "guest" ||
      career !== prev.id ||
      prev.year !== season ||
      seasonOver(prev) ||
      !seasonOver(s))
  )
    return;
  const action = created ? "start" : "season";
  const data = created
    ? { action, career }
    : {
        action,
        career,
        season,
        club: s.career.active.id,
        goals: s.goals,
        assists: s.assists,
        matches: s.apps ?? s.games,
        rating: s.ratings.length
          ? Number(
              (s.ratings.reduce((a, b) => a + b, 0) / s.ratings.length).toFixed(
                2,
              ),
            )
          : 0,
        trophies:
          s.international?.awards.filter(
            (a) =>
              a.day >= fixtureDay(season, 0) &&
              (/^(League champions|Cup winners)$/.test(a.title) ||
                a.detail.endsWith("· Champions")),
          ).length ?? 0,
        caps:
          s.international?.campaigns
            .filter((c) => c.year === season && c.level === "Senior")
            .flatMap((c) => c.games)
            .filter((g) => g.minutes > 0).length ?? 0,
        overall: Math.min(
          99,
          Math.round(s.career.bio.rating * 5) + Math.floor(s.skill / 3),
        ),
        age: ageOf(s),
        version: release.split(" ").pop(),
      };
  try {
    localStorage.setItem(
      pending + owner + "." + career + "." + action + season,
      JSON.stringify(data),
    );
    void flush(owner).catch(() => {});
  } catch {
    void send(action, { ...data, owner }).catch(() => {});
  }
}
export function connect(
  owner: string,
  current: () => { slot: Slot; playing: boolean },
) {
  let stopped = false,
    visible = false;
  const guest = owner === "guest";
  async function beat() {
    if (stopped || document.hidden) return;
    void flush(owner).catch(() => {});
    if (guest) {
      try {
        visible = localStorage.getItem(consent) === "yes";
      } catch {
        visible = false;
      }
    }
    const identity = guest
      ? await (navigator.locks?.request("fps-board", guestId) ?? guestId())
      : {};
    if (stopped || document.hidden) return;
    const { slot: s, playing } = current();
    const nation = s.profile ? countries.indexOf(s.profile.nation) : -1;
    const details =
      visible && s.career && s.profile && nation >= 0 && s.id !== "demo"
        ? {
            nation,
            age: ageOf(s),
            club: s.career.active.id,
            season: s.year,
            playing,
          }
        : {};
    await send("beat", { owner, ...identity, visible, ...details });
  }
  const tick = () => {
    void beat().catch(() => {});
  };
  const refresh = () => {
    if (guest) tick();
    else
      void send("profile", { owner }).then(
        (p) => {
          visible = !!p.visible;
          tick();
        },
        () => {
          visible = false;
          tick();
        },
      );
  };
  refresh();
  const timer = setInterval(tick, 60000);
  document.addEventListener("visibilitychange", tick);
  window.addEventListener("online", tick);
  window.addEventListener("fps:visibility", refresh);
  window.addEventListener("storage", storage);
  function storage(e: StorageEvent) {
    if (e.key === consent || e.key === "fps.board.refresh") refresh();
  }
  return () => {
    stopped = true;
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
    window.removeEventListener("online", tick);
    window.removeEventListener("fps:visibility", refresh);
    window.removeEventListener("storage", storage);
  };
}
type Player = {
  nickname: string;
  nation: number | null;
  club: number | null;
  age: number;
  season: number;
  playing: number;
};
type Snapshot = {
  week: number;
  today: number;
  online: number;
  players?: Player[];
  signed: number;
  guests: number;
  days: { day: string; peak: number; starts: number }[];
};
type Rank73={nickname:string;place:number;matches:number;seasons:number;goals:number;assists:number;trophies:number}
function Ladder({revision}:{revision:number}){
 const [year,setYear]=useState(0)
 const [history,archive]=useState(false)
 const [leaders,put]=useState<{season:number;nickname:string;score:number;ties:number}[]>()
 const [metric,choose]=useState<"goals"|"assists"|"matches"|"trophies">("goals")
 const [rows,show]=useState<Rank73[]>(),[failed,error]=useState(false),[retry,reload]=useState(0)
 useEffect(()=>{
 let live=true
 show(undefined);error(false);put(undefined)
 if(history)void send("leaders",{metric}).then(v=>{if(live)put(v.rows)},()=>{if(live)error(true)})
 else
 void send("ranks",{metric,season:year||undefined}).then(v=>{if(live)show(v.rows)},()=>{if(live)error(true)})
 return ()=>{live=false}
 },[metric,year,revision,retry,history])
 return <section className="rank73"><h2>{ux('rank')}</h2><p>{ux('best')}</p>
 <div className="bar73"><button aria-pressed={!history} onClick={()=>archive(false)}>{ux("seasonCup")}</button><button className="archive15" aria-pressed={history} onClick={()=>archive(true)}>{ux("history15")}</button></div>
 {!history&&<label>{tx("Season")} <select value={year} onChange={e=>setYear(Number(e.target.value))}>
 <option value={0}>{ux("allYears")}</option>
 {Array.from({length:35},(_,i)=>2026+i).map(y=><option key={y} value={y}>{y}/{String(y+1).slice(-2)}</option>)}
 </select></label>}
 {!history&&year>0&&<p>{ux("seasonCup")} · {year}/{String(year+1).slice(-2)}</p>}
 <div className="bar73">{(["goals","assists","matches","trophies"] as const).map(k=><button key={k} aria-pressed={metric===k} onClick={()=>choose(k)}>{tx(k[0]!.toUpperCase()+k.slice(1))}</button>)}
 <button onClick={()=>reload(retry+1)}>{tx('Refresh')}</button></div>
 {failed?<p role="status">{tx("Try again")}</p>:history?<><small>{ux("live15")}</small>{!leaders?<p role="status">{tx("Loading…")}</p>:!leaders.length?<p>{ux("emptyRanks")}</p>:<ol>{leaders.map(h=><li key={h.season}><button onClick={()=>{setYear(h.season);archive(false)}}>{h.season}/{String(h.season+1).slice(-2)}　🥇 <bdi>{h.nickname}</bdi>{h.ties>1?" +"+(h.ties-1):""} · {h.score} ›</button></li>)}</ol>}</>:!rows?<p role="status">{tx("Loading…")}</p>:!rows.length?<p>{ux('emptyRanks')} {tx('Complete a season with appearances to qualify.')}</p>:
 <ol>{rows.map(r=><li key={r.nickname}><b>{year>0&&r.place<=3?["🥇","🥈","🥉"][r.place-1]+" ":""}#{r.place}　<bdi>{r.nickname}</bdi>　{r[metric]}</b>
 <small>{tx("Matches")} · {r.matches}　{year?year+"/"+String(year+1).slice(-2):tx("Seasons")+" · "+r.seasons}</small></li>)}</ol>}
 </section>
}
function Privacy({ owner, refresh }: { owner: string; refresh: () => void }) {
  const guest = owner === "guest";
  const [ranked,rank]=useState(false),[savedName,saved]=useState("")
  const [name, set] = useState(""),
    [visible, show] = useState(false),
    [status, message] = useState(""),
    [ready, enable] = useState(false);
  useEffect(() => {
    void (async () => {
      try {
        if (guest) show(localStorage.getItem(consent) === "yes");
        else {
          const p = await send("profile", { owner });
          set(p.nickname || ""); saved(p.nickname||"");rank(!!p.ranked);
          show(!!p.visible);
        }
        enable(true);
      } catch {
        message("Settings unavailable. Please reconnect.");
      }
    })();
  }, [owner]);
  async function save() {
    enable(false);
    try {
      if (!guest) {
        const profile=await send("save", { owner, nickname: name, visible });
        saved(profile.nickname||"");rank(!!profile.ranked);set(profile.nickname||"");
      }
      if (guest) localStorage.setItem(consent, visible ? "yes" : "no");
      else
        try {
          localStorage.setItem("fps.board.refresh", String(Date.now()));
        } catch {}
      window.dispatchEvent(new Event("fps:visibility"));
      message("Saved. The board updates every 30 seconds.");
      setTimeout(refresh, 1000);
    } catch (e) {
      message(
        e === 409
          ? "That nickname is taken."
          : e === 400
            ? "Choose another nickname. Use 3–16 letters, numbers or underscores."
            : "Unable to save. Please reconnect.",
      );
    } finally {
      enable(true);
    }
  }
  return (
    <section>
      <h2>Privacy</h2>
      <p>
        Everyone online counts. Listing is optional. Only your nickname and
        football details appear. Guests get a random name for up to 24 hours.
      </p>
      {!guest && (
        <label>
          Nickname{" "}
          <input
            disabled={!ready}
            value={name}
            onChange={(e) => {
              set(e.target.value);
              message("");
            }}
            placeholder="3–16 characters"
            autoComplete="off"
          />
        </label>
      )}
      <label>
        <input
          disabled={!ready}
          type="checkbox"
          checked={visible}
          onChange={(e) => {
            show(e.target.checked);
            message("");
          }}
        />{" "}
        Show me on the player board
      </label>
      {visible&&<p className="boardPreview72"><b>{ux("preview")}</b> · {guest?"Guest ####":name.trim()||"—"}</p>}
      <button disabled={!ready} onClick={save}>
        Save preferences
      </button>{" "}
      <span role="status">{status}</span>
      {!guest&&<div className="rank73"><b>{ux("rank")}</b>
      <p>{ux("consentRank")}</p>
      {!savedName&&<p>{ux("saveNick")}</p>}
      <button disabled={!ready||(!ranked&&(!savedName||savedName!==name))} onClick={async()=>{
        enable(false)
        try{
          const r=await send("rankConsent",{owner,enabled:!ranked})
          rank(r.enabled);message(tx("Saved"));refresh()
        }catch{message(tx("Try again"))}finally{enable(true)}
      }}>{ranked?ux("leave"):ux("join")} {savedName&&<bdi>· {savedName}</bdi>}</button>
      </div>}
    </section>
  );
}
export default function Board({
  owner,
  signOut,
  close,
}: {
  owner?: string;
  signOut?: () => void;
  close?: () => void;
}) {
  const admin = !owner;
  const [denied, deny] = useState(false);
  async function switchAccount() {
    try {
      await api("logout", {});
      try {
        localStorage.setItem("fps.session", crypto.randomUUID());
      } catch {}
      signOut?.();
    } catch {
      fail("Could not sign out. Check your connection and try again.");
    }
  }
  const [data, set] = useState<Snapshot>(),
    [error, fail] = useState("");
  const [revision, reload] = useState(0);
  useEffect(() => {
    let seq = 0;
    function update() {
      if (document.hidden) return;
      const n = ++seq;
      void send(admin ? "stats" : "list").then(
        (r) => {
          if (n === seq) {
            if (admin && location.pathname === "/play")
              history.replaceState(null, "", "/admin/stats");
            deny(false);
            set(r);
            fail("");
          }
        },
        (e) => {
          if (n === seq) {
            deny(e === 403);
            set(undefined);
            fail(
              e === 403
                ? "This Google account does not have owner access. Sign out of FPS 27 and use the owner account."
                : "Unable to refresh. Retrying automatically.",
            );
          }
        },
      );
    }
    update();
    const timer = setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    return () => {
      seq++;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [revision, admin]);
  return (
    <main className="fpsBoard">
      <header>
        {close ? (
          <button onClick={close}>‹ Back</button>
        ) : (
          <a href="/admin/">‹ Dashboard</a>
        )}
        <h1>{admin ? "Player statistics" : ux("board")}</h1>
      </header>
      {!data ? (
        <section>
          <p role="status">{error || "Connecting…"}</p>
          {admin && denied && (
            <button onClick={switchAccount}>Sign out and change account</button>
          )}
        </section>
      ) : (
        <>
          <section className="totals">
            {(admin || data.players) && (
              <div>
                Players online<strong>{data.online}</strong>
              </div>
            )}
            {admin ? (
              <>
                <div>
                  Guests<strong>{data.guests}</strong>
                </div>
                <div>
                  Signed in<strong>{data.signed}</strong>
                </div>
                <div>
                  Peak today<strong>{data.days[0]?.peak}</strong>
                </div>
              </>
            ) : (
              <>
                {data.players && (
                  <div>
                    Careers started today<strong>{data.today}</strong>
                  </div>
                )}
                <div>
                  Careers started this week<strong>{data.week}</strong>
                </div>
              </>
            )}
          </section>
          {admin ? (
            <section>
              <h2>Last 30 days · Dublin time</h2>
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Peak online</th>
                    <th>Careers started</th>
                  </tr>
                </thead>
                <tbody>
                  {data.days.map((d) => (
                    <tr key={d.day}>
                      <td>{d.day}</td>
                      <td>{d.peak}</td>
                      <td>{d.starts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : (
            data.players && (
              <section>
                <h2>Playing now</h2>
                {!data.players.length && <p>No public players yet.</p>}
                {data.players.map((p, i) => (
                  <div className="person" key={i}>
                    <b>{p.nickname}</b>
                    <span>
                      {p.nation == null
                        ? "—"
                        : countries[p.nation] + " · Age " + p.age}
                    </span>
                    <span>{p.club ? clubFor(p.club)?.name : "—"}</span>
                    <span>
                      {p.season
                        ? p.season + "/" + String(p.season + 1).slice(-2)
                        : "—"}
                    </span>
                    <span>{p.playing ? "In a match" : "Between matches"}</span>
                  </div>
                ))}
              </section>
            )
          )}
        </>
      )}
      {owner && <Ladder revision={revision}/>}
      {owner && <Privacy owner={owner} refresh={() => reload((x) => x + 1)} />}
    </main>
  );
}
