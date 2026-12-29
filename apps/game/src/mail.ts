import {enabled767,rivalsEnabled,type Slot} from "@fpls/simulator";
export const unread = (s: Slot) =>
  (rivalsEnabled&&!s.living?.duel?.paused?s.living?.duel?.notes.filter(n=>!n.read).length??0:0)+
  Number(!s.read) +
  (s.media?.feed.filter(
    (m) => !m.read && !["Match report", "Final match"].includes(m.channel),
  ).length ?? 0);
// -1 is the coach's current briefing. Read flags travel with each story, even when the feed rolls over.
export function markMail(s: Slot, index: number | "all", read: boolean) {
  const head = index === "all" || index === -1 ? read : s.read;
  const media = s.media && {
    ...s.media,
    feed: s.media.feed.map((x, i) =>
      index === "all" || index === i ? { ...x, read } : x,
    ),
  };
  return {
    ...s,
    living:index==="all"&&rivalsEnabled&&s.living?.duel&&!s.living.duel.paused?
      {...s.living,duel:{...s.living.duel,notes:s.living.duel.notes.map(n=>({...n,read}))}}:s.living,
    stories:
      index === "all" && s.stories
        ? { ...s.stories, training767:enabled767(s)&&s.stories.training767?.status==="resolved"
            ? {...s.stories.training767,read}:s.stories.training767, box: s.stories.box.map((x) => ({ ...x, read })) }
        : s.stories,
    read: head,
    media,
    revision: s.revision + 1,
  };
}
