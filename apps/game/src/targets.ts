import type { Position } from "@fpls/simulator";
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
