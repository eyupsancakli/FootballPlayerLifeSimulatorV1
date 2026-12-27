import { permitPlay, PlayConsent, playId } from "./PlayConsent.tsx";
import { useEffect, useState } from "react";
import { parsePublic, localized } from "./sitePaths.ts";
import { siteText as t } from "./siteCopy.ts";
const preference = "fps.analytics.v1",
  visit = "fps.visit.day";
type Choice = "yes" | "no" | "";
export function choice(): Choice {
  try {
    const raw = JSON.parse(localStorage.getItem(preference) || "null");
    if (raw?.until > Date.now() && ["yes", "no"].includes(raw.value))
      return raw.value;
  } catch {}
  return "";
}
export function saveChoice(value: Choice) {
  try {
    if (value !== "yes") {localStorage.removeItem(visit);clearSearch()}
    localStorage.setItem(
      preference,
      JSON.stringify({ value, until: Date.now() + 180 * 86400000 }),
    );
  } catch {}
}
let counted = false;
export async function countPage() {
  const route = parsePublic(location.pathname);
  if (
    !route ||
    counted ||
    choice() !== "yes" ||
    document.visibilityState === "hidden"
  )
    return;
  searchStep("arrival");
  const day = new Date().toISOString().slice(0, 10);
  try {
    const timing = performance.getEntriesByType?.("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    const ms = Math.round(timing?.loadEventEnd || 0);
    const body = {
      page: route.page ?? "home",
      lang: route.lang,
      mobile: window.innerWidth <= 740,
      first: localStorage.getItem(visit) !== day,
      ms: ms > 0 && ms <= 60000 ? ms : 0,
      consent: true,
    };
    counted = true;
    const response = await fetch("/api/career?op=view", {
      method: "POST",
      headers: { "X-First-XI": "1", "Content-Type": "application/json" },
      body: JSON.stringify(body),
      redirect: "error",
      referrerPolicy: "origin",
      keepalive: true,
    });
    if (response.ok && choice() === "yes") localStorage.setItem(visit, day);
  } catch {}
}
export function Consent({ embedded = false }: { embedded?: boolean }) {
  const [value, set] = useState<Choice>(""),
    [open, show] = useState(false);
  useEffect(() => {
    function sync() {
      const saved = choice();
      set(saved);
      show(!saved && !!parsePublic(location.pathname));
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (value !== "yes" || embedded) return;
    const send = () => {
      if (document.readyState === "complete") void countPage();
    };
    const loaded = () => window.setTimeout(send, 0);
    const id = window.setTimeout(send, 0);
    window.addEventListener("load", loaded);
    document.addEventListener("visibilitychange", send);
    return () => {
      clearTimeout(id);
      window.removeEventListener("load", loaded);
      document.removeEventListener("visibilitychange", send);
    };
  }, [value, embedded]);
  function decide(next: Choice) {
    if (next === "no") permitPlay(false);
    saveChoice(next);
    set(next);
    show(false);
  }
  return (
    <>
      <button
        className="cookieOpen"
        type="button"
        aria-expanded={open}
        onClick={() => show(!open)}
      >
        {t("cookieSettings")}
        {value ? " · " + t(value === "yes" ? "statsOn" : "statsOff") : ""}
      </button>
      {open && (
        <section
          className={"cookieChoice" + (embedded ? " embedded" : "")}
          aria-label={t("cookieSettings")}
        >
          <strong>{t("cookieSettings")}</strong>
          <p>
            {t("cookieInfo")}{" "}
            <a
              href={localized("/privacy-policy")}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("policy")} ↗
            </a>
          </p>
          <PlayConsent />
          <div>
            {(["no", "yes"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={value === v}
                onClick={() => decide(v)}
              >
                {t(v === "yes" ? "allowStats" : "essentialOnly")}
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

const searchKey="fps.search.1";
function clearSearch(){try{sessionStorage.removeItem(searchKey)}catch{}}
let pending:Promise<Response>|undefined;
export function searchStep(action:"arrival"|"start"){
  try {
    if(choice()!=="yes"||!playId()){clearSearch();return}
    const now=Date.now();
    const prior=JSON.parse(sessionStorage.getItem(searchKey)||"null");
    let token=prior?.until>now && prior.owner===playId().slice(-8) ? prior.token : "";
    if(action==="arrival"){
      if(token || !document.referrer)return;
      const host=new URL(document.referrer).hostname;
      if(!/^(?:www\.)?(?:google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})|bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org)$/.test(host))return;
      if(/[?&](?:gclid|msclkid|utm_medium=(?:paid|cpc|ppc))/i.test(location.search))return;
      token=crypto.randomUUID();
      sessionStorage.setItem(searchKey,JSON.stringify({token,until:now+1800000,owner:playId().slice(-8)}));
    }else if(!token || prior.done)return;
    else sessionStorage.setItem(searchKey,JSON.stringify({...prior,done:true}));
    const send=()=>fetch("/api/career?op=view",{method:"POST",headers:{"X-First-XI":"1","Content-Type":"application/json"},
      body:JSON.stringify({token,action,consent:true,gameStats:true}),redirect:"error",referrerPolicy:"origin",keepalive:true});
    if(action==="arrival"){pending=send();void pending.catch(()=>{})}
    else void Promise.resolve(pending).then(()=>{if(choice()==="yes" && playId() && sessionStorage.getItem(searchKey))return send()}).catch(()=>{});
  }catch{}
}
