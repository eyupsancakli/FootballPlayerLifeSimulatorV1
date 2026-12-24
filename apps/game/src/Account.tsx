import { localeTag } from "./language.ts";
import { useEffect, useState, useRef } from "react";
import { maxBackupBytes, restoreSave } from "./careerRuntime.ts";
import { encode, type Slot } from "@fpls/simulator";
import { tx, gameDay } from "./language.ts";
import "./account.css";

type Backup = {
  slot: number;
  rev: number;
  label: string;
  stamp: number;
  oldLabel?: string;
};
type Account = { owner?: string; slots?: Backup[]; key?: string };
import { request, temporaryFailure } from "./request.ts";
export { request };
async function unpack(r: Response, expected?: string) {
  if (!r.body) throw 422;
  const reader = r.body
    .pipeThrough(new DecompressionStream("gzip"))
    .getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const chunks: string[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBackupBytes) throw 422;
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
    const text = chunks.join("");
    if (expected !== undefined && text !== expected) throw 422;
    return restoreSave(text);
  } finally {
    await reader.cancel().catch(() => {});
  }
}
async function upload(
  s: Slot,
  owner: string,
  slot: number,
  rev: number,
  label: string,
  onUpload: () => void,
) {
  const snapshot = encode(s);
  const raw = new Blob([snapshot]);
  if (raw.size > maxBackupBytes) throw 413;
  const data = await new Response(
    raw.stream().pipeThrough(new CompressionStream("gzip")),
  ).blob();
  const result = await (
    await request("save", owner, slot, rev, data, label)
  ).json();
  onUpload();
  const returned = await request("load", owner, slot, result.rev);
  await unpack(returned, snapshot);
  return result;
}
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
  s,
  restore,
  owner,
  exit,
}: {
  s: Slot;
  restore: (x: Slot) => void;
  owner: string;
  exit: () => void;
}) {
  const [account, set] = useState<Account>({ owner });
  const [pending, busy] = useState(true),
    [note, say] = useState(""),
    [login, type] = useState("");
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
    let uploaded = false;

    busy(true);
    say("");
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
        const result = await upload(s, owner, slot, rev, label, () => {
          uploaded = true;
        });
        verify({ owner: account.owner!, slot, rev: result.rev });
        say(tx("Cloud backup saved and verified."));
      } else if (op === "verify" || op === "verifyPrevious") {
        const previous = op === "verifyPrevious";
        const res = await request(
          previous ? "previous" : "load",
          account.owner,
          slot,
          rev,
        );
        try {
          await unpack(res);
        } catch (error) {
          if (
            error instanceof Error &&
            ["TimeoutError", "AbortError"].includes(error.name)
          )
            throw error;
          throw 422;
        }
        verify({ owner: account.owner!, slot, rev, previous });
        say(tx("Backup verified. No local changes."));
        return;
      } else if (op === "load" || op === "previous") {
        const res = await request(op, account.owner, slot, rev);
        let copy: Slot;
        try {
          copy = await unpack(res);
        } catch (error) {
          if (
            error instanceof Error &&
            ["TimeoutError", "AbortError"].includes(error.name)
          )
            throw error;
          throw 422;
        }
        if (alive.current && call === sequence.current) restore(copy);
        return;
      }
      const res = await request("list", owner);
      const updated = await res.json();
      if (call === sequence.current) set(updated);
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
      if (uploaded) {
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
  return (
    <div className="accountXI">
      <div className="cloudBanner">
        <small>FPS27 / TEST</small>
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
      <div role="status">{pending ? tx("Connecting…") : note}</div>
      {!supported && (
        <p role="alert">
          {tx(
            "Cloud transfers need a browser with gzip stream support. Use Save centre to export or import a file.",
          )}
        </p>
      )}
      <fieldset disabled={pending}>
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
                    " · " + new Date(row.stamp).toLocaleString(localeTag())}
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
                {!supported ? null : confirm === i ? (
                  <>
                    <p>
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
                    <button onClick={() => (row ? ask(i) : run("save", i))}>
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
