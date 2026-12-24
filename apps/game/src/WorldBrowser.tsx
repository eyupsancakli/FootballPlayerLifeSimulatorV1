import { useForeground } from "./mobile.ts";
import { Flag, usePage } from "./Navigation.tsx";
import { countryName, localeTag } from "./language.ts";
import { tx } from "./language.ts";
import { ClubSeason, Compare } from "./Compare.tsx";
import { useEffect, useState, useMemo, useRef } from "react";
import {
  catalogue as original,
  division as currentDivision,
  countries,
  roles,
  strength,
  recruitmentProfile,
  type Slot,
  academies,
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
const regions = [
  ...new Set([...countries, ...academies.map((c) => c.country)]),
].sort();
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
          <Flag name={p.nation} />
          {countryName(p.nation)}
        </small>
      </span>
      <span>{p.age} yrs</span>
      <strong>{Math.round(p.rating * 5)}</strong>
      <span>›</span>
    </button>
  );
}
export function WorldBrowser({
  s,
  world,
  top,
  initial,
  start,
  home,
  player,
}: {
  s?: Slot;
  world: World;
  top?: number[];
  initial: string;
  start?: number;
  home: string;
  player: string;
}) {
  const catalogue = useMemo(
    () =>
      [...original, ...academies].map((c) => ({
        ...c,
        division: currentDivision(c, top),
      })),
    [top],
  );
  const [club, select] = usePage(
    "club",
    catalogue.find((c) => c.id === start),
  );
  const [pin, setPin] = useState<Footballer>();
  const [person, inspect] = usePage<Footballer | undefined>(
    "person",
    undefined,
  );
  const [people, tab] = usePage(
    "people",
    !!initial &&
      !catalogue.some((c) =>
        fold(c.name + " " + c.country).includes(fold(initial)),
      ),
  );
  const [query, search] = usePage("query", initial),
    [country, region] = usePage("country", ""),
    [div, division] = usePage("div", ""),
    [position, role] = usePage("position", ""),
    [page, go] = usePage("page", 0);
  const [sort, order] = usePage("sort", "Default");
  const foreground = useForeground();
  const language = localeTag();
  const [indexed, count] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dialog = root.current?.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
  }, [club, person, page, people]);
  // Generate in small batches to keep search and scrolling responsive on phones.
  useEffect(() => {
    if (!foreground || !people || club || person || indexed >= catalogue.length)
      return;
    const timer = setTimeout(() => {
      let i = indexed;
      const end = performance.now() + 5;
      do {
        world.roster(catalogue[i++]!);
      } while (i < catalogue.length && performance.now() < end);
      count(i);
    }, 8);
    return () => clearTimeout(timer);
  }, [foreground, people, world, club, person, indexed, catalogue]);
  // Reuse accent-folded names across keystrokes, scoped to this world and language.
  const searchable = useMemo(() => {
    const keys = new Map<number, string[]>();
    return (team: Club, index: number, p: Footballer) => {
      let roster = keys.get(team.id);
      if (!roster) {
        roster = [];
        keys.set(team.id, roster);
      }
      return (roster[index] ??= fold(
        [
          p.name,
          p.nation,
          countryName(p.nation),
          team.name,
          team.country,
          countryName(team.country),
          p.position,
        ].join(" "),
      ));
    };
  }, [world, language, catalogue]);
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
        for (const [index, p] of world.roster(team).entries())
          if (
            (!position || p.position === position) &&
            (!q || searchable(team, index, p).includes(q))
          )
            found.push({ team, p });
      } else if (
        !q ||
        fold(
          team.name + " " + team.country + " " + countryName(team.country),
        ).includes(q)
      )
        found.push({ team });
    }
    if (sort === "Rating") found.sort((a, b) => b.p!.rating - a.p!.rating);
    if (sort === "Age") found.sort((a, b) => a.p!.age - b.p!.age);
    if (sort === "Reputation")
      found.sort((a, b) => b.team.reputation - a.team.reputation);
    if (sort === "Academy")
      found.sort((a, b) => b.team.academy - a.team.academy);
    return found;
  }, [
    searchable,
    people,
    indexed,
    world,
    country,
    div,
    query,
    position,
    sort,
    catalogue,
  ]);
  const roster = club ? world.roster(club) : [];
  const profile = club ? recruitmentProfile(club, roster) : null;
  const rating = club ? strength(roster) : null;
  const pending = people && indexed < catalogue.length;
  const back = () => {
    if (
      ["Football world", club?.name].includes(window.history.state?.from) &&
      window.history.state?.from
    ) {
      window.history.back();
      return;
    }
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
          ‹{" "}
          {person
            ? club.name
            : people
              ? tx("Player search")
              : tx("Club directory")}
        </button>
      )}
      {club && person ? (
        <>
          <div className="worldTitle">
            {badge(club)}
            <div>
              <h3>{person.name}</h3>
              {tx(String(person.position))} · <Flag name={person.nation} />
              {countryName(person.nation)} {tx("· Age")} {person.age}
              <small>
                {club.name} · <Flag name={club.country} />
                {countryName(club.country)}
              </small>
            </div>
            <strong>{Math.round(person.rating * 5)}</strong>
          </div>
          {s && (
            <Compare
              key={person.id}
              person={person}
              s={s}
              pin={pin}
              select={setPin}
            />
          )}
          <div className="worldCaption">{tx("Skills") + " · /100"}</div>
          <div className="worldSkills">
            {Object.entries(person.attributes)
              .filter(([k]) => person.position === "GK" || k !== "goalkeeping")
              .map(([skill, v]) => (
                <div key={skill}>
                  <div className="spread">
                    {tx(String(skill))}
                    <b>{Math.round(v * 5)}</b>
                  </div>
                  <div className="rail">
                    <i style={{ width: 5 * v + "%" }} />
                  </div>
                </div>
              ))}
          </div>
          <button className="worldBack" onClick={back}>
            {tx("View full squad ›")}
          </button>
        </>
      ) : club && rating ? (
        <>
          <div className="worldTitle">
            {badge(club)}
            <div>
              <h3>{club.name}</h3>
              <Flag name={club.country} />
              {countryName(club.country)} ·{" "}
              {club.division ? "Division " + club.division : tx("Academy")}
              <small>
                {rating.stars} / 5 stars · Average age {rating.averageAge}
              </small>
            </div>
            <strong>
              {rating.power}
              <small>{tx("Power")}</small>
            </strong>
          </div>
          {home === club.name && <p className="lime">Your club · {player}</p>}
          {s && <ClubSeason s={s} club={club} />}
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
                <small>{tx(String(label))}</small>
                <b>{v}</b>
              </div>
            ))}
          </div>
          <p>
            Recruitment · {Math.round(100 * club.localShare)}% domestic target ·
            Typical base wage €{club.wageBase.toLocaleString(localeTag())}
            {tx("/week")}
          </p>
          {profile && (
            <details className="depth">
              <summary>
                Squad depth · Lowest starter rating at{" "}
                {profile.depth[0]!.position}
              </summary>
              <p>
                Common recruitment routes ·{" "}
                {profile.routes.join(", ") || tx("International")}
              </p>
              <div className="worldSkills">
                {profile.depth.map((d) => (
                  <div key={d.position} className="spread">
                    <em>{d.position}</em>
                    <small>
                      {d.cover} back-up{d.cover > 1 ? "s" : ""}
                    </small>
                    <b>{Math.round(d.rating * 5)}</b>
                  </div>
                ))}
              </div>
            </details>
          )}
          <div className="worldCaption">
            {tx("Squad ·")} {roster.length} players · Rating / 20
          </div>
          {roster.map((p) => (
            <PlayerRow key={p.id} p={p} show={() => inspect(p, club.name)} />
          ))}
        </>
      ) : (
        <>
          <div className="worldTitle">
            <div>
              <h3>
                {world.year} / {String(world.year + 1).slice(-2)}
              </h3>
              {regions.length} {tx("countries")} · {countries.length * 2}{" "}
              {tx("divisions")} · {academies.length} {tx("academies")}
            </div>
            {catalogue.some((c) => c.name === home) && (
              <button
                className="worldBack"
                onClick={() =>
                  select(
                    catalogue.find((c) => c.name === home),
                    "Football world",
                  )
                }
              >
                {tx("My club ›")}
              </button>
            )}
          </div>
          <div className="worldTabs">
            {["Clubs", "Players"].map((text, i) => (
              <button
                key={text}
                aria-pressed={people === !!i}
                onClick={() => {
                  tab(!!i);
                  order("Default");
                  go(0);
                }}
              >
                {tx(text)} ·{" "}
                {(i
                  ? catalogue.length * world.roster(catalogue[0]!).length
                  : catalogue.length
                ).toLocaleString(localeTag())}
              </button>
            ))}
          </div>
          <input
            type="search"
            enterKeyHint="search"
            autoCapitalize="none"
            spellCheck={false}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing)
                e.currentTarget.blur();
            }}
            aria-label={tx("World search")}
            placeholder={tx(
              people ? "Player, nationality or club" : "Club or country",
            )}
            value={query}
            onChange={(e) => {
              search(e.target.value);
              go(0);
            }}
          />
          <div className="worldFilters">
            <select
              aria-label={tx("League country")}
              value={country}
              onChange={(e) => {
                region(e.target.value);
                go(0);
              }}
            >
              <option value="">{tx("All countries")}</option>
              {regions.map((n) => (
                <option key={n} value={n}>
                  {countryName(n)}
                </option>
              ))}
            </select>
            <select
              aria-label={tx("Division")}
              value={div}
              onChange={(e) => {
                division(e.target.value);
                go(0);
              }}
            >
              <option value="">{tx("All levels")}</option>
              <option value="0">{tx("Academy")}</option>
              <option value="1">{tx("Division 1")}</option>
              <option value="2">{tx("Division 2")}</option>
            </select>
            {people && (
              <select
                aria-label={tx("Position")}
                value={position}
                onChange={(e) => {
                  role(e.target.value);
                  go(0);
                }}
              >
                <option value="">{tx("All positions")}</option>
                {roles.map((n) => (
                  <option key={n} value={n}>
                    {countryName(n)}
                  </option>
                ))}
              </select>
            )}
            <select
              aria-label={tx("Sort results")}
              value={sort}
              onChange={(e) => {
                order(e.target.value);
                go(0);
              }}
            >
              <option value="Default">{tx("Default order")}</option>
              {(people ? ["Rating", "Age"] : ["Reputation", "Academy"]).map(
                (n) => (
                  <option key={n} value={n}>
                    {countryName(n)}
                  </option>
                ),
              )}
            </select>
          </div>
          <div className="spread worldCaption">
            <span>
              {pending
                ? "Building squads · " +
                  Math.floor((indexed / catalogue.length) * 100) +
                  "%"
                : results.length.toLocaleString(localeTag()) + " results"}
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
              {tx("Reset filters")}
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
                    select(team, "Football world");
                    inspect(p);
                  }}
                />
              ) : (
                <button
                  className="worldRow"
                  key={team.id}
                  onClick={() => select(team, "Football world")}
                >
                  {badge(team)}
                  <span>
                    {team.name}
                    <small>
                      <Flag name={team.country} />
                      {countryName(team.country)} ·{" "}
                      {team.division
                        ? "Division " + team.division
                        : tx("Academy")}
                    </small>
                  </span>
                  <small>
                    {sort === "Academy" ? tx("Academy") : tx("Reputation")}
                  </small>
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
                {tx("‹ Previous")}
              </button>
              {page + 1} / {Math.ceil(results.length / pageSize)}
              <button
                disabled={(page + 1) * pageSize >= results.length || pending}
                onClick={() => go(page + 1)}
              >
                {tx("Next ›")}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
