import { getClub, crests } from "./identity33.ts";
import { useId } from "react";
export const styles = {
  skin: ["#ffdbbd", "#edb18a", "#ca8760", "#a76342", "#794329", "#502a20"],
  body: ["Lean", "Athletic", "Powerful"],
  hair: ["Fade", "Curls", "Quiff", "Buzz cut", "Bun", "Shaved"],
  hairColor: ["#1a1518", "#513127", "#98502f", "#d4a756", "#ede1c5", "#84312a"],
  shirt: ["Short sleeve", "Long sleeve", "Base layer"],
  shorts: ["Short", "Regular", "Long"],
  boot: ["Low cut", "High top", "Laceless"],
  color: ["#c0fa39", "#fff", "#ff533e", "#35baff", "#ff64ab", "#17191e"],
  accessory: ["None", "Wrist tape", "Headband", "Gloves"],
};
export type Look = Record<keyof typeof styles, number>;
export const base: Look = {
  skin: 2,
  body: 1,
  hair: 1,
  hairColor: 0,
  shirt: 0,
  shorts: 1,
  boot: 0,
  color: 0,
  accessory: 0,
};
export function Avatar({
  look: l,
  club = 0,
  number = 9,
}: {
  look: Look;
  club?: number;
  number?: number;
}) {
  const c = getClub(club);
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const ref = (key: string) => "url(#" + id + key + ")";
  const skin = styles.skin[l.skin],
    hair = styles.hairColor[l.hairColor],
    boot = styles.color[l.color];
  const width = [0.87, 1, 1.14][l.body],
    hem = 246 + l.shorts * 13;
  const sides = [1, -1];
  return (
    <svg
      className="regen"
      viewBox="0 0 240 410"
      role="img"
      aria-label="Generated footballer in club kit"
    >
      <defs>
        {c ? (
          <pattern
            id={id + "kit"}
            width="144"
            height="180"
            x="-72"
            y="80"
            patternUnits="userSpaceOnUse"
            dangerouslySetInnerHTML={{
              __html: crests().fill(c, 0, 0, 144, 180),
            }}
          />
        ) : (
          <linearGradient id={id + "kit"} x2="1" y2=".3">
            <stop stopColor="#0b3232" />
            <stop offset=".45" stopColor="#27796b" />
            <stop offset=".85" stopColor="#0b4744" />
            <stop offset="1" stopColor="#07262b" />
          </linearGradient>
        )}
        <linearGradient id={id + "shade"}>
          <stop stopColor="#290f0b" stopOpacity=".4" />
          <stop offset=".38" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".74" stopColor="#62271c" stopOpacity=".1" />
          <stop offset="1" stopColor="#270d0c" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id={id + "shadow"} x2="0" y2="1">
          <stop stopColor="#000" stopOpacity=".02" />
          <stop offset="1" stopColor="#000" stopOpacity=".57" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="391" rx="91" ry="9" fill="#020809" opacity=".68" />
      {sides.map((d) => (
        <g key={d} transform={"translate(120 0) scale(" + d + " 1)"}>
          <path
            fill={skin}
            d="M5 220L44 222 46 258Q45 275 48 294L46 327 24 327 19 287Q9 263 5 220"
          />
          <path
            fill={ref("shade")}
            d="M5 220L44 222 46 258Q45 275 48 294L46 327 24 327 19 287Q9 263 5 220"
          />
          <path
            fill={ref("kit")}
            d="M18 288H49Q54 314 47 340L48 373H29L26 344Q17 320 18 288"
          />
          <path d="M19 294H49M20 299H49" stroke="#c3f945" strokeWidth="2" />
          <path
            fill="#061716"
            d="M25 378L76 382V390H70V394H64V391H55V394H49V390H34V394H27Z"
          />
          <path
            fill={boot}
            d="M26 364Q34 371 47 361L60 375Q80 379 77 388H25Z"
          />
          {l.boot === 1 && <path fill={boot} d="M27 354H47V370H27Z" />}
          <path
            d="M26 364Q34 371 47 361L60 375Q80 379 77 388H25Z"
            fill={ref("shadow")}
          />
          <path fill="#fff" opacity=".8" d="M30 373L52 381 34 379Z" />
          {l.boot !== 2 && (
            <path
              d="M42 368l9-2m-5 6 9-2m-5 6 9-2"
              stroke="#e9f1f0"
              strokeWidth="2"
            />
          )}
        </g>
      ))}
      <g transform={"translate(120 0) scale(" + width + " 1)"}>
        {sides.map((d) => (
          <g key={d} transform={"scale(" + d + " 1)"}>
            <path
              fill="#091e23"
              d={`M-1 196H39L54 ${hem}L11 ${hem + 3} 0 228 -1 228Z`}
            />
            <path
              d={`M38 207L49 ${hem - 5} 14 ${hem - 3}`}
              stroke="#359583"
              strokeWidth="3"
              fill="none"
            />
            <path
              fill="#ffffff0e"
              d={`M8 208L34 209 39 ${hem - 6} 29 ${hem - 6}Z`}
            />
            <path
              fill={
                l.shirt === 2 ? "#0d2429" : l.shirt === 1 ? ref("kit") : skin
              }
              d="M36 119L56 120 68 156Q77 172 76 212H62L49 166 32 138Z"
            />
            <path
              fill={ref("shade")}
              d="M36 119L56 120 68 156Q77 172 76 212H62L49 166 32 138Z"
            />
            <path
              fill={l.accessory === 3 ? "#121a21" : skin}
              d="M62 205L75 204Q82 222 74 236L66 234 64 218 60 225Q56 218 62 205Z"
            />
            {l.accessory === 1 && (
              <path fill="white" d="M60 196L76 194 77 209 62 211Z" />
            )}
          </g>
        ))}
        <path
          fill={ref("kit")}
          d="M-17 87L-47 97Q-54 99-65 137L-42 146 -38 133 -32 171 -40 207Q0 214 40 207L32 171 38 133 42 146 65 137Q54 99 47 97L17 87Z"
        />
        <path
          fill="#03292b"
          opacity=".4"
          d="M-37 124L-22 174 -4 184 -28 181 -10 197 -30 194 -40 207 -32 171ZM36 131L24 171 3 193 30 180 18 202 40 207 32 171Z"
        />
        <path
          d="M-64 136L-42 144M64 136L42 144M-45 99L-19 91Q0 119 19 91L45 99"
          stroke={c?.colors[1] || "#c1f939"}
          strokeWidth="3"
          fill="none"
        />
        <path
          fill="#bcfa39"
          d="M15 118L22 116 29 118V126L22 132 15 126Z M-28 122L-14 118 -18 124 -28 125Z"
        />
        <text
          x="0"
          y="168"
          textAnchor="middle"
          fill="#edf6e3"
          stroke="#07111b"
          strokeWidth="3"
          paintOrder="stroke"
          fontFamily="head"
          fontSize="39"
        >
          {number}
        </text>
      </g>
      <path fill={skin} d="M104 69H136V89Q120 111 104 89Z" />
      <path fill="#160705" opacity=".35" d="M104 72H136V85L114 95 104 89Z" />
      {l.hair === 4 && <circle cx="128" cy="16" r="15" fill={hair} />}
      <g fill={skin}>
        <ellipse cx="92" cy="56" rx="6" ry="10" />
        <ellipse cx="148" cy="56" rx="6" ry="10" />
        <path d="M91 46Q90 12 120 12T149 46L145 68Q131 85 120 85T95 68Z" />
      </g>
      <path
        fill={ref("shade")}
        d="M91 46Q90 12 120 12T149 46L145 68Q131 85 120 85T95 68Z"
      />
      {sides.map((d) => (
        <g key={d} transform={"translate(120 0) scale(" + d + " 1)"}>
          <path fill="#28191a" d="M5 46Q15 40 23 46L15 45 6 49Z" />
          <path fill="#fff8e9" d="M6 53Q13 47 21 52Q14 57 6 53" />
          <circle cx="13" cy="52" r="3" fill="#241918" />
          <circle cx="12" cy="51" r=".9" fill="white" />
          <path
            d="M6 53Q14 47 21 52"
            stroke="#1b1211"
            strokeWidth="1.5"
            fill="none"
          />
        </g>
      ))}
      <path d="M120 51L116 63 124 63" fill="#44150a" opacity=".33" />
      <path
        d="M111 70Q120 73 129 69"
        stroke="#48221f"
        strokeWidth="1.6"
        fill="none"
      />
      {l.hair !== 5 && (
        <path
          fill={hair}
          d={
            [
              "M89 47Q80 6 123 7Q158 6 150 47L143 36 142 30 101 31 96 48Z",
              "M90 49Q77 16 107 12Q151 0 152 39L145 50 140 32 99 33 95 49Z",
              "M90 46L87 29 80 13 95 16Q134 -8 149 18L153 33 146 50 139 26Q124 39 99 31L95 48Z",
              "M91 48Q84 10 120 10T149 48L141 30 120 26 99 30Z",
              "M90 48Q81 8 120 9Q159 8 150 48L145 44 138 28 120 33 101 28 95 46Z",
            ][l.hair]
          }
        />
      )}
      {l.hair === 1 &&
        [98, 107, 117, 127, 138, 145, 95, 108, 124, 138].map((x, i) => (
          <circle
            key={i}
            cx={x}
            cy={i < 6 ? 23 + 3 * Math.sin(i) : 15}
            r={i < 6 ? 11 : 10}
            fill={hair}
          />
        ))}
      {l.accessory === 2 && (
        <path d="M90 34Q120 30 150 34L149 41Q120 37 91 41Z" fill="#c1fa39" />
      )}
    </svg>
  );
}
