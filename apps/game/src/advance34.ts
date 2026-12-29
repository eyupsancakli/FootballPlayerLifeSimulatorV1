import {
  campaignDay,
  currentCampaign,
  capBook,
  draw,
  matchDate,
  seasonOver,
  storiesAfter,
  step,
  type Slot,
} from "@fpls/simulator";

export function choice35(s: Slot) {
  if (
    !s.circuit?.second ||
    s.circuit.switched ||
    s.circuit.retired ||
    !s.career ||
    !s.top ||
    !capBook(s).allowed
  )
    return;
  const c = currentCampaign(s);
  if (c.level !== "Senior" || c.title === "Friendly" || !draw(s, c).next)
    return;
  const day = campaignDay(c, c.games.length);
  return day > s.today ? day : undefined;
}
// Continue never stops for a question. It waits in the inbox.
export function stop34(a: Slot, b: Slot) {
  const date = new Date(b.today * 86400000);
  return (
    (b.stories?.training767?.status==="resolved"&&a.stories?.training767?.status==="waiting") ||
    choice35(b) === b.today + 1 ||
    b.today <= a.today ||
    b.year !== a.year ||
    b.today >= matchDate(b) ||
    seasonOver(b) ||
    b.retired ||
    !!b.pending ||
    (date.getUTCDate() === 1 && [0, 6].includes(date.getUTCMonth())) ||
    b.medical?.[0]?.day === b.today ||
    (b.market?.offers ?? []).some(
      (x) => !a.market?.offers.some((y) => y.id === x.id),
    ) ||
    (b.balance < 0 && a.balance !== b.balance) ||
    b.circuit?.games[0]?.day === b.today
  );
}
export async function jump34(start: Slot, stop: () => boolean) {
  let current = start;
  for (
    let i = 0;
    i < 366 &&
    !stop() &&
    !current.retired &&
    !seasonOver(current) &&
    current.today < matchDate(current);
    i++
  ) {
    const next = step(
      current,
      { kind: "advance", speed: "Day" },
      current.revision,
    );
    if (next.today <= current.today) break;
    const before = current;
    current = storiesAfter(next);
    if (stop34(before, current)) break;
    if (i % 4 === 3) await new Promise((resolve) => setTimeout(resolve, 12));
  }
  return current;
}
