import { fixtureDay, type Report } from "@fpls/simulator";

// Match records use UTC day numbers. Never parse translated date strings.
export function matchSeason(day: number) {
  const year = new Date(day * 86400000).getUTCFullYear();
  return day < fixtureDay(year, 0) ? year - 1 : year;
}
export function seasonLabel(year: number) {
  return year + "/" + String(year + 1).slice(-2);
}
export function selectedReports(reports: Report[], year: number, comp: string) {
  const start = year ? fixtureDay(year, 0) : -Infinity;
  const end = year ? fixtureDay(year + 1, 0) : Infinity;
  return reports.filter(
    (r) =>
      r.day >= start &&
      r.day < end &&
      (comp === "All" || Boolean(r.fixture?.cup) === (comp === "Cup")),
  );
}
