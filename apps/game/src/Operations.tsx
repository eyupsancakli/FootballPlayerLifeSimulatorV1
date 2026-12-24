import { useState } from "react";
import { api } from "./feedbackApi.ts";
type Snapshot = {
  stage: string;
  mode: string;
  bytes: number | null;
  capacity: number;
  checked: number;
  accounts: number;
  slots: number;
  sessions: number;
  newReports: number;
  uploads: boolean;
  reports: boolean;
};
const billingFields = [
  "Function requests",
  "CPU milliseconds",
  "D1 rows read",
  "D1 rows written",
  "Average storage in GB",
];
export function Operations() {
  const [snapshot, set] = useState<Snapshot>(),
    [busy, wait] = useState(false),
    [error, warn] = useState(false);
  const [usage, change] = useState(["", "", "", "", ""]);
  async function refresh() {
    wait(true);
    warn(false);
    set(undefined);
    try {
      set(await api("operations", {}));
    } catch {
      warn(true);
    } finally {
      wait(false);
    }
  }
  const percent =
    snapshot && snapshot.bytes !== null
      ? (snapshot.bytes * 100) / snapshot.capacity
      : null;
  const rates = [0.3 / 1e6, 0.02 / 1e6, 0.001 / 1e6, 1 / 1e6, 0.75];
  const included = [1e7, 3e7, 25e9, 5e7, 5];
  const estimate = usage.reduce(
    (sum, n, i) => sum + Math.max(0, Number(n) - included[i]!) * rates[i]!,
    5,
  );
  return (
    <details
      className="traffic"
      onToggle={(e) => {
        if (e.currentTarget.open && !busy) void refresh();
      }}
    >
      <summary>Infrastructure &amp; usage</summary>
      {busy && <p role="status">Checking capacity…</p>}
      {error && (
        <p role="alert">
          Unavailable. Check your admin session and cloud services.
        </p>
      )}
      {snapshot && (
        <>
          <h3>
            {snapshot.stage.toUpperCase()} · {snapshot.mode}
          </h3>
          <p>
            Backup uploads {snapshot.uploads ? "on" : "paused"} · Player reports{" "}
            {snapshot.reports ? "on" : "paused"}
          </p>
          <div className="trafficCards">
            {[
              ["Accounts", snapshot.accounts],
              ["Active sessions", snapshot.sessions],
              ["Cloud slots used", snapshot.slots],
              ["New reports", snapshot.newReports],
            ].map(([label, n]) => (
              <div key={label}>
                {label}
                <strong>{n}</strong>
              </div>
            ))}
          </div>
          <h3>Database capacity</h3>
          {snapshot.bytes === null || percent === null ? (
            <p>Size unavailable. Check D1 metrics.</p>
          ) : (
            <>
              <meter
                value={percent}
                max={100}
                low={70}
                high={90}
                optimum={0}
                aria-label="Database capacity used"
                style={{ width: "100%" }}
              />
              <p>
                {(snapshot.bytes / 1e6).toFixed(2)} MB of{" "}
                {snapshot.capacity / 1e6} MB planning limit ·{" "}
                {percent.toFixed(2)}%
              </p>
              {percent >= 70 && (
                <p role="alert">
                  {percent >= 90
                    ? "Critical capacity. Pause uploads and review storage."
                    : "Review storage before expanding access."}
                </p>
              )}
            </>
          )}
          <p>Checked {new Date(snapshot.checked).toLocaleString()}</p>
        </>
      )}
      <button type="button" disabled={busy} onClick={refresh}>
        Refresh capacity
      </button>
      <details>
        <summary>Monthly cost estimate</summary>
        <p>
          Enter monthly account totals from Cloudflare. This estimate uses
          Workers Standard and D1 list prices in USD. It excludes tax, other
          services and discounts. It does not read your bill or change your
          plan.
        </p>
        {billingFields.map((label, i) => (
          <label key={label}>
            {label}
            <input
              type="number"
              min={0}
              step={i === 4 ? "any" : 1}
              value={usage[i]}
              onChange={(e) =>
                change(usage.map((v, j) => (j === i ? e.target.value : v)))
              }
            />
          </label>
        ))}
        <p aria-live="polite">
          {usage.every(
            (v, i) =>
              v !== "" &&
              Number.isFinite(+v) &&
              +v >= 0 &&
              (i === 4 || Number.isSafeInteger(+v)),
          )
            ? "Estimated monthly total $" + estimate.toFixed(2)
            : "Enter all five values to estimate cost."}
        </p>
      </details>
    </details>
  );
}
