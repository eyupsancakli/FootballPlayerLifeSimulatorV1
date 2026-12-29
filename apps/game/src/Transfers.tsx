import {ux} from "./ux.ts";
import { Team35 } from "./Shared35.tsx";
import { Flag } from "./Navigation.tsx";
import { tx } from "./language.ts";
import { useState } from "react";
import {
  agents,
  agentLocked,
  blocked,
  clubFor,
  division,
  employer,
  goals,
  marketOf,
  marketValue,
  money,
  mustSign,
  netPay,
  permission,
  requests,
  yearsLeft,
  type Agent,
  type Goal,
  type MarketCommand,
  type Slot,
} from "@fpls/simulator";
import "./transfers.css";

export function Transfers({
  s,
  busy,
  send,
}: {
  open?: (p: string) => void;
  s: Slot;
  busy: boolean;
  send: (cmd: MarketCommand) => void;
}) {
  const m = marketOf(s),
    c = s.career!,
    owner = employer(s),
    fee = agents[m.agent].fee;
  const [tab, view] = useState(m.listed || m.offers.length ? "Offers" : "Contract"),
    [goal, choose] = useState<Goal>(m.goal),
    [review, select] = useState<number>();
  const name = (id: number) => clubFor(id)!.name;
  const link = (id: number) => <Team35 id={id} name={name(id)} />;
  const switchTo = (next: string) => {
    view(next);
    select(undefined);
  };
  const sign = m.agreed;
  return (
    <div className="transferDesk">
      <nav>
        {["Contract", "Agents", "Offers", "History"].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => switchTo(t)}>
            {tx(String(t))}
            {t === "Offers" && m.offers.length ? " " + m.offers.length : ""}
          </button>
        ))}
      </nav>
      {s.retired ? (
        <aside>Retired · Contract history</aside>
      ) : s.legacy?.farewell === s.year ? (
        <aside>Farewell season · Contract talks are closed.</aside>
      ) : sign ? (
        <aside>
          Signed · {sign.type} with {link(sign.id)} for {sign.years} yr ·{" "}
          {money(sign.wage)}/week · {money(sign.bonus)} bonus. Start your next
          season to register.
        </aside>
      ) : c.future ? (
        <aside>
          Committed to {link(c.future.id)} at 18. Negotiations reopen after the
          move.
        </aside>
      ) : m.listed ? (
        <aside>Transfer listed · Choose your next club under Offers.</aside>
      ) : (
        mustSign(s) && (
          <aside>
            Final season · Sign a renewal or a move before advancing to next
            season. A renewal is guaranteed.
          </aside>
        )
      )}
      {m.message && <p role="status">{m.message}</p>}
      {tab === "Contract" && (
        <>
          <article>
            <small>
              {m.parent ? (
                <>On loan at {link(c.active.id)} · Parent club</>
              ) : (
                "Current contract"
              )}{" "}
              · {owner.signed}–{owner.signed + owner.active.years}
            </small>
            <h3>{link(owner.active.id)}</h3>
            <dl>
              {[
                ["Market value", money(marketValue(s))],
                ["Seasons left", yearsLeft(s)],
                ["Gross / week", money(owner.active.wage)],
                ["Net / week", money(netPay(s) / 100)],
                ["Release clause", m.clause ? money(m.clause) : "None"],
                ["Signing bonus", money(m.bonus)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{tx(String(k))}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <small>
              {tx("Balance")} {money(s.balance / 100)} · Game tax 45% after
              commission
            </small>
            <button className="rep" onClick={() => switchTo("Agents")}>
              {m.agent} · {Math.round(fee * 100)}% commission ›
            </button>
          </article>
          {!sign && !c.future && !m.listed && (
            <>
              <label>
                {tx("Search priority")}
                <select
                  value={goal}
                  onChange={(e) => choose(e.target.value as Goal)}
                >
                  {goals.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
              {(goal === "Money" || goal === "Bigger club") && (
                <small>
                  {tx(
                    goal === "Money"
                      ? "Higher signing bonus and release clause"
                      : "Lower signing bonus and release clause",
                  )}
                </small>
              )}
              <small>
                Agreements start next season. Repeating a search replaces its
                offers. Unsigned offers expire at season end.
              </small>
              <div className="asks">
                {requests.map((r) => {
                  const reason = blocked(s, r);
                  return (
                    <button
                      key={r}
                      className={reason ? "blocked76" : undefined}
                      disabled={busy || !!reason}
                      onClick={() => {
                        send({
                          kind: "market",
                          action: "ask",
                          request: r,
                          goal,
                        });
                        switchTo("Offers");
                      }}
                    >
                      {r}
                      <small>
                        {reason ||
                          (r === "Renewal"
                            ? "Costs 2 focus"
                            : r === "Free transfer"
                              ? "No fee · extra bonus"
                              : tx(
                                  permission(s, r) >= 0.5
                                    ? "The club will probably agree."
                                    : "The club is unlikely to agree.",
                                ))}
                      </small>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
      {tab === "Agents" && agentLocked(s) && (
        <p>
          Review or decline outstanding offers before changing agent. Once you
          sign, your agent stays through the first season of the deal.
        </p>
      )}
      {tab === "Agents" &&
        (Object.keys(agents) as Agent[]).map((a) => {
          const info = agents[a],
            locked = a === "Super agent" && c.bio.fame < 50;
          return (
            <article key={a}>
              <h3>{a}</h3>
              <b>
                {Math.round(info.fee * 100)}% fee · +
                {Math.round((info.wage - 1) * 100)}% negotiated wage
              </b>
              <p>{info.note}</p>
              <button
                disabled={busy || locked || agentLocked(s) || m.agent === a}
                onClick={() =>
                  send({ kind: "market", action: "agent", agent: a })
                }
              >
                {agentLocked(s) && m.agent !== a
                  ? tx("Agent locked")
                  : locked
                    ? "Requires 50 fame"
                    : a === m.agent
                      ? "Selected"
                      : a === "No agent"
                        ? "Represent myself"
                        : "Hire " + a}
              </button>
            </article>
          );
        })}
      {tab === "Offers" && (
        <>
          {review===undefined && m.offers.length>1 && <details className="compare72" open><summary>{ux("compare")}</summary>
 <div className="table72"><table><thead><tr>{["Club","Per week","Years","Playing chance"].map(k=><th key={k}>{tx(k)}</th>)}</tr></thead>
 <tbody>{m.offers.map(o=><tr key={o.id}><th scope="row">{clubFor(o.id)?.name}</th>
 <td className={o.wage===Math.max(...m.offers.map(a=>a.wage))?"leader72":""}>{money(o.wage)}</td><td>{o.years}</td>
 <td className={o.play===Math.max(...m.offers.map(a=>a.play))?"leader72":""}>{o.play }%</td></tr>)}</tbody></table></div></details>}
 {!m.offers.length && (
            <section><p>{tx("No offers yet")}</p><button onClick={() => switchTo("Contract")}>{tx("Search for clubs")} ›</button></section>
          )}
          {m.offers
            .filter((d) => review === undefined || review === d.id)
            .map((d) => {
              const club = clubFor(d.id)!,
                confirm = review === d.id;
              return (
                <article key={d.id}>
                  <small>
                    {d.type} · <Flag name={club.country} />
                    {club.country} ·{" "}
                    {division(club, s.top)
                      ? "Division " + division(club, s.top)
                      : tx("Academy")}
                  </small>
                  <h3>{link(club.id)}</h3>
                  <b>
                    {money(d.wage)}/week · {d.years} yr · {d.play}% estimated
                    playing chance
                  </b>
                  <p>
                    {d.type === "Loan"
                      ? "One season away. Your parent contract remains in place."
                      : "Club fee " +
                        money(d.price) +
                        " · Signing bonus " +
                        money(d.bonus) +
                        " · Release clause " +
                        (d.clause ? money(d.clause) : "None")}
                  </p>
                  {confirm && (
                    <aside>
                      From {s.year + 1} ·{" "}
                      {money(Math.round(d.wage * (1 - fee) * 55) / 100)}{" "}
                      net/week at current commission. Net bonus{" "}
                      {money(d.bonus * 0.55)} on registration. Signing closes
                      all other offers and is binding.
                    </aside>
                  )}
                  <footer>
                    {confirm ? (
                      <>
                        <button
                          disabled={busy}
                          onClick={() => {
                            send({ kind: "market", action: "agree", id: d.id });
                            switchTo("Contract");
                          }}
                        >
                          Confirm signing
                        </button>
                        <button onClick={() => select(undefined)}>
                          {tx("Back")}
                        </button>
                      </>
                    ) : (
                      <>
                        <button disabled={busy} onClick={() => select(d.id)}>
                          Review terms
                        </button>
                        <button
                          disabled={busy || (m.listed && m.offers.length === 1)}
                          onClick={() =>
                            send({
                              kind: "market",
                              action: "decline",
                              id: d.id,
                            })
                          }
                        >
                          Decline
                        </button>
                      </>
                    )}
                  </footer>
                </article>
              );
            })}
        </>
      )}
      {tab === "History" &&
        (m.history.length ? (
          m.history.map((h) => (
            <article key={h.year}>
              <small>
                {h.year} · {h.kind}
              </small>
              <h3>
                {link(h.from)} → {link(h.to)}
              </h3>
              {money(h.wage)}/week · Fee {money(h.price)} · Bonus{" "}
              {money(h.bonus)}
            </article>
          ))
        ) : (
          <p>
            Registered moves and renewals will appear here after the season
            changes.
          </p>
        ))}
    </div>
  );
}
