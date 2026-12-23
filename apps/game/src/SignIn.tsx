import { parsePublic, localized, routes } from "./sitePaths.ts";
import { siteText as t } from "./siteCopy.ts";
import { useLanguage } from "./LanguageMenu.tsx";
import { Site } from "./Site.tsx";
import { tx, localeTag } from "./language.ts";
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
  const [landing, stay] = useState(!!parsePublic(window.location.pathname));
  function enterGame() {
    stay(false);
    if (
      window.location.protocol.startsWith("http") &&
      parsePublic(window.location.pathname)
    ) {
      window.history.replaceState(null, "", "/play");
      document.title = "Play FPS27 | Football Player Simulator 27";
      document
        .querySelector('meta[name="robots"]')
        ?.setAttribute("content", "noindex, nofollow");
      document
        .querySelectorAll(
          'head link[rel="canonical"],head link[hreflang],head script[type="application/ld+json"],head meta[property^="og:"], head meta[name^="twitter:"], head meta[name="description"]',
        )
        .forEach((node) => node.remove());
    }
    window.scrollTo(0, 0);
  }
  const [guest, play] = useState(false);
  const [session, set] = useState<Session>(),
    [error, show] = useState(false),
    [busy, wait] = useState(false);
  const button = useRef<HTMLDivElement>(null);
  const lang = useLanguage();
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
              enterGame();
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
          locale: localeTag(),
          width: 260,
        });
      })
      .catch(() => {
        if (live) show(true);
      });
    return () => {
      live = false;
    };
  }, [session?.clientId, session?.nonce, lang]);
  if (guest) return children(GUEST, exit);
  if (session?.owner && session.expires && session.expires > Date.now())
    return landing ? <Site /> : children(session.owner, exit);
  return (
    <Site>
      <section className="fpsGate">
        <h2>{tx("Choose how to play")}</h2>
        <p>
          {tx(
            "Use the same Google account on every device to access your cloud saves.",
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
              ? tx("Sign-in failed. Check your connection and try again.")
              : !session || busy
                ? tx("Connecting…")
                : tx("Google sign-in is awaiting configuration.")}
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
            {tx("Try again")}
          </button>
        )}
        <button type="button" className="appleSoon" disabled>
          Apple · {tx("Coming soon")}
        </button>
        <div className="guestChoice">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              serial.current++;
              set(undefined);
              enterGame();
              play(true);
            }}
          >
            {tx("Play as Guest")}
          </button>
          <p>
            {tx(
              "One career, unlimited seasons. Saved only in this browser. Sign in later to keep your progress.",
            )}
          </p>
        </div>
        <div className="legalNav">
          {(["policy", "terms", "contact"] as const).map((k) => (
            <a
              key={k}
              href={localized(routes[k])}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(k)}
            </a>
          ))}
        </div>
      </section>
    </Site>
  );
}
