import { useState } from "react";
import { api } from "./feedbackApi.ts";
import "./players.css";
type Player = {
  id: string;
  suspended: number;
  sessions: number;
  slots: number;
  lastSave: number | null;
};
type EventRow = {
  seq: number;
  actor: string;
  target: string;
  action: keyof typeof actions;
  reason: string;
  stamp: number;
};
type Detail = {
  player: Player;
  self: string;
  saves: { slot: number; rev: number; stamp: number; previous: number }[];
  events: EventRow[];
};
type Page = { items: Player[]; more: boolean; self: string };
const actions = {
  suspend: "Suspend cloud access",
  restore: "Restore cloud access",
  revoke: "Sign out all devices",
};
const stamp = (time: number) => new Date(time).toLocaleString();
function History({
  events,
  open,
}: {
  events: EventRow[];
  open?: (id: string) => void;
}) {
  return (
    <>
      {events.length === 0 && <p>No account actions recorded.</p>}
      {events.map((e) => (
        <div className="auditEntry" key={e.seq}>
          <strong>{actions[e.action]}</strong> · {e.reason}
          <p>
            {stamp(e.stamp)} · Admin {e.actor.slice(0, 8)}
          </p>
          {open && (
            <button onClick={() => open(e.target)}>Player {e.target}</button>
          )}
        </div>
      ))}
    </>
  );
}
export function Players({expanded=false}={}) {
  const [page, setPage] = useState<Page>(),
    [detail, setDetail] = useState<Detail>(),
    [events, setEvents] = useState<EventRow[]>();
  const [prefix, search] = useState(""),
    [filter, choose] = useState("all"),
    [stack, setStack] = useState([""]);
  const [busy, wait] = useState(false),
    [error, warn] = useState(""),
    [message, say] = useState("");
  const [action, pick] = useState<keyof typeof actions>(),
    [reason, setReason] = useState("");
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    wait(true);
    warn("");
    say("");
    pick(undefined);
    setReason("");
    try {
      await fn();
    } catch (e) {
      if (e === 403) {
        setPage(undefined);
        setDetail(undefined);
        setEvents(undefined);
      }
      warn(
        e === 409
          ? "This record changed. Refresh the account before trying again."
          : e === 403
            ? "Admin sign-in required."
            : "Unable to verify the result. Refresh before trying again.",
      );
    } finally {
      wait(false);
    }
  }
  function list(next = [""]) {
    void run(async () => {
      const result = await api("directory", {
        prefix: prefix.trim().toLowerCase(),
        filter,
        after: next.at(-1),
      });
      setPage(result);
      setStack(next);
      setDetail(undefined);
      setEvents(undefined);
    });
  }
  function open(id: string) {
    void run(async () => setDetail(await api("player", { id })));
  }
  function activity() {
    void run(async () => {
      setEvents((await api("activity", {})).events);
      setDetail(undefined);
    });
  }
  const p = detail?.player;
  return (
    <details open={expanded}
      className="traffic people"
      onToggle={(e) => {
        if (e.currentTarget.open && !busy) list();
      }}
    >
      <summary>Player management</summary>
      <fieldset disabled={busy}>
        <div className="ticketFilters">
          <button onClick={() => list()} aria-pressed={!events && !detail}>
            Players
          </button>
          <button onClick={activity} aria-pressed={!!events && !detail}>
            Action history
          </button>
        </div>
        {busy && <p role="status">Updating…</p>}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        {detail && p ? (
          <>
            <button onClick={() => (events ? activity() : list(stack))}>
              ‹ Back to {events ? "history" : "results"}
            </button>
            <h3>{p.suspended ? "Suspended" : "Cloud access enabled"}</h3>
            <p>Support ID · {p.id}</p>
            <p>
              {p.sessions} active sessions · {p.slots} cloud slots used
            </p>
            <button onClick={() => open(p.id)}>Refresh account</button>
            <h3>Cloud backups</h3>
            {!detail.saves.length && (
              <p>No cloud saves. Local careers stay on the device.</p>
            )}
            {detail.saves.map((s) => (
              <div className="auditEntry" key={s.slot}>
                <b>
                  Slot {s.slot} · Revision {s.rev}
                </b>
                <p>
                  {stamp(s.stamp)} ·{" "}
                  {s.previous ? "Previous version available" : "Single version"}
                </p>
              </div>
            ))}
            <h3>Account controls</h3>
            {p.id === detail.self ? (
              <p>Your own admin account is protected.</p>
            ) : action ? (
              <div className="confirmPlayer">
                <b>{actions[action]}?</b>
                <p>{p.id}</p>
                <p>
                  {action === "restore"
                    ? "The player can sign in again."
                    : action === "suspend"
                      ? "End all sessions and prevent new cloud sign-ins until restored."
                      : "End all sessions. The player can sign in again."}{" "}
                  Saves are kept.
                </p>
                <label>
                  Reason
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  >
                    <option value="">Choose a reason</option>
                    {[
                      "Player request",
                      "Account protection",
                      "Policy review",
                      "Test check",
                    ].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
                <div className="ticketFilters">
                  <button
                    onClick={() => {
                      pick(undefined);
                      setReason("");
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    disabled={!reason}
                    onClick={() =>
                      void run(async () => {
                        await api("manage", {
                          id: p.id,
                          action,
                          reason,
                          version: detail.events[0]?.seq ?? 0,
                        });
                        setDetail(await api("player", { id: p.id }));
                        say("Action recorded · " + actions[action]);
                      })
                    }
                  >
                    Confirm action
                  </button>
                </div>
              </div>
            ) : (
              <div className="ticketFilters">
                {p.suspended ? (
                  <button onClick={() => pick("restore")}>
                    {actions.restore}
                  </button>
                ) : (
                  <>
                    <button
                      disabled={!p.sessions}
                      onClick={() => pick("revoke")}
                    >
                      {actions.revoke}
                    </button>
                    <button onClick={() => pick("suspend")}>
                      {actions.suspend}
                    </button>
                  </>
                )}
              </div>
            )}
            <h3>Latest actions · up to 20</h3>
            <History events={detail.events} />
          </>
        ) : events ? (
          <>
            <h3>Latest 50 account actions</h3>
            <History events={events} open={open} />
          </>
        ) : (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                list();
              }}
            >
              <label>
                Support ID
                <input
                  type="search"
                  maxLength={36}
                  placeholder="Full ID or first characters"
                  value={prefix}
                  onChange={(e) => {
                    search(e.target.value);
                    setPage(undefined);
                  }}
                />
              </label>
              <div className="ticketFilters">
                <select
                  aria-label="Account filter"
                  value={filter}
                  onChange={(e) => {
                    choose(e.target.value);
                    setPage(undefined);
                  }}
                >
                  <option value="all">All accounts</option>
                  <option value="sessions">Active sessions</option>
                  <option value="saved">With cloud saves</option>
                  <option value="empty">No cloud saves</option>
                  <option value="suspended">Suspended</option>
                </select>
                <button className="ticketSend">Search players</button>
              </div>
            </form>
            <p>
              Signed-in accounts only. Find the support ID beside Sign out in
              the game.
            </p>
            {page && !page.items.length && <p>No matching accounts.</p>}
            {page?.items.map((r) => (
              <button
                key={r.id}
                className="ticketRow"
                onClick={() => open(r.id)}
              >
                <strong>
                  {r.id === page.self
                    ? "Your account"
                    : r.suspended
                      ? "Suspended"
                      : "Enabled"}{" "}
                  · {r.id}
                </strong>
                <span>
                  {r.sessions} sessions · {r.slots} slots ·{" "}
                  {r.lastSave ? stamp(r.lastSave) : "No cloud saves"}
                </span>
              </button>
            ))}
            {page && (
              <div className="ticketFilters">
                <button
                  disabled={stack.length === 1}
                  onClick={() => list(stack.slice(0, -1))}
                >
                  Previous page
                </button>
                <button
                  disabled={!page.more}
                  onClick={() => list([...stack, page.items.at(-1)!.id])}
                >
                  Next page
                </button>
              </div>
            )}
          </>
        )}
      </fieldset>
    </details>
  );
}
