import { useEffect, useState } from "react";
import { currentLanguage, tx, localeTag } from "./language.ts";
import { getClub } from "./identity33.ts";
import { level } from "./ground.ts";
import { groundWords, validColour, rgb, colourName } from "./groundLabels.ts";
import "./Ground.css";
const cache = new Map<string, Promise<string>>();
function asset(src: string) {
  return new Promise<HTMLImageElement>((ok, fail) => {
    const image = new Image();
    image.onload = () => ok(image);
    image.onerror = fail;
    image.src = src;
  });
}
// Lossless masks contain separate red/green seat channels and blue shading.
export function paint(tier: number, a: string, b: string) {
  const key = tier + a + b;
  const hit = cache.get(key);
  if (hit) return hit;
  const src = "/grounds/" + tier;
  const result = Promise.all([asset(src + ".webp"), asset(src + ".png")])
    .then(([pic, mask]) => {
      const c = document.createElement("canvas"),
        w = (c.width = pic.width),
        h = (c.height = pic.height);
      const ctx = c.getContext("2d")!;
      if (mask.width !== w || mask.height !== h)
        throw Error("Incorrect seat mask");
      ctx.drawImage(mask, 0, 0);
      const map = ctx.getImageData(0, 0, w, h).data;
      ctx.drawImage(pic, 0, 0);
      const frame = ctx.getImageData(0, 0, w, h);
      const first = rgb(a),
        second = rgb(b);
      for (let i = 0; i < map.length; i += 4) {
        const color = map[i] ? first : map[i + 1] ? second : null;
        if (!color) continue;
        const light = map[i + 2]! / 235;
        for (let j = 0; j < 3; j++)
          frame.data[i + j] = light * color[j]! + light * light * 9;
      }
      ctx.putImageData(frame, 0, 0);
      return c.toDataURL("image/png");
    })
    .catch((e) => {
      cache.delete(key);
      throw e;
    });
  if (cache.size >= 12) cache.delete(cache.keys().next().value!);
  cache.set(key, result);
  return result;
}
export function Ground({
  expanded,
  id,
  name,
  cap,
}: {
  id: number;
  expanded?: boolean;
  name: string;
  cap: number;
}) {
  const colors = getClub(id)?.colors;
  const a = validColour(colors?.[0]),
    b = validColour(colors?.[1]),
    tier = level(cap),
    words = groundWords(currentLanguage());
  const [picture, set] = useState<{ key: string; src: string }>();
  const key = tier + a + b;
  useEffect(() => {
    let current = true;
    paint(tier, a, b).then(
      (src) => {
        if (current) set({ key, src });
      },
      () => {
        if (current) set(undefined);
      },
    );
    return () => {
      current = false;
    };
  }, [tier, a, b, key]);
  return (
    <figure style={{ maxWidth: 540, width: "100%", margin: "0 auto" }}>
      {picture?.key === key && (
        <img
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            borderRadius: 10,
            background: "#091723",
          }}
          src={picture.src}
          alt={[
            name,
            tx("Seats") + " " + cap.toLocaleString(localeTag()),
            words[tier - 1],
            words[10],
            colourName(a, words),
            colourName(b, words),
          ].join(", ")}
        />
      )}
      <figcaption style={{ paddingBlock: 8, textAlign: "center" }}>
        {expanded && words[9] + " · "}{words[tier - 1]}
      </figcaption>
    </figure>
  );
}

export function Construction({ seats, year }: { seats: number; year: number }) {
  return (
    <>
      {groundWords(currentLanguage())[8]!
        .replace("{n}", seats.toLocaleString(localeTag()))
        .replace("{y}", String(year))}
    </>
  );
}

export function StadiumPanel({
  c,
  year,
  line,
  income,
}: {
  c: {
    id: number;
    std: string;
    built: number;
    cap: number;
    train: number;
    ac: number;
    work?: { seats: number; left: number };
    afterBooks: boolean;
    estimate: { crowd: number };
  };
  year: number;
  line: (label: string, value: React.ReactNode) => React.ReactNode;
  income: string;
}) {
  const b = c.estimate;
  return (
    <div className="grid32 stadiumCard">
      <section>
        <h3>
          {c.std} · {c.built}
        </h3>
        <Ground id={c.id} cap={c.cap} name={c.std} />
      </section>
      <section>
        {line("Seats", c.cap.toLocaleString(localeTag()))}
        {line(
          "Average crowd",
          Math.round(b.crowd).toLocaleString(localeTag()) +
            " · " +
            Math.round((b.crowd / c.cap) * 100) +
            "%",
        )}
        {line("Income per visitor", income)}
        {line("Training ground", "★".repeat(c.train))}
        {line("Academy", Math.round(c.ac) + "/100")}
        {c.work &&
          line(
            "Construction",
            <Construction
              seats={c.work.seats}
              year={year + c.work.left + Number(c.afterBooks)}
            />,
          )}
      </section>
    </div>
  );
}
