import {headline766} from "./rivalText766.ts"
import {Lines766} from "./Rival766.tsx"
import {activeRival,rivalsEnabled} from "@fpls/simulator"
import {ux} from "./ux.ts";
import { Ground } from "./Ground.tsx";
import { groundMail } from "./ground.ts";
import { Team35 } from "./Shared35.tsx";
import { choice35 } from "./advance34.ts";
import { Pager35 } from "./Shared35.tsx";
import { buckets35 } from "./buckets35.ts";
import { useStoryLanguage } from "./StoryLanguage.tsx";
import { takeLetter77 } from "./Home77.tsx";
import { clubFor, catalogue, identity31, ageOf, roles } from "@fpls/simulator";
import { countries } from "./countries.ts";
import { useState, useEffect } from "react";
import {
  type Slot,
  type Report,
  type Command,
  questions,
  mediaQuestions,
  condition,
  overLimit,
  letterText,
  storiesAfter,
  traits31,
  festivals,
  TQ,
  conversation,
  seasonOver,
  installPack,
} from "@fpls/simulator";
import {message767} from "@fpls/simulator"
import { tx, storyText, gameDay } from "./language.ts";
import { Talk } from "./Manager.tsx";
import { usePage } from "./Navigation.tsx";
let load: Promise<boolean> | undefined;
export function prepareLetters() {
  return (load ??= fetch("/stories31.json", {
    signal: AbortSignal.timeout?.(8000),
  })
    .then((r) => r.json())
    .then((data) => {
      installPack(data);
      return true;
    })
    .catch(() => {
      load = undefined;
      return false;
    }));
}
export function Character31({
  traits,
  festival,
  set,
}: {
  traits: string[];
  festival: string;
  set: (t: string[], f: string) => void;
}) {
  return (
    <div>
      <h3>
        {tx("Personality")} · {tx("Choose two")}
      </h3>
      <div className="tabs31">
        {traits31.map((k) => (
          <button
            type="button"
            key={k}
            aria-pressed={traits.includes(k)}
            onClick={() =>
              set(
                traits.includes(k)
                  ? traits.filter((t) => t !== k)
                  : [...traits.slice(-1), k],
                festival,
              )
            }
          >
            {tx(k)}
          </button>
        ))}
      </div>
      <h3>{tx("Festivals at home")}</h3>
      <div className="tabs31">
        {festivals.map((k) => (
          <button
            type="button"
            key={k}
            aria-pressed={festival === k}
            onClick={() => set(traits, k)}
          >
            {tx(k)}
          </button>
        ))}
      </div>
    </div>
  );
}
type Props = {
  league?: number;
  s: Slot;
  busy: boolean;
  coach: string;
  send: (c: Command) => void;
  save: (a: Slot) => void;
  review: (r: Report) => void;
  open: (p: string) => void;
  mark: (i: number | "all", read: boolean) => void;
};
export function Mail31({
  s,
  busy,
  coach,
  send,
  save,
  review,
  open,
  mark,
  league = 30,
}: Props) {
  const [query, search] = useState("");
  const [folder, fold] = usePage("bucket35", 0),
    [index, page] = usePage("mailPage35", 0);
  const t = s.stories;
  const [ready, loaded] = useState(false),
    [asked77] = useState(takeLetter77),
    [active, pick] = usePage<string>("letter", asked77),
    [filter, change] = usePage<string>(
      "folder",
      s.today === s.media?.start35 || choice35(s) === s.today + 1
        ? "All"
        : "To answer",
    );
  const [traits, choose] = useState(t?.traits ?? []),
    [festival, set] = useState(t?.festival ?? "None");
  useEffect(() => {
    void prepareLetters().then(loaded);
  }, []);
  const [response, answered] = useState("");
  type Row = {
    id: string;
    from: string;
    group: string;
    text: string;
    day: number;
    need?: boolean;
    unread?: boolean;
    due?: number;
    body?: React.ReactNode;
    read?: () => void;
  };
  const a = s.academy,
    q = a && TQ[a.question],
    id = s.life?.pending,
    l = id !== undefined ? questions[id] : undefined,
    p = s.media?.pending,
    m = p && mediaQuestions[p.key];
  const letters = (ready ? (t?.box ?? []) : []).map((x) => ({
    x,
    l: letterText(s, x),
  }));
  const { local, controls } = useStoryLanguage([
    ...letters.flatMap(({ x, l }) =>
      l ? [l.text, ...l.answers, l.sender, x.reaction] : [],
    ),
    q?.[2],
    q?.[3],
    q?.[5],
    l?.[0],
    l?.[2],
    l?.[3],
    l?.[5],
    m?.channel,
    m?.prompt,
    m?.a.label,
    m?.b.label,
  ]);
  const rows: Row[] = [];
  const result=message767(s)
  if(result&&t)rows.push({
    id:"choices767."+result.answered,day:result.day,from:tx("Head coach"),group:"Team",
    text:tx(result.choice===0?"Those extra minutes":"Knowing when to rest"),unread:!result.read,
    read:()=>save({...s,revision:s.revision+1,stories:{...t,training767:{...result,read:true}}}),
    body:<div className="story767">
      <div className="reaction31"><b>{tx("Your answer")} · {gameDay(result.answered,true)}</b>
        <p>{tx(result.choice===0?"You stayed for extra training.":"You chose to rest.")}</p></div>
      <p>{tx(result.choice===0?"You stayed after training when everyone else went home. That earned my trust.":"You told me your legs needed a break. Knowing when to stop is part of looking after yourself.")}</p>
      <button className="vLink" onClick={()=>open("Training")}>{tx("Training")} ›</button>
    </div>
  })
  const duel=s.living?.duel
  if(rivalsEnabled&&duel&&!duel.paused)for(const note of duel.notes){
    rows.push({
      id:"rival766."+note.day,day:note.day,from:tx("Your rival")+" · "+note.name,
      group:"Career",text:headline766(note.id),unread:!note.read,
      read:()=>save({...s,revision:s.revision+1,living:{...s.living!,duel:{...duel,
        notes:duel.notes.map(x=>x===note?{...x,read:true}:x)}}}),
      body:<><Lines766 mine={note.mine} his={note.his} you={tx("You")} name={note.name}/>
        <button className="vLink" onClick={()=>open(activeRival(s)?.id===note.player?"Your rival":"Player/"+note.player)}>{tx("View")} ›</button></>
    })
  }
  for(const injury of s.medical??[]){
    const id="medical75."+injury.day
    if(!rows.some(row=>row.id===id))rows.push({id,from:tx("Medical"),day:injury.day,group:tx("Health"),text:tx(injury.name),need:false,body:<p>{tx(injury.name)} · {gameDay(injury.day,true)}</p>})
  }
  const update = (updates: Partial<NonNullable<Slot["stories"]>>) => {
    if (t)
      save({ ...s, revision: s.revision + 1, stories: { ...t, ...updates } });
  };
  const [wide, setWide] = useState(
    () => typeof window !== "undefined" && window.innerWidth > 760,
  );
  useEffect(() => {
    const resize = () => setWide(window.innerWidth > 760);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  if (t?.setup)
    rows.push({
      id: "traits",
      from: "FPS27",
      day: s.today,
      group: "Home",
      text: tx("Personality"),
      need: true,
      body: (
        <>
          <Character31
            traits={traits}
            festival={festival}
            set={(v, f) => {
              choose(v);
              set(f);
            }}
          />
          <button
            disabled={busy || traits.length !== 2}
            onClick={() => {
              update({ traits, festival, setup: false });
              pick("");
            }}
          >
            {tx("Save")}
          </button>
          <button
            onClick={() => {
              update({ setup: false });
              pick("");
            }}
          >
            {tx("Keep current settings")}
          </button>
        </>
      ),
    });
  if (ready)
    for (const { x, l } of letters) {
      if (!l || (x.choice !== undefined && x.day < (s.media?.start35 ?? 0)))
        continue;
      const need = x.choice === undefined;
      const prior = x.previous
        ? letters.find(
            ({ x: a }) =>
              a.id === x.previous &&
              a.day < x.day &&
              a.choice !== undefined &&
              a.choice >= 0,
          )
        : undefined;
      const context = prior?.l && (
        <div className="reaction31">
          <b>
            {gameDay(prior.x.day)} · {local(prior.l.sender)}
          </b>
          <p>{local(prior.l.text)}</p>
          <p>
            {tx(prior.x.auto ? "Decided without you" : "Your answer")} ·{" "}
            {local(prior.l.answers[prior.x.choice!])}
          </p>
        </div>
      );
      rows.push({
        id: x.day + "-" + x.id + "-" + (x.choice === -1 ? "later" : ""),
        group: ["Friends", "Family", "Life", "Love"].includes(l.category)
          ? "Home"
          : l.category === "Health"
            ? "Body"
            : ["Coach", "Team"].includes(l.category)
              ? "Team"
              : "Career",
        from: local(l.sender),
        text: local(x.choice === -1 ? x.reaction! : l.text),
        need,
        due: x.due,
        day: x.day,
        unread: !need && !x.read,
        read:
          need || x.read
            ? undefined
            : () =>
                update({
                  box: t!.box.map((a) => (a === x ? { ...a, read: true } : a)),
                }),
        body: (
          <>
            {context}
            {need ? (
              <>
                <div className="answers764">{((x.day + x.id + s.seed) % 2 ? [1, 0] : [0, 1]).map((i) => (
                  <button
                    className="option"
                    disabled={busy}
                    key={i}
                    onClick={() => {
                      pick(x.day + "-" + x.id + "-");
                      save(
                        storiesAfter(s, { id: x.id, day: x.day, choice: i }),
                      );
                    }}
                  >
                    {local(l.answers[i])}
                  </button>
                ))}</div>
                <p className="deadline76">
                  {x.due === s.today
                    ? tx("Answer today")
                    : tx("Answer by") + " " + gameDay(x.due)}{" "}
                  · {tx("After that, it is decided without you.")}
                </p>
              </>
            ) : x.choice !== -1 ? (
              <div className="reaction31">
                <b>
                  {tx(x.auto ? "Decided without you" : "Your answer")} ·{" "}
                  {local(l.answers[x.choice!])}
                </b>
                <p>{!x.auto && local(x.reaction)}</p>
              </div>
            ) : null}
          </>
        ),
      });
    }
  const act = (c: Command) => {
    answered(tx("Your answer has been sent."));
    send(c);
  };
  function legacy(
    id: string,
    from: string,
    group: string,
    text: string,
    body: React.ReactNode,
  ) {
    rows.push({ id, from, group, text, need: true, day: s.today, body });
  }
  for (const offer of s.market?.offers ?? [])
    rows.push({
      id: "offer35" + offer.id,
      from: tx("Transfers"),
      day: s.today,
      group: "Career",
      text:
        tx("Review offers") + " · " + (clubFor(offer.id)?.name ?? offer.type),
      body: (
        <button className="option" onClick={() => open("Transfers")}>
          {tx("Review offers")} ›
        </button>
      ),
    });
  const decision = choice35(s);
  if (decision && decision <= s.today + 7)
    rows.unshift({
      id: "choice35",
      from: tx("International"),
      day: s.today,
      group: "Career",
      text: tx("A senior match could affect your national team choice."),
      body: (
        <button className="option" onClick={() => open("International")}>
          {tx("Can play for")} ›
        </button>
      ),
    });
  if (q)
    legacy(
      "academy",
      tx("Training"),
      "Body",
      local(q[2]),
      ([0, 1] as const).map((choice) => (
        <button
          disabled={busy || !!(s.sheet && q[4 + 2 * choice].rush)}
          className="option"
          key={choice}
          onClick={() => act({ kind: "academy", action: "answer", choice })}
        >
          {local(q[3 + choice * 2])}
        </button>
      )),
    );
  if (l)
    legacy(
      "life",
      local(l[0]),
      "Home",
      local(l[2]),
      [true, false].map((yes) => {
        const effect = l[yes ? 4 : 6];
        return (
          <button
            key={+yes}
            className="option"
            disabled={
              busy ||
              !!(effect.skill && condition(s) !== "Fit") ||
              overLimit(s, effect)
            }
            onClick={() =>
              act({ kind: "life", action: "answer", id: id!, yes })
            }
          >
            {local(l[yes ? 3 : 5])}
          </button>
        );
      }),
    );
  if (p && m)
    legacy(
      "press",
      local(m.channel),
      "Career",
      local(m.prompt),
      [m.a, m.b].map((x, i) => (
        <button
          className="option"
          disabled={busy}
          key={i}
          onClick={() => act({ kind: "media", id: p.id, yes: i === 0 })}
        >
          {local(x.label)}
        </button>
      )),
    );
  if (s.career && !s.sheet && !seasonOver(s) && conversation(s))
    legacy(
      "manager",
      tx("Head coach"),
      "Team",
      tx("The manager wants a word"),
      <Talk s={s} league={league} busy={busy} send={(yes) => act({ kind: "respond", yes })} />,
    );
  if (
    s.today !== s.media?.start35 &&
    !(
      coach === tx("The manager wants a word") &&
      rows.some((x) => x.id === "manager")
    )
  )
    rows.push({
      id: "-1",
      from: tx("Head coach"),
      day: s.today,
      group: "Team",
      text: coach,
      unread: !s.read,
      read: () => mark(-1, true),
      body: (
        <button onClick={() => open(s.career ? "Manager" : "Fixtures")}>
          {tx("View")} ›
        </button>
      ),
    });
  s.media?.feed.forEach((v, i) => {
    if (
      rows.some(
        (x) => x.day === v.day && x.text === storyText(v.text, v.channel),
      )
    )
      return;
    const ground = groundMail(v.channel, v.text);
    const r = s.reports.find((r) => r.day === v.day);
    rows.push({
      id: String(i),
      day: v.day,
      from: tx(v.channel),
      group: "Career",
      text: tx(storyText(v.text, v.channel)),
      unread:
        !v.read && !v.channel.includes("match") && v.channel !== "Match report",
      read: () => mark(i, true),
      body: ground ? <Ground {...ground} /> : (
        <button
          onClick={() =>
            r && ["Match report", "Final match"].includes(v.channel)
              ? review(r)
              : open(
                  s.living && v.channel === "Football world"
                    ? "Transfers and news"
                    : s.living && v.channel === "Prizes"
                      ? "Prizes"
                      : ["Awards", "International"].includes(v.channel)
                        ? v.channel
                        : "Media",
                )
          }
        >
          {tx("View")} ›
        </button>
      ),
    });
  });
  rows.sort(
    (a, b) =>
      Number(!!b.need) - Number(!!a.need) ||
      (a.need ? (a.due ?? Infinity) - (b.due ?? Infinity) : b.day - a.day),
  );
  const [listOnly, showList] = useState(false);
  const q72=filter==="All" ? query.trim().toLocaleLowerCase() : "";
  const matches=rows.filter(x=>!q72||[x.from,x.text,tx(x.group)].some(v=>v.toLocaleLowerCase().includes(q72)))
  const pending = rows.filter((x) => x.need);
  const groups = buckets35(matches, s.today);
  const list = filter === "To answer" ? matches.filter(x=>x.need) : q72 ? matches : (groups[folder] ?? []);
  const p35 = Math.max(0, Math.min(index, Math.ceil(list.length / 6) - 1));
  const current =
      rows.find((x) => x.id === active) ??
      ((wide || (filter==="To answer" && !listOnly)) && !response ? list[p35 * 6] : undefined),
    next =
      pending.find((x) => x !== current) ??
      rows.find((x) => x !== current && x.unread);
  const focused=filter==="To answer" && !!current;
  function view(x: Row) {
    showList(false);
    answered("");
    pick(x.id, !wide && !active ? "Inbox" : undefined);
    if (x.unread) x.read?.();
  }
  const visible = list.slice(p35 * 6, p35 * 6 + 6);
  return (
    <>
      <div className="vSplit">
        <p>
          {pending.length} {tx("To answer")} ·{" "}
          {rows.filter((x) => x.unread).length} {tx("Unread")}
        </p>
        <button onClick={() => mark("all", true)} disabled={busy}>
          {tx("Mark all as read")}
        </button>
      </div>
      {controls}
      <div className="folders764">
          <div className="tabs31">
            {["To answer", "All"].map((k) => (
              <button
                key={k}
                aria-pressed={filter === k}
                onClick={() => {
                  answered("");
                  change(k);
                  showList(false);
                  page(0);
                  fold(0);
                  pick("");
                }}
              >
                {tx(k === "All" ? "All messages" : k)}{" "}
                {k === "All" ? "" : pending.length}
              </button>
            ))}
          </div>
      {filter==="All" && (wide||!active)&&<input className="search72" type="search" aria-label={ux("search")} placeholder={ux("search")} value={query} onChange={e=>{search(e.target.value);page(0);fold(0);pick("");answered("")}}/>}
      </div>
      <div className={"inbox31 mail764 " + (active ? "reading31 " : "") + (focused ? "focused764" : "")}>
        <section>
          {(filter === "To answer" || q72
            ? [""]
            : ["This week", "A week ago", "A month ago"]
          ).map((label, i) => (
            <div key={i}>
              {label && (
                <button
                  className="fold35"
                  aria-expanded={folder === i}
                  onClick={() => {
                    fold(folder === i ? -1 : i);
                    page(0);
                    pick("");
                    answered("");
                  }}
                >
                  {folder === i ? "▾" : "▸"} {tx(label)}{" "}
                  <b>{groups[i]?.length}</b>
                </button>
              )}
              {(!label || i === folder) && (
                <>
                  {visible.filter(x=>!focused || x!==current).map((x) => (
                    <button
                      key={x.id}
                      disabled={busy}
                      onClick={() => view(x)}
                      className={
                        "letter31 " + (current === x ? "current31" : "")
                      }
                    >
                      <small>{gameDay(x.day)}</small>
                      <b>
                        {x.need ? "🟡 " : x.unread ? "🟢 " : ""}
                        {x.from}
                      </b>
                      <span>{x.text}</span>
                      {x.need && x.due && (
                        <em className="deadline76">
                          {x.due === s.today
                            ? tx("Answer today")
                            : tx("Answer by") + " " + gameDay(x.due)}
                        </em>
                      )}
                    </button>
                  ))}
                  {!visible.length && (q72?tx("No results"):filter==="To answer" && rows.some(x=>x.unread)?<button className="option" onClick={()=>{change("All");fold(Math.max(0,groups.findIndex(g=>g.some(x=>x.unread))));page(0);pick("")}}>{tx("Unread")} · {rows.filter(x=>x.unread).length} ›</button>:tx("All caught up"))}
                  <Pager35
                    page={p35}
                    total={Math.ceil(list.length / 6)}
                    set={(n) => {
                      page(n);
                      pick("");
                      answered("");
                    }}
                  />
                </>
              )}
            </div>
          ))}
        </section>
        <article key={current?.id} className={current?.need?"question764":undefined}>
          <button
            className="vLink listBack34"
            onClick={() => {
              answered("");
              showList(true);
              pick("");
            }}
          >
            ‹ {tx("Inbox")}
          </button>
          {current ? (
            <>
              {current.need && <strong>{tx("Question {n} of {total}").replace("{n}",String(pending.indexOf(current)+1)).replace("{total}",String(pending.length))}</strong>}
              <p>
                {current.from} · {gameDay(current.day)}
              </p>
              <h3>{current.text}</h3>
              {current.body}
              {s.living &&
                catalogue
                  .filter((c) => current.text.includes(c.name))
                  .map((c) => <Team35 key={c.id} id={c.id} />)}
            </>
          ) : (
            response || (visible.length ? <p>{tx("Select a message")}</p> : null)
          )}
          {next && !q72 && (
            <button
              className="vLink"
              disabled={busy}
              onClick={() => {
                if (next.need) {
                  change("To answer");
                  page(Math.floor(pending.indexOf(next) / 6));
                }
                view(next);
              }}
            >
              {tx(next.need ? "Next question" : "Next new message")}{" "}
              {next.need ? "("+pending.filter(x=>x!==current).length+" "+tx("left")+")" : ""} ›
            </button>
          )}
        </article>
      </div>
    </>
  );
}

// A sandbox for testing eligibility without modifying the active save.
export function QuestionPreview({ s }: { s: Slot }) {
  const [traits, choose] = useState(s.stories?.traits ?? []),
    [festival, set] = useState(s.stories?.festival ?? "None");
  const [age, ages] = useState(ageOf(s)),
    [nation, country] = useState(s.profile!.nation),
    [pos, role] = useState(s.career!.bio.position);
  const [items, preview] = useState<string[]>([]),
    [number, roll] = useState(0);
  const { local, controls } = useStoryLanguage(items);
  return (
    <details className="lab31">
      <summary>{tx("Your player and his questions")}</summary>
      <p>Preview only. This leaves your career and inbox unchanged.</p>
      <label>
        {tx("Age")}
        <input
          type="number"
          min={16}
          max={45}
          value={age}
          onChange={(e) => ages(+e.target.value)}
        />
      </label>
      <label>
        {tx("Nationality")}
        <select value={nation} onChange={(e) => country(e.target.value)}>
          {countries.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        {tx("Position")}
        <select
          value={pos}
          onChange={(e) => role(e.target.value as typeof pos)}
        >
          {roles.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <Character31
        traits={traits}
        festival={festival}
        set={(t, f) => {
          choose(t);
          set(f);
        }}
      />
      <button
        disabled={traits.length !== 2 || age < 16 || age > 45}
        onClick={async () => {
          if (!(await prepareLetters())) return;
          const mock = {
            ...s,
            seed: (s.seed + number) >>> 0,
            retired: false,
            profile: { ...s.profile!, nation, age: age - (s.year - 2026) },
            career: { ...s.career!, bio: { ...s.career!.bio, position: pos } },
            stories: identity31(s, traits, festival, false),
          };
          const result = storiesAfter(mock);
          preview(result.stories!.box.map((x) => letterText(result, x)!.text));
          roll(number + 1);
        }}
      >
        {tx("Get his next questions")}
      </button>
      {controls}
      {items.map((x, i) => (
        <p key={i}>{local(x)}</p>
      ))}
    </details>
  );
}
