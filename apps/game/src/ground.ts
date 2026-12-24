const limits = [5000, 10000, 20000, 25000, 35000, 45000, 56000];
export function level(seats: number) {
  return 1 + limits.filter((n) => seats >= n).length;
}
export function expansion(old: number, now: number) {
  return old > 0 && level(now) > level(old);
}
export function groundMail(channel: string, text: string) {
  if (channel !== "Stadium") return;
  const m = /^(.+) · (\d+) seats · #(\d+)$/.exec(text);
  if (m) return { name: m[1]!, cap: Number(m[2]), id: Number(m[3]) };
}
