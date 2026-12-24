import type { Slot } from "@fpls/simulator";
export const unread = (s: Slot) =>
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
    stories:
      index === "all" && s.stories
        ? { ...s.stories, box: s.stories.box.map((x) => ({ ...x, read })) }
        : s.stories,
    read: head,
    media,
    revision: s.revision + 1,
  };
}
