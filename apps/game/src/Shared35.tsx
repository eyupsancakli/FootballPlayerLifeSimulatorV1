import {youthTeam} from "./status76.ts"
import {outcome75} from "./outcome75.ts"
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import {
  clubFor,
  capBook,
  caps,
  type Slot,
  type Report,
} from "@fpls/simulator";
import { Flag } from "./Navigation.tsx";
import { Crest } from "./Crest.tsx";
import { countryName, tx } from "./language.ts";
import { displayDay } from "./calendar.ts";
export const Clubs35 = createContext<((n: number) => void) | undefined>(
  undefined,
);
export function Team35({
  id,
  name,
  size = 20,
}: {
  id: number;
  name?: string;
  size?: number;
}) {
  const open = useContext(Clubs35),
    club = clubFor(id);
  const body = (
    <>
      <Crest i={id} size={size} />
      {name ?? club?.name ?? tx("To be decided")}
    </>
  );
  return open && club ? (
    <button className="club35" type="button" onClick={() => open(id)}>
      {body}
    </button>
  ) : (
    <span className="club35">{body}</span>
  );
}
export function Fixture35({
  day,
  id,
  name,
  away,
  r,
  open,
  detail,
  next,
}: {
  day: number;
  id: number;
  name?: string;
  away?: boolean;
  r?: Report;
  open?: () => void;
  detail?: string;
  next?: boolean;
}) {
  const score = r?.fixture?.pens ?? [r?.home ?? 0, r?.away ?? 0],
    result = outcome75(r?.home??0,r?.away??0,r?.fixture?.pens);
  return (
    <div className={"fixture35" + (next ? " next35" : "")}>
      <time>{displayDay(day)}</time>
      <div>
        <Team35 id={id} name={name} />
        {detail && <small>{detail}</small>}
      </div>
      <span>{away == null ? "" : tx(away ? "Away" : "Home")}</span>
      {r ? (
        <button className="result35" onClick={open}>
          <b className={result==="Won" ? "win35" : result==="Lost" ? "loss35" : "draw35"}>
            {tx(result)} {r.home} – {r.away}{" "}
            {r.fixture?.pens && "(" + score.join("–") + ")"}
          </b>
          <span>{r.rating ? r.rating.toFixed(1) : tx("Did not play")}</span> ›
        </button>
      ) : (
        open ? <button className="vLink" onClick={open}>{tx("Fixtures")} ›</button> : <strong>15:00</strong>
      )}
    </div>
  );
}
export function Passport35({
  s,
  open,
}: {
  s: Slot;
  open: (name: string) => void;
}) {
  const c = s.circuit,
    home = c?.country ?? s.profile?.nation,
    club = s.career?.active.id,
    parent = s.market?.parent?.active.id,
    team = club && clubFor(club);
  const visit = useContext(Clubs35);
  if (!home) return null;
  const appearances = caps(s, "Senior").apps;
  const youth = youthTeam(s.international?.campaigns??[],home);
  const alternate =
    c?.second && c.second!==home && !c.switched && !c.retired && capBook(s).allowed
      ? c.second
      : null;
  return (
    <div className="passport35">
      <div>
        <button
          className="club35"
          onClick={() => (team && visit ? visit(team.id) : open("Transfers"))}
        >
          <small>{tx("Club")}</small>
          <b>
            {team ? (
              <>
                <Crest i={team.id} />
                <span>{team.name}</span>
              </>
            ) : (
              tx("No club")
            )}
          </b>
          <small>
            {team
              ? countryName(team.country) +
                ", " +
                (team.division
                  ? tx("Division") + " " + team.division
                  : tx("Academy"))
              : tx("Review offers")}
          </small>
        </button>
        {parent && (
          <small>
            {tx("On loan from")} <Team35 id={parent} />
          </small>
        )}
      </div>
      <button onClick={() => open("International")}>
        <small>{tx("Nationality")}</small>
        <b>
          <Flag name={home} />
          <span>{countryName(home)}</span>
        </b>
        <small className={youth && !c?.retired ? "youth76" : undefined}>
          {c?.retired
            ? tx("Retired")
            : youth ? countryName(youth)+" U21"
            : !appearances
              ? tx("Not in the national team yet")
              : tx("National team") + " · " + appearances + " " + tx("Matches")}
        </small>
      </button>
      <button
        onClick={() => {
          open("International");
          requestAnimationFrame(() =>
            document.querySelector<HTMLElement>("#eligibility35")?.focus(),
          );
        }}
      >
        <small>{tx("Can play for")}</small>
        <b>
          <Flag name={home} />
          {alternate && <Flag name={alternate} />}
          <span>
            {countryName(home)}
            {alternate && " " + tx("or") + " " + countryName(alternate)}
          </span>
        </b>
        <small>
          {tx(
            c?.retired
              ? "Retired"
              : alternate
                ? "You can still choose"
                : c?.switched || c?.second
                  ? "Decided"
                  : "National team",
          )}
        </small>
      </button>
    </div>
  );
}
export function Pager35({
  page,
  total,
  set,
}: {
  page: number;
  total: number;
  set: (n: number) => void;
}) {
  return total > 1 ? (
    <nav className="pager35">
      <button
        disabled={!page}
        aria-label={tx("Previous")}
        onClick={() => set(page - 1)}
      >
        ‹
      </button>
      <span>
        {page + 1} / {total}
      </span>
      <button
        aria-label={tx("Next")}
        disabled={page + 1 >= total}
        onClick={() => set(page + 1)}
      >
        ›
      </button>
    </nav>
  ) : null;
}
export function Group35({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={"set35" + title.split(" ")[0]}>
      <h3>{tx(title)}</h3>
      <div>{children}</div>
    </section>
  );
}
export const groups35 = [
  "Look",
  "Sound",
  "Game",
  "Career",
  "Account and privacy",
];
export function Settings35({
  children,
  reset,
}: {
  children: ReactNode;
  reset: () => void;
}) {
  const [theme, change] = useState(
      document.documentElement.dataset.pref ?? "dark",
    ),
    [large, size] = useState(document.documentElement.dataset.large === "true"),
    [active, set] = useState("Look");
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.pref = theme;
    root.dataset.large = String(large);
    const mq = window.matchMedia?.("(prefers-color-scheme: light)");
    const apply = () => {
      root.dataset.theme =
        theme === "system" ? (mq?.matches ? "light" : "dark") : theme;
    };
    apply();
    mq?.addEventListener?.("change", apply);
    try {
      localStorage.setItem("fps.look", theme);
      localStorage.setItem("fps.large", String(large));
    } catch {}
    return () => mq?.removeEventListener?.("change", apply);
  }, [theme, large]);
  return (
    <div className="settings35">
      <nav aria-label={tx("Settings")}>
        {groups35.map((k) => (
          <button
            key={k}
            aria-controls={"set35" + k.split(" ")[0]}
            aria-pressed={active === k}
            onClick={() => {
              set(k);
              document
                .getElementById("set35" + k.split(" ")[0])
                ?.scrollIntoView?.({ block: "start" });
            }}
          >
            {tx(k==="Account and privacy"?"Account":k)}
          </button>
        ))}
      </nav>
      <div>
        <Group35 title="Look">
          <h4>{tx("Theme")}</h4>
          <div className="themes35">
            {["dark", "light", "system"].map((k, i) => (
              <button
                key={k}
                aria-pressed={theme === k}
                onClick={() => change(k)}
              >
                
                {tx(["Dark", "Bright", "Like my device"][i]!)}{" "}
                {theme === k && "✓"}
              </button>
            ))}
          </div>
          <div className="line">
            {tx("Text size")}
            <span role="group" aria-label={tx("Text size")}>
              {["Normal", "Large"].map((k, i) => (
                <button
                  key={k}
                  aria-pressed={large === !!i}
                  onClick={() => size(!!i)}
                >
                  {tx(k==="Account and privacy"?"Account":k)}
                </button>
              ))}
            </span>
          </div>
          {Array.isArray(children) ? children[0] : null}
          <button
            onClick={() => {
              change("dark");
              size(false);
              reset();
            }}
          >
            {tx("Reset appearance")}
          </button>
        </Group35>
        {Array.isArray(children) ? children.slice(1) : children}
      </div>
    </div>
  );
}
