import { Physical } from "./Advanced.tsx";
import { rehabNames } from "@fpls/simulator";
import { tr } from "./engineText.ts";
import { displayDay } from "./calendar.ts";
import { tx } from "./language.ts";
import {
  canChoose,
  clubFor,
  condition,
  dates,
  other,
  protocols,
  risk,
  schedule,
  type Protocol,
  type Slot,
} from "@fpls/simulator";
import "./medical.css";
import { recentMinutes } from "./minutes76.ts";

export function Medical({
  s,
  busy,
  choose,
}: {
  s: Slot;
  busy: boolean;
  choose: (plan: Protocol) => void;
}) {
  const history = s.medical ?? [],
    r = history[0],
    state = condition(s),
    active = r && state !== "Fit";
  const minutes = recentMinutes(s);
  const fixtures = s.top ? schedule(s).upcoming.slice(0, 4) : [];
  const bio = s.career!.bio;
  return (
    <div className="medical">
      {s.academy && (
        <details open={!!active}>
          <summary>{tx("Medical outlook")}</summary>
          <Physical s={s} heading={false} />
        </details>
      )}
      <article>
        <small>{displayDay(s.today, true)} · Club medical team</small>
        <h3>
          {active
            ? r.name
            : state === "Fit" && s.energy < 35
              ? "Rest required"
              : "Medically fit"}
        </h3>
        {active && (
          <>
            <p>
              {state === "Injured"
                ? dates(r).back - s.today + " days until limited clearance"
                : "Substitute minutes only"}{" "}
              · {r.missed} matches missed
            </p>
            <progress max={dates(r).full - r.day} value={s.today - r.day} />
            <div className="medDates">
              <span>
                Bench eligible
                <br />
                <b>{displayDay(dates(r).back)}</b>
              </span>
              <span>
                Full clearance
                <br />
                <b>{displayDay(dates(r).full)}</b>
              </span>
            </div>
            <p>
              Football training is paused until full clearance. Recovery is
              automatic. Your manager chooses the team.
            </p>
          </>
        )}
        <div className="medData">
          {[
            ["Energy", Math.round(s.energy) + "%"],
            ["Last 7 days", minutes + " min"],
            [
              "Injury risk",
              state === "Injured"
                ? "Out"
                : s.academy
                  ? tr(
                      risk(s) > 0.06
                        ? "High concern"
                        : risk(s) > 0.03
                          ? "Monitor"
                          : "Healthy",
                    )
                  : (risk(s) * 100).toFixed(1) + "%",
            ],
          ].map(([label, v]) => (
            <div key={label}>
              <small>{tx(String(label))}</small>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      </article>
      {active &&
        (canChoose(s) ? (
          <>
            <h4>{tx("Recovery plan")}</h4>
            <p>
              {r.weeks ? (
                "Choose before advancing. Otherwise the normal plan applies."
              ) : (
                <>
                  Standard applies automatically. Choose once before{" "}
                  {displayDay(dates(r, "Accelerated").back)}. Risk multipliers
                  apply during limited clearance.
                </>
              )}
            </p>
            <div className="medPlans">
              {(Object.keys(protocols) as Protocol[]).map((plan) => (
                <button key={plan} disabled={busy} onClick={() => choose(plan)}>
                  <b>{r.weeks ? tr(rehabNames[plan]) : plan}</b>
                  <small>
                    {r.weeks ? "" : "Bench from "}
                    {displayDay(dates(r, plan).back)}
                  </small>
                  <small>
                    {r.weeks ? (
                      {
                        Accelerated: "More wear",
                        Cautious: "Less wear",
                        Standard: "Balanced",
                      }[plan]
                    ) : (
                      <>
                        {protocols[plan].limited} days limited · ×
                        {protocols[plan].risk} risk
                      </>
                    )}
                  </small>
                </button>
              ))}
            </div>
          </>
        ) : (
          <p role="status">
            {r.weeks ? (
              r.plan && r.name !== "Overtraining"
                ? tx("You chose {plan}.").replace("{plan}", tr(rehabNames[r.plan]))
                : tr(rehabNames[r.plan ?? "Standard"])
            ) : (
              <>
                {r.plan ? tx("You chose {plan}.").replace("{plan}", r.plan) : "Standard"} · ×
                {protocols[r.plan ?? "Standard"].risk} injury risk during
                limited clearance.
              </>
            )}
          </p>
        ))}
      {fixtures.length > 0 && !!active && (
        <>
          <h4>Fixture availability</h4>
          {fixtures.map((f) => (
            <div className="medRow" key={f.day}>
              <small>{displayDay(f.day)}</small>
              <span>
                {clubFor(other(f, s.career!.active.id))?.name ??
                  "To be confirmed"}
              </span>
              <b>{condition(s, f.day)}</b>
            </div>
          ))}
        </>
      )}
      {!s.academy && (
        <p>
          {bio.legs <= 20
            ? "Career wear triples your risk. "
            : bio.legs < 40
              ? "Career wear doubles your risk. "
              : ""}
          Risk per 90 minutes reflects your build, energy, recent minutes and
          recovery. Football first adds a weekly chance of a training injury.
          Rest restores energy but cannot clear an injury.
        </p>
      )}
      <h4>Injury history · {history.length}</h4>
      {!history.length && (
        <p>No injuries recorded since medical tracking began.</p>
      )}
      {history.map((x) => (
        <div className="medRow" key={x.day}>
          <small>{displayDay(x.day, true)}</small>
          <span>
            {x.name}
            {x.recurrence ? " · Recurrence" : ""}
            <small>
              {x.source} · {x.plan ?? "Standard"} · {dates(x).back - x.day} days
              out
            </small>
          </span>
          <b>{x.missed} missed</b>
        </div>
      ))}
    </div>
  );
}
