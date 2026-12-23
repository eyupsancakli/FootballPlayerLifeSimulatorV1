import { useEffect, useState, useMemo, useRef } from "react";
import {
  catalogue as original,
  division as currentDivision,
  countries,
  roles,
  strength,
  recruitmentProfile,
  type World,
  type Club,
  type Footballer,
} from "@fpls/simulator";
import "./world.css";

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/türkiye|turkiye/g, "turkey");
const badge = (c: Club) => (
  <span
    className="worldBadge"
    style={{ background: "hsl(" + ((c.id * 137) % 360) + " 55% 36%)" }}
  >
    {c.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 3)}
  </span>
);
const pageSize = 16;
function PlayerRow({
  p,
  show,
  team,
}: {
  p: Footballer;
  show: () => void;
  team?: Club;
}) {
  return (
    <button className="worldRow" onClick={show}>
      <em>{p.position}</em>
      <span>
        {p.name}
        <small>
          {team ? team.name + " · " : ""}
          {p.nation}
        </small>
      </span>
      <span>{p.age} yrs</span>
      <strong>{p.rating.toFixed(1)}</strong>
      <span>›</span>
    </button>
  );
}
export function WorldBrowser({
  world,
  top,
  initial,
  start,
  home,
  player,
}: {
  world: World;
  top?: number[];
  initial: string;
  start?: number;
  home: string;
  player: string;
}) {
  const catalogue = useMemo(
    () =>
      top
        ? original.map((c) => ({ ...c, division: currentDivision(c, top) }))
        : original,
    [top],
  );
  const [club, select] = useState(catalogue.find((c) => c.id === start));
  const [person, inspect] = useState<Footballer>();
  const [people, tab] = useState(
    !!initial &&
      !catalogue.some((c) =>
        fold(c.name + " " + c.country).includes(fold(initial)),
      ),
  );
  const [query, search] = useState(initial),
    [country, region] = useState(""),
    [div, division] = useState(""),
    [position, role] = useState(""),
    [page, go] = useState(0);
  const [sort, order] = useState("Default");
  const [indexed, count] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dialog = root.current?.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
  }, [club, person, page, people]);
  // Generate in small batches to keep search and scrolling responsive on phones.
  useEffect(() => {
    if (!people || club || indexed >= catalogue.length) return;
    const timer = setTimeout(() => {
      let i = indexed;
      const end = performance.now() + 9;
      do {
        world.roster(catalogue[i++]!);
      } while (i < catalogue.length && performance.now() < end);
      count(i);
    }, 0);
    return () => clearTimeout(timer);
  }, [people, world, club, indexed]);
  const results = useMemo(() => {
    const q = fold(query.trim());
    const found: { team: Club; p?: Footballer }[] = [];
    for (const team of people && indexed < catalogue.length ? [] : catalogue) {
      if (
        (country && team.country !== country) ||
        (div && String(team.division) !== div)
      )
        continue;
      if (people) {
        for (const p of world.roster(team))
          if (
            (!position || p.position === position) &&
            (!q ||
              fold(
                [p.name, p.nation, team.name, team.country, p.position].join(
                  " ",
                ),
              ).includes(q))
          )
            found.push({ team, p });
      } else if (!q || fold(team.name + " " + team.country).includes(q))
        found.push({ team });
    }
    if (sort === "Rating") found.sort((a, b) => b.p!.rating - a.p!.rating);
    if (sort === "Age") found.sort((a, b) => a.p!.age - b.p!.age);
    if (sort === "Reputation")
      found.sort((a, b) => b.team.reputation - a.team.reputation);
    if (sort === "Academy")
      found.sort((a, b) => b.team.academy - a.team.academy);
    return found;
  }, [people, indexed, world, country, div, query, position, sort]);
  const roster = club ? world.roster(club) : [];
  const profile = club ? recruitmentProfile(club, roster) : null;
  const rating = club ? strength(roster) : null;
  const pending = people && indexed < catalogue.length;
  const back = () => {
    if (person) {
      inspect(undefined);
      return;
    }
    select(undefined);
  };
  return (
    <div ref={root} className="world">
      {club && (
        <button className="worldBack" onClick={back}>
          ‹ {person ? club.name : people ? "Player search" : "Club directory"}
        </button>
      )}
      {club && person ? (
        <>
          <div className="worldTitle">
            {badge(club)}
            <div>
              <h3>{person.name}</h3>
              {person.position} · {person.nation} · Age {person.age}
              <small>
                {club.name} · {club.country}
              </small>
            </div>
            <strong>{person.rating.toFixed(1)}</strong>
          </div>
          <div className="worldCaption">Attributes · out of 20</div>
          <div className="worldSkills">
            {Object.entries(person.attributes).map(([skill, v]) => (
              <div key={skill}>
                <div className="spread">
                  {skill}
                  <b>{v.toFixed(1)}</b>
                </div>
                <div className="rail">
                  <i style={{ width: 5 * v + "%" }} />
                </div>
              </div>
            ))}
          </div>
          <button className="worldBack" onClick={() => inspect(undefined)}>
            View full squad ›
          </button>
        </>
      ) : club && rating ? (
        <>
          <div className="worldTitle">
            {badge(club)}
            <div>
              <h3>{club.name}</h3>
              {club.country} · Division {club.division}
              <small>
                {rating.stars} / 5 stars · Average age {rating.averageAge}
              </small>
            </div>
            <strong>
              {rating.power}
              <small>Power</small>
            </strong>
          </div>
          {home === club.name && <p className="lime">Your club · {player}</p>}
          <div className="worldRatings">
            {Object.entries({
              Attack: rating.attack,
              Midfield: rating.midfield,
              Defence: rating.defence,
              Squad: rating.quality,
              Academy: club.academy,
              Reputation: club.reputation,
            }).map(([label, v]) => (
              <div key={label}>
                <small>{label}</small>
                <b>{v}</b>
              </div>
            ))}
          </div>
          <p>
            Recruitment · {Math.round(100 * club.localShare)}% domestic target ·
            Typical base wage €{club.wageBase.toLocaleString("en-IE")}/week
          </p>
          {profile && (
            <details className="depth">
              <summary>
                Squad depth · Lowest starter rating at{" "}
                {profile.depth[0]!.position}
              </summary>
              <p>
                Common recruitment routes ·{" "}
                {profile.routes.join(", ") || "International"}
              </p>
              <div className="worldSkills">
                {profile.depth.map((d) => (
                  <div key={d.position} className="spread">
                    <em>{d.position}</em>
                    <small>
                      {d.cover} back-up{d.cover > 1 ? "s" : ""}
                    </small>
                    <b>{d.rating.toFixed(1)}</b>
                  </div>
                ))}
              </div>
            </details>
          )}
          <div className="worldCaption">
            Squad · {roster.length} players · Rating / 20
          </div>
          {roster.map((p) => (
            <PlayerRow key={p.id} p={p} show={() => inspect(p)} />
          ))}
        </>
      ) : (
        <>
          <div className="worldTitle">
            <div>
              <h3>
                {world.year} / {String(world.year + 1).slice(-2)}
              </h3>
              20 countries · 40 divisions
            </div>
            {catalogue.some((c) => c.name === home) && (
              <button
                className="worldBack"
                onClick={() => select(catalogue.find((c) => c.name === home))}
              >
                My club ›
              </button>
            )}
          </div>
          <div className="worldTabs">
            {["Clubs · 736", "Players · 18,400"].map((text, i) => (
              <button
                key={text}
                aria-pressed={people === !!i}
                onClick={() => {
                  tab(!!i);
                  order("Default");
                  go(0);
                }}
              >
                {text}
              </button>
            ))}
          </div>
          <input
            type="search"
            aria-label="World search"
            placeholder={
              people ? "Player, nationality or club" : "Club or country"
            }
            value={query}
            onChange={(e) => {
              search(e.target.value);
              go(0);
            }}
          />
          <div className="worldFilters">
            <select
              aria-label="League country"
              value={country}
              onChange={(e) => {
                region(e.target.value);
                go(0);
              }}
            >
              <option value="">All countries</option>
              {countries.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <select
              aria-label="Division"
              value={div}
              onChange={(e) => {
                division(e.target.value);
                go(0);
              }}
            >
              <option value="">Both divisions</option>
              <option value="1">Division 1</option>
              <option value="2">Division 2</option>
            </select>
            {people && (
              <select
                aria-label="Position"
                value={position}
                onChange={(e) => {
                  role(e.target.value);
                  go(0);
                }}
              >
                <option value="">All positions</option>
                {roles.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            )}
            <select
              aria-label="Sort results"
              value={sort}
              onChange={(e) => {
                order(e.target.value);
                go(0);
              }}
            >
              <option value="Default">Default order</option>
              {(people ? ["Rating", "Age"] : ["Reputation", "Academy"]).map(
                (n) => (
                  <option key={n}>{n}</option>
                ),
              )}
            </select>
          </div>
          <div className="spread worldCaption">
            <span>
              {pending
                ? "Building squads · " + Math.floor((indexed / 736) * 100) + "%"
                : results.length.toLocaleString("en-IE") + " results"}
            </span>
            <button
              onClick={() => {
                search("");
                region("");
                role("");
                division("");
                order("Default");
                go(0);
              }}
            >
              Reset filters
            </button>
          </div>
          {results
            .slice(page * pageSize, (page + 1) * pageSize)
            .map(({ team, p }) =>
              p ? (
                <PlayerRow
                  key={p.id}
                  p={p}
                  team={team}
                  show={() => {
                    select(team);
                    inspect(p);
                  }}
                />
              ) : (
                <button
                  className="worldRow"
                  key={team.id}
                  onClick={() => select(team)}
                >
                  {badge(team)}
                  <span>
                    {team.name}
                    <small>
                      {team.country} · Division {team.division}
                    </small>
                  </span>
                  <small>{sort === "Academy" ? "Academy" : "Reputation"}</small>
                  <strong>
                    {sort === "Academy" ? team.academy : team.reputation}
                  </strong>
                  <span>›</span>
                </button>
              ),
            )}
          {!results.length && !pending && (
            <p>No matches. Try a shorter name or clear the filters.</p>
          )}
          {results.length > pageSize && (
            <div className="spread worldPages">
              <button disabled={!page} onClick={() => go(page - 1)}>
                ‹ Previous
              </button>
              {page + 1} / {Math.ceil(results.length / pageSize)}
              <button
                disabled={(page + 1) * pageSize >= results.length || pending}
                onClick={() => go(page + 1)}
              >
                Next ›
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
