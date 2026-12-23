import { tx } from "./language.ts";
import { useEffect, useRef, useMemo, useState } from "react";
import {
  clubFor,
  createWorld,
  money,
  positionNames,
  prepare,
  trialResult,
  signCareer,
  type Slot,
  type Origin,
  type Offer,
} from "@fpls/simulator";
import { WorldBrowser } from "./WorldBrowser.tsx";
import type { Profile } from "./Creator.tsx";
import "./offers.css";

export function FirstOffers({
  seed,
  profile,
  origin,
  back,
  start,
}: {
  seed: number;
  profile: Profile;
  origin: Origin;
  back: () => void;
  start: (s: Slot) => void;
}) {
  const { bio, offers, state } = useMemo(
    () => prepare(seed, profile.age, profile.nation, origin),
    [seed, profile.age, profile.nation, origin],
  );
  const world = useMemo(() => createWorld(seed, 2026), [seed]);
  const [chosen, select] = useState<Offer>();
  const [interim, stay] = useState<Offer>();
  const [inspect, view] = useState<number>();
  const [pass, decide] = useState<boolean>();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (inspect && !ref.current?.open) ref.current?.showModal();
  }, [inspect]);
  const name = [profile.first, profile.last].join(" ").trim();
  const trial = chosen?.kind === "One-week trial";
  const report = trial && pass !== undefined ? trialResult(state, pass) : null;
  const delayed = chosen && chosen.join > profile.age;
  const approved =
    (!trial || (report && report.rating >= 7)) && (!delayed || interim);
  const team = chosen && clubFor(chosen.id);
  const peak = Math.max(...bio.development);
  return (
    <main className="offers">
      <div className="introOffer">
        <div>
          <em>
            {bio.mode} {tx("· Age")} {profile.age}
          </em>
          <h2>{name}</h2>
          <span>
            {profile.nation} · {positionNames[bio.position]} ·{" "}
            {bio.foot === "Both" ? "Two-footed" : bio.foot + " foot"}
          </span>
        </div>
        <div>
          <strong>{offers.length}</strong>
          <small>Opportunities</small>
        </div>
      </div>
      {bio.history.length > 0 && (
        <div className="pastCareer">
          {bio.history.map((x) => (
            <small key={x}>{x}</small>
          ))}
        </div>
      )}
      {profile.age > 16 && (
        <details className="pathway">
          <summary>
            Development from age 16 ·{" "}
            {bio.mode === "Academy"
              ? "Academy development"
              : "Highest level at " + (16 + bio.development.indexOf(peak))}
          </summary>
          <div className="historyBars">
            {bio.development.map((v, i) => (
              <div key={i}>
                <i style={{ height: Math.min(100, v * 5) + "px" }} />
                <small>{16 + i}</small>
              </div>
            ))}
          </div>
        </details>
      )}
      {!team ? (
        <>
          <div className="offerTop">
            <h2>{tx("Choose your first club")}</h2>
            <button onClick={back}>{tx("‹ Edit player")}</button>
          </div>
          <p>
            Compare weekly pay, academy quality and the chance of playing.
            Playing chances are estimates. Form, trust, fatigue and squad
            competition affect each team selection.
          </p>
        </>
      ) : (
        <button
          className="worldBack"
          onClick={() => {
            select(undefined);
            stay(undefined);
            window.scrollTo(0, 0);
          }}
        >
          {tx("‹ All offers")}
        </button>
      )}
      <div className={"offerGrid " + (chosen ? "picked" : "")}>
        {(chosen ? [chosen] : offers).map((o) => {
          const c = clubFor(o.id)!;
          const peers = c.division
            ? world.roster(c).filter((p) => p.position === origin.position)
            : [];
          return (
            <section key={c.id}>
              <div className="spread">
                <em>{tx(o.kind)}</em>
                <small>
                  {o.join > profile.age
                    ? "Join at " + o.join
                    : tx("Available now")}
                </small>
              </div>
              <h3>{c.name}</h3>
              <small>
                {c.country} ·{" "}
                {c.division ? "Division " + c.division : "Local academy"} ·{" "}
                {o.years} {o.years === 1 ? "season" : "seasons"}
              </small>
              <div className="terms">
                {["Per week", "Playing chance", "Academy", "Reputation"].map(
                  (k, i) => (
                    <div key={k}>
                      <small>{tx(String(k))}</small>
                      <b>
                        {
                          [
                            money(o.wage),
                            o.chance + "%",
                            c.academy + "/99",
                            c.reputation + "/100",
                          ][i]
                        }
                      </b>
                    </div>
                  ),
                )}
              </div>
              <p>{o.note}</p>
              {c.division !== 0 && (
                <button className="inspectClub" onClick={() => view(c.id)}>
                  {tx("Inspect squad ·")} {peers.length} at {origin.position} ›
                </button>
              )}
              {chosen &&
                peers.map((p) => (
                  <div key={p.id} className="line">
                    <span>
                      {p.name} · {p.age}
                    </span>
                    <b>{p.rating.toFixed(1)} / 20</b>
                  </div>
                ))}
              {!chosen && (
                <button
                  className="primary"
                  onClick={() => {
                    select(o);
                    window.scrollTo(0, 0);
                  }}
                >
                  {o.kind === "One-week trial"
                    ? "Review trial"
                    : tx("Review offer")}
                </button>
              )}
            </section>
          );
        })}
      </div>
      {chosen && team && (
        <section className="signature">
          {delayed && (
            <>
              <h3>Choose your home academy</h3>
              <p>
                Play at home and earn the local wage until your move to{" "}
                {team.name} at 18.
              </p>
              {offers
                .filter((x) => x.kind !== "Foreign club")
                .map((x) => (
                  <button
                    key={x.id}
                    aria-pressed={interim === x}
                    className="option"
                    onClick={() => stay(x)}
                  >
                    {clubFor(x.id)!.name}
                    <em>{money(x.wage)}/wk</em>
                  </button>
                ))}
            </>
          )}
          {trial &&
            (!report ? (
              <>
                <h3>Trial match · 87′ · 1 – 1</h3>
                <p>
                  One final opportunity to impress. Choose how to finish the
                  attack.
                </p>
                <button className="option" onClick={() => decide(false)}>
                  Take the shot
                </button>
                <button className="option" onClick={() => decide(true)}>
                  Find a teammate
                </button>
              </>
            ) : (
              <>
                <h3>
                  Full time · {report.home} – {report.away} · Rating{" "}
                  {report.rating.toFixed(1)}
                </h3>
                <p>
                  {report.rating >= 7
                    ? "Trial passed. Your contract is ready."
                    : "The club declined. Return to your other offers."}
                </p>
              </>
            ))}
          {approved && (
            <>
              <h3>{tx("Confirm your decision")}</h3>
              <p>
                {delayed
                  ? clubFor(interim!.id)!.name +
                    " now → " +
                    team.name +
                    " at 18"
                  : team.name}{" "}
                · {positionNames[origin.position]} ·{" "}
                {money((interim ?? chosen).wage)} per week to start
              </p>
              <button
                className="primary"
                onClick={() =>
                  start(
                    signCareer(
                      name,
                      crypto.randomUUID(),
                      seed,
                      profile,
                      origin,
                      chosen.id,
                      interim?.id,
                      pass,
                    ),
                  )
                }
              >
                {tx("Sign & start career")}
              </button>
            </>
          )}
        </section>
      )}
      {inspect && (
        <dialog
          aria-label={tx("Football world")}
          ref={ref}
          onClose={() => view(undefined)}
        >
          <div className="spread">
            <h2>{tx("Football world")}</h2>
            <button
              id="close"
              aria-label={tx("Close")}
              onClick={() => ref.current?.close()}
            >
              ×
            </button>
          </div>
          <WorldBrowser
            world={world}
            initial=""
            start={inspect}
            home=""
            player=""
          />
        </dialog>
      )}
    </main>
  );
}
