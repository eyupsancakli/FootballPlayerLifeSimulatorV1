import { getClub, crests } from "./identity33.ts";
const cache = new Map<string, string>();
export function Crest({
  i = 0,
  size = 20,
  shirt,
}: {
  i?: number;
  size?: number;
  shirt?: string;
}) {
  const c = getClub(i);
  if (!c) return <span aria-hidden="true">◇</span>;
  const key = i + ":" + size + ":" + shirt;
  if (!cache.has(key)) {
    const svg = shirt
      ? crests().shirt(c, shirt.replace(/[^A-Z0-9]/gi, ""))
      : crests().svg(c, { letters: size > 24 });
    cache.set(
      key,
      "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(
          svg.includes("xmlns=")
            ? svg
            : svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '),
        ),
    );
  }
  return (
    <img
      alt=""
      className="crest"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        verticalAlign: "middle",
        objectFit: "contain",
      }}
      src={cache.get(key)}
    />
  );
}
