import { alternative, staffOf, type Position, type Slot } from "@fpls/simulator";
// A season's objectives are fixed against scheduled league games. Cup runs are upside.
export function objectives(position: Position, games: number, age: number) {
  const rate = age < 19 ? 0.62 : age >= 34 ? 0.65 : 0.82;
  const apps = Math.max(1, Math.round(games * rate));
  const goals =
    position === "ST"
      ? 0.52
      : ["LW", "RW", "AM"].includes(position)
        ? 0.27
        : position === "CM"
          ? 0.14
          : 0;
  const assists =
    position === "GK"
      ? 0
      : position === "CB"
        ? 0.045
        : ["DM", "RB", "LB"].includes(position)
          ? 0.12
          : position === "ST"
            ? 0.19
            : 0.25;
  const target = (r: number) => (r ? Math.max(1, Math.round(apps * r)) : 0);
  return { apps, goals: target(goals), assists: target(assists) };
}
// Matches in another position lower or raise the target only for those matches.
export function coveredObjectives(position: Position, games: number, age: number, cover?: Position, matches = 0) {
  const own = objectives(position, games, age);
  const share = Math.min(1, Math.max(0, matches / Math.max(1, games)));
  if (!cover || !share) return own;
  const other = objectives(cover, games, age);
  const mix = (a: number, b: number) => Math.round(a * (1 - share) + b * share);
  return { apps: own.apps, goals: mix(own.goals, other.goals), assists: mix(own.assists, other.assists) };
}
// League matches this season in the coach's other position, plus those still agreed.
export function covered77(s: Slot, accept = false): [Position | undefined, number] {
  const own = s.career?.bio.position;
  if (!own) return [undefined, 0];
  const other = alternative[own];
  const played = s.reports.slice(0, s.games).filter((r) => r.fixture && !r.fixture.cup && r.detail?.position === other).length;
  const staff = staffOf(s);
  return [other, played + (accept ? 5 : staff.cover ? staff.remaining : 0)];
}
