import { localeTag } from "./language.ts";
import { useEffect, useState, useRef } from "react";
import { NewerSave } from "./careerRuntime.ts";
import { readBackup, upload, checkReplacement } from "./cloudBackup.ts";
import { release, channel } from "./release.ts";
import type { useCloudSync } from "./useCloudSync.ts";
import { type Slot } from "@fpls/simulator";
import { tx, gameDay } from "./language.ts";
import "./account.css";

type Backup = {
  slot: number;
  rev: number;
  label: string;
  stamp: number;
  oldLabel?: string;
};
type Account = {
  expires?: number;
  owner?: string;
  slots?: Backup[];
  key?: string;
};
import { request, temporaryFailure } from "./request.ts";
export { request };
export async function backupGuest(s: Slot, owner: string, listing?: Account) {
  const account: Account =
    listing ?? (await (await request("list", owner)).json());
  if (account.owner !== owner || !account.slots) throw Error();
  const free = [1, 2, 3].find((i) => !account.slots!.some((x) => x.slot === i));
  if (!free) return false;
  await upload(
    s,
    owner,
    free,
    0,
    s.playerName.slice(0, 60) + " · " + gameDay(s.today, true),
    () => {},
  );
  return true;
}
export function AccountPanel({
  sync,
  s,
  restore,
  owner,
  exit,
}: {
  sync: ReturnType<typeof useCloudSync>;
  s: Slot;
  restore: (x: Slot) => void;
  owner: string;
  exit: () => void;
}) {
  const [account, set] = useState<Account>({ owner });
  const [pending, busy] = useState(true),
    [note, say] = useState(""),
    [login, type] = useState("");
  const [recovery, recover] = useState<{ copy: Slot; slot: number }>();
  const [linked, offer] = useState<{
    slot: number;
    rev: number;
    snapshot: Slot;
  }>();
  const [confirm, ask] = useState(0);
  const alive = useRef(false);
  const sequence = useRef(0);
  const supported =
    typeof CompressionStream !== "undefined" &&
    typeof DecompressionStream !== "undefined";
  const [checked, verify] = useState<{
    owner: string;
    slot: number;
    rev: number;
    previous?: boolean;
  }>();

  const label = s.playerName.slice(0, 60) + " · " + gameDay(s.today, true);
  async function run(op: string, slot = 0) {
    const call = ++sequence.current;
    verify(undefined);
    recover(undefined);
    offer(undefined);
    let uploaded = false;

    busy(true);
    say(op === "save" ? tx("Saving…") : tx("Connecting…"));
    ask(0);
    const rev = account.slots?.find((x) => x.slot === slot)?.rev ?? 0;
    try {
      if (op === "import") {
        await request(
          "import",
          owner,
          0,
          0,
          login.replace(/[\s-]/g, "").toLowerCase(),
        );
        type("");
        say(tx("Previous cloud saves copied."));
      } else if (op === "logout") {
        await request(op, owner);
        try {
          localStorage.setItem("fps.session", crypto.randomUUID());
        } catch {}
        exit();
        return;
      } else if (op === "save") {
        await checkReplacement(owner, slot, rev);
        if (!alive.current || call !== sequence.current) return;
        const result = await upload(s, owner, slot, rev, label, () => {
          uploaded = true;
          say(tx("Checking cloud copy…"));
        });
        if (!alive.current || call !== sequence.current) return;
        sync.stop();
        verify({ owner: account.owner!, slot, rev: result.rev });
        say(tx("Cloud backup saved and verified."));
        offer({ slot, rev: result.rev, snapshot: s });
        if (result.stamp) {
          const slots = account.slots ?? [];
          const old = slots.find((x) => x.slot === slot);
          set({
            ...account,
            slots: [
              ...slots.filter((x) => x.slot !== slot),
              {
                slot,
                label,
                stamp: result.stamp,
                rev: result.rev,
                oldLabel: old?.label,
              },
            ],
          });
          return;
        }
      } else if (
        ["load", "previous", "verify", "verifyPrevious"].includes(op)
      ) {
        const previous = op === "previous" || op === "verifyPrevious";
        const row = account.slots?.find((x) => x.slot === slot);
        const { copy, fallback } = await readBackup(
          owner,
          slot,
          rev,
          previous,
          !!row?.oldLabel,
        );
        if (!alive.current || call !== sequence.current) return;
        if (fallback) {
          recover({ copy, slot });
          say(tx("Previous copy verified. Load it separately?"));
        } else if (op === "load" || op === "previous") {
          restore(copy);
          say("");
        } else say(tx("Backup verified. No local changes."));
        verify({ owner, slot, rev, previous: previous || fallback });
        return;
      }
      const res = await request("list", owner);
      const updated = await res.json();
      if (updated.owner !== owner || !Array.isArray(updated.slots)) throw 409;
      if (call === sequence.current) {
        set(updated);
        if (op === "list") say("");
        if (
          !sync.running &&
          sync.link &&
          updated.slots.find((x: Backup) => x.slot === sync.link!.slot)?.rev !==
            sync.link.rev
        ) {
          sync.stop();
          say(tx("Cloud data changed. Refresh before continuing."));
        }
      }
    } catch (e) {
      if (call !== sequence.current) return;
      if (e === 401 || (e === 409 && op === "list")) {
        exit();
        return;
      }
      if (
        e === 409 ||
        uploaded ||
        (op === "save" && (temporaryFailure(e) || typeof e !== "number"))
      ) {
        // Force a new listing before another write after a conflict or lost verification.
        set({ owner });
        verify(undefined);
      }
      if (op === "import" && e !== 429) {
        say(tx("Check your old key and make sure all cloud slots are empty."));
        return;
      }
      if (e instanceof NewerSave) {
        say(tx("Update FPS27 to open this backup."));
        return;
      }
      if (uploaded && e !== 409) {
        say(
          tx(
            "Upload accepted, but verification could not finish. Refresh and verify before switching devices.",
          ),
        );
        return;
      }
      say(
        e === 401
          ? tx("Check your key or sign in again.")
          : e === 409
            ? tx("Cloud data changed. Refresh before continuing.")
            : e === 413
              ? tx("Save too large. Export it from Save centre.")
              : e === 422
                ? tx("Incompatible save. Try the previous copy.")
                : e === 429
                  ? tx("Too many attempts. Try again in ten minutes.")
                  : tx("Cloud unavailable. Your local careers are unchanged."),
      );
    } finally {
      if (call === sequence.current) {
        busy(false);
      }
    }
  }
  useEffect(() => {
    alive.current = true;
    void run("list");
    return () => {
      alive.current = false;
      sequence.current++;
    };
  }, []);
  useEffect(() => {
    function refresh() {
      if (
        !pending &&
        !sync.running &&
        !confirm &&
        !recovery &&
        !login &&
        !document.hidden
      )
        void run("list");
    }
    const resume = (e: PageTransitionEvent) => {
      if (e.persisted) refresh();
    };
    window.addEventListener("pageshow", resume);
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("pageshow", resume);
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  });
  const wasRunning = useRef(false);
  useEffect(() => {
    if (wasRunning.current && !sync.running) void run("list");
    wasRunning.current = sync.running;
  }, [sync.running]);
  return (
    <div className="accountXI">
      <div className="cloudBanner">
        <small>FPS27 {release}{channel}</small>
        <h3>
          {account.owner
            ? "ID · " + account.owner.slice(0, 8)
            : tx("Play across devices")}
        </h3>
        <p>
          {tx(
            "Local autosaves stay on this device. Upload a snapshot to continue elsewhere.",
          )}
        </p>
      </div>
      {account.expires && (
        <small>
          {tx("Session ends")} ·{" "}
          {new Date(account.expires).toLocaleString(localeTag())}
        </small>
      )}
      <div role="status" aria-live="polite">
        {note || (pending ? tx("Connecting…") : sync.status)}
      </div>
      {sync.link && (
        <button disabled={sync.running || pending} onClick={sync.stop}>
          {tx("Stop auto backup")} · {sync.link.slot}
        </button>
      )}
      {recovery && (
        <section>
          <b>
            {tx("Previous copy")} · {recovery.copy.playerName} ·{" "}
            {gameDay(recovery.copy.today, true)}
          </b>
          <button onClick={() => restore(recovery.copy)}>
            {tx("Load a copy")}
          </button>
          <button
            onClick={() => {
              recover(undefined);
              say("");
            }}
          >
            {tx("Cancel")}
          </button>
        </section>
      )}
      {!supported && (
        <p role="alert">
          {tx(
            "Cloud transfers need a browser with gzip stream support. Use Save centre to export or import a file.",
          )}
        </p>
      )}
      <fieldset disabled={pending || sync.running || !!recovery}>
        <div className="spread">
          <b>{tx("On this device")}</b>
          <button onClick={() => run("logout")}>{tx("Sign out")}</button>
        </div>
        <p dir="ltr" style={{ overflowWrap: "anywhere" }}>
          Support ID · {owner}
        </p>
        <p>{label}</p>
        <p>
          {tx(
            "Loading creates a separate local career. Local saves are kept separately for each account.",
          )}
        </p>
        {account.slots &&
          [1, 2, 3].map((i) => {
            const row = account.slots?.find((x) => x.slot === i);
            return (
              <section key={i}>
                <small>
                  {tx("CLOUD")} / 0{i}{" "}
                  {row &&
                    " · v" +
                      row.rev +
                      " · " +
                      new Date(row.stamp).toLocaleString(localeTag())}
                </small>
                <h3>{row?.label ?? tx("Empty slot")}</h3>
                {row &&
                  checked?.owner === account.owner &&
                  checked?.slot === i &&
                  checked.rev === row.rev && (
                    <p className="lime">
                      {checked.previous ? tx("Previous copy") + " · " : ""}
                      {tx("Verified")} · v
                      {checked.previous ? row.rev - 1 : row.rev}
                    </p>
                  )}
                {linked?.slot === i &&
                  linked.snapshot === s &&
                  !sync.link &&
                  row?.rev === linked.rev && (
                    <button
                      onClick={() => {
                        sync.start(i, linked.rev);
                        say("");
                        offer(undefined);
                      }}
                    >
                      {tx("Auto backup this career for this session")}
                    </button>
                  )}
                {!supported ? null : confirm === i ? (
                  <>
                    <p>
                      {row?.label} · v{row?.rev} →{" "}
                      {tx("Replace this backup with")} {label}?
                    </p>
                    <button onClick={() => ask(0)}>{tx("Cancel")}</button>
                    <button onClick={() => run("save", i)}>
                      {tx("Confirm replacement")}
                    </button>
                  </>
                ) : (
                  <>
                    {row && (
                      <button onClick={() => run("load", i)}>
                        {tx("Load a copy")}
                      </button>
                    )}
                    <button
                      disabled={!!sync.link}
                      onClick={() => (row ? ask(i) : run("save", i))}
                    >
                      {row ? tx("Replace") : tx("Save here")}
                    </button>
                    {row && (
                      <button onClick={() => run("verify", i)}>
                        {tx("Verify backup")}
                      </button>
                    )}
                    {row?.oldLabel && (
                      <>
                        <button onClick={() => run("verifyPrevious", i)}>
                          {tx("Verify backup")} · {tx("Previous copy")}
                        </button>
                        <button onClick={() => run("previous", i)}>
                          {tx("Previous copy")} · {row.oldLabel}
                        </button>
                      </>
                    )}
                  </>
                )}
              </section>
            );
          })}
        {account.slots?.length === 0 && (
          <details>
            <summary>{tx("Import older test account")}</summary>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void run("import");
              }}
            >
              <label>
                {tx("Previous private key")}
                <input
                  type="password"
                  autoComplete="off"
                  maxLength={70}
                  value={login}
                  required
                  onChange={(e) => type(e.target.value)}
                />
              </label>
              <button>{tx("Copy old cloud saves")}</button>
            </form>
          </details>
        )}
        <button onClick={() => run("list")}>{tx("Refresh")}</button>
      </fieldset>
    </div>
  );
}
