export const speeds = [
  "Day",
  "Match to match",
  "Weekly",
  "Monthly",
  "Season",
] as const;
export type Speed = (typeof speeds)[number];
export const seasonLength = 30;
const dayMs = 86400000;
export function fixtureDay(year: number, game: number) {
  // Start on the first Saturday on or after August 15. Reserve international and winter breaks.
  const base = new Date(Date.UTC(year, 7, 15));
  const breaks =
    (game >= 6 ? 1 : 0) +
    (game >= 12 ? 1 : 0) +
    (game >= 16 ? 5 : 0) +
    (game >= 23 ? 1 : 0);
  return (
    base.getTime() / dayMs +
    ((6 - base.getUTCDay() + 7) % 7) +
    (game + breaks) * 7
  );
}
export function displayDay(day: number, full = false) {
  return new Date(day * dayMs).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: full ? "numeric" : undefined,
  });
}
export function targetDay(
  today: number,
  next: number,
  year: number,
  speed: Speed,
) {
  if (speed === "Day") return today + 1;
  if (speed === "Weekly") return today + 7;
  if (speed === "Match to match") return next;
  if (speed === "Season") return fixtureDay(year, seasonLength - 1);
  const d = new Date(today * dayMs);
  const max = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 2, 0),
  ).getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + 1, Math.min(max, d.getUTCDate()));
  return d.getTime() / dayMs;
}
