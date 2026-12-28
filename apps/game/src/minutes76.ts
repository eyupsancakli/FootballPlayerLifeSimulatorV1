import type { Slot } from "@fpls/simulator"

// Same competitions and match durations as the weekly academy calculation.
export function recentMinutes(s: Slot) {
  const recent = ({ day }: { day: number }) => day > s.today - 7 && day <= s.today
  const club = s.reports.filter(recent).reduce((total, { detail }) =>
    total + (detail ? detail.off - detail.on : 0), 0)
  return club + [
    ...(s.international?.campaigns.flatMap(c => c.games) ?? []),
    ...(s.circuit?.games ?? []),
  ].filter(recent).reduce((total, game) => total + game.minutes, 0)
}
