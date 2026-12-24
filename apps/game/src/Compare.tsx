import { displayDay } from "./calendar.ts";
import { useState } from "react";
import {
  countrySeason,
  clubFor,
  type Club,
  type Slot,
  type Footballer,
} from "@fpls/simulator";
import { tx } from "./language.ts";
export function ClubSeason({ s, club }: { s: Slot; club: Club }) {
  if (!s.top || !s.career) return null;
  const season = countrySeason(s, club.country);
  const table = club.division === 2 ? season.second : season.first;
  const rank = table.rows.findIndex((x) => x.id === club.id),
    row = table.rows[rank];
  if (!row) return null;
  const games = [...table.games, ...season.cup]
    .filter((g) => g.home === club.id || g.away === club.id)
    .sort((a, b) => a.day - b.day);
  const played = games.filter((g) => g.score),
    next = games.find((g) => !g.score);
  return (
    <div className="clubSeason">
      <div className="figures">
        <div>
          <small>{tx("Position")}</small>
          <b>#{rank + 1}</b>
        </div>
        <div>
          <small>{tx("Points")}</small>
          <b>{row.pts}</b>
        </div>
        <div>
          <small>{tx("W–D–L")}</small>
          <b>
            {row.w}–{row.d}–{row.l}
          </b>
        </div>
        <div>
          <small>{tx("GF / GA")}</small>
          <b>
            {row.gf} / {row.ga}
          </b>
        </div>
      </div>
      <details>
        <summary>
          {tx("Recent results")} · {tx("Next match")}
        </summary>
        {[...played.slice(-5), ...(next ? [next] : [])].map((g) => (
          <p key={g.day}>
            {displayDay(g.day)} · {tx(g.cup ? "Cup" : "League")} ·{" "}
            {clubFor(g.home === club.id ? g.away : g.home)?.name} (
            {tx(g.home === club.id ? "H" : "A")}){" "}
            <b>
              {g.score
                ? (g.home === club.id ? g.score : [...g.score].reverse()).join(
                    "–",
                  )
                : "—"}
            </b>
          </p>
        ))}
      </details>
    </div>
  );
}
export function Compare({
  s,
  person,
  pin,
  select,
}: {
  s: Slot;
  person: Footballer;
  pin?: Footballer;
  select: (x?: Footballer) => void;
}) {
  const [show, toggle] = useState(false);
  const left =
    pin && pin.id !== person.id
      ? pin
      : s.career
        ? {
            name: s.playerName,
            attributes: s.career.bio.attributes,
            rating: s.career.bio.rating,
          }
        : null;
  return (
    <div className="compare">
      <div className="seg">
        {left && (
          <button aria-pressed={show} onClick={() => toggle(!show)}>
            {tx("Compare with")} {left.name}
          </button>
        )}
        <button
          aria-pressed={pin?.id === person.id}
          onClick={() => select(person.id === pin?.id ? undefined : person)}
        >
          {tx(pin?.id === person.id ? "Unpin" : "Pin player")}
        </button>
      </div>
      {pin && (
        <small>
          {tx("Pinned")} · {pin.name}{" "}
          <button onClick={() => select(undefined)}>{tx("Clear")}</button>
        </small>
      )}
      {show && left && (
        <>
          <h3>
            {left.name} / {person.name}
          </h3>
          {Object.entries({ Overall: person.rating, ...person.attributes }).map(
            ([key, v]) => {
              const a =
                key === "Overall"
                  ? left.rating
                  : (left.attributes as Record<string, number>)[key]!;
              return (
                <div key={key} className="compareRow">
                  <b className={a > v ? "ahead" : ""}>{Math.round(a * 5)}</b>
                  <div>
                    <span style={{ width: 5 * a + "%" }} />
                  </div>
                  <em>{tx(key)}</em>
                  <div>
                    <span style={{ width: 5 * v + "%" }} />
                  </div>
                  <b className={v > a ? "ahead" : ""}>{Math.round(v * 5)}</b>
                </div>
              );
            },
          )}
        </>
      )}
    </div>
  );
}
