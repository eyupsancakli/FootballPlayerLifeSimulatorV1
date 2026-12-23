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
async function request(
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
export function AccountPanel({
  s,
  restore,
  tr,
}: {
  s: Slot;
  restore: (x: Slot) => void;
  tr: boolean;
}) {
  const t = (en: string, tur: string) => (tr ? tur : en);
  const [account, set] = useState<Account>({});
  const [pending, busy] = useState(true),
    [note, say] = useState(""),
    [key, show] = useState(""),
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

  const registering = useRef(false);
  useEffect(() => {
    const dialog = document.querySelector("dialog");
    if (!dialog) return;
    function protect(e: Event) {
      if (
        (key || registering.current) &&
        !window.confirm(
          t(
            "Leave without saving your key? It cannot be shown again.",
            "Anahtarını saklamadan çıkmak istiyor musun? Tekrar gösterilemez.",
          ),
        )
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }
    const close = dialog.querySelector("#close");
    dialog.addEventListener("cancel", protect, true);
    close?.addEventListener("click", protect, true);
    return () => {
      dialog.removeEventListener("cancel", protect, true);
      close?.removeEventListener("click", protect, true);
    };
  }, [key, tr]);
  const label = s.playerName.slice(0, 60) + " · " + gameDay(s.today, true);
  async function run(op: string, slot = 0) {
    const call = ++sequence.current;
    if (op === "verify" || op === "save" || op === "list") verify(undefined);
    let uploaded = false;
    registering.current = op === "register";
    busy(true);
    say("");
    ask(0);
    const rev = account.slots?.find((x) => x.slot === slot)?.rev ?? 0;
    try {
      if (op === "register" || op === "login") {
        const result: Account = await (
          await request(op, "", 0, 0, login.replace(/[\s-]/g, "").toLowerCase())
        ).json();
        type("");
        set({ owner: result.owner });
        if (result.key) {
          show(result.key);
          return;
        }
      } else if (op === "logout") {
        await request(op);
        set({});
        verify(undefined);
        show("");
        return;
      } else if (op === "save") {
        const snapshot = encode(s);
        const raw = new Blob([snapshot]);
        if (raw.size > 8000000) throw 413;
        const data = await new Response(
          raw.stream().pipeThrough(new CompressionStream("gzip")),
        ).blob();
        const result = await (
          await request(op, account.owner, slot, rev, data, label)
        ).json();
        uploaded = true;
        const returned = await request("load", account.owner, slot, result.rev);
        const restored = await unpack(returned);
        if (encode(restored) !== snapshot) throw 422;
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
      const res = await request("list");
      const updated = await res.json();
      if (call === sequence.current) set(updated);
    } catch (e) {
      if (call !== sequence.current) return;
      if (e === 401) set({});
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
        registering.current = false;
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
        <small>FIRST XI / TEST</small>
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
        {key ? (
          <>
            <strong>
              {t(
                "Save your private sign-in key now",
                "Özel giriş anahtarını şimdi sakla",
              )}
            </strong>
            <p>
              {t(
                "Shown once. Anyone with this key can access your cloud saves. Keep it in a password manager. Lost keys cannot be recovered.",
                "Yalnızca bir kez gösterilir. Anahtarı bilen herkes bulut kayıtlarına erişebilir. Parola yöneticisinde sakla. Kaybolan anahtar kurtarılamaz.",
              )}
            </p>
            <code>{key.match(/.{6}/g)?.join("-")}</code>
            <button
              className="option"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(key);
                  say(t("Copied", "Kopyalandı"));
                } catch {
                  say(
                    t(
                      "Select and copy the key manually.",
                      "Anahtarı seçip kopyala.",
                    ),
                  );
                }
              }}
            >
              {t("Copy key", "Anahtarı kopyala")}
            </button>
            <button
              className="primary"
              onClick={() => {
                show("");
                void run("list");
              }}
            >
              {t("I saved my key", "Anahtarımı sakladım")}
            </button>
          </>
        ) : !account.owner ? (
          <>
            <button className="primary" onClick={() => run("register")}>
              {t("Create test account", "Test hesabı oluştur")}
            </button>
            <p>
              {t(
                "No email required. You will get a private sign-in key. Test accounts are separate from live accounts.",
                "E-posta gerekmez. Özel giriş anahtarı verilir. Test hesapları canlı hesaplardan ayrıdır.",
              )}
            </p>
            <form
              method="post"
              onSubmit={(e) => {
                e.preventDefault();
                void run("login");
              }}
            >
              <label>
                {t(
                  "Already registered? Enter your key",
                  "Hesabın var mı? Anahtarını gir",
                )}
                <input
                  type="password"
                  name="xi-key"
                  autoComplete="current-password"
                  maxLength={70}
                  value={login}
                  onChange={(e) => type(e.target.value)}
                  required
                />
              </label>
              <button className="option">{t("Sign in", "Giriş yap")} ›</button>
            </form>
          </>
        ) : (
          <>
            <div className="spread">
              <b>{t("On this device", "Bu cihazda")}</b>
              <button onClick={() => run("logout")}>
                {t("Sign out", "Çıkış yap")}
              </button>
            </div>
            <p>{label}</p>
            <p>
              {t(
                "Loading creates a separate local career. Signing out leaves local copies on this device.",
                "Yükleme ayrı bir yerel kariyer oluşturur. Çıkış yaptıktan sonra yerel kopyalar bu cihazda kalır.",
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
                        new Date(row.stamp).toLocaleString(
                          tr ? "tr-TR" : "en-GB",
                        )}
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
          </>
        )}
        {!key && (
          <button onClick={() => run("list")}>{t("Refresh", "Yenile")}</button>
        )}
      </fieldset>
    </div>
  );
}
