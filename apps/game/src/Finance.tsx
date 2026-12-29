import { usePage } from "./Navigation.tsx";
import { displayDay } from "./calendar.ts";
import { tx } from "./language.ts";
import { useState } from "react";
import {
  ageOf,
  financeOf,
  wealth,
  shop,
  payslip,
  buyBlock,
  proceeds,
  statements,
  categories,
  lifestyles,
  flowKeys,
  type Lifestyle,
  type Slot,
  type FinanceCommand,
  type Item,
  type Statement,
} from "@fpls/simulator";
import "./finance.css";
const euro = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const cash = (c: number) => euro.format((c || 0) / 100);
const pct = (n: number) => +(n * 100).toFixed(2) + "%";
const items = Object.keys(shop) as Item[];
const styles = Object.keys(lifestyles) as Lifestyle[];
const month = new Intl.DateTimeFormat("en-IE", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});
function line(label: string, n: number) {
  return (
    <div className="cashLine" key={label}>
      <span>{tx(String(label))}</span>
      <b className={n < 0 ? "debit" : ""}>{cash(n)}</b>
    </div>
  );
}
function History({ s }: { s: Slot }) {
  const [annual, setAnnual] = useState(false),
    [index, setIndex] = useState(0);
  const f = financeOf(s),
    rows = statements(f, annual),
    row = rows[index];
  const label = (r: Statement) =>
    annual
      ? r.season + " / " + String(r.season + 1).slice(-2)
      : month.format(new Date(Date.UTC(r.year, r.month - 1, 1)));
  const end =
    s.balance - rows.slice(0, index).reduce((n, r) => n + r.change, 0);
  return (
    <>
      <div className="bankChoices">
        {["Monthly", "Seasonal"].map((x, i) => (
          <button
            key={x}
            aria-pressed={annual === !!i}
            onClick={() => {
              setAnnual(!!i);
              setIndex(0);
            }}
          >
            {tx(x)}
          </button>
        ))}
      </div>
      {row ? (
        <>
          <select
            aria-label="Statement period"
            value={index}
            onChange={(e) => setIndex(Number(e.target.value))}
          >
            {rows.map((r, i) => (
              <option value={i} key={label(r)}>
                {label(r)} · {cash(r.change)}
              </option>
            ))}
          </select>
          <article>
            {line("Opening cash", end - row.change)}
            {flowKeys
              .filter((k) => row[k] !== 0)
              .map((k) => line(categories[k], row[k]))}
            {line("Net cash flow", row.change)}
            {line("Closing cash", end)}
          </article>
        </>
      ) : (
        <p>Your first transaction will open a statement.</p>
      )}
      <small>
        Statements start when tracking begins. Summer wages count toward the
        upcoming season. Asset revaluations affect net worth only.
      </small>
      <h4>{tx("Recent activity")}</h4>
      {f.news.map((x, i) => (
        <p key={i}>{x}</p>
      ))}
    </>
  );
}
export function Finance({
  s,
  busy,
  send,
}: {
  s: Slot;
  busy: boolean;
  send: (c: FinanceCommand) => void;
}) {
  const [tab, view] = usePage("money", "Overview"),
    [group, filter] = useState("Cars"),
    [review, choose] = useState<Item | number>();
  const f = financeOf(s),
    p = payslip(s),
    locked = busy || s.retired;
  function open(name: string) {
    view(name);
    choose(undefined);
  }
  return (
    <div className="bank">
      <header>
        <small>
          {displayDay(s.today, true)} · {s.retired ? "Retired" : f.lifestyle}
        </small>
        <h3>{cash(wealth(s))}</h3>
        <small>{tx("Net worth")}</small>
        <div className="bankSplit">
          <span>
            {tx("Cash")}
            <b className={s.balance < 0 ? "debit" : ""}>{cash(s.balance)}</b>
          </span>
          <span>
            Assets · {f.assets.length}
            <b>{cash(wealth(s) - s.balance)}</b>
          </span>
        </div>
      </header>
      <nav>
        {["Overview", "Shop", "Assets", "History"].map((x) => (
          <button key={x} aria-pressed={tab === x} onClick={() => open(x)}>
            {tx(x)}
          </button>
        ))}
      </nav>
      {s.balance < 0 && (
        <aside>
          {wealth(s) < 0 ? "Insolvent" : "In debt"} · Credit remaining{" "}
          {cash(Math.max(0, 20 * s.weeklyWage + s.balance))}. The limit is 20
          weeks of gross wages. If cash is negative at season close, the newest
          remaining asset sells for 85% of value and morale falls.
        </aside>
      )}
      {tab === "Overview" && (
        <>
          <h4>{s.retired ? "Final weekly pay" : "Weekly pay"}</h4>
          {line(tx("Earned"), p.gross)}
          {line(tx("Spent"), p.saved - p.fees - p.gross)}
          {line(tx("Left"), p.saved - p.fees)}
          <details>
            <summary>{tx("Details")}</summary>
            {line("Gross salary", p.gross)}
            {line("Agent commission", -p.agent)}
            {line("Game tax · 45%", -p.tax)}
            {line("Take-home pay", p.net)}
            <div className="cashBar">
              <i style={{ width: lifestyles[f.lifestyle].rate + "%" }} />
            </div>
            {line(
              f.lifestyle + " · " + lifestyles[f.lifestyle].rate + "%",
              -p.living,
            )}
            {line("After lifestyle", p.saved)}
            {line("Experts · full weekly rate", -p.fees)}
            {line("After recurring costs", p.saved - p.fees)}
          </details>
          <small>
            Experts charge during active weeks after prepayment. Positive cash
            earns 2% at season close.
          </small>
          {!s.retired && (
            <>
              <h4>{tx("Lifestyle")}</h4>
              <small>
                Changes apply next payday. Season effects reflect time spent on
                each plan.
              </small>
              {styles.map((x, i) => (
                <button
                  key={x}
                  className="stylePick"
                  disabled={locked}
                  aria-pressed={x === f.lifestyle}
                  onClick={() =>
                    send({ kind: "finance", action: "lifestyle", lifestyle: x })
                  }
                >
                  <b>
                    {x} · {lifestyles[x].rate}%
                  </b>
                  <span>{cash(payslip(s, x).saved)} left/week</span>
                  <small>
                    {
                      [
                        "Better body care, lower morale and family closeness.",
                        "No lifestyle adjustment.",
                        "More fame, morale and family closeness. Less body care.",
                      ][i]
                    }
                  </small>
                </button>
              ))}
            </>
          )}
          {f.news.length > 0 && <p role="status">{f.news[0]}</p>}
        </>
      )}
      {tab === "Shop" && ageOf(s) < 18 && (
        <article>{tx("Opens when you are 18")}</article>
      )}
      {tab === "Shop" && ageOf(s) >= 18 && (
        <>
          <div className="bankChoices">
            {["Cars", "Property", "Investments"].map((x) => (
              <button
                key={x}
                aria-pressed={group === x}
                onClick={() => {
                  filter(x);
                  choose(undefined);
                }}
              >
                {tx(x)}
              </button>
            ))}
          </div>
          <small>
            {ageOf(s) < 18 ? "Purchases open at age 18. " : ""}All amounts are
            simulated. Annual changes vary, with partial returns in the first
            year. First purchase bonuses apply once per item type.
          </small>
          {items
            .filter((x) => shop[x].group === group)
            .map((x) => {
              const a = shop[x],
                reason = buyBlock(s, x);
              return (
                <article key={x}>
                  <h4>{x}</h4>
                  <b>{cash(a.price)}</b>
                  <p>
                    Expected growth {pct(a.growth)} · Income {pct(a.income)}
                    {a.failure > 0 ? " · Closure risk " + pct(a.failure) : ""}
                  </p>
                  {!f.owned.includes(x) && (
                    <small>
                      {Object.entries(a.effects)
                        .map(([k, v]) => k + (v > 0 ? " ↑" : " ↓"))
                        .join(" · ")}
                    </small>
                  )}
                  {review === x ? (
                    <>
                      <p>Cash after purchase · {cash(s.balance - a.price)}</p>
                      <div className="bankChoices">
                        <button
                          disabled={locked || !!reason}
                          onClick={() => {
                            send({ kind: "finance", action: "buy", item: x });
                            open("Assets");
                          }}
                        >
                          {tx("Confirm purchase")}
                        </button>
                        <button onClick={() => choose(undefined)}>
                          {tx("Cancel")}
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      disabled={locked || !!reason}
                      onClick={() => choose(x)}
                    >
                      {reason || "Buy " + x}
                    </button>
                  )}
                </article>
              );
            })}
        </>
      )}
      {tab === "Assets" && (
        <>
          <p role="status">{f.news[0]}</p>
          {!f.assets.length ? (
            <button onClick={() => open("Shop")}>Browse the shop ›</button>
          ) : (
            <small>
              Voluntary sales return 95% of current value. Annual income is paid
              separately.
            </small>
          )}
          {f.assets
            .slice()
            .reverse()
            .map((a) => (
              <article key={a.id}>
                <small>
                  {displayDay(a.day, true)} · #{a.id}
                </small>
                <h4>{a.item}</h4>
                {line("Value", a.value)}
                {line("Gain / loss", a.value - shop[a.item].price)}
                {line("Income received", a.income)}
                {a.id === review ? (
                  <>
                    <p>Receive {cash(proceeds(a))} after a 5% sale cost.</p>
                    <div className="bankChoices">
                      <button
                        disabled={locked}
                        onClick={() => {
                          send({ kind: "finance", action: "sell", id: a.id });
                          choose(undefined);
                        }}
                      >
                        {tx("Confirm sale")}
                      </button>
                      <button onClick={() => choose(undefined)}>
                        {tx("Cancel")}
                      </button>
                    </div>
                  </>
                ) : (
                  <button disabled={locked} onClick={() => choose(a.id)}>
                    Sell for {cash(proceeds(a))}
                  </button>
                )}
              </article>
            ))}
        </>
      )}
      {tab === "History" && <History s={s} />}
    </div>
  );
}
