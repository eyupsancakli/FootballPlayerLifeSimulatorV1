import { stream } from "./match.ts";
import type { Slot } from "./engine.ts";
import { clubFor } from "./start.ts";
import { personalPayment } from "./finance.ts";
import type { MarketCommand } from "./market.ts";
type Effect = Partial<
  Record<
    | "fame"
    | "trust"
    | "teammates"
    | "focus"
    | "morale"
    | "energy"
    | "fans"
    | "press"
    | "standing",
    number
  >
>;
function question(
  channel: string,
  prompt: string,
  a: string,
  x: Effect,
  b: string,
  y: Effect,
) {
  return {
    channel,
    prompt,
    a: { label: a, effects: x },
    b: { label: b, effects: y },
  };
}
export const mediaQuestions: Record<string, ReturnType<typeof question>> = {
  tactics: question(
    "Press conference",
    "A reporter questions the manager’s tactics. Do you agree?",
    "Criticise the tactics",
    { fame: 8, trust: -15, press: 5, fans: -3 },
    "Defend the manager",
    { trust: 6, fame: -2, standing: 2 },
  ),
  abuse: question(
    "Social",
    "Supporters are tagging you in angry posts after the defeat.",
    "Reply publicly",
    { fame: 5, focus: -8, press: 3, fans: -5 },
    "Delete the app for a while",
    { focus: 6, fame: -4 },
  ),
  hospital: question(
    "Community",
    "The local hospital invites you to the children’s ward.",
    "Visit the ward",
    { morale: 6, fame: 3, energy: -4, fans: 6 },
    "Send a signed shirt",
    { fame: 1, morale: -2, fans: 1 },
  ),
  fight: question(
    "Dressing room",
    "Two teammates are pushing each other after training.",
    "Step between them",
    { teammates: 8, energy: -3 },
    "Stay out of it",
    { focus: 3, teammates: -4 },
  ),
  senior: question(
    "Interview",
    "A senior teammate has criticised your work rate on air.",
    "Answer back",
    { morale: 5, teammates: -10, standing: -3 },
    "Take it on the chin",
    { teammates: 5, morale: -6, standing: 2 },
  ),
  mentor: question(
    "Dressing room",
    "A younger player wants help with extra training.",
    "Stay back to help",
    { teammates: 6, energy: -4, trust: 2 },
    "Protect your rest day",
    { energy: 4, teammates: -2 },
  ),
  transfer: question(
    "Interview",
    "A journalist asks whether you would listen to other clubs.",
    "Invite approaches",
    { fame: 5, trust: -6, fans: -4, press: 4 },
    "Pledge loyalty",
    { trust: 4, fans: 5, press: -2 },
  ),
  film: question(
    "Television",
    "A director offers five weeks of gross wages for a cameo. You keep 55%.",
    "Take the cameo",
    { fame: 8, energy: -6, press: 3 },
    "Keep training",
    { trust: 4, focus: 3 },
  ),
  credit: question(
    "Interview",
    "The broadcaster wants to replay your goal involvement. Who gets the credit?",
    "Talk through my technique",
    { fame: 4, press: 4, teammates: -2 },
    "Credit the team",
    { teammates: 6, standing: 3 },
  ),
  bench: question(
    "Press conference",
    "A journalist asks about your lack of minutes.",
    "Ask publicly for a chance",
    { trust: -5, fame: 4, press: 3 },
    "Keep it in the dressing room",
    { trust: 4, focus: 2, press: -2 },
  ),
  academy: question(
    "Interview",
    "A local paper wants to document your academy journey.",
    "Invite the cameras",
    { press: 5, fame: 3, focus: -4 },
    "Keep a low profile",
    { focus: 4, press: -2 },
  ),
  farewell: question(
    "Interview",
    "The local radio host asks when you plan to retire.",
    "Talk about my legacy",
    { standing: 4, fans: 3, focus: -3 },
    "Focus on the next game",
    { trust: 3, focus: 4, press: -2 },
  ),
  podcast: question(
    "Social",
    "A fan podcast asks for a story from the team bus.",
    "Tell an embarrassing story",
    { fans: 4, teammates: -5, press: 3 },
    "Share a favourite chant",
    { fans: 2, teammates: 2 },
  ),
  sponsor: question(
    "Community",
    "A supporters’ group needs a speaker on your day off.",
    "Meet the fans",
    { fans: 5, energy: -3 },
    "Record a video",
    { fans: 1, focus: 2 },
  ),
  captain: question(
    "Dressing room",
    "The captain asks you to address the squad.",
    "Set higher standards",
    { trust: 5, teammates: -3 },
    "Listen to the squad",
    { teammates: 5, morale: 2 },
  ),
  photo: question(
    "Social",
    "A private team photo is being shared online.",
    "Ask fans to remove it",
    { teammates: 4, press: -3 },
    "Join the jokes",
    { fans: 3, teammates: -4 },
  ),
  charity: question(
    "Community",
    "The club needs volunteers for a school visit.",
    "Coach the class",
    { standing: 4, energy: -4 },
    "Donate kit",
    { fans: 2 },
  ),
  pressure: question(
    "Press conference",
    "Fans want a promise for the next fixture.",
    "Promise a win",
    { fans: 5, press: 4, focus: -3 },
    "Avoid predictions",
    { focus: 4, press: -2 },
  ),
};
type Story = { read?: boolean; day: number; channel: string; text: string };
export type Media = {
  journal35?: Story[];
  start35?: number;
  fans: number;
  press: number;
  standing: number;
  feed: Story[];
  recent: { key: string; match: number }[];
  pending?: { key: string; id: number; day: number };
  due?: number;
};
export type MediaCommand = { kind: "media"; id: number; yes: boolean };
const bound = (n: number) => Math.min(100, Math.max(0, n));
export const mediaOf = (s: Slot): Media =>
  s.media ?? {
    fans: 50,
    press: 50,
    standing: s.career?.bio.fame ?? 0,
    feed: [],
    recent: [],
  };
export function publish(s: Slot, channel: string, text: string): Slot {
  const m = mediaOf(s);
  return {
    ...s,
    media: {
      ...m,
      feed: [{ channel, text, day: s.today }, ...m.feed].slice(0, 60),
    },
  };
}
export const expectation = (s: Slot) =>
  s.career!.bio.fame >= 60 ? 7 : s.career!.bio.fame >= 30 ? 6.7 : 6.4;
export function coverMatch(s: Slot): Slot {
  if (!s.career) return s;
  const r = s.reports[0]!,
    d = r.detail!,
    b = s.career.bio,
    m = { ...mediaOf(s) },
    id = s.reports.length;
  const pens = r.fixture?.pens,
    margin = pens ? pens[0] - pens[1] : r.home - r.away;
  const played = d.off > d.on,
    target = expectation(s);
  const performance = !played
    ? 0
    : d.red
      ? -4
      : r.rating >= target + 1
        ? 4
        : r.rating >= target
          ? 2
          : r.rating < target - 0.5
            ? -3
            : -1;
  const rival = r.fixture ? clubFor(r.fixture.rival)?.name : "the opposition";
  const line =
    clubFor(s.career.active.id)!.name +
    " " +
    r.home +
    "–" +
    r.away +
    " " +
    rival +
    (pens ? " (" + pens.join("–") + " on penalties)" : "");
  const detail = !played
    ? "No minutes for " + s.playerName
    : s.playerName +
      " · " +
      (d.off - d.on) +
      " min · " +
      r.goals +
      (r.goals === 1 ? " goal · " : " goals · ") +
      r.assists +
      (r.assists === 1 ? " assist · " : " assists · ") +
      r.rating.toFixed(1) +
      (d.red ? " · sent off" : d.injury ? " · injured" : "");
  m.fans = bound(
    50 + (m.fans - 50) * 0.92 + performance + (played ? Math.sign(margin) : 0),
  );
  m.standing = bound(m.standing * 0.96 + 0.04 * b.fame + performance * 0.45);
  m.press = 50 + (m.press - 50) * 0.94;
  m.pending = undefined;
  m.recent = m.recent.filter((x) => id - x.match <= 10);
  if (id % 2 === 1 || !s.media) {
    const pool = [
      ...(margin < 0 ? ["abuse"] : []),
      ...(!played &&
      !(s.career.active.kind === "Player-coach" && s.games % 3 === 0) &&
      (d.sheet?.status === "Bench" || d.sheet?.status === "Not selected")
        ? ["bench"]
        : []),
      ...(r.goals + r.assists ? ["credit"] : []),
      ...(b.fame > 40 && s.weeklyWage ? ["film"] : []),
      ...(b.mode === "Academy" && s.year < 2029 ? ["academy"] : []),
      ...(b.mode === "Last dance" && s.legacy?.farewell !== s.year
        ? ["farewell"]
        : []),
      "hospital",
      "fight",
      "senior",
      ...(!s.market?.agreed && !s.career.future && s.legacy?.farewell !== s.year
        ? ["transfer"]
        : []),
      "podcast",
      "sponsor",
      "captain",
      "photo",
      "pressure",
      "charity",
      "tactics",
      ...(s.year - 2026 + s.profile!.age >= 19 ? ["mentor"] : []),
    ];
    // Separate deterministic draws keep media independent of match RNG.
    const offset = Math.floor(
      stream(s.seed ^ Math.imul(id, 0x45d9f3b)).random() * pool.length,
    );
    const key =
      id === 1 || !s.media
        ? "tactics"
        : [...pool.slice(offset), ...pool.slice(0, offset)].find(
            (k) => !m.recent.some((x) => x.key === k),
          )!;
    m.pending = { id, key, day: s.today };
    m.recent = [{ match: id, key }, ...m.recent];
  }
  let out = publish(
    { ...s, media: m },
    "Match report",
    line +
      (s.legacy?.farewell === s.year && !r.fixture?.travel
        ? " · Sold out"
        : "") +
      " · " +
      detail,
  );
  const reaction = !played
    ? "Hope we see " + s.playerName + " back on the pitch soon."
    : d.red
      ? "That dismissal hurt us. We need more discipline."
      : performance >= 4
        ? "What a performance from " + s.playerName + "!"
        : performance > 0
          ? "That’s the standard we want from " + s.playerName + "."
          : "We need more from " + s.playerName + " next time.";
  out = publish(out, "Supporter", reaction);
  if (m.due && id >= m.due) {
    const positive = played && performance > 0;
    out = publish(
      {
        ...out,
        media: {
          ...out.media!,
          due: undefined,
          standing: bound(m.standing + (positive ? 3 : -3)),
        },
      },
      "Controversy",
      positive
        ? "Strong showing shifts attention away from the tactics row."
        : "Questions linger over the public split with the manager.",
    );
  }
  return out;
}
export function answerMedia(s: Slot, c: MediaCommand): Slot | undefined {
  const p = s.media?.pending;
  if (!p || !s.career || p.id !== c.id || typeof c.yes !== "boolean") return;
  const q = mediaQuestions[p.key]!,
    choice = c.yes ? q.a : q.b,
    e = choice.effects;
  const bio = { ...s.career.bio },
    media = { ...s.media!, pending: undefined };
  const changes: string[] = [];
  function update(label: string, n: number, d = 0) {
    const v = bound(n + d);
    if (v !== n) changes.push(label + (v > n ? " ↑" : " ↓"));
    return v;
  }
  for (const k of ["trust", "teammates", "morale", "focus", "fame"] as const)
    bio[k] = update(k, bio[k], e[k]);
  for (const k of ["fans", "press", "standing"] as const)
    media[k] = update(k, media[k], e[k]);
  const energy = update("energy", s.energy, e.energy);
  if (
    p.key === "fight" &&
    c.yes &&
    stream(s.seed ^ Math.imul(p.id, 0x27d4eb2d)).random() < 0.1
  )
    bio.injury = update("injury risk", bio.injury, 10);
  if (p.key === "tactics" && c.yes) media.due = p.id + 2;
  const fee =
    p.key === "film" && c.yes ? Math.round(s.weeklyWage * 5 * 0.55) : 0;
  if (fee) changes.push("€" + (fee / 100).toFixed(2) + " paid");
  const out = personalPayment(
    s,
    {
      ...s,
      media,
      energy,
      career: { ...s.career, bio },
      balance: s.balance + fee,
    },
    false,
  );
  return publish(
    out,
    q.channel,
    choice.label + " · " + (changes.join(" · ") || "No change"),
  );
}
export function mediaMarket(before: Slot, s: Slot, c?: MarketCommand): Slot {
  if (c?.action === "agree")
    return publish(
      s.media?.pending?.key === "transfer"
        ? { ...s, media: { ...s.media, pending: undefined } }
        : s,
      "Confirmed",
      s.playerName + " signs with " + clubFor(c.id)!.name + " for next season.",
    );
  const deal = s.market?.offers.find(
    (x) =>
      x.id !== s.career?.active.id &&
      !before.market?.offers.some((y) => y.id === x.id),
  );
  return deal
    ? publish(
        s,
        "Rumour",
        clubFor(deal.id)!.name +
          " linked with " +
          s.playerName +
          " · No deal confirmed.",
      )
    : s;
}
export function mediaSummer(before: Slot, s: Slot): Slot {
  if (!s.career) return s;
  const moved = before.career?.active.id !== s.career.active.id;
  const m = mediaOf(s);
  if (m.start35 === s.today) return s;
  const journal35 = [...(m.journal35 ?? [])];
  const add = (day: number, channel: string, text: string) => {
    if (
      !journal35.some(
        (x) => x.day === day && x.channel === channel && x.text === text,
      )
    )
      journal35.push({ day, channel, text });
  };
  for (const x of m.feed)
    if (/transfer|club news/i.test(x.channel)) add(x.day, x.channel, x.text);
  for (const x of s.international?.awards ?? [])
    if (x.day >= (m.start35 ?? 0))
      add(x.day, "Prizes", x.title + " · " + x.detail);
  for (const c of s.international?.campaigns ?? [])
    for (const x of c.games)
      if (x.minutes && x.day >= (m.start35 ?? 0))
        add(
          x.day,
          "International",
          c.level + " · " + x.opponent + " " + x.for + "–" + x.against,
        );

  if (moved) add(s.today, "Transfers", clubFor(s.career.active.id)!.name);
  for (const r of s.medical ?? []) add(r.day, "Health", r.name);
  for (const [key, r] of [
    ["First match", s.reports.filter((x) => x.rating).at(-1)],
    ["First goal", s.reports.filter((x) => x.goals).at(-1)],
  ] as const)
    if (r && !journal35.some((x) => x.channel === key))
      add(r.day, key, clubFor(r.fixture?.rival ?? 0)?.name ?? s.playerName);
  const stories = s.stories;
  return {
    ...s,
    read: true,
    stories: stories
      ? {
          ...stories,
          box: stories.box.filter(
            (x) =>
              x.choice === undefined ||
              stories.later.some((y) => y.id === x.id) ||
              stories.box.some(
                (y) => y.choice === undefined && y.previous === x.id,
              ),
          ),
        }
      : undefined,
    media: {
      ...m,
      start35: s.today,
      journal35,
      feed: [
        { channel: "Career", text: "Welcome to the new season", day: s.today },
      ],
      ...(moved ? { fans: 50, due: undefined } : {}),
    },
  };
}
export function mediaRetire(s: Slot) {
  return publish(
    { ...s, media: { ...mediaOf(s), pending: undefined, due: undefined } },
    "Career",
    s.playerName + " retires after " + s.reports.length + " club fixtures.",
  );
}
export function validMedia(s: Slot) {
  const m = s.media!,
    p = m.pending,
    n = s.reports.length;
  const day = (d: number) => Number.isInteger(d) && d <= s.today;
  const known = (k: string) =>
    typeof k === "string" && Object.hasOwn(mediaQuestions, k);
  return (
    !!s.career &&
    !!m &&
    [m.press, m.fans, m.standing].every(
      (x) => Number.isFinite(x) && x >= 0 && x <= 100,
    ) &&
    Array.isArray(m.feed) &&
    (m.start35 === undefined ||
      (Number.isInteger(m.start35) && m.start35 <= s.today)) &&
    (m.journal35 === undefined ||
      (Array.isArray(m.journal35) &&
        m.journal35.every(
          (j) =>
            j &&
            Number.isInteger(j.day) &&
            j.day <= s.today &&
            typeof j.channel === "string" &&
            typeof j.text === "string",
        ))) &&
    m.feed.length <= 60 &&
    m.feed.every(
      (t) =>
        day(t.day) &&
        (t.read === undefined || typeof t.read === "boolean") &&
        typeof t.channel === "string" &&
        typeof t.text === "string",
    ) &&
    Array.isArray(m.recent) &&
    m.recent.length <= 11 &&
    m.recent.every(
      (x) =>
        known(x.key) &&
        Number.isInteger(x.match) &&
        x.match > 0 &&
        x.match <= n &&
        n - x.match <= 10,
    ) &&
    (p === undefined ||
      (!!p &&
        !s.retired &&
        p.id === n &&
        p.day === s.reports[0]?.day &&
        known(p.key) &&
        m.recent[0]?.key === p.key &&
        m.recent[0]?.match === n)) &&
    (m.due === undefined ||
      (!s.retired && Number.isInteger(m.due) && m.due > n && m.due <= n + 2))
  );
}
