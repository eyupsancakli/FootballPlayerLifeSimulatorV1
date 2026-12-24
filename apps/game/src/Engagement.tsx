import { useState } from "react";
import { api } from "./feedbackApi.ts";
import { countries } from "./countries.ts";
type Metrics = {
  totals: Record<string, number | null>;
  retention: { n: number; eligible: number; returned: number }[];
  trend: { day: number; active: number; matches: number; created: number }[];
  choices: { category: string; item: string; n: number }[];
  stalled: { eligible: number; inactive: number };
  today: number;
};
function fraction(a: number, b: number) {
  return b
    ? a + " / " + b + " · " + ((100 * a) / b).toFixed(1) + "%"
    : "Awaiting data";
}
const date = (d: number) => new Date(d * 86400000).toISOString().slice(5, 10);
export function Engagement({expanded=false}={}) {
  const [data, set] = useState<Metrics>(),
    [busy, wait] = useState(false),
    [error, warn] = useState(false);
  async function load() {
    wait(true);
    warn(false);
    set(undefined);
    try {
      set(await api("engagement", {}));
    } catch {
      warn(true);
    } finally {
      wait(false);
    }
  }
  const n = (key: string) => data?.totals[key] ?? 0;
  const peak = Math.max(1, ...(data?.trend.map((r) => r.active) ?? []));
  return (
    <details open={expanded}
      className="traffic engagement"
      onToggle={(e) => {
        if (e.currentTarget.open && !busy) void load();
      }}
    >
      <summary>Gameplay &amp; retention</summary>
      <p>
        Opted-in browsers only. One person can use several browsers. Clearing
        storage or renewing consent starts a new ID.
      </p>
      <button disabled={busy} onClick={load}>
        {busy ? "Loading…" : "Refresh gameplay"}
      </button>
      {error && (
        <p role="alert">
          Could not load gameplay statistics. Check your admin session and try
          again.
        </p>
      )}
      {data && (
        <>
          <h3>Active browsers · UTC</h3>
          <div className="trafficCards">
            {[
              ["Today", "daily"],
              ["7 days", "weekly"],
              ["30 days", "monthly"],
              ["New · 30 days", "newcomers"],
            ].map(([label, key]) => (
              <div key={key}>
                {label}
                <strong>{n(key!)}</strong>
              </div>
            ))}
          </div>
          <p>
            {n("monthly") - n("newcomers")} returning from before this 30-day
            window.
          </p>
          {!n("monthly") && (
            <p>
              No recent activity. Enable Share gameplay statistics in Settings
              and play a match.
            </p>
          )}
          <h3>Exact-day retention</h3>
          {data.retention.map((r) => (
            <p key={r.n}>
              Day {r.n} · <b>{fraction(r.returned, r.eligible)}</b>
            </p>
          ))}
          <p>
            Returns on the exact day after first observed play. Each row uses
            the last 30 completed UTC return dates. Today is excluded.
          </p>
          <h3>Gameplay · last 30 days</h3>
          {[
            ["Game sessions", n("sessions")],
            [
              "Mean active time per session",
              n("sessions")
                ? (n("seconds") / 60 / n("sessions")).toFixed(1) + " min"
                : "—",
            ],
            ["Guest to Google", fraction(n("converted"), n("guests"))],
            ["Small screen ≤740px", n("mobile")],
            ["Larger screen", n("wide")],
            ["Career setups opened", n("setups")],
            ["Setup cancellations", n("cancelled")],
            ["Careers created", n("created")],
            ["Matches completed", n("matches")],
            ["Result only / legacy simulations", n("simulated")],
            ["Viewer opened / legacy decisions", n("matches") - n("simulated")],
          ].map(([label, value]) => (
            <div className="metricPair" key={label}>
              <span>{label}</span>
              <b>{value}</b>
            </div>
          ))}
          <p>
            Sessions begin when the game opens or the account changes. Hidden
            time and idle time after 90 seconds are excluded. Screen groups may
            overlap. Conversion counts new guest browsers later seen signed in.
          </p>
          <h3>
            Early drop-off ·{" "}
            {fraction(data.stalled.inactive, data.stalled.eligible)}
          </h3>
          <p>
            Browsers with no completed match during the first seven calendar
            days including career creation. Uses the first creation per browser
            in the latest 30 eligible days. This estimates drop-off across
            careers on a device.
          </p>
          {[
            ["mode", "Career types"],
            ["position", "Starting positions"],
            ["nation", "Player nationalities"],
          ].map(([id, title]) => {
            const rows = data.choices
              .filter((c) => c.category === id)
              .slice(0, 10);
            return (
              <section key={id}>
                <h3>
                  {title} · top {id === "mode" ? 5 : 10}
                </h3>
                {!rows.length && <p>No new careers recorded.</p>}
                {rows.map((r) => {
                  const label = id === "nation" ? countries[+r.item] : r.item;
                  return (
                    <div className="trafficRow" key={r.item}>
                      <span>{label}</span>
                      <meter
                        aria-label={label}
                        value={r.n}
                        max={n("created") || 1}
                      />
                      <b>{r.n}</b>
                    </div>
                  );
                })}
              </section>
            );
          })}
          <h3>Daily activity · UTC</h3>
          {Array.from({ length: 30 }, (_, i) => {
            const d = data.today - i,
              r = data.trend.find((x) => x.day === d);
            return (
              <div key={d} className="trafficRow">
                <span>
                  {date(d)} · {r?.matches ?? 0} matches · {r?.created ?? 0}{" "}
                  careers
                </span>
                <meter
                  aria-label={"Active browsers " + date(d)}
                  value={r?.active ?? 0}
                  max={peak}
                />
                <b>{r?.active ?? 0}</b>
              </div>
            );
          })}
        </>
      )}
    </details>
  );
}
