import { prepareInstall } from "./Install.tsx";
import { parsePublic, localized, routes } from "./sitePaths.ts";
import { siteText as t } from "./siteCopy.ts";
import { useLanguage } from "./LanguageMenu.tsx";
import { Site } from "./Site.tsx";
import { tx, localeTag } from "./language.ts";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { GUEST, temporaryFailure } from "./request.ts";
import "./fps.css";

import {
  activeSession,
  browserAuth,
  type AuthProvider,
  type Session,
} from "./authProvider.ts";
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
  auth = browserAuth,
  ownerOnly = false,
}: {
  ownerOnly?: boolean;
  auth?: AuthProvider;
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
      prepareInstall();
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
    [error, show] = useState<boolean | "locked" | "invite">(false),
    [busy, wait] = useState(false);
  const button = useRef<HTMLDivElement>(null);
  const lang = useLanguage();
  const serial = useRef(0);
  const exchanging = useRef(false);
  async function check() {
    const turn = ++serial.current;
    try {
      const result = await auth.session();
      if (turn === serial.current) {
        if (result.owner && !activeSession(result, Date.now())) throw Error();
        set(result);
        show(false);
      }
    } catch (error) {
      // A transport failure on resume must not discard an unexpired local game.
      if (
        turn === serial.current &&
        activeSession(session, Date.now()) &&
        (temporaryFailure(error) ||
          (navigator.onLine === false && typeof error !== "number"))
      )
        return;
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
      if (document.visibilityState !== "visible") return;
      if (!activeSession(session, Date.now())) return exit();
      if (navigator.onLine !== false) void check();
    };
    const logout = (e: StorageEvent) => {
      if (e.key === "fps.session") exit();
    };
    const resume = (e: PageTransitionEvent) => {
      if (e.persisted) focus();
    };
    window.addEventListener("pageshow", resume);
    window.addEventListener("online", focus);
    window.addEventListener("storage", logout);
    document.addEventListener("visibilitychange", focus);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", focus);
      window.removeEventListener("pageshow", resume);
      window.removeEventListener("online", focus);
      window.removeEventListener("storage", logout);
    };
  }, [session?.owner, session?.expires]);
  useEffect(() => {
    if (guest || !session?.clientId || !session.nonce) return;
    const { clientId, nonce } = session;
    let live = true;
    if (!button.current) return;
    let dispose: (() => void) | undefined;
    auth
      .mount(
        button.current,
        clientId,
        nonce,
        localeTag(),
        async (credential) => {
          if (!live || exchanging.current || !credential) return;
          exchanging.current = true;
          const turn = ++serial.current;
          wait(true);
          try {
            const reply = await auth.exchange(credential);
            if (turn !== serial.current) return;
            if (!activeSession(reply, Date.now())) throw Error();
            enterGame();
            set(reply);
            show(false);
            try {
              localStorage.setItem("fps.session", crypto.randomUUID());
            } catch {}
          } catch (e) {
            if (turn === serial.current)
              show(e === 423 ? "locked" : e === 403 ? "invite" : true);
          } finally {
            exchanging.current = false;
            if (turn === serial.current) wait(false);
          }
        },
      )
      .then((clean) => {
        if (live) dispose = clean;
        else clean();
      })
      .catch(() => {
        if (live) show(true);
      });
    return () => {
      live = false;
      dispose?.();
    };
  }, [session?.clientId, session?.nonce, lang, auth, guest]);
  // The provider challenge cookie lasts ten minutes. Renew it after an
  // idle phone resumes and on long-lived sign-in screens.
  useEffect(() => {
    if (guest || busy || error || !session?.nonce) return;
    const renewAt = Date.now() + 540000;
    let renewed = false;
    const renew = () => {
      if (
        !renewed &&
        !document.hidden &&
        !exchanging.current &&
        Date.now() >= renewAt
      ) {
        renewed = true;
        void check();
      }
    };
    const timer = setTimeout(renew, 540000);
    document.addEventListener("visibilitychange", renew);
    window.addEventListener("pageshow", renew);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", renew);
      window.removeEventListener("pageshow", renew);
    };
  }, [guest, busy, error, session?.nonce]);
  if (guest) return children(GUEST, exit);
  if (session?.owner && activeSession(session, Date.now()))
    return landing ? <Site /> : children(session.owner, exit);
  const form = (
    <section className="fpsGate">
      <h2>{ownerOnly ? "Player statistics" : tx("Choose how to play")}</h2>
      <p>
        {ownerOnly
          ? "Sign in with the FPS 27 owner’s Google account to open your private dashboard."
          : tx(
              "Use the same Google account on every device to access your cloud saves.",
            )}
      </p>
      <div
        ref={button}
        className="googleAction"
        hidden={!session?.clientId || busy || !!error}
      />
      {(error || !session || !session.clientId || busy) && (
        <p role="status">
          {error === "invite"
            ? tx("New accounts need a beta invitation.")
            : error === "locked"
              ? tx("Cloud access suspended. Contact FPS27 support.")
              : error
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
      {ownerOnly ? (
        <a href="/play">‹ Back to game</a>
      ) : (
        <>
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
        </>
      )}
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
  );
  return ownerOnly ? (
    <div id="start">
      <Brand />
      {form}
    </div>
  ) : (
    <Site>{form}</Site>
  );
}
