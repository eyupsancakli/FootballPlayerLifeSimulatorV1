export function buckets35<T extends { day: number }>(rows: T[], today: number) {
  const groups: T[][] = [[], [], []];
  for (const x of [...rows].sort((a, b) => b.day - a.day)) {
    const d = today - x.day;
    groups[d < 7 ? 0 : d < 30 ? 1 : 2]!.push(x);
  }
  return groups;
}
