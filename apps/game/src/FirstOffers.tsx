import {ux} from "./ux.ts";
import { Crest } from "./Crest.tsx";
import { Flag } from "./Navigation.tsx";
import { tx, countryName } from "./language.ts";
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
  fast,
  seed,
  profile,
  origin,
  back,
  busy,
  error,
  start,
}: {
  fast?:boolean;
  seed: number;
  profile: Profile;
  origin: Origin;
  back: () => void;
  busy: boolean;
  error: string;
  start: (s: Slot) => void;
}) {
  const { bio, offers, state } = useMemo(
    () => prepare(seed, profile.age, profile.nation, origin),
    [seed, profile.age, profile.nation, origin],
  );
  const world = useMemo(() => createWorld(seed, 2026), [seed]);
  const [highlight, highlightClub] = useState<number|undefined>(()=>fast?[...offers].sort((a,b)=>Number(b.join<=profile.age)-Number(a.join<=profile.age)||b.chance-a.chance)[0]?.id:undefined);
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
            {tx(bio.mode)} {tx("· Age")} {profile.age}
          </em>
          <h2>{name}</h2>
          <span>
            <Flag name={profile.nation} />
            {countryName(profile.nation)} · {tx(positionNames[bio.position])} ·{" "}
            {tx("Preferred foot")} · {tx(bio.foot)}
          </span>
        </div>
        <div>
          <strong>{offers.length}</strong>
          <small>{tx("Opportunities")}</small>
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
            {tx("Development from age 16")} ·{" "}
            {bio.mode === "Academy"
              ? tx("Academy")
              : tx("Highest level at") +
                " " +
                (16 + bio.development.indexOf(peak))}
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
            {tx(
              "Compare wages, academy quality and playing chances. Form, trust, fatigue and competition affect selection.",
            )}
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
      {!chosen && offers.length>1 && <details className="compare72" open={!fast}><summary>{ux("compare")}</summary>
 <div className="table72"><table><thead><tr>{["Club","Per week","Years","Playing chance"].map(k=><th key={k}>{tx(k)}</th>)}</tr></thead>
 <tbody>{offers.map(o=><tr key={o.id}><th scope="row">{clubFor(o.id)?.name}</th>
 <td className={o.wage===Math.max(...offers.map(a=>a.wage))?"leader72":""}>{money(o.wage)}</td><td>{o.years}</td>
 <td className={o.chance===Math.max(...offers.map(a=>a.chance))?"leader72":""}>{o.chance }%</td></tr>)}</tbody></table></div></details>}
 <div className={"offerGrid " + (chosen ? "picked" : "")}>
        {(chosen ? [chosen] : offers).map((o) => {
          const c = clubFor(o.id)!;
          const peers = c.division
            ? world.roster(c).filter((p) => p.position === origin.position)
            : [];
          return (
            <section
              key={c.id}
              className={highlight === o.id || chosen ? "chosen34" : ""}
            >
              <div className="spread">
                <em>{tx(o.kind)}</em>
                <small>
                  {o.join > profile.age
                    ? tx("Join at") + " " + o.join
                    : tx("Available now")}
                </small>
              </div>
              <h3>
                <button className="club35" onClick={() => view(c.id)}>
                  <Crest i={c.id} size={48} /> {c.name}
                </button>
              </h3>
              <small>
                <Flag name={c.country} />
                {countryName(c.country)} ·{" "}
                {c.division
                  ? tx("Division " + c.division)
                  : tx("Local academy")}{" "}
                · {tx("Contract for {n} years").replace("{n}", String(o.years))}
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
                            tx(
                              c.academy < 35
                                ? "Low"
                                : c.academy < 55
                                  ? "Fair"
                                  : c.academy < 75
                                    ? "Good"
                                    : "Great",
                            ),
                            c.reputation,
                          ][i]
                        }
                      </b>
                    </div>
                  ),
                )}
              </div>
              <p>
                {tx(
                  o.join > profile.age
                    ? "You must wait until {n} to join."
                    : o.chance >= 60
                      ? "Strong chance of playing time."
                      : o.chance < 25
                        ? "Competition for places is high."
                        : c.academy >= 55
                          ? "Good academy for development."
                          : c.academy < 35
                            ? "Limited academy facilities."
                            : o.note,
                ).replace("{n}", String(o.join))}
              </p>
              {c.division !== 0 && (
                <button className="inspectClub" onClick={() => view(c.id)}>
                  {tx("Inspect squad ·")} {peers.length} · {origin.position} ›
                </button>
              )}
              {chosen &&
                peers.map((p) => (
                  <div key={p.id} className="line">
                    <span>
                      <Flag name={p.nation} alone size={20} /> {p.name} ·{" "}
                      {p.age}
                    </span>
                    <b>{Math.round(p.rating * 5)} / 100</b>
                  </div>
                ))}
              {!chosen && (
                <button
                  className={highlight === o.id ? "primary" : "option"}
                  aria-pressed={highlight === o.id}
                  onClick={() => {
                    if (!fast && highlight !== o.id) {
                      highlightClub(o.id);
                      return;
                    }
                    select(o);
                    window.scrollTo(0, 0);
                  }}
                >
                  {!fast && highlight !== o.id
                    ? tx("Choose")
                    : o.kind === "One-week trial"
                      ? tx("Review trial")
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
              <h3>{tx("Choose your home academy")}</h3>
              <p>
                {tx("Stay at a home club until 18.")} → {team.name}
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
                    <em>
                      {money(x.wage)}
                      {tx("/week")}
                    </em>
                  </button>
                ))}
            </>
          )}
          {trial &&
            (!report ? (
              <>
                <h3>{tx("Trial match")} · 87′ · 1 – 1</h3>
                <p>{tx("Choose how to finish the attack.")}</p>
                <button className="option" onClick={() => decide(false)}>
                  {tx("Take the shot")}
                </button>
                <button className="option" onClick={() => decide(true)}>
                  {tx("Find a teammate")}
                </button>
              </>
            ) : (
              <>
                <h3>
                  {tx("Full time")} · {report.home} – {report.away} ·{" "}
                  {tx("Rating")} {report.rating.toFixed(1)}
                </h3>
                <p>
                  {report.rating >= 7
                    ? tx("Trial passed. Your contract is ready.")
                    : tx("The club declined. Return to your other offers.")}
                </p>
              </>
            ))}
          {approved && (
            <>
              <h3>{tx("Confirm your decision")}</h3>
              <p>
                {delayed
                  ? clubFor(interim!.id)!.name +
                    " → " +
                    team.name +
                    " · " +
                    tx("Age") +
                    " 18"
                  : team.name}{" "}
                · {tx(positionNames[origin.position])} ·{" "}
                {money((interim ?? chosen).wage)} {tx("/week")}
              </p>
              {!busy && error && <p role="alert">{tx(error)}</p>}
              <button
                disabled={busy}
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
                {busy ? tx("Saving…") : tx("Sign & start career")}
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
