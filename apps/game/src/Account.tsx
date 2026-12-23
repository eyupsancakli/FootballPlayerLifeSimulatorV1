import { useEffect, useState, useRef } from "react";
import { encode, decode, type Slot } from "@fpls/simulator";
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
export async function request(
  op: string,
  owner = "",
  slot = 0,
  rev = 0,
  body?: BodyInit,
  label = "",
) {
  const res = await fetch(
    "/api/career?" +
      new URLSearchParams({ op, slot: String(slot), rev: String(rev) }),
    {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      headers: {
        "X-First-XI": "1",
        "X-Player": owner,
        "X-Label": encodeURIComponent(label),
      },
      body,
    },
  );
  if (!res.ok) throw res.status;
  return res;
}
async function unpack(r: Response) {
  if (!r.body) throw 422;
  const reader = r.body
    .pipeThrough(new DecompressionStream("gzip"))
    .getReader();
  let size = 0;
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 8000000) {
      await reader.cancel();
      throw 422;
    }
    chunks.push(new Uint8Array(value));
  }
  return decode(await new Blob(chunks).text());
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
  if (raw.size > 8000000) throw 413;
  const data = await new Response(
    raw.stream().pipeThrough(new CompressionStream("gzip")),
  ).blob();
  const result = await (
    await request("save", owner, slot, rev, data, label)
  ).json();
  onUpload();
  const returned = await request("load", owner, slot, result.rev);
  const restored = await unpack(returned);
  if (encode(restored) !== snapshot) throw 422;
  return result;
}
export async function backupGuest(s: Slot, owner: string) {
  const account: Account = await (await request("list", owner)).json();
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
  tr,
  owner,
  exit,
}: {
  s: Slot;
  restore: (x: Slot) => void;
  tr: boolean;
  owner: string;
  exit: () => void;
}) {
  const t = (en: string, tur: string) => (tr ? tur : en);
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
  }>();

  const label = s.playerName.slice(0, 60) + " · " + gameDay(s.today, true);
  async function run(op: string, slot = 0) {
    const call = ++sequence.current;
    if (op === "verify" || op === "save" || op === "list") verify(undefined);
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
        say(
          t("Previous cloud saves copied.", "Eski bulut kayıtları kopyalandı."),
        );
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
        say(
          t(
            "Cloud backup saved and verified.",
            "Bulut kaydı oluşturuldu ve doğrulandı.",
          ),
        );
      } else if (op === "verify") {
        const res = await request("load", account.owner, slot, rev);
        try {
          await unpack(res);
        } catch {
          throw 422;
        }
        verify({ owner: account.owner!, slot, rev });
        say(
          t(
            "Backup verified. No local changes.",
            "Kayıt doğrulandı. Yerel kariyer değişmedi.",
          ),
        );
        return;
      } else if (op === "load" || op === "previous") {
        const res = await request(op, account.owner, slot, rev);
        let copy: Slot;
        try {
          copy = await unpack(res);
        } catch {
          throw 422;
        }
        if (alive.current) restore(copy);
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
      if (op === "import") {
        say(
          t(
            "Check your old key and make sure all cloud slots are empty.",
            "Eski anahtarını ve bulut alanlarının boş olduğunu kontrol et.",
          ),
        );
        return;
      }
      if (uploaded) {
        say(
          t(
            "Upload accepted, but verification could not finish. Refresh and verify before switching devices.",
            "Yükleme kabul edildi ancak doğrulama tamamlanamadı. Cihaz değiştirmeden önce yenile ve doğrula.",
          ),
        );
        return;
      }
      say(
        e === 401
          ? t(
              "Check your key or sign in again.",
              "Anahtarını kontrol et veya tekrar giriş yap.",
            )
          : e === 409
            ? t(
                "Cloud data changed. Refresh before continuing.",
                "Bulut kaydı değişti. Devam etmeden önce yenile.",
              )
            : e === 413
              ? t(
                  "Save too large. Export it from Save centre.",
                  "Kayıt çok büyük. Kayıt merkezinden dışa aktar.",
                )
              : e === 422
                ? t(
                    "Incompatible save. Try the previous copy.",
                    "Uyumsuz kayıt. Önceki sürümü dene.",
                  )
                : e === 429
                  ? t(
                      "Too many attempts. Try again in ten minutes.",
                      "Çok fazla deneme. On dakika sonra tekrar dene.",
                    )
                  : t(
                      "Cloud unavailable. Your local careers are unchanged.",
                      "Buluta erişilemiyor. Yerel kayıtların değişmedi.",
                    ),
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
    };
  }, []);
  return (
    <div className="accountXI">
      <div className="cloudBanner">
        <small>FPS27 / TEST</small>
        <h3>
          {account.owner
            ? "ID · " + account.owner.slice(0, 8)
            : t("Play across devices", "Cihazlar arasında oyna")}
        </h3>
        <p>
          {t(
            "Local autosaves stay on this device. Upload a snapshot to continue elsewhere.",
            "Otomatik kayıtlar bu cihazda kalır. Başka cihazda devam etmek için buluta kaydet.",
          )}
        </p>
      </div>
      <div role="status">
        {pending ? t("Connecting…", "Bağlanıyor…") : note}
      </div>
      {!supported && (
        <p role="alert">
          {t(
            "Cloud transfers need a browser with gzip stream support. Use Save centre to export or import a file.",
            "Bulut aktarımı gzip desteği gerektirir. Kayıt merkezinden dosya aktarabilirsin.",
          )}
        </p>
      )}
      <fieldset disabled={pending}>
        <div className="spread">
          <b>{t("On this device", "Bu cihazda")}</b>
          <button onClick={() => run("logout")}>
            {t("Sign out", "Çıkış yap")}
          </button>
        </div>
        <p>{label}</p>
        <p>
          {t(
            "Loading creates a separate local career. Local saves are kept separately for each account.",
            "Yükleme ayrı bir yerel kariyer oluşturur. Yerel kayıtlar her hesap için ayrı saklanır.",
          )}
        </p>
        {[1, 2, 3].map((i) => {
          const row = account.slots?.find((x) => x.slot === i);
          return (
            <section key={i}>
              <small>
                {t("CLOUD", "BULUT")} / 0{i}{" "}
                {row &&
                  " · " +
                    new Date(row.stamp).toLocaleString(tr ? "tr-TR" : "en-GB")}
              </small>
              <h3>{row?.label ?? t("Empty slot", "Boş alan")}</h3>
              {row &&
                checked?.owner === account.owner &&
                checked?.slot === i &&
                checked.rev === row.rev && (
                  <p className="lime">
                    {t("Verified", "Doğrulandı")} · v{row.rev}
                  </p>
                )}
              {!supported ? null : confirm === i ? (
                <>
                  <p>
                    {t(
                      "Replace this backup with",
                      "Bu kaydın yerine geçecek kariyer",
                    )}{" "}
                    {label}?
                  </p>
                  <button onClick={() => ask(0)}>{tx("Cancel")}</button>
                  <button onClick={() => run("save", i)}>
                    {t("Confirm replacement", "Değişimi onayla")}
                  </button>
                </>
              ) : (
                <>
                  {row && (
                    <button onClick={() => run("load", i)}>
                      {t("Load a copy", "Kopya yükle")}
                    </button>
                  )}
                  <button onClick={() => (row ? ask(i) : run("save", i))}>
                    {row
                      ? t("Replace", "Değiştir")
                      : t("Save here", "Buraya kaydet")}
                  </button>
                  {row && (
                    <button onClick={() => run("verify", i)}>
                      {t("Verify backup", "Kaydı doğrula")}
                    </button>
                  )}
                  {row?.oldLabel && (
                    <button onClick={() => run("previous", i)}>
                      {t("Previous copy", "Önceki kopya")} · {row.oldLabel}
                    </button>
                  )}
                </>
              )}
            </section>
          );
        })}
        {account.slots?.length === 0 && (
          <details>
            <summary>
              {t("Import older test account", "Eski test hesabını aktar")}
            </summary>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void run("import");
              }}
            >
              <label>
                {t("Previous private key", "Önceki özel anahtar")}
                <input
                  type="password"
                  autoComplete="off"
                  maxLength={70}
                  value={login}
                  required
                  onChange={(e) => type(e.target.value)}
                />
              </label>
              <button>
                {t("Copy old cloud saves", "Eski kayıtları kopyala")}
              </button>
            </form>
          </details>
        )}
        <button onClick={() => run("list")}>{t("Refresh", "Yenile")}</button>
      </fieldset>
    </div>
  );
}
