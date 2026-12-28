import { buildNumber } from "./release.ts";
import {ux} from "./ux.ts";
import { Consent } from "./Consent.tsx";
import "./traffic.css";
import { Reading, Shelf } from "./Guides.tsx";
import { Admin, Feedback, ReviewLink } from "./Feedback.tsx";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LanguageMenu, useLanguage } from "./LanguageMenu.tsx";
import { tx } from "./language.ts";
import { siteText as t } from "./siteCopy.ts";
import { Avatar, base } from "./Player.tsx";
import { Crest } from "./Crest.tsx";
import "./site.css";
import "./landing72.css";

import {
  localized,
  menuPages,
  isArticle,
  routes,
  pageTitle,
  type Guide,
} from "./sitePaths.ts";
export { pages, routes, publicPage } from "./sitePaths.ts";
const paths = [
  ["Academy", "16–17", "academy"],
  ["Breakthrough", "18–21", "breakthrough"],
  ["Prime time", "22–25", "prime"],
  ["Late bloomer", "26–29", "late"],
  ["Last dance", "30–35", "last"],
] as const;
function Paths() {
  return (
    <div className="pitchBlock">
      <h2>{t("paths")}</h2>
      <p>{t("ages")}</p>
      <div className="pathList">
        {paths.map(([name, age, key]) => (
          <article key={key}>
            <b dir="ltr">{age}</b>
            <h3>{tx(name)}</h3>
            <p>{t(key)}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
function FAQ() {
  return (
    <div className="pitchFAQ">
      {(["1", "2", "3", "4", "5", "6"] as const).map((n) => (
        <details key={n}>
          <summary>{t(`q${n}`)}</summary>
          <p>{t(`a${n}`)}</p>
        </details>
      ))}
    </div>
  );
}
const features = [
  ["Training", "train"],
  ["Transfers", "market"],
  ["International", "world"],
] as const;
const steps = [
  ["Create your player", "setup"],
  ["Choose your first club", "offers"],
  ["Matchday", "match"],
] as const;
function Rows({ how = false }) {
  return (
    <div className="pitchRows">
      {(how ? steps : features).map(([label, key], i) => (
        <article key={key}>
          <span>0{i + 1}</span>
          <div>
            <h3>{tx(label)}</h3>
            <p>{t(key)}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
// Round 1 of a seeded Breakthrough career. The display never touches a player's save.
function Replay({compact=false}:{compact?:boolean}) {
  const [minute, select] = useState(76);
  return (
    <div className="pitchReplay">
      <div>
        <small>FPS27 / {t("preview")}</small>
        <h2>{t("comeback")}</h2>
        <p>{t("replay")}</p>
      </div>
      <div className="pitchScore">
        {compact&&<div className="pitch72" aria-hidden="true" dir="ltr">
          <i/><i/><i/>{[0,1].flatMap(team=>[[5,50],[18,23],[21,39],[19,65],[21,82],[32,35],[35,54],[33,77],[46,20],[46,66],[55,47]].map(([x,y],i)=><span key={team+"-"+i} className={team?"away72":""} style={{left:(team?100-x!:x!)+"%",top:y!+"%"}}>{i+1}</span>))}
          <b style={{left:({27:17,40:25,60:75,76:85} as Record<number,number>)[minute]+"%",top:(minute%3)*15+35+"%"}}/>
        </div>}
        <div aria-live="polite" dir="ltr">
          <span>
            <Crest i={395} />
            Derry Red-White
          </span>
          <strong>
            {Number(minute >= 60) + Number(minute >= 76)} –{" "}
            {minute < 40 ? 1 : 2}
          </strong>
          <span>
            <Crest i={398} />
            Galway Maroon-White
          </span>
        </div>
        <div className="pitchTicks" dir="ltr">
          {[27, 40, 60, 76].map((m) => (
            <button
              type="button"
              aria-pressed={m === minute}
              key={m}
              onClick={() => select(m)}
            >
              {m}′
            </button>
          ))}
        </div>
        <b aria-live="polite">
          {minute < 60
            ? "Galway Maroon-White · " + tx("Goal")
            : minute === 60
              ? tx("You scored")
              : tx("Goal · Your assist")}
        </b>
      </div>
    </div>
  );
}
const mailbox = "play@footballplayersimulator.com";
function Team() {
  return (
    <div className="teamLine">
      <strong>FPS27 team</strong>
      <a dir="ltr" href={"mailto:" + mailbox}>
        {mailbox}
      </a>
    </div>
  );
}
function Notice({ page }: { page: "policy" | "terms" | "contact" }) {
  const sections =
    page === "policy"
      ? ([
          ["device", "storageInfo"],
          ["account", "loginInfo"],
          ["report", "serviceInfo"],
          ["cookieSettings", "statsInfo"],
          ["playStats", "playInfo"],
          ["rights", "requestInfo"],
        ] as const)
      : ([
          ["testPlay", "termsPlay"],
          ["fair", "rules"],
          ["account", "testRisk"],
        ] as const);
  return (
    <article className="notice">
      {page !== "contact" && (
        <small>
          FPS 27 · <time dateTime={page==="policy"?"2026-12-27":"2026-12-24"}>{page==="policy"?"2026-12-27":"2026-12-24"}</time>
        </small>
      )}
      <Team />
      {page === "contact" ? (
        <>
          <p>{t("writeUs")}</p>
          <Feedback contact />
          <a href="/report">{t("report")} ↗</a>
        </>
      ) : (
        <>
          {sections.map(([title, copy]) => (
            <section key={title}>
              <h2>{t(title)}</h2>
              <p>{t(copy)}{copy==="playInfo" ? " "+t("searchInfo") : ""}</p>
            </section>
          ))}
          {page === "policy" && (
            <div className="legalNav">
              <a
                href="https://www.dataprotection.ie/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Data Protection Commission ↗
              </a>
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google ↗
              </a>
              <a
                href="https://www.cloudflare.com/privacypolicy/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Cloudflare ↗
              </a>
            </div>
          )}
          <a
            href={localized("/contact")}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("contact")} ↗
          </a>
        </>
      )}
    </article>
  );
}
export function GuideBody({
  page,
  move,
}: {
  page: Guide;
  move?: (key: Guide | "report") => void;
}) {
  if (isArticle(page) || page === "guides" || page === "news")
    return <Reading key={page} page={page} move={move} />;
  if (page === "policy" || page === "terms" || page === "contact")
    return <Notice page={page} />;
  if (page === "faq") return <FAQ />;
  if (page === "how")
    return (
      <>
        <Rows how />
        <Paths />
      </>
    );
  if (page === "features")
    return (
      <>
        <Replay />
        <Rows />
        <Paths />
      </>
    );
  return (
    <div className="pitchAbout">
      <p>{t("aboutText")}</p>
      <p>{t("aboutMore")}</p>
      <h2>
        <a href={localized(routes.news)}>{t("updates")} ↗</a>
      </h2>
      <p>{ux("quick")} · {ux("form")} · {ux("compare")}</p>
    </div>
  );
}
function Bars() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M3 5h18M3 12h18M3 19h18" />
    </svg>
  );
}
export function Site({
  page,
  support,
  children,
}: {
  page?: Guide;
  support?: "report" | "admin";
  children?: ReactNode;
}) {
  const lang = useLanguage();
  const [expanded, toggle] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const play = page ? "/play" : children ? "#play" : "/play";
  const links = (
    <>
      {menuPages.map((k) => (
        <a
          key={k}
          aria-current={page === k ? "page" : undefined}
          href={localized(routes[k])}
        >
          {t(k)}
        </a>
      ))}

      <a href="/report">{t("report")}</a>
    </>
  );
  useEffect(() => {
    document.title = support
      ? (support === "admin" ? "Report dashboard" : t("report")) + " | FPS27"
      : location.pathname === "/play"
        ? "Play FPS27 | Football Player Simulator 27"
        : pageTitle(page);
    const id = window.location.hash;
    if (id === "#updates" || id === "#play")
      document.getElementById(id.slice(1))?.scrollIntoView();
  }, [page, lang, support]);
  return (
    <div className="pitchSite">
      <header
        className="pitchTop"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            toggle(false);
            btn.current?.focus();
          }
        }}
      >
        <a
          className="homeMark"
          href={localized("/")}
          aria-label={t("home")}
          title={t("home")}
        >
          <svg
            width="23"
            height="23"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path d="M2.5 10.5 12 2.8l9.5 7.7M5 9v11a1 1 0 0 0 1 1h3.5v-7h5v7H18a1 1 0 0 0 1-1V9" />
          </svg>
        </a>
        <a className="logo" dir="ltr" href={localized("/")} aria-label="FPS27">
          <span>
            FPS<em>27</em>
          </span>
        </a>
        <nav className="pitchWide">
          {(["how", "features", "guides", "news", "faq"] as const).map((k) => (
            <a
              key={k}
              href={localized(routes[k])}
              aria-current={page === k ? "page" : undefined}
            >
              {t(k)}
            </a>
          ))}
          <a href={localized("/contact")}>{t("contact")}</a>
          <a href="/report">{t("report")}</a>
        </nav>
        <LanguageMenu />
        <a className="pitchPlay" href={play}>
          {t("play")} ↗
        </a>
        <button
          className="pitchBars"
          ref={btn}
          aria-label={t("menu")}
          aria-controls="siteLinks"
          aria-expanded={expanded}
          onClick={() => toggle(!expanded)}
        >
          <Bars />
        </button>
        <nav hidden={!expanded} id="siteLinks" onClick={() => toggle(false)}>
          <a href={localized("/")}>{t("home")}</a>
          {links}
          <a href={play}>{t("play")}</a>
        </nav>
      </header>
      <main className="pitchMain">
        {support ? (
          <>
            <div className="pitchHeading">
              <a href={localized("/")}>FPS27</a>
              <h1>{support === "admin" ? "Report dashboard" : t("report")}</h1>
            </div>
            <div className="pitchInner">
              {support === "admin" ? <Admin /> : <Feedback />}
            </div>
          </>
        ) : page ? (
          <>
            <div className="pitchHeading">
              <a href={localized("/")}>FPS27</a> /{" "}
              {isArticle(page) ? (
                <a href={localized(routes.guides)}>{t("guides")}</a>
              ) : (
                t(page)
              )}
              <h1>{t(page)}</h1>
            </div>
            <div className="pitchInner">
              <GuideBody page={page} />
              <a className="pitchPlay" href="/play">
                {t("play")} ↗
              </a>
            </div>
          </>
        ) : (
          <>
            <div className={"pitchHero"+(!children?" landing72":"")} id="play">
              <div className="pitchIntro">
                <div className="brand" dir="ltr">
                  FPS<em>27</em>
                </div>
                <h1>Football Player Simulator 27</h1>
                <h2>{t("headline")}</h2>
                <p>{t("intro")}</p>
                {children ?? (
                  <a href="/play" className="pitchPlay">
                    {t("play")} ↗
                  </a>
                )}
                {!children && <div className="guest72">{ux("guest")} · <a href={localized(routes.how)}>{t("how")} ›</a></div>}
              </div>
              {!children && <Replay compact/>}
            </div>
            <div className="pitchInner">
              <Paths />
              {children && <Replay />}
              <div className="pitchShow">
                <div className="pitchPortrait">
                  <Avatar look={base} number={9} />
                </div>
                <div>
                  <h2>{t("features")}</h2>
                  <Rows />
                  <a href={localized(routes.how)}>{t("how")} ↗</a>
                </div>
              </div>
              <Shelf compact />
              <div className="pitchBlock">
                <h2>{t("faq")}</h2>
                <FAQ />
                <a href={localized(routes.faq)}>{t("faq")} ↗</a>
              </div>
              <div className="pitchBlock">
                <h2>{t("report")}</h2>
                <p>{t("privacy")}</p>
                <a href="/report">
                  {t("bug")} / {t("feedback")} ↗
                </a>
              </div>
            </div>
          </>
        )}
      </main>
      <div id="updates">
        <div>
          <small>FPS27 / {buildNumber}</small>
          <h2>
            <a href={localized(routes.news)}>{t("updates")} ↗</a>
          </h2>
        </div>
        <p>{ux("quick")} · {ux("form")} · {ux("compare")}</p>
      </div>
      <footer>
        <a dir="ltr" href={localized("/")}>
          FPS27
        </a>
        {links}
        <Consent />
        <a href="/play">{t("play")} ↗</a>
      </footer>
    </div>
  );
}
export function GameMenu({
  open,
  home,
  onToggle,
  screen = "Main menu",
}: {
  open?: (key: string) => void;
  home?: () => void;
  screen?: string;
  onToggle?: (active: boolean) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [page, show] = useState<Guide | "report">();
  const [active, set] = useState(false);
  const close = () => {
    ref.current?.close();
    set(false);
    onToggle?.(false);
  };
  return (
    <>
      <button
        type="button"
        className="pitchBars"
        aria-label={t("menu")}
        aria-haspopup="dialog"
        aria-expanded={active}
        onClick={() => {
          show(undefined);
          set(true);
          ref.current?.showModal();
          onToggle?.(true);
        }}
      >
        <Bars />
      </button>
      <dialog
        className="pitchDialog"
        ref={ref}
        aria-label={t("menu")}
        onCancel={(e) => {
          e.preventDefault();
          e.stopPropagation();
          close();
        }}
      >
        <div className="pitchTools">
          {page ? (
            <button
              onClick={() => {
                show(undefined);
                ref.current?.scrollTo(0, 0);
              }}
            >
              ‹ {t("menu")}
            </button>
          ) : (
            <strong>
              FPS<em>27</em>
            </strong>
          )}
          <button aria-label={tx("Close")} onClick={close}>
            ×
          </button>
        </div>
        {active &&
          (page ? (
            <>
              <h2>{t(page)}</h2>
              {page === "report" ? (
                <Feedback screen={screen} />
              ) : (
                <>
                  <GuideBody
                    page={page}
                    move={(key) => {
                      show(key);
                      ref.current?.scrollTo(0, 0);
                    }}
                  />
                  <a
                    href={localized(routes[page])}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t(page)} ↗
                  </a>
                </>
              )}
            </>
          ) : (
            <>
              {open && (
                <button
                  onClick={() => {
                    close();
                    open("Account & cloud saves");
                  }}
                >
                  {tx("Account & cloud saves")}
                </button>
              )}
              <LanguageMenu settings />
              <Consent embedded />
              <ReviewLink />
              <button
                onClick={() => {
                  show("report");
                  ref.current?.scrollTo(0, 0);
                }}
              >
                {t("report")} <span>›</span>
              </button>
              {menuPages.map((k) => (
                <button
                  key={k}
                  onClick={() => {
                    show(k);
                    ref.current?.scrollTo(0, 0);
                  }}
                >
                  {t(k)} <span>›</span>
                </button>
              ))}

              <a
                href={localized("/")}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("home")} ↗
              </a>
              {home && (
                <button
                  onClick={() => {
                    close();
                    home();
                  }}
                >
                  {tx("Main menu")}
                </button>
              )}
            </>
          ))}
      </dialog>
    </>
  );
}
