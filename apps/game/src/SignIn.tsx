import { useEffect, useRef, useState, type ReactNode } from "react";
import { request } from "./Account.tsx";
import "./fps.css";
import { GUEST } from "./vault.ts";

type Session = {
  owner?: string;
  expires?: number;
  clientId?: string;
  nonce?: string;
};
type Google = {
  initialize: (o: {
    client_id: string;
    nonce: string;
    callback: (r: { credential: string }) => void;
  }) => void;
  renderButton: (el: HTMLElement, options: object) => void;
};
let loader: Promise<Google> | undefined;
function google() {
  return (loader ??= new Promise<Google>((ok, fail) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () =>
      ok(
        (window as Window & { google?: { accounts: { id: Google } } }).google!
          .accounts.id,
      );
    script.onerror = () => {
      loader = undefined;
      fail();
    };
    document.head.appendChild(script);
  }));
}
export function Brand() {
  return (
    <div>
      <div className="brand" role="heading" aria-level={1} aria-label="FPS27">
        FPS<em>27</em>
      </div>
      <div className="subtitle">Football Player Simulator 27</div>
    </div>
  );
}
export function SessionGate({
  children,
}: {
  children: (owner: string, exit: () => void) => ReactNode;
}) {
  const [guest, play] = useState(false);
  const [session, set] = useState<Session>(),
    [error, show] = useState(false),
    [busy, wait] = useState(false);
  const button = useRef<HTMLDivElement>(null);
  const [tr, switchLang] = useState(
    document.documentElement.lang === "tr" || localStorageSafe(),
  );
  const t = (a: string, b: string) => (tr ? b : a);
  const serial = useRef(0);
  async function check() {
    const turn = ++serial.current;
    try {
      const result = (await (await request("session")).json()) as Session;
      if (turn === serial.current) {
        set(result);
        show(false);
      }
    } catch {
      if (turn === serial.current) {
        set(undefined);
        show(true);
      }
    }
  }
  function exit() {
    play(false);
    show(false);
    set(undefined);
    void check();
  }
  useEffect(() => {
    void check();
    return () => {
      serial.current++;
    };
  }, []);
  useEffect(() => {
    if (!session?.owner || !session.expires) return;
    const timer = setTimeout(exit, Math.max(0, session.expires - Date.now()));
    const focus = () => {
      if (document.visibilityState === "visible") void check();
    };
    const logout = (e: StorageEvent) => {
      if (e.key === "fps.session") exit();
    };
    window.addEventListener("storage", logout);
    document.addEventListener("visibilitychange", focus);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", focus);
      window.removeEventListener("storage", logout);
    };
  }, [session?.owner, session?.expires]);
  useEffect(() => {
    if (!session?.clientId || !session.nonce) return;
    const { clientId, nonce } = session;
    let live = true;
    google()
      .then((api) => {
        if (!live || !button.current) return;
        api.initialize({
          client_id: clientId,
          nonce,
          callback: async ({ credential }) => {
            if (!live) return;
            wait(true);
            try {
              const reply = await (
                await request("google", "", 0, 0, credential)
              ).json();
              if (!reply.owner) throw Error();
              serial.current++;
              set(reply);
              show(false);
              try {
                localStorage.setItem("fps.session", crypto.randomUUID());
              } catch {}
            } catch {
              show(true);
            } finally {
              wait(false);
            }
          },
        });
        button.current.replaceChildren();
        api.renderButton(button.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          locale: tr ? "tr" : "en",
          width: 260,
        });
      })
      .catch(() => {
        if (live) show(true);
      });
    return () => {
      live = false;
    };
  }, [session?.clientId, session?.nonce, tr]);
  if (guest) return children(GUEST, exit);
  if (session?.owner && session.expires && session.expires > Date.now())
    return children(session.owner, exit);
  return (
    <div id="start" className="fpsLogin">
      <button
        className="languageSwitch"
        onClick={() => {
          try {
            localStorage.setItem("xi.language", tr ? "en" : "tr");
          } catch {}
          switchLang(!tr);
          location.reload();
        }}
      >
        {tr ? "English" : "Türkçe"}
      </button>
      <Brand />
      <section className="fpsGate">
        <small>FPS27 / TEST · 0.22</small>
        <h2>{t("Choose how to play", "Nasıl oynamak istersin?")}</h2>
        <p>
          {t(
            "Use the same Google account on every device to access your cloud saves.",
            "Bulut kayıtlarına erişmek için her cihazda aynı Google hesabını kullan.",
          )}
        </p>
        <div
          ref={button}
          className="googleAction"
          hidden={!session?.clientId || busy || error}
        />
        {(error || !session || !session.clientId || busy) && (
          <p role="status">
            {error
              ? t(
                  "Sign-in failed. Check your connection and try again.",
                  "Giriş başarısız. Bağlantını kontrol et ve tekrar dene.",
                )
              : !session || busy
                ? t("Connecting…", "Bağlanıyor…")
                : t(
                    "Google sign-in is awaiting configuration.",
                    "Google girişi yapılandırma bekliyor.",
                  )}
          </p>
        )}
        {(error || (session && !session.clientId)) && (
          <button
            onClick={() => {
              show(false);
              set(undefined);
              void check();
            }}
          >
            {t("Try again", "Tekrar dene")}
          </button>
        )}
        <button type="button" className="appleSoon" disabled>
          Apple · {t("Coming soon", "Yakında")}
        </button>
        <div className="guestChoice">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              serial.current++;
              set(undefined);
              play(true);
            }}
          >
            {t("Play as Guest", "Misafir olarak oyna")}
          </button>
          <p>
            {t(
              "One career, unlimited seasons. Saved only in this browser. Sign in later to keep your progress.",
              "Tek kariyer, sınırsız sezon. Kayıt yalnızca bu tarayıcıda tutulur. İlerleyişini korumak için daha sonra giriş yap.",
            )}
          </p>
        </div>
      </section>
    </div>
  );
}
function localStorageSafe() {
  try {
    return localStorage.getItem("xi.language") === "tr";
  } catch {
    return false;
  }
}
