import { prepareInstall } from "./Install.tsx";
import { parsePublic } from "./sitePaths.ts";
import { setLanguage } from "./language.ts";
import { Site } from "./Site.tsx";
import { api } from "./feedbackApi.ts";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import { SessionGate } from "./SignIn.tsx";
import { tx } from "./language.ts";
import { ux } from "./ux.ts";
import { loadIdentity } from "./identity33.ts";
const root35 = document.documentElement.dataset,
  mq35 = window.matchMedia?.("(prefers-color-scheme: light)");
function apply35() {
  root35.theme =
    root35.pref === "system"
      ? mq35?.matches
        ? "light"
        : "dark"
      : root35.pref === "light"
        ? "light"
        : "dark";
}
try {
  root35.pref = localStorage.getItem("fps.look") || "dark";
  root35.large = localStorage.getItem("fps.large") || "false";
  root35.contrast =
    localStorage.getItem("xi.contrast") === "yes" ? "high" : "normal";
} catch {}
apply35();
mq35?.addEventListener?.("change", apply35);
const Hub = lazy(()=>import("./AdminHub.tsx"));
const Stats = lazy(()=>import("./Board.tsx"));
const Review = lazy(async () => {
  const allowed = await api("reviewer", {}).then(
    (r) => r.admin === true,
    () => null,
  );
  return {
    default: () =>
      allowed ? (
        <Site support="admin" />
      ) : (
        <main role="status">
          <p>
            {allowed === null
              ? "Unable to check access. Please retry."
              : "Reviewer sign-in required."}
          </p>
          <a href="/play">FPS 27</a>
          <button onClick={() => location.reload()}>{tx("Try again")}</button>
        </main>
      ),
  };
});
// Only before mount. A failed module URL can remain rejected for this document.
async function gameModule(){
  const guard = "fps.startup.refresh";
  try {
    const module = await import("./App.tsx");
    try {sessionStorage.removeItem(guard)} catch {}
    return module;
  } catch (error) {
    try {
      const now=Date.now();
      if(navigator.onLine && now-Number(sessionStorage.getItem(guard)||0)>60000){
        sessionStorage.setItem(guard,String(now));
        location.reload();
      }
    } catch {}
    throw error;
  }
}
const Game = lazy(async () => {
  try {
    // Fetch both only after the session gate opens. Never mount before club names resolve.
    const [, module] = await Promise.all([loadIdentity(), gameModule()]);
    return { default: module.Game };
  } catch {
    return {
      default: () => (
        <button onClick={() => location.reload()}>
          {ux("retryGame")}
        </button>
      ),
    };
  }
});
import "./style.css";

prepareInstall();
const path = location.pathname.replace(/\/$/, "");
const hub = location.hostname !== "footballplayersimulator.com" && (path === "/admin" || (path === "/play" && location.search === "?admin=hub"));
const statsPage = hub || path === "/admin/stats" || (path === "/play" && location.search === "?admin=stats");
const route = parsePublic(location.pathname);
if (route) setLanguage(route.lang);
const page = route?.page;
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {statsPage ? (
      <SessionGate ownerOnly>
        {(id,exit) => <Suspense fallback={<p role="status">Checking access…</p>}>{hub?<Hub key={id} signOut={exit}/>:<Stats key={id} signOut={exit}/>}</Suspense>}
      </SessionGate>
    ) : path === "/report" ? (
      <Site support="report" />
    ) : path === "/admin-reports" ? (
      <Suspense fallback={null}>
        <Review />
      </Suspense>
    ) : page ? (
      <Site page={page} />
    ) : (
      <SessionGate>
        {(owner, exit) => (
          <Suspense fallback={<p role="status">{tx("Connecting…")}</p>}>
            <Game key={owner} owner={owner} exit={exit} />
          </Suspense>
        )}
      </SessionGate>
    )}
  </StrictMode>,
);
