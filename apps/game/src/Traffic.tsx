import { lazy, Suspense } from "react";
import type {Week} from "./Weekly.tsx";
const Weekly=lazy(()=>import("./Weekly.tsx").then(m=>({default:m.Weekly})));
import { useState, useEffect } from "react";
import { siteText as t } from "./siteCopy.ts";
import { languages } from "./language.ts";
import { api } from "./feedbackApi.ts";
import type { Guide, Locale } from "./sitePaths.ts";
type Row = {
  page: Guide | "home";
  lang: Locale;
  day: number;
  mobile: number;
  views: number;
  firsts: number;
  samples: number;
  load_ms: number;
};
type Data = { today: number; rows: Row[]; weeks?:Week[] };
function total(rows: Row[], key: "views" | "firsts" | "samples" | "load_ms") {
  return rows.reduce((a, r) => a + r[key], 0);
}
function timing(rows: Row[]) {
  const n = total(rows, "samples");
  return n ? Math.round(total(rows, "load_ms") / n) + " ms" : "—";
}
function Bars({ rows, by }: { rows: Row[]; by: "day" | "lang" | "page" }) {
  const values = new Map<string, number>();
  for (const row of rows) {
    const name =
      by === "day"
        ? new Date(row.day * 86400000).toISOString().slice(0, 10)
        : by === "lang"
          ? languages[row.lang]
          : t(row.page);
    values.set(name, (values.get(name) ?? 0) + row.views);
  }
  const entries = [...values.entries()].sort((a, b) =>
    by === "day" ? b[0].localeCompare(a[0]) : b[1] - a[1],
  );
  const peak = Math.max(1, ...values.values());
  return (
    <div>
      {entries.map(([key, n]) => (
        <div key={key} className="trafficRow">
          <span>{key}</span>
          <meter min={0} max={peak} value={n} aria-label={key} />
          <b>{n}</b>
        </div>
      ))}
    </div>
  );
}
export function Traffic({expanded=false}={}) {
  const [active, toggle] = useState(expanded),
    [days, period] = useState(7),
    [refresh, reload] = useState(0),
    [data, set] = useState<Data>(),
    [failed, warn] = useState(false);
  useEffect(() => {
    if (!active) return;
    let valid = true;
    warn(false);
    set(undefined);
    api("traffic", {})
      .then((d) => {
        if (valid) set(d);
      })
      .catch(() => {
        if (valid) warn(true);
      });
    return () => {
      valid = false;
    };
  }, [refresh, active]);
  const rows = data?.rows.filter((r) => r.day > data.today - days) ?? [];
  const mobile = rows.filter((r) => r.mobile),
    wide = rows.filter((r) => !r.mobile);
  return (
    <>
      <button
        type="button"
        aria-expanded={active}
        onClick={() => toggle(!active)}
      >
        Visitor statistics {active ? "−" : "+"}
      </button>
      {active && (
        <section className="traffic">
          {data?.weeks?.length===2 && <Suspense fallback={<p>Loading weekly report…</p>}><Weekly weeks={data.weeks} views={data.rows}/></Suspense>}
          <div className="ticketFilters">
            <select
              aria-label="Period"
              value={days}
              onChange={(e) => period(+e.target.value)}
            >
              <option value="1">Today · UTC</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </select>
            <button onClick={() => reload((v) => v + 1)}>
              Refresh statistics
            </button>
          </div>
          <p>
            Consenting browsers only. A browser counts once per UTC day. Totals
            across days can include repeat visits.
          </p>
          {failed ? (
            <p role="alert">
              Statistics unavailable. Check your admin session and refresh.
            </p>
          ) : !data ? (
            <p>Loading…</p>
          ) : !rows.length ? (
            <p>No opted-in page views for this period.</p>
          ) : (
            <>
              <div className="trafficCards">
                <div>
                  Page views<strong>{total(rows, "views")}</strong>
                </div>
                <div>
                  Daily visits summed<strong>{total(rows, "firsts")}</strong>
                </div>
              </div>
              <h3>Views and average page load</h3>
              <p>
                Mobile ≤ 740 px · {total(mobile, "views")} views ·{" "}
                {timing(mobile)}
              </p>
              <p>
                Wider screens · {total(wide, "views")} views · {timing(wide)}
              </p>
              <small>
                Browser load event time where available. Excludes game screens.
              </small>
              <h3>Views by day</h3>
              <Bars by="day" rows={rows} />
              <h3>Pages</h3>
              <Bars by="page" rows={rows} />
              <h3>Languages</h3>
              <Bars by="lang" rows={rows} />
            </>
          )}
        </section>
      )}
    </>
  );
}
