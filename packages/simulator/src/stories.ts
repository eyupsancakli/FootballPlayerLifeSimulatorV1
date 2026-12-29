import {enabled767,expire767,message767,trainingId767,validTraining767,type TrainingStory} from "./choices767.ts"
import { fixtureDay } from "./calendar.ts";
import type { Slot } from "./engine.ts";
import { ageOf, trainingOf, weakest, overall } from "./training.ts";
import { lifeOf, preferences, copyLife, applyLife } from "./life.ts";
import { change } from "./academy.ts";
import { personalPayment } from "./finance.ts";
import { clubFor, canonical, characters } from "./start.ts";
import { condition } from "./medical.ts";
import { capBook } from "./circuit.ts";
import { schedule, other } from "./competitions.ts";
export const traits31 = [
  ...characters,
  "Joker",
  "Hot-headed",
  "Homebody",
  "Curious",
];
export const festivals = ["None", "Christmas", "Eid", "Both"];
type Effects = Record<string, number>;
type Question = {
  id: number;
  category: string;
  group?: string;
  sender: string;
  text: string;
  variants: string[];
  answers: { text: string; effects: Effects }[];
  default: number;
  days: number;
  when: string;
  how_often: string;
};
type Culture = {
  nations: Record<string, Record<string, string>>;
  moving_holidays: { date: string; event: string; days: number }[];
};
export type Letter = {
  id: number;
  day: number;
  due: number;
  v: number;
  rival: string;
  previous?: number;
  choice?: number;
  auto?: boolean;
  reaction?: string;
  read?: boolean;
};
export type Stories = {
  training767?: TrainingStory;
  pause767?: boolean;
  interest?: number;
  traits: string[];
  festival: string;
  setup: boolean;
  day: number;
  box: Letter[];
  asked: Record<number, [number, number]>;
  senders: string[];
  later: { day: number; id: number; key: string; value: number }[];
};
export function identity31(
  s: Slot,
  traits = [s.career!.bio.character] as string[],
  festival = "None",
  setup = true,
): Stories {
  return {
    traits,
    festival,
    setup,
    day: s.today - 7,
    box: [],
    asked: {},
    senders: [],
    later: [],
  };
}
export const pending31 = (s: Slot) =>
  s.stories?.box.filter((x) => x.choice === undefined) ?? [];
export const unread31 = (s: Slot) =>
  Number(message767(s)?.read===false)+(s.stories?.box.filter((x) => x.choice !== undefined && !x.read).length ?? 0);
let questions: Question[] = [],
  culture: Culture;
const rules = new Map<number, ((who: Record<string, any>) => boolean)[]>();
export function installPack([q, c]: [Question[], Culture]) {
  questions = q;
  culture = c;
  for (const x of q)
    rules.set(
      x.id,
      x.when
        .split(" ")
        .filter(Boolean)
        .map((part) => {
          const m = /^(\w+)(>=|<=|!=|=|>|<)(.+)$/.exec(part);
          if (!m) return () => false;
          const [, k, op, y] = m as unknown as string[];
          const value = y!.replaceAll("_", " ");
          return (p) => {
            const a = p[k!];
            if (a === undefined) return false;
            const b =
              value === "None" && !Array.isArray(a)
                ? null
                : value === "True"
                  ? true
                  : value === "False"
                    ? false
                    : isNaN(+value)
                      ? value
                      : +value;
            if (Array.isArray(a)) return a.includes(b) === (op === "=");
            return op === "="
              ? a === b
              : op === "!="
                ? a !== b
                : op === ">"
                  ? a > Number(b)
                  : op === "<"
                    ? a < Number(b)
                    : op === ">="
                      ? a >= Number(b)
                      : a <= Number(b);
          };
        }),
    );
}
export function letterText(s: Slot, x: Letter) {
  const q = questions[x.id - 1];
  if (!q) return;
  const country = canonical(s.profile!.nation),
    values: Record<string, string> = {
      ...culture.nations[country],
      country,
      rival: x.rival,
    };
  const fill = (t: string) =>
    t.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? country);
  return {
    sender: q.sender,
    category: q.category,
    text: fill([q.text, ...q.variants][x.v] ?? q.text),
    answers: q.answers.map((a) => fill(a.text)),
  };
}
function context(s: Slot, t: Stories) {
  const b = s.career!.bio,
    l = lifeOf(s),
    a = s.academy,
    nation = canonical(s.profile!.nation),
    ev: string[] = [],
    date = new Date(s.today * 86400000),
    month = date.getUTCMonth() + 1,
    md = month * 100 + date.getUTCDate(),
    r = s.reports[0];
  if (md >= 1208 && md <= 1226) ev.push("christmas");
  if (md >= 1228 || md <= 105) ev.push("newyear");
  if (month === 1 || month === 7 || month === 8) ev.push("window");
  if (month === 7 || (month === 8 && md <= 810)) ev.push("preseason");
  if (month === 5) ev.push("seasonend");
  if (month === 6) ev.push("summer");
  if (
    s.year > 2026 &&
    s.today >= fixtureDay(s.year, 0) - 3 &&
    t.day < fixtureDay(s.year, 0) - 3
  )
    ev.push("birthday");
  for (let i = -6; i <= 0; i++)
    if (
      new Date((s.today + i) * 86400000).toISOString().slice(5, 10) ===
      culture.nations[nation]?.day
    )
      ev.push("natday");
  for (const h of culture.moving_holidays) {
    const d = s.today - Date.parse(h.date) / 86400000;
    if (d >= 0 && d < h.days + 6) ev.push(h.event);
  }
  if (s.year > 2026 && s.career!.signed === s.year && s.games === 0)
    ev.push("newcoach");
  if (r && r.day > t.day) {
    if (r.goals) ev.push("goal");
    if (!r.rating) ev.push("bench");
    if (r.rating >= 8) ev.push("topgame");
    if (r.rating && r.rating < 6) ev.push("badgame");
    if (r.home !== r.away) ev.push(r.home > r.away ? "win" : "loss");
  }
  if (s.energy < 55) ev.push("tired");
  if (
    s.reports.length >= 4 &&
    s.reports.slice(0, 4).every((x) => x.rating && !x.goals)
  )
    ev.push("drought");
  const board = s.top ? schedule(s) : undefined,
    next = board?.upcoming[0],
    rival = next && board ? clubFor(other(next, board.club.id)) : undefined;
  if (board) {
    if (board.rank <= 3) ev.push("top");
    if (board.rank > board.league.rows.length - 3) ev.push("bottom");
    if (board.league.rows.slice(0, 2).some((x) => x.id === rival?.id))
      ev.push("nextbig");
  }
  if (next && next.day - s.today >= 12) ev.push("long");
  return {
    rival: rival?.name ?? "",
    nation,
    ev,
    month,
    age: ageOf(s),
    char: t.traits,
    fest: t.festival === "Both" ? ["Both", "Christmas", "Eid"] : [t.festival],
    hurt: condition(s) === "Fit" ? null : true,
    position:
      b.position === "GK" || b.position === "ST"
        ? b.position
        : b.position.endsWith("B")
          ? "DF"
          : b.position.endsWith("W")
            ? "WG"
            : "MF",
    family: l.family,
    friends: l.friends,
    children: l.children,
    love: l.partner ? "Partner" : null,
    looking: preferences[l.preference],
    agent: s.market && s.market.agent !== "No agent" ? s.market.agent : null,
    wage: s.weeklyWage / 100,
    cash: s.balance / 100,
    trust: b.trust,
    fame: b.fame,
    energy: s.energy,
    balance: trainingOf(s).balance,
    years: s.year - 2026,
    caps: capBook(s).senior,
    captain: !!s.circuit?.captain,
    abroad: clubFor(s.career!.active.id)?.country !== nation,
    second: s.circuit?.second ?? null,
    target: a?.target ?? null,
    tired: a?.tired,
    confidence_low: a ? a.mind.confidence! < 8 : undefined,
  };
}
function dice(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
import {activeRival,questionLoad766} from "./rival766.ts"
function ask(s: Slot, t: Stories) {
  // Public attention fades towards recent performances, not a fixed celebrity level.
  // Settle only elapsed weeks, independent of how often the Inbox is opened.
  const weeks = Math.min(12, Math.floor((s.today - t.day) / 7));
  const b = s.career!.bio;
  const recent = s.reports
    .slice(0, 8)
    .filter((x) => x.rating && s.today - x.day <= 84);
  const form =
    recent.reduce((n, x) => n + x.rating - 6.5, 0) / Math.max(4, recent.length);
  const audience = Math.min(
    85,
    10 +
      Math.log2(1 + s.weeklyWage / 50000) * 6 +
      recent.length * 2 +
      Math.max(0, form) * 12,
  );
  b.fame += (audience - b.fame) * (1 - Math.pow(0.977, weeks));
  b.morale += (60 + form * 6 - b.morale) * (1 - Math.pow(0.94, weeks));
  const p = context(s, t),
    rand = dice(s.seed ^ Math.imul(s.today, 7919)),
    pool = questions.filter((q) => {
      if (
        (q.category === "Love" && p.age < 18) ||
        t.senders.includes(q.sender) ||
        (q.text.includes("{rival}") && !p.rival) ||
        (!culture.nations[p.nation] && q.text.includes("{"))
      )
        return false;
      const last = t.asked[q.id];
      if (
        last &&
        s.today - last[0] <
          (q.how_often === "often" ? 183 : q.how_often === "year" ? 350 : 2920)
      )
        return false;
      return rules.get(q.id)!.every((test) => test(p));
    });
  // Pace the inbox by the distinct stories already experienced in this save.
  const breadth = Object.keys(t.asked).length;
  let count = 0;
  for (let d = t.day + 7; d <= s.today && count < 5; d += 7) {
    const x = rand();
    if (breadth >= 850) count += x < 0.14 ? 0 : x < 0.9 ? 1 : 2;
    else if (breadth >= 350) count += x < 0.54 ? 1 : 2;
    else count += x < 0.12 ? 1 : x < 0.52 ? 2 : x < 0.88 ? 3 : 4;
  }
  // Reserve an ordinary question slot. Existing deadlines and sender cooldowns still apply.
  const offer=enabled767(s)&&!t.training767&&!t.setup&&!t.asked[trainingId767]&&
    s.today>=fixtureDay(2026,0)+7&&condition(s)==="Fit"&&!s.pending&&
    !t.box.some(x=>x.choice===undefined&&x.due<=s.today+1)
  if(activeRival(s)||offer||(enabled767(s)&&t.training767?.status==="waiting")||message767(s))count=Math.min(count,Math.max(0,3-questionLoad766(s)))
  const open =
    t.box.filter((x) => x.choice === undefined).length +
    Number(!!s.media?.pending) +
    Number(s.life?.pending !== undefined) +
    Number((s.academy?.question ?? -1) >= 0);
  for (let i = 0; i < Math.min(count, 5, 9 - open); i++) {
    const all = pool.filter(
      (x) => !t.senders.includes(x.sender) && t.asked[x.id]?.[0] !== s.today,
    );
    if (!all.length) break;
    const f = rand(),
      event = !i && rand() < 0.6;
    const unseen = all.filter((x) => !t.asked[x.id]);
    // Fall back to the least recently seen eligible stories only after exhaustion.
    const candidates = unseen.length
      ? unseen
      : all.sort((a, b) => t.asked[a.id]![0] - t.asked[b.id]![0]).slice(0, 12);
    const group = candidates.filter((q) =>
      event
        ? /ev=|hurt/.test(q.when)
        : f < 0.4
          ? /char=|nation=|age|position=/.test(q.when)
          : f < 0.56
            ? q.how_often === "often"
            : !/char=|nation=|age|position=/.test(q.when) &&
              q.how_often !== "often",
    );
    // Occasionally return to a specific decision with the same person.
    // Keep the normal eligibility rules and leave match-triggered slots alone.
    let previous: number | undefined;
    let thread: Question[] = [];
    if (!i && !event && f < 0.65 && unseen.length) {
      for (const prior of t.box) {
        const elapsed = s.today - prior.day;
        if (
          elapsed < 21 ||
          elapsed > 120 ||
          (enabled767(s)&&prior.id===trainingId767) ||
          prior.auto ||
          prior.choice === undefined ||
          prior.choice < 0 ||
          t.box.some((x) => x.previous === prior.id && x.choice !== -1)
        )
          continue;
        const origin = questions[prior.id - 1];
        const answer = origin?.answers[prior.choice];
        if (!answer || !origin?.group) continue;
        const themes = Object.keys(answer.effects).filter((key) =>
          arcs.has(key),
        );
        if (!themes.length) continue;
        thread = unseen.filter(
          (next) =>
            next.sender === origin.sender &&
            next.group === origin.group &&
            next.category === origin.category &&
            next.answers.some((a) => themes.some((k) => a.effects[k])),
        );
        if (thread.length) {
          previous = prior.id;
          break;
        }
      }
    }
    const bucket = thread.length ? thread : group.length ? group : candidates,
      personal = bucket.filter((x) => x.when.includes("char=")),
      choices =
        personal.length && f < 0.4 && !event && rand() < 0.35
          ? personal
          : bucket,
      recentGroups = new Set(
        t.box.slice(0, 3).map((x) => questions[x.id - 1]?.group),
      ),
      different = thread.length
        ? []
        : choices.filter((x) => !recentGroups.has(x.group)),
      varied = different.length ? different : choices,
      normal = varied[Math.floor(rand() * varied.length)]!,
      q = (!i&&offer&&!thread.length?all.find(item=>item.id===trainingId767):undefined)??normal,
      last = t.asked[q.id],
      v = last ? (last[1] + 1) % (q.variants.length + 1) : 0;
    t.box.unshift({
      id: q.id,
      ...(previous ? { previous } : {}),
      day: s.today,
      due: s.today + q.days,
      v,
      rival: p.rival,
    });
    t.asked[q.id] = [s.today, v];
    t.senders = [q.sender, ...t.senders.slice(0, 3)];
  }
  t.day += Math.floor((s.today - t.day) / 7) * 7;
}
const good = (k: string, v: number) =>
  k === "injury" || k === "tired" || k.startsWith("wear:") ? v < 0 : v > 0;
const hold: Record<string, string> = {
  Family: "family",
  Friends: "friends",
  Love: "closeness",
  Team: "teammates",
  Coach: "trust",
  Career: "trust",
  Media: "fame",
  Health: "care",
};
function modify(s: ReturnType<typeof copyLife>, k: string, v: number) {
  const b = s.career.bio;
  const value = (
    { energy: s.energy, balance: s.training.balance, ...s.life, ...b } as any
  )[k];
  if (k === "fame" && v > 0) v *= 0.38;
  if (k === "morale" && v > 0) v *= 0.65;
  if (typeof value === "number")
    v *= Math.min(1, (v > 0 ? 100 - value : value) / 25);
  if (k === "skill") {
    const key = weakest(b);
    v = Math.max(1 - b.attributes[key]!, v);
    if (s.academy) change(s, { [key]: v });
    else applyLife(s, { skill: v });
    b.rating = overall(b.attributes, b.position, b.legs);
    s.training.peak = Math.max(s.training.peak, b.rating);
  } else if (
    [
      "meet",
      "balance",
      "energy",
      "family",
      "friends",
      "closeness",
      "coaching",
      "wage",
      "trust",
      "fame",
      "care",
      "injury",
      "focus",
      "morale",
      "teammates",
    ].includes(k)
  )
    applyLife(s, { [k]: v });
  else if (k === "offer")
    s.stories!.interest = Math.min(
      25,
      Math.max(-25, (s.stories!.interest ?? 0) + v),
    );
  else if (k === "rush" && s.sheet) return;
  else if (s.academy) change(s, { [k]: v });
}
const SAY: Record<string, string[][]> = {
  trust: [
    ["The coach nods.", "The coach noticed it.", "The coach remembers this."],
    [
      "The coach raises an eyebrow.",
      "The coach says nothing. That is not good.",
      "The coach writes something down.",
    ],
  ],
  teammates: [
    [
      "The team likes it.",
      "The dressing room laughs with you.",
      "Somebody saves you a seat in the bus.",
    ],
    [
      "The team goes quiet.",
      "The others talk about it.",
      "Nobody saves you a seat in the bus.",
    ],
  ],
  fame: [
    [
      "People talk about you.",
      "The fans like it.",
      "Your name is on more phones today.",
    ],
    ["The fans shrug.", "It gets quiet around your name."],
  ],
  morale: [
    ["You smile all day.", "You feel good.", "You sing in the shower."],
    ["It hurts a little.", "Your smile is gone for now."],
  ],
  energy: [
    ["You feel fresh.", "You sleep like a stone."],
    ["Your legs are heavy.", "You are tired now."],
  ],
  care: [
    ["Your body says thank you.", "You feel strong."],
    ["Your body complains.", "Your trousers are a little tight."],
  ],
  focus: [
    ["Your head is clear.", "You think only about the ball."],
    ["Your head is somewhere else.", "You forget where your boots are."],
  ],
  injury: [
    ["A muscle pulls a little.", "Something in your leg makes a noise."],
    ["Your muscles feel loose.", "The physio is happy."],
  ],
  wage: [["A little money comes in."], ["Your wallet is lighter."]],
  family: [
    ["Your family is happy.", "At home they tell it to everybody."],
    ["At home it is quiet.", "Your family hoped for more."],
  ],
  friends: [
    ["Your friends laugh with you.", "Your friends feel close again."],
    [
      "Your friends make plans without you.",
      "Your friends say it is fine. It is not.",
    ],
  ],
  closeness: [
    ["You two are close.", "A long hug."],
    ["A short answer, a closed door.", "You sleep on the sofa."],
  ],
  balance: [
    ["Life feels lighter.", "You breathe out."],
    ["Life feels heavy.", "Too many things at once."],
  ],
  skill: [["The ball obeys a little more."], ["The ball obeys a little less."]],
};
const arcs = new Set([
  "trust",
  "family",
  "friends",
  "closeness",
  "teammates",
  "care",
  "focus",
]);
function decide(
  s: ReturnType<typeof copyLife>,
  x: Letter,
  choice: number,
  auto: boolean,
) {
  const q = questions[x.id - 1]!,
    rng = dice(s.seed ^ Math.imul(x.id, 48947) ^ x.day),
    luck = rng(),
    effects: Effects = q.answers[choice]!.effects;
  // Reinforce a repeated commitment once, with a bounded relationship effect.
  const prior =
    x.previous &&
    s.stories!.box.find((a) => a.id === x.previous && a.day < x.day);
  if (
    !auto &&
    prior &&
    !prior.auto &&
    prior.choice !== undefined &&
    prior.choice >= 0
  ) {
    const before = questions[prior.id - 1]?.answers[prior.choice]?.effects;
    const shared = Object.keys(effects).find(
      (k) => arcs.has(k) && effects[k]! > 0 && (before?.[k] ?? 0) > 0,
    );
    if (shared) modify(s, shared, 1);
  }
  const changes = Object.entries(effects).sort(
    (a, b) => Math.abs(b[1]) - Math.abs(a[1]),
  );
  const late =
    luck >= 0.28 && rng() < 0.2
      ? changes.find(
          ([k, v]) =>
            good(k, v) && !["meet", "rush", "stop", "offer"].includes(k),
        )
      : undefined;
  for (const pair of changes) {
    const [key, v] = pair,
      positive = good(key, v),
      value =
        v *
        (luck < 0.14
          ? positive
            ? 1.6
            : 0.6
          : luck < 0.28
            ? positive
              ? 0.4
              : 1.3
            : 0.8 + randScale(rng)) *
        (positive && auto ? 0.5 : 1);
    if (pair === late && !(q.id===trainingId767 && enabled767(s) && !auto && !s.stories!.training767))
      s.stories!.later.push({
        day: s.today + 10 + Math.floor(rng() * 12),
        key,
        value: rng() < 0.3 ? -value : value,
        id: q.id,
      });
    else modify(s, key, value);
  }
  if (auto) modify(s, hold[q.category] ?? "morale", -2);
  x.choice = choice;
  x.auto = auto;
  x.read = !auto;
  const words = changes
    .filter((a) => a !== late)
    .flatMap(([k, v]) => {
      const phrases = SAY[k]?.[v > 0 ? 0 : 1];
      return phrases?.length
        ? [phrases[Math.floor(rng() * phrases.length)]]
        : [];
    })
    .slice(0, 2);
  x.reaction = auto
    ? "Decided without you"
    : words.join(" ") ||
      (late
        ? "You’ll hear more about this soon."
        : "You’re still thinking about it on the way home.");
}
function randScale(r: () => number) {
  return r() * 0.4;
}
export function storiesAfter(
  slot: Slot,
  answer?: { day: number; id: number; choice: number },
): Slot {
  slot=expire767(slot)
  if (!slot.career || !slot.profile || !questions.length || slot.retired)
    return slot;
  const base = slot.stories ?? identity31(slot);
  const story=base.training767
  const due=enabled767(slot)&&story?.status==="waiting"&&slot.today>=story.due

  if (
    !answer &&
    slot.stories &&
    !due && slot.today < base.day + 7 &&
    !base.box.some((x) => x.choice === undefined && x.due < slot.today) &&
    !base.later.some((x) => x.day <= slot.today)
  )
    return slot;
  const s = copyLife(slot),
    t = (s.stories = {
      ...base,
      asked: { ...base.asked },
      box: base.box.map((x) => ({ ...x })),
      later: [...base.later],
    });
  if (s.academy) s.academy = structuredClone(s.academy);
  if (answer) {
    const x = t.box.find(
      (x) =>
        x.id === answer.id &&
        x.day === answer.day &&
        x.choice === undefined &&
        x.due >= s.today,
    );
    if (!x || ![0, 1].includes(answer.choice)) return slot;
    decide(s, x, answer.choice, false);
    if(enabled767(s)&&x.id===trainingId767&&!t.training767&&s.today<=x.day+5){
      t.training767={version:1,id:trainingId767,sent:x.day,answered:s.today,club:s.career.active.id,
        choice:answer.choice===0?0:1,due:s.today+84,expires:s.today+126,status:"waiting"}
    }
    s.revision++;
  } else {
    for (const x of t.box)
      if (x.choice === undefined && s.today > x.due)
        decide(s, x, questions[x.id - 1]!.default, true);
    for (const l of t.later)
      if (l.day <= s.today) {
        modify(s, l.key, l.value);
        t.box.unshift({
          day: s.today,
          id: l.id,
          previous: l.id,
          v: t.asked[l.id]?.[1] ?? 0,
          rival: t.box.find((x) => x.id === l.id)?.rival ?? "",
          choice: -1,
          due: s.today,
          reaction: good(l.key, l.value)
            ? "Good news. Your choice paid off."
            : "There’s been a setback since we spoke.",
        });
      }
    t.later = t.later.filter((x) => x.day > s.today);
    // Resolve before filling optional slots. Only a manual choice starts this story.
    if(due&&!s.pending&&condition(s)==="Fit"&&questionLoad766(s)<3&&
       !t.box.some(x=>x.choice===undefined&&x.due<=s.today+1)&&
       (!s.top||schedule(s).upcoming[0]?.day!==s.today)){
      if(story.choice===0)modify(s,"trust",3)
      else modify(s,"care",6)
      t.training767={...story,status:"resolved",day:s.today,read:false}
    }
    if (s.today !== s.media?.start35 && s.today >= t.day + 7) ask(s, t);
  }
  t.box = t.box.filter((x, i) => i < 45 || x.choice === undefined);
  return personalPayment(slot, s, false);
}
export function validStories(s: Slot) {
  const t = s.stories;
  if (t === undefined) return true;
  const num = (n: number, max = 100000) =>
    Number.isInteger(n) && n >= 0 && n <= max;
  const id = (n: number) => num(n, 2011) && n > 0;
  return !!(
    s.profile &&
    s.career &&
    t &&
    validTraining767(s) &&
    Array.isArray(t.traits) &&
    t.traits.length >= 1 &&
    t.traits.length <= 2 &&
    new Set(t.traits).size === t.traits.length &&
    t.traits.every((x) => traits31.includes(x)) &&
    festivals.includes(t.festival) &&
    typeof t.setup === "boolean" &&
    num(t.day, s.today) &&
    Math.abs(t.interest ?? 0) <= 25 &&
    Array.isArray(t.senders) &&
    t.senders.length <= 4 &&
    t.senders.every((x) => typeof x === "string") &&
    t.asked &&
    Object.entries(t.asked).every(
      ([key, v]) =>
        id(Number(key)) &&
        Array.isArray(v) &&
        num(v[0], s.today) &&
        num(v[1], 100),
    ) &&
    Array.isArray(t.box) &&
    t.box.length <= 55 &&
    t.box.every(
      (x) =>
        x &&
        id(x.id) &&
        num(x.day, s.today) &&
        num(x.due) &&
        x.due >= x.day &&
        num(x.v, 100) &&
        (x.previous === undefined || id(x.previous)) &&
        typeof x.rival === "string" &&
        (x.choice === undefined || [-1, 0, 1].includes(x.choice)) &&
        (x.reaction === undefined || typeof x.reaction === "string"),
    ) &&
    pending31(s).length <= 9 &&
    Array.isArray(t.later) &&
    t.later.length <= 50 &&
    t.later.every(
      (x) =>
        x &&
        id(x.id) &&
        num(x.day) &&
        typeof x.key === "string" &&
        /^[a-zA-Z]+(:[a-zA-Z]+)?$/.test(x.key) &&
        !["constructor", "prototype"].includes(x.key) &&
        Number.isFinite(x.value) &&
        Math.abs(x.value) < 1000,
    )
  );
}
