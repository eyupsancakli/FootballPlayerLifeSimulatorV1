import type { Report } from "@fpls/simulator";
import { ux } from "./ux.ts";
// The saved reason is chosen by the match engine. These three did not always
// fit the player's own numbers, so say the numbers instead. Saves stay unchanged.
const vague = [
  "You found space but missed your chances.",
  "You created chances but the finish was missing.",
];
type Detail = NonNullable<Report["detail"]>;
export function why77(d: Pick<Detail, "reason" | "on" | "off" | "attempts" | "chances">, goals = 0, assists = 0): string | undefined {
  const minutes = d.off - d.on;
  const plain = vague.includes(d.reason) || / passes\. Look for space between the lines\.$/.test(d.reason);
  if (!plain || goals || assists || minutes <= 0) return;
  const say = (one: "miss771" | "made771", many: "miss77" | "made77", n: number) =>
    n === 1 ? ux(one) : ux(many).replace("{n}", String(n));
  if (minutes < 20) return ux("late77").replace("{n}", String(minutes));
  if (d.attempts > 0) return say("miss771", "miss77", d.attempts);
  if (d.chances > 0) return say("made771", "made77", d.chances);
}
